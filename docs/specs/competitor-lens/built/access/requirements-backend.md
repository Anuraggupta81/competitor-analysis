# Access states and user administration – Backend Requirements (as built)

Status: AS-BUILT. This file describes what the code does today. It does not propose changes. Where the code and `replit.md` disagree, the difference is recorded under Open questions and not resolved here.

## 1. Summary

Competitor Lens admits people to the workspace through an access state held in the backend `users` table. Every new human account starts as **pending** and cannot use the workspace until an administrator approves it. An administrator can also **block** an account, and can grant or remove the **admin** role. The API checks the current account row on every request, so a change takes effect on the next request without a new sign-in. Administrators cannot block, pause, or demote their own account. The AI service identity is a read-only `service` account that cannot sign in.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Marketer (human user) | Sign in with Google and use the workspace once approved | Sees a waiting or blocked state until an administrator acts |
| Administrator | Approve, block, and change roles for members; see all members | Admin status comes from the admin email list at sign-in, or from another administrator |
| AI service identity | Attributed actor for AI work | Fixed `service` account; never signs in; read-only in user administration |
| Anonymous visitor | Reach a protected endpoint | Receives "Sign in required." |

## 3. Scope

**In scope (this file):**
- How a Google sign-in creates, promotes, or refuses a `users` record.
- The startup seed for the service identity.
- The access guards that decide whether a request is signed in, approved, or an administrator.
- The current-user status endpoint, as it reports access state.
- The user list and user change endpoints under the admin area.
- Business rules for self-protection, the service account, and value limits.
- Database rules on the `users` table that enforce access.

**Out of scope (this file):**
- Google OAuth mechanics (state, PKCE, nonce, token exchange) except where they decide the access state.
- Sign-in page behaviour (`login.tsx`) and the frontend screens; see `requirements-frontend.md`.
- Comparison, settings, AI activity, vendor failure, and report endpoints. Only the access guards they use are in scope.
- The AI actor mapping lifecycle, other than showing the active AI email on the user list.

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| ACC-BE-01 | When a human signs in with Google for the first time, the system creates an account with the email stored in lower case, role `user`, and status `pending`. | Must | Defaults come from the table definition. Name, avatar, and last sign-in time are stored. | `lib/db/src/schema/users.ts`; `artifacts/api-server/src/lib/identities.ts` (`recordGoogleLogin`); `artifacts/api-server/src/routes/auth.ts` (callback) |
| ACC-BE-02 | At each successful Google sign-in, an email that appears in the admin email list is set to role `admin` and status `approved`. | Must | Match ignores letter case and surrounding spaces in the list. Applies whatever the account's previous status was. See ACC-BR-04 and Q-01. | `artifacts/api-server/src/lib/auth-config.ts` (`isAdminEmail`); `artifacts/api-server/src/lib/identities.ts` |
| ACC-BE-03 | At a successful sign-in by an account not in the admin email list, the existing role and status are left unchanged. Name, avatar, email, and last sign-in time are refreshed. | Must | | `artifacts/api-server/src/lib/identities.ts` |
| ACC-BE-04 | A sign-in is refused when the Google email is the AI service address or belongs to a service account. No session is started and the person is returned to the sign-in page with the reason `service_account`. | Must | | `artifacts/api-server/src/lib/identities.ts`; `artifacts/api-server/src/routes/auth.ts` |
| ACC-BE-05 | A sign-in is refused with reason `email_conflict` when the Google email matches an existing account that is linked to a different Google identity. The existing account is not changed. | Must | | `artifacts/api-server/src/lib/identities.ts` |
| ACC-BE-06 | At startup, the system ensures one approved service account exists for the configured AI service address, with role `service` and the service flag set. It does not create a Google identity for it. Repeat starts change nothing further. | Must | The default address is defined in code; see Assumptions A-05. | `artifacts/api-server/src/lib/identities.ts` (`seedServiceAccount`); `artifacts/api-server/src/lib/auth-config.ts` |
| ACC-BE-07 | At startup, if the AI service address already belongs to a human account, startup is refused with a message that the address conflicts with a human account. The human account is not converted. | Must | | `artifacts/api-server/src/lib/identities.ts` |
| ACC-BE-08 | The session holds only the signed-in user's ID. For each guarded request, the system reads the current account row. If there is no session, or the session belongs to the service address, the request is treated as not signed in and refused with "Sign in required." (401). | Must | A database context error during the read is also treated as not signed in. | `artifacts/api-server/src/middlewares/authorization.ts` (`getSessionUser`, `requireSignedIn`) |
| ACC-BE-09 | The approved-user guard refuses a signed-in account whose status is `pending` with the reason `pending`, and one whose status is `blocked` with the reason `blocked` (both 403). | Must | Applied to the admin routes in `admin.ts`. Its use on other routes is outside this file. | `artifacts/api-server/src/middlewares/authorization.ts` (`requireApprovedUser`); `artifacts/api-server/src/routes/admin.ts` (line 22) |
| ACC-BE-10 | The admin guard refuses an approved account whose role is not `admin` with "Administrator access required." (403). | Must | The admin guard runs after the sign-in and approved-user guards on every `/admin` route. | `artifacts/api-server/src/middlewares/authorization.ts` (`requireAdmin`); `artifacts/api-server/src/routes/admin.ts` |
| ACC-BE-11 | The current-user status endpoint returns the profile, role, status, and a `canAccess` flag that is true only when status is `approved`. It also returns a message for each state (see ACC-AC-F-020 to ACC-AC-F-023). | Must | Anonymous visitors receive no user and `canAccess` false. | `artifacts/api-server/src/routes/auth.ts` (`/me`); `lib/api-spec/openapi.yaml` (`CurrentSession`, `User`) |
| ACC-BE-12 | The user list returns every account, with ID, email, name, avatar, role, status, service flag, created time, last sign-in time, and the email of the active AI actor mapping (or none). Results are ordered by created time, newest first, then by ID. The list is not paged. | Must | Endpoint `GET /api/admin/users`. | `artifacts/api-server/src/routes/admin.ts` (`listAdminUsers`); `lib/api-spec/openapi.yaml` (`/admin/users`, `AdminUser`, `AdminUsersResponse`) |
| ACC-BE-13 | The user change endpoint accepts a role (`admin` or `user`) and/or a status (`pending`, `approved`, or `blocked`) for one user, applies them, and returns the updated record. It can be applied to accounts in any current status. | Must | Endpoint `PATCH /api/admin/users/{userId}`. Both fields may be sent together. | `artifacts/api-server/src/routes/admin.ts` (`updateAdminUser`); `lib/api-spec/openapi.yaml` (`/admin/users/{userId}`, `AdminUserUpdate`) |
| ACC-BE-14 | A change is refused with "Choose an access change." (400) when neither role nor status is sent. A change is refused with "Invalid user action." (400) when the user ID is not a positive whole number, or when the body contains a value outside the allowed list. | Must | Checks run before any lookup. | `artifacts/api-server/src/routes/admin.ts` (lines 77–85) |
| ACC-BE-15 | An administrator cannot set their own role to `user`, or their own status to `blocked` or `pending`. Such a request is refused with "You cannot demote or block your own administrator account." (403) and nothing changes. Setting their own role to `admin` or status to `approved` is allowed. | Must | Checked before the user lookup. See ACC-BR-05. | `artifacts/api-server/src/routes/admin.ts` (lines 86–88); `lib/db/src/schema/users.ts` (`users_admin_update`) |
| ACC-BE-16 | A change to a service account is refused with "The service account is read-only." (403) and nothing changes. A change to an ID that does not exist is refused with "User not found." (404). | Must | Service accounts are identified by the service flag or the `service` role. | `artifacts/api-server/src/routes/admin.ts` (lines 89–112) |
| ACC-BE-17 | When saving a change fails, the system returns "The user change could not be saved." (500). The failure is logged without user details. | Must | | `artifacts/api-server/src/routes/admin.ts` (catch block) |
| ACC-BE-18 | The `users` table stores email uniquely regardless of letter case, stores Google identity uniquely, and requires that the `service` role and the service flag agree. Role values are `admin`, `user`, `service`; status values are `pending`, `approved`, `blocked`. | Must | Enforced by the table definition. | `lib/db/src/schema/users.ts` |
| ACC-BE-19 | The database rules for updating `users` allow an administrator to change rows other than service rows. They refuse assigning the `service` role, refuse an administrator demoting or blocking their own row, and refuse changes to service rows. | Must | Database-level backstop for ACC-BE-15 and ACC-BE-16. The database rule does not refuse setting one's own status to `pending`; see Q-02. | `lib/db/src/schema/users.ts` (`users_admin_update`, `users_google_callback_update`) |
| ACC-BE-20 | The database rules for reading `users` return a row only to the account itself, to an administrator, or during the sign-in callback. | Must | | `lib/db/src/schema/users.ts` (`users_context_read`) |
| ACC-BE-21 | Access is not copied into the session. A role or status change applies to the next guarded request without requiring the user to sign in again. | Must | | `artifacts/api-server/src/middlewares/authorization.ts` (comment and `getSessionUser`) |

## 5. Business rules

- **ACC-BR-01:** Every new human account starts with status `pending` and role `user`. Nothing grants access without an administrator's action or the admin email list.
- **ACC-BR-02:** Only an account with status `approved` passes the approved-user guard. A `pending` account is directed to the waiting state and a `blocked` account to the blocked state. Admin status does not bypass this.
- **ACC-BR-03:** The admin area requires the admin role and an approved status, in that order. A `pending` account with role `admin` is still refused and does not gain admin access until approved.
- **ACC-BR-04:** A sign-in by an email in the admin email list sets role `admin` and status `approved` at every successful sign-in, including when the account was previously `pending` or `blocked`. See Q-01.
- **ACC-BR-05:** An administrator cannot block, set `pending`, or demote their own account. This is enforced in the API (ACC-BE-15) and in the database rules (ACC-BE-19).
- **ACC-BR-06:** Allowed change values are: role `admin` or `user`; status `pending`, `approved`, or `blocked`. Role `service` cannot be assigned through a change. A change must contain at least one of role or status.
- **ACC-BR-07:** The service account is read-only in user administration, cannot sign in, and is always `approved` with role `service` after startup.
- **ACC-BR-08:** Access changes apply on the next guarded request (ACC-BE-21).
- **ACC-BR-09:** Email is unique regardless of letter case; sign-in email is lower-cased before matching.

## 6. Assumptions

- **A-01:** Every requirement describes behaviour already built, so every priority is "Must". No "Should" or "Could" items were inferred.
- **A-02:** "Approved", "pending", and "blocked" are the three account states. This document does not describe any other state, such as deletion or rejection.
- **A-03:** The "admin area" means the `/admin` page and the `/api/admin` routes in `admin.ts`. Other admin-only pages are not part of this file.
- **A-04:** Messages quoted in this file are the exact strings in the code.
- **A-05:** The default AI service address is a fallback value defined in `auth-config.ts`. Its value is not reproduced in this spec. `replit.md` says the default is the address "specified in the product requirements"; the code holds it directly. This is noted as a documentation point, not a behaviour conflict.
- **A-06:** Sign-in reasons (`service_account`, `email_conflict`) are carried back to the sign-in page as a query value. How the sign-in page displays them is outside this file.

## 7. Open questions

- **Q-01 (code vs `replit.md`, possible conflict):** `replit.md` says admin-listed emails are promoted "at each successful Google login" and that existing role and status "otherwise remain unchanged". The code therefore lets a listed admin email that an administrator blocked or demoted regain approved admin status at its next sign-in (ACC-BE-02, ACC-BR-04). Which behaviour is intended, and should a listed admin be blockable at all?
- **Q-02 (code vs code):** The API refuses an administrator setting their own status to `pending` (ACC-BE-15). The database rule forbids only self-blocking and self-demotion, so a direct database change could set one's own status to `pending`. Should the database rule match the API?
- **Q-03:** No check stops the last administrator being demoted. An administrator cannot demote themselves, but two administrators demoting each other at the same time would both succeed. Is a minimum-admin rule needed?
- **Q-04:** There is no rejection action. The only way to refuse a request is to block the account, and a blocked account can be returned to `pending` through the API (ACC-BE-13), but the screens do not offer that. Should the screens offer it, or is the API option unintended?
- **Q-05:** Access changes do not record who made them or when. The AI activity log is append-only, but no equivalent record exists for access changes. Is an audit record for membership changes wanted?
- **Q-06:** The user list is not paged and not filtered. How many accounts are expected, and is paging needed?
- **Q-07:** The change endpoint returns a specific refusal message for self-protection, but the screens show only a generic failure message. Should the screens show the server's reason? (Also in `requirements-frontend.md`.)
- **Q-08:** `replit.md` describes the AI service address default as "specified in the product requirements". The code holds a fallback address in `auth-config.ts`. Confirm which source is authoritative, so the documentation can be corrected.
- **Q-09:** The approved-user guard is applied on the admin routes here. Confirm it is also applied on every other route that needs an approved account; that is outside this file.
