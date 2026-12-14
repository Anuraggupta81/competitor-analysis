# Auth (Google sign-in and sessions) – Backend Requirements (as built)

Status: AS-BUILT. This document describes what the current code does. It does not propose changes. Where the code and `replit.md` disagree, the conflict is listed under Open questions and the code behaviour is recorded here.

Source-file key used in the Source column:
- `API-AUTH` = `artifacts/api-server/src/routes/auth.ts`
- `CFG` = `artifacts/api-server/src/lib/auth-config.ts`
- `SESS` = `artifacts/api-server/src/middlewares/session.ts`
- `IDS` = `artifacts/api-server/src/lib/identities.ts`
- `AUTHZ` = `artifacts/api-server/src/middlewares/authorization.ts` (guards and current-user lookup; not in the original source list, added because the guards are defined there)
- `APP` = `artifacts/api-server/src/app.ts`
- `IDX` = `artifacts/api-server/src/index.ts`
- `TESTAUTH` = `artifacts/api-server/src/routes/test-auth.ts` and `artifacts/api-server/src/lib/test-auth-gate.mjs`
- `DBUSERS` = `lib/db/src/schema/users.ts`
- `DBSESS` = `lib/db/src/schema/sessions.ts`
- `OAS` = `lib/api-spec/openapi.yaml`

---

## 1. Summary

Competitor Lens users sign in with a Google account. The backend starts a Google OAuth 2.0 flow with PKCE, state and nonce checks, verifies the returned identity, and creates or updates a row in the database `users` table. A session records only the internal user ID, and the signed-in user's role and status are read from the database on each request. New people are created as pending and cannot use the workspace until an administrator approves them. Addresses in the administrator list are promoted to approved admins at login. AI-service identities cannot sign in. This area covers the sign-in flow, the session, the status and current-user endpoints, sign-out, the access guards, and the startup seeding of the AI service identity.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Marketer (approved user) | Sign in with a Google account and reach the workspace | Needs approval first |
| New person (pending user) | Sign in once and see that approval is pending | Created automatically at first login |
| Administrator | Be promoted automatically from the administrator email list; control who gets access | Admin management is outside this area |
| Blocked user | Is told access is blocked | Blocking is managed elsewhere |
| Operator / owner | Configure Google credentials, session secret, administrator list and AI service identity | Configuration is by environment secrets, see `replit.md` |
| Frontend app | Ask the backend who is signed in and whether access is allowed | Covered in `requirements-frontend.md` |

## 3. Scope

**In scope:**
- Sign-in status endpoint and configuration check.
- Google OAuth start and callback, including state, PKCE, nonce, identity verification and refusal rules.
- Creating and updating user rows at login, administrator promotion, and default AI attribution mapping at login.
- PostgreSQL-backed session: creation, lifetime, expiry, sign-out.
- Current-user endpoint and the three access guards (signed in, approved, admin).
- Startup seeding of the AI service identity.
- A test-only sign-in route that exists only in the test environment.

**Out of scope:**
- Admin management of users (approve, block, role changes) and the admin workspace.
- AI actor mapping history beyond the login default and the startup migration; AI action attribution at run time.
- Comparison, settings and admin endpoints that use the guards (they consume AUTH guards but are specified in their own areas).
- Access-state page content for `/pending` and `/blocked` (the sign-out control on those pages is described in the frontend file).
- Google APIs beyond the sign-in identity (no Gmail or Google Drive access; OAuth tokens are not kept).
- Multi-factor authentication, password login, invitation links, and any non-Google identity provider.

---

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| AUTH-BE-01 | The sign-in status endpoint returns whether Google sign-in is configured, a short message, and the login start path `/auth/google`. It never returns credential values. | Must | Public, no sign-in needed | `API-AUTH`, `OAS` (`/auth/status`) |
| AUTH-BE-02 | Sign-in is "configured" only when the Google client ID, the Google client secret and the session secret are all present and non-blank. The check is made on every request, not once at startup. | Must | No restart needed for the check itself; the process must still receive new secrets | `CFG` (`isGoogleConfigured`) |
| AUTH-BE-03 | When sign-in is not configured, starting sign-in or completing the callback redirects the browser to the login page with the error code `not_configured`. The server keeps running. | Must | | `API-AUTH`, `CFG` |
| AUTH-BE-04 | Starting sign-in (`GET /auth/google`) regenerates the session, creates a random state, PKCE verifier and nonce, stores them in the session, and redirects to Google. | Must | Requested scopes: openid, email, profile. Account chooser is forced (`select_account`). PKCE method S256. | `API-AUTH` |
| AUTH-BE-05 | Starting sign-in is refused with a plain-text 400 response ("Google sign-in requires HTTPS.") when the request is not secure. | Must | Secure status relies on the proxy trust setting | `API-AUTH`, `APP` (`trust proxy` = 1) |
| AUTH-BE-06 | The redirect URI is built from the request host as `https://<host>/auth/google/callback`. A host containing characters outside letters, digits, dot, colon, brackets and hyphen is rejected with an error. | Must | Google must also have this exact URI registered | `CFG` (`publicOrigin`), `API-AUTH` |
| AUTH-BE-07 | The callback consumes the stored sign-in attempt before any call to Google, so a callback cannot be replayed. | Must | | `API-AUTH` |
| AUTH-BE-08 | The callback accepts the attempt only if the returned state matches the stored state (compared in constant time) and the attempt is no older than 10 minutes. Otherwise it redirects to the login page with `invalid_state`. | Must | | `API-AUTH` |
| AUTH-BE-09 | If Google returns an error parameter, or no authorisation code, the callback redirects to the login page with `oauth_failed`. | Must | | `API-AUTH` |
| AUTH-BE-10 | The callback exchanges the code with the stored PKCE verifier and redirect URI, and requires an identity token in the response. | Must | Token response is not stored | `API-AUTH` |
| AUTH-BE-11 | The identity token is verified against the configured Google client ID as audience. The callback requires a subject, an email address, a verified email flag, and a nonce that equals the stored nonce. Any failure redirects with `oauth_failed`. | Must | Only verified Google emails are accepted | `API-AUTH` |
| AUTH-BE-12 | Before any database change, a Google identity whose email equals the AI service identity email is refused with the code `service_account`. | Must | Email compared after lower-casing | `IDS` (`recordGoogleLogin`) |
| AUTH-BE-13 | At login, the stored user is matched by Google subject ID or by email. If a matching row is a service identity (`is_service_account` true or role `service`), the login is refused with `service_account`. | Must | Covers previous service identities | `IDS` |
| AUTH-BE-14 | If the Google subject ID and the email match two different user rows, the login is refused with `email_conflict`. Nothing is changed. | Must | | `IDS` |
| AUTH-BE-15 | On a successful identity check, the user row is created (new person) or updated (returning person). Stored fields: lower-cased email, display name (falls back to the email when the Google profile has no name), avatar URL (may be empty), and last login time. Google subject ID is stored on creation. | Must | Name and avatar are refreshed on every login | `IDS`, `DBUSERS` |
| AUTH-BE-16 | A newly created user has role `user` and status `pending`. | Must | Approval is an administrator action outside this area | `IDS`, `DBUSERS` (defaults) |
| AUTH-BE-17 | If the login email is in the administrator email list (case-insensitive match), the user row is saved with role `admin` and status `approved`, on every login. Other stored role and status values are not changed by login. | Must | See BR-03 and Q-03 | `IDS`, `CFG` (`isAdminEmail`) |
| AUTH-BE-18 | At login, if the user has no active AI actor mapping, one is created that maps the user to the AI service identity, with the assignment source `system:google_login`. If an active mapping exists, nothing is added. | Must | Mapping history is never deleted | `IDS` |
| AUTH-BE-19 | After the user row is saved, the session is regenerated, the internal user ID is stored in it, and the browser is redirected to `/`. The session holds only the user ID plus the transient sign-in attempt. | Must | Access is decided by the frontend and guards, not by the redirect target | `API-AUTH`, `SESS` |
| AUTH-BE-20 | Any other failure during the callback (token exchange, identity check, user save, session save) redirects to the login page with `oauth_failed`, or with the refusal code if the failure is a refusal. The failure stage and any safe provider error code are logged; tokens, codes and query strings are not logged. | Must | Logged fields: failure reason, provider error (allow-listed values only) | `API-AUTH` |
| AUTH-BE-21 | Sessions are stored in PostgreSQL in the `sessions` table, keyed by session ID, with the session data and an expiry time. Expired rows are ignored on read. | Must | | `SESS`, `DBSESS` |
| AUTH-BE-22 | The session cookie is named with the `__Host-` prefix, is HTTP-only, Secure, SameSite=Lax, path `/`, and has no domain attribute (host-only). | Must | | `SESS` |
| AUTH-BE-23 | A session lasts 7 days from the time its expiry is set. Rolling renewal on activity is not enabled in the code. | Must | See Q-06 | `SESS` |
| AUTH-BE-24 | When the session secret is missing, the session layer does nothing (no session object), so sign-in cannot start and the sign-in status shows not configured. The code never falls back to a random or insecure key. | Must | | `SESS`, `CFG` |
| AUTH-BE-25 | `GET /api/auth/me` returns `user: null` for an anonymous or unknown session. For a signed-in user it returns the profile (ID, email, name, avatar, role, status, service flag, created time, last login time), `canAccess` true only when status is `approved`, and a message that depends on status. | Must | Messages: "Sign in to continue.", "Your account is blocked. Contact your administrator.", "Your account is awaiting administrator approval.", "Your account is approved." | `API-AUTH`, `OAS` (`/auth/me`) |
| AUTH-BE-26 | Every request that needs the user re-reads the user row from the database under the user's own database context. The lookup treats the request as anonymous when the session user ID is invalid, when no user row exists, when the row is a service identity (flag or role), or when the stored email equals the current AI service address. Other database errors are not hidden. | Must | Applies to `/auth/me` and the guards. The database helper refuses missing and service rows; the lookup also checks the address. | `AUTHZ` (`getSessionUser`), `lib/db/src/index.ts` (`withUserContext`) |
| AUTH-BE-27 | The guard "signed in" responds 401 with "Sign in required." when there is no user. | Must | Guard is used by other areas | `AUTHZ` (`requireSignedIn`) |
| AUTH-BE-28 | The guard "approved" responds 403 with body `blocked` when the user is blocked, and `pending` otherwise. It runs after the signed-in guard. | Must | | `AUTHZ` (`requireApprovedUser`) |
| AUTH-BE-29 | The guard "admin" responds 403 with "Administrator access required." when the user's role is not `admin`. It runs after the signed-in and approved guards in the routes that use it. | Must | | `AUTHZ` (`requireAdmin`) |
| AUTH-BE-30 | `POST /api/auth/logout` refuses cross-site requests with 403 "Cross-site request refused" when the Origin header differs from the site origin, or when the fetch metadata says cross-site. Requests with neither header are accepted. | Must | Protects against form-based sign-out | `API-AUTH` |
| AUTH-BE-31 | On logout, the stored session row is marked expired (expiry set to the Unix epoch) and the session cookie is cleared with the same attributes as in AUTH-BE-22. The response is `{ success: true }`. If there is no session, the response is still success. | Must | The runtime database role has no delete rights, so rows are expired rather than removed | `API-AUTH`, `SESS`, `OAS` (`/auth/logout`) |
| AUTH-BE-32 | Auth responses carry `Cache-Control: no-store`. The Google start and callback routes also carry `Referrer-Policy: no-referrer`. | Must | | `API-AUTH` |
| AUTH-BE-33 | At server startup, the AI service identity is created if missing, or updated to name "AI Service", role `service`, status `approved`, and service flag true. The startup step is guarded by a database advisory lock. It refuses to start if the service email belongs to a human account. | Must | Idempotent | `IDS` (`seedServiceAccount`), `IDX` |
| AUTH-BE-34 | At startup, any active AI actor mapping for a human user that points to an address other than the service identity is deactivated, and a new active mapping to the service identity is inserted. Old rows are not deleted. | Must | Historical rows kept | `IDS` |
| AUTH-BE-35 | A test-only sign-in route (`POST /api/__test/auth/session`) exists only when the environment is `test` and a non-empty test secret is set. Otherwise it is not mounted. When mounted, it requires the matching secret header, a test email in the `example.invalid` domain, an existing approved user that is not a service identity, and then stores that user's ID in the session. Success returns 201 `{ success: true }`. | Must (test only) | Not described in `replit.md`; see Q-07 | `APP`, `TESTAUTH` |

---

## 5. Business rules

- **AUTH-BR-01:** Only Google identities whose email is verified by Google are accepted. An unverified email is treated as a failed sign-in (`oauth_failed`).
- **AUTH-BR-02:** A person who signs in for the first time becomes a `user` with status `pending`. They cannot use the workspace until an administrator approves them. Their status is not changed by sign-in itself.
- **AUTH-BR-03:** An email in the administrator list (`ADMIN_EMAILS`, comma-separated, matched case-insensitively after trimming) becomes role `admin` with status `approved` at the first successful sign-in only. A block or demotion by an administrator stands (Q-01, decided).
- **AUTH-BR-04:** The AI service identity and any service identity cannot sign in interactively. This is checked before any user row is changed.
- **AUTH-BR-05:** Email addresses are compared and stored in lower case. A stored email that matches the service identity is treated as anonymous for the current-user lookup.
- **AUTH-BR-06:** Access to the workspace requires status `approved`. Pending and blocked users are denied by the approved guard and by the current-user `canAccess` value. Status is read fresh on every request, so a change takes effect on the next request.
- **AUTH-BR-07:** Admin-only routes require role `admin` in addition to approved status (the admin guard runs after the approved guard in the routes that use it).
- **AUTH-BR-08:** A sign-in attempt is valid for 10 minutes from its creation, inclusive of exactly 10 minutes, and only once. Any attempt older than 10 minutes, a mismatched state, or a missing attempt is refused.
- **AUTH-BR-09:** A session is valid for 7 days from its expiry being set. An expired session is treated as anonymous.
- **AUTH-BR-10:** Sign-in is available only when the Google client ID, Google client secret and session secret are all set. Any one missing means "not configured".
- **AUTH-BR-11:** Each user keeps at most one active AI actor mapping at a time. A new mapping is added at login only when none is active; old mapping rows are deactivated, not deleted.
- **AUTH-BR-12:** Sign-out from a cross-site origin is refused. Sign-out without any session is still reported as success.

---

## 6. Assumptions

- A-01: `artifacts/api-server/src/middlewares/authorization.ts` is used as a source for the guards and the current-user lookup, because the listed source files call these functions but do not define them. Added to the source list.
- A-02: `artifacts/api-server/src/app.ts` is used as a source for route mounting and the proxy trust setting, because they decide which paths exist and whether the secure-request check works behind a proxy.
- A-03: "Pending" and "blocked" are the only non-approved statuses; the database enum defines exactly `pending`, `approved` and `blocked`.
- A-04: The default AI service identity address is the one written in `CFG`. Its value is not repeated in this specification; see Q-02.
- A-05: The guards are defined here but applied in other areas' route files. Those routes are not re-specified here.
- A-06: The spec describes behaviour observed in the code. Behaviour observed only in tests (for example the test-only route) is included because it is mounted in code, and it is flagged in Q-07.

---

## 7. Open questions

- **Q-01 (code versus doc conflict):** `replit.md` says sign-out "destroys PostgreSQL session". The code marks the session row as expired (expiry set to the epoch) and does not delete it, because the runtime database role has no delete rights. The as-built behaviour is recorded in AUTH-BE-31. Confirm the wording is acceptable.
- **Q-02 (code versus doc, configuration):** `replit.md` says the AI service address defaults to "the service address specified in the product requirements (see `auth-config.ts`)". The code has a built-in default address. Confirm that the built-in default is intended for every environment, or that production must always set the service email explicitly.
- **Q-03 (code versus doc, administrator promotion):** `replit.md` says administrator-list addresses are "promoted to approved admins" at login and that other role and status values "remain unchanged". The code also sets status `approved` for such an address even when the stored status is `blocked`, so a blocked person on the list regains access at next sign-in. Confirm this is intended.
- **Q-04 (confirm safeguard):** `replit.md` says every previous service identity is denied interactive login. Sign-in refuses any service row (AUTH-BE-13), and the database helper used by the lookup also refuses service rows by flag and role (AUTH-BE-26). The lookup additionally matches the current service address. Confirm this layering is the intended way to satisfy the rule.
- **Q-05 (not in contract):** The Google start and callback routes (`/auth/google`, `/auth/google/callback`) are not in `lib/api-spec/openapi.yaml`, which lists only `/auth/status`, `/auth/me` and `/auth/logout`. Confirm that the Express routes are the intended contract for the two browser redirect routes.
- **Q-06 (not specified):** The session lifetime is 7 days from when expiry is set, and rolling renewal is not enabled (AUTH-BE-23). `replit.md` does not state an idle timeout or an absolute lifetime. Confirm whether activity should extend a session or whether an idle timeout is needed. Not implemented; not a requirement of the built system.
- **Q-07 (code not in docs):** The test-only sign-in route (AUTH-BE-35) is not described in `replit.md`. Confirm it is documented or intentionally undocumented, and that the test secret is never set in production.
- **Q-08 (behaviour to confirm):** A `blocked` error code exists in the login page's message table, but no server path redirects with `error=blocked`. A blocked user signs in normally and is sent to the blocked page by the frontend guard. Confirm whether the server should refuse blocked users at sign-in instead. Not implemented.
- **Q-09 (behaviour to confirm):** The callback saves the user row before the new session is created (AUTH-BE-15, AUTH-BE-19). If saving the session fails, the user row changes but the person is not signed in and sees `oauth_failed`. Confirm this is acceptable.
- **Q-10 (behaviour to confirm):** Behind a proxy, the "requires HTTPS" refusal (AUTH-BE-05) depends on the proxy trust setting in `APP` (value 1) and on the hosting proxy sending the forwarded protocol header. This was not verified against a running deployment.
- **Q-11 (not in scope of this area):** `replit.md` says "Admins cannot block or demote themselves". This rule is in the admin area and is not specified here.
