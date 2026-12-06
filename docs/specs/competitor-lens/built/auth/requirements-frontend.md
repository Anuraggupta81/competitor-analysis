# Auth (Google sign-in and sessions) – Frontend Requirements (as built)

Status: AS-BUILT. This document describes what the current screens do. It does not propose changes. Backend behaviour that the screens depend on is in `requirements-backend.md` (AUTH-BE-xx) and is referenced, not repeated.

Source-file key used in the Source column:
- `LOGIN` = `artifacts/competitor-lens/src/pages/login.tsx`
- `GATE` = `artifacts/competitor-lens/src/components/auth-gate.tsx`
- `MAIN` = `artifacts/competitor-lens/src/main.tsx`
- `APPTSX` = `artifacts/competitor-lens/src/App.tsx`
- `PAGEMETA` = `artifacts/competitor-lens/src/lib/page-meta.ts`
- `BRAND` = `artifacts/competitor-lens/src/components/brand.tsx`
- `DASH` = `artifacts/competitor-lens/src/pages/dashboard.tsx`
- `ASP` = `artifacts/competitor-lens/src/components/access-status-page.tsx`
- `ADMINP` = `artifacts/competitor-lens/src/pages/admin.tsx`
- `PENDP` / `BLOCKP` = `artifacts/competitor-lens/src/pages/pending.tsx` / `artifacts/competitor-lens/src/pages/blocked.tsx`
- `OAS` = `lib/api-spec/openapi.yaml`

---

## 1. Summary

The frontend shows a Google sign-in page at `/login`, decides which screen a visitor may see based on the current-user answer from the backend, and offers sign-out. The sign-in page checks whether sign-in is configured every 15 seconds, shows a friendly message when it is not, and maps the error codes that come back from the sign-in callback to specific messages. Protected screens (the workspace at `/`, the access-state pages `/pending` and `/blocked`, and the administrator page `/admin`) are wrapped by an access gate that redirects people to the screen that matches their status and shows a loading or error state while the check runs.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Visitor (not signed in) | Find the sign-in button and understand what sign-in gives access to | Lands on `/login` |
| Pending user | Be told that approval is needed and not see the workspace | Routed to `/pending` |
| Blocked user | Be told that access is blocked | Routed to `/blocked` |
| Approved user | Reach the workspace and sign out | Routed to `/` |
| Administrator | Reach `/admin` | Non-admins are sent to `/` |

## 3. Scope

**In scope:**
- The sign-in page (`/login`): layout, content, the sign-in button, the not-configured notice, the sign-in error banner.
- The access gate behaviour for `/`, `/pending`, `/blocked` and `/admin`, including loading and error views.
- Sign-out controls that already exist on the dashboard and on the access-state page, and what they show.

**Out of scope:**
- The content and layout of the workspace dashboard, the administrator workspace, and the access-state page body (except the sign-out control).
- The unknown-route page.
- Error boundary behaviour for crashes in other screens.
- Visual design tokens and the full brand system; only the parts needed to describe sign-in are listed.

---

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| AUTH-FE-01 | The sign-in page is available at `/login` and sets the browser title to "Sign in — Competitor Lens" with the description "Sign in to Competitor Lens with Google. Workspace access requires administrator approval." | Must | | `LOGIN`, `PAGEMETA`, `APPTSX` |
| AUTH-FE-02 | The sign-in page shows a two-column layout on wide screens: a dark identity panel on the left and the sign-in column on the right. On narrow screens, only the sign-in column is shown, with the brand mark above the heading. | Must | Wide breakpoint is the Tailwind `lg` width (1024px) | `LOGIN` |
| AUTH-FE-03 | The identity panel shows the brand mark, the label "Market research workspace", the headline "See the market as it is, not as the pitch decks say.", a short description ("A quiet place for marketers to study software competitors with clarity. Workspace access is approved by an administrator."), and the footer "Secure access · market intelligence". It is hidden on narrow screens. | Should | Marketing copy as in code | `LOGIN` |
| AUTH-FE-04 | The sign-in column shows the heading "Welcome back", the line "Use your Google account to access your workspace.", the primary button "Sign in with Google" with the Google mark, and a footer note "New accounts wait for administrator approval before they can use the workspace. Service accounts are not accepted." | Must | | `LOGIN` |
| AUTH-FE-05 | The sign-in page reads the sign-in status from the backend on open and again every 15 seconds. | Must | Source endpoint `/api/auth/status` (AUTH-BE-01) | `LOGIN`, `OAS` |
| AUTH-FE-06 | While the sign-in status is loading, the page shows a grey placeholder bar in place of the button. | Must | Testable as a loading state | `LOGIN` |
| AUTH-FE-07 | If the sign-in status cannot be fetched, the page shows an error block titled "Could not reach Competitor Lens", with the detail "We could not check sign-in availability. Check your connection and retry." and a "Try again" button. While retrying, the button reads "Retrying" and is disabled. | Must | Uses the shared error block | `LOGIN`, `BRAND` (`QueryError`) |
| AUTH-FE-08 | When sign-in is not configured, the sign-in button is disabled and a notice appears below it: title "Google sign-in is not configured yet", text "An administrator needs to finish setup. This page checks again every 15 seconds." | Must | Notice has the identifier `status-not-configured` for tests only | `LOGIN` |
| AUTH-FE-09 | When sign-in is configured, the button is enabled. Selecting it sets the page to a navigating state: the button text becomes "Opening Google" and the button is disabled. Then the browser goes to the sign-in start address. | Must | | `LOGIN` |
| AUTH-FE-10 | Sign-in opens in the top-level browser window, not inside a frame. If the page is inside a frame and the top window can be changed, the top window is navigated; if it cannot (cross-origin), a new tab is opened with no opener. | Must | Google's sign-in cannot render inside a frame | `PAGEMETA` (`goToLogin`) |
| AUTH-FE-11 | The sign-in page reads a `error` query value from the address and, when present, shows a red error banner with role "alert" above the button. The banner messages are listed in the table in Section 5 (business rules, AUTH-FE-BR-01). Unknown values show "Sign-in failed" with "Something went wrong while signing you in. Please try again." | Must | Banner id `status-login-error` for tests only | `LOGIN` |
| AUTH-FE-12 | If the visitor already has a signed-in user on the sign-in page (any status), the page moves them to `/`. The access gate then decides the next screen. | Must | | `LOGIN` |
| AUTH-FE-13 | The workspace (`/`) is wrapped by the access gate in approved mode. The access-state pages `/pending` and `/blocked` are wrapped in pending and blocked modes. `/admin` is wrapped in admin mode. | Must | | `APPTSX`, `GATE`, `ADMINP`, `PENDP`, `BLOCKP` |
| AUTH-FE-14 | The access gate decides the destination from the current-user answer: no user goes to `/login`; a blocked user goes to `/blocked`; a pending user goes to `/pending`; an approved user on `/pending` or `/blocked` goes to `/`; a non-admin on `/admin` goes to `/`. Redirects replace the history entry. | Must | Behaviour at each route | `GATE` |
| AUTH-FE-15 | While the current-user check is loading, or while the visitor is not yet allowed to see the requested screen, the gate shows a loading skeleton (a placeholder layout with grey bars). Children are not shown. | Must | Loading view identifier `status-auth-loading` for tests only | `GATE` |
| AUTH-FE-16 | If the current-user check fails, the gate shows the brand mark and an error block titled "We couldn't confirm your access", detail "Your session could not be checked. Retry to continue securely.", and a "Try again" button. The protected screen is not shown. | Must | | `GATE`, `BRAND` |
| AUTH-FE-17 | An approved user with the required role sees the protected screen. The gate shows the screen only when the user is approved and can access the workspace; the pending screen only for a pending user; the blocked screen only for a blocked user; the admin screen only for an approved admin. | Must | | `GATE` |
| AUTH-FE-18 | The dashboard has a sign-out control. On success, the app clears its cached data and moves to `/login` replacing the history entry. The dashboard sign-out has no error message in the code. | Must | See Q-03 | `DASH` |
| AUTH-FE-19 | The access-state page has a "Sign out" control. While the sign-out request is running, the label reads "Signing out" and the control is disabled. On success it behaves as in AUTH-FE-18. On failure it shows a toast titled "Sign-out failed" with the description "Please try again." | Must | Page body is out of scope | `ASP` |
| AUTH-FE-20 | The two sign-out requests (dashboard and access-state page) send the browser's credentials with the request. The sign-in status and current-user requests use the generated client defaults; no credential option is set in the sign-in page code. | Must | | `DASH`, `ASP`, `LOGIN` |

---

## 5. Business rules

- **AUTH-FE-BR-01 (error banner messages):** The sign-in page maps the callback error codes to these messages. The title and body are shown exactly as written.

| Code | Title | Body |
|---|---|---|
| `not_configured` | Sign-in unavailable | Google sign-in is not configured yet. Please try again once an administrator has finished setup. |
| `service_account` | Service accounts cannot sign in | This Google identity is a service account. Competitor Lens only accepts sign-in from a person's own Google account. |
| `blocked` | Access has been blocked | This account has been blocked from Competitor Lens. Contact your administrator if you believe this is a mistake. |
| `oauth_failed` | Google sign-in did not complete | We could not finish signing you in with Google. Please try again. |
| `invalid_state` | Sign-in session expired | The sign-in request expired or was opened in another tab. Start again from this page. |
| `email_conflict` | Email already linked | This email is already associated with a different Google identity. Contact your administrator to resolve it. |
| any other value | Sign-in failed | Something went wrong while signing you in. Please try again. |

- **AUTH-FE-BR-02:** The `blocked` message is reachable only if a link carries it; the backend does not send it (see Q-02 in the backend file).
- **AUTH-FE-BR-03:** The sign-in button is disabled whenever sign-in is not configured or a sign-in is already starting. It is not disabled for an error banner.
- **AUTH-FE-BR-04:** Routing decisions use the current-user answer only; the access gate does not cache its own decision outside the shared data cache.

---

## 6. Assumptions

- A-01: "Loading" and "error" states for the sign-in status and the access gate are the only load-time states; no empty state exists for these screens because a visitor always has either a user or none.
- A-02: The access-state page body, the workspace, and the administrator workspace are specified in their own areas. This file specifies only the gate around them and the sign-out controls.
- A-03: The visual description (colours, animation delays, shimmer) is not part of the requirements. Only layout breakpoints, text, and states are listed.
- A-04: The sign-in page's copy comes from the code as built. It is not checked against a designer's copy.
- A-05: "Keyboard and accessibility" requirements are limited to what the code provides (native button, role "alert" on the banner, labelled heading structure). Focus-ring design is not stated in the code and is not required here.

---

## 7. Open questions

- **Q-01 (not stated in code or docs):** Should the sign-in page show a message for an account that is pending or blocked when it returns to `/login`? The gate redirects those people to their status pages instead. The as-built behaviour is recorded in AUTH-FE-12 and AUTH-FE-14.
- **Q-02 (see backend Q-08):** The `blocked` banner text exists, but no server path sends the `blocked` code. Confirm whether the banner should stay.
- **Q-03 (behaviour to confirm):** The dashboard sign-out has no error handler. The access-state page shows "Sign-out failed". Confirm whether the dashboard should show the same toast.
- **Q-04 (behaviour to confirm):** The sign-in status is re-checked every 15 seconds only while the sign-in page is open. The current-user check has no timer; the shared query client refetches on window focus (`APPTSX`). Confirm that focus-based refresh is enough for the gate.
- **Q-05 (not specified):** The sign-in page has no explicit focus-visible requirement. Confirm the design system provides visible focus for the button.
