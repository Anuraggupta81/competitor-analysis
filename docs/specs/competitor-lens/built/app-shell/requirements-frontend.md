# App Shell (Frontend) – As-Built Requirements

Status: AS-BUILT. Describes the behaviour of the code as it exists today. Nothing here is a proposed change. Items the code does not do, or where the code and other documents disagree, are listed under section 8.

Repository root for all source paths: the project root. Paths below are relative to it.

## 1. Summary

The app shell is the outer frontend layer of Competitor Lens. It decides which page is shown for each address, sets the browser tab title and description for each page, catches rendering crashes so the whole app does not go blank, shows a not-found page for unknown addresses, and provides the one notification channel (toasts) that the other pages use to report results and errors. It also defines the frontend accessibility checks and lint rules that the project runs. The shell is part of the React/Vite/TypeScript frontend in `artifacts/competitor-lens`. The backend health route and request logging that the frontend relies on are specified separately in `requirements-backend.md`.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Signed-out visitor | Reach the sign-in page from any address and see a clear page when an address does not exist | Routed to sign-in by the access gate (APP-FE-03) |
| Pending user | Be shown the awaiting-approval page and not the workspace | Routing only; page content is out of scope |
| Blocked user | Be shown the access-paused page and not the workspace | Routing only; page content is out of scope |
| Approved user | Move between pages, see feedback for actions, and recover from a crash without reloading the browser | Dashboard content is out of scope |
| Admin | Reach the admin workspace; non-admins are sent away from it | Admin content is out of scope |
| Marketer reading the browser tab or a shared link | See the product name and a page-specific title | APP-FE-09 to APP-FE-11 |
| Developer | Run accessibility scans and lint before release, and read caught errors in the browser console | APP-FE-15, APP-FE-19, APP-FE-26, APP-FE-27 |

## 3. Scope

**In scope**
- The route table and the redirects that the shell and access gate perform (routing only).
- The base address the app is served under.
- Browser tab title, description, and sharing tags for each page.
- The not-found page.
- The error boundary and its fallback screen.
- The toast notification system: placement, limits, content, dismissal, and the wording of the toasts coded in the reviewed files.
- Shared query-client defaults (retry and refetch on focus).
- Accessibility checks: the automated accessibility scans in `a11y-screens.test.tsx`, and the accessibility lint rules.

**Out of scope**
- The content, layout, and behaviour of the Sign-in, Pending, Blocked, Dashboard, and Admin pages. They have their own specs. This spec only covers how the shell reaches them and what it reports around them.
- The internal logic of the access gate beyond the redirects and states it shows (`artifacts/competitor-lens/src/components/auth-gate.tsx` is not in the reviewed source set; behaviour is recorded from observation of the code and marked in section 7).
- Backend API behaviour other than the health route, request logging, and the error response shape the frontend reads (see `requirements-backend.md`).
- Hosting configuration that serves the app for direct links (see Q-13).
- Test-only authentication routes on the backend.

### Screens and states in this area

| Screen ID | Name | Purpose | Requirements covered |
|---|---|---|---|
| SCR-APP-01 | Page not found | Shown for any address with no matching page | APP-FE-12, APP-FE-13, APP-FE-14 |
| SCR-APP-02 | Something went wrong | Shown in place of a page that crashed | APP-FE-15, APP-FE-16, APP-FE-17, APP-FE-18, APP-FE-19 |
| SCR-APP-03 | Notifications (toasts) | Short feedback messages shown over any page | APP-FE-20, APP-FE-21, APP-FE-22, APP-FE-23, APP-FE-24 |
| SCR-APP-04 | Access check (loading and failure) | Shown while the signed-in status is checked, and when the check fails | APP-FE-03, APP-FE-04, APP-FE-05, APP-FE-06, APP-FE-07, APP-FE-08 |
| SCR-APP-05 | Browser tab and sharing details | Page title, description, and sharing tags | APP-FE-09, APP-FE-10, APP-FE-11 |
| SCR-APP-06 | Shell-wide data behaviour and automated checks | Data refresh and retry for all pages, plus the scans and lint the project runs (the checks are not user screens) | APP-FE-25, APP-FE-26, APP-FE-27 |

The states in each screen are: SCR-APP-01 (default only); SCR-APP-02 (error shown, error cleared by Try again or navigation); SCR-APP-03 (none, one, or one with action); SCR-APP-04 (loading, failure, retrying, allowed); SCR-APP-05 (set by a page, or the default set by the document).

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| APP-FE-01 | The app recognises these addresses: sign-in (`/login`), pending approval (`/pending`), blocked (`/blocked`), admin (`/admin`), and the root address (`/`, the analysis workspace). Any other address is handled by the not-found page. | Must | Matching is exact per route, in this order | `artifacts/competitor-lens/src/App.tsx` |
| APP-FE-02 | Addresses are resolved relative to the base address the app is built for. A trailing slash is removed from that base before use. | Must | Base comes from the build's public base setting | `artifacts/competitor-lens/src/App.tsx` |
| APP-FE-03 | The root address requires approved access. A visitor who is not signed in is moved to the sign-in address. The move replaces the current entry in browser history. | Must | Redirect is done by the access gate | `artifacts/competitor-lens/src/App.tsx`, `artifacts/competitor-lens/src/components/auth-gate.tsx` |
| APP-FE-04 | A signed-in user whose status is pending is moved to `/pending` from the root address and from any page that requires approval. A signed-in user whose status is blocked is moved to `/blocked` in the same way. | Must | Replace-style move, no history entry | `artifacts/competitor-lens/src/components/auth-gate.tsx` |
| APP-FE-05 | A signed-in approved user who opens the pending or blocked page is moved to `/`. | Must | | `artifacts/competitor-lens/src/components/auth-gate.tsx`, `artifacts/competitor-lens/src/pages/pending.tsx`, `artifacts/competitor-lens/src/pages/blocked.tsx` |
| APP-FE-06 | The admin address requires the admin role. A signed-in approved user without the admin role is moved to `/`. A visitor who is not signed in is moved to the sign-in address. The admin address does not check access in the route table itself; the page checks it. | Must | Route table has no gate on `/admin`; the page wraps itself in the gate | `artifacts/competitor-lens/src/App.tsx`, `artifacts/competitor-lens/src/pages/admin.tsx`, `artifacts/competitor-lens/src/components/auth-gate.tsx` |
| APP-FE-07 | While the signed-in status is being checked, the shell shows a loading placeholder (grey shimmer blocks in the page layout) instead of any page content. | Should | Placeholder has no text | `artifacts/competitor-lens/src/components/auth-gate.tsx` |
| APP-FE-08 | If the status check fails, the shell shows the heading "We couldn't confirm your access", the detail "Your session could not be checked. Retry to continue securely.", and a "Try again" button. While the retry is running the button reads "Retrying" and is disabled. The retry re-runs the status check. | Must | Uses the shared error panel | `artifacts/competitor-lens/src/components/auth-gate.tsx`, `artifacts/competitor-lens/src/components/brand.tsx` |
| APP-FE-09 | The login, dashboard, and admin pages set the browser tab title and description when they open. Titles are: "Sign in — Competitor Lens", "Dashboard — Competitor Lens", "Administration — Competitor Lens". | Should | Separator is an em dash | `artifacts/competitor-lens/src/lib/page-meta.ts`, `artifacts/competitor-lens/src/pages/login.tsx`, `artifacts/competitor-lens/src/pages/dashboard.tsx`, `artifacts/competitor-lens/src/pages/admin.tsx` |
| APP-FE-10 | Page title and description are not reset when the user leaves a page. The values from the last page that set them stay until another page sets new ones. Pages that set nothing (pending, blocked, not-found) keep the previous page's values. | Should | As built; see Q-02 | `artifacts/competitor-lens/src/lib/page-meta.ts` |
| APP-FE-11 | The page HTML carries default values: title "Competitor Lens", the description "A focused competitor research workspace for marketers who want clarity about software markets. Access by invitation and approval.", matching Open Graph and Twitter title and description, a robots "index, follow" tag, and a site icon. The page-level helper also writes the same description and title into the Open Graph and Twitter tags. | Should | | `artifacts/competitor-lens/index.html`, `artifacts/competitor-lens/src/lib/page-meta.ts` |
| APP-FE-12 | Any address that does not match a route in APP-FE-01 shows the not-found page. | Must | The not-found page is the last route | `artifacts/competitor-lens/src/App.tsx`, `artifacts/competitor-lens/src/pages/not-found.tsx` |
| APP-FE-13 | The not-found page shows a warning icon, the heading "404 Page Not Found", and the line "Did you forget to add the page to the router?". The content sits in a white card centred on a light grey page. | Must | Line of text is developer wording; see Q-01 | `artifacts/competitor-lens/src/pages/not-found.tsx` |
| APP-FE-14 | The not-found page has no link, button, or other action. The user can only use the browser's back control or the address bar. | Should | As built; see Q-03 | `artifacts/competitor-lens/src/pages/not-found.tsx` |
| APP-FE-15 | Two error boundaries protect the app. One wraps the whole app at start-up. A second wraps all routed pages inside the shared providers. If a page crashes, the routed boundary replaces the page with the fallback screen and the shared providers keep running. | Must | | `artifacts/competitor-lens/src/main.tsx`, `artifacts/competitor-lens/src/App.tsx`, `artifacts/competitor-lens/src/components/error-boundary.tsx` |
| APP-FE-16 | The fallback screen shows the heading "Something went wrong", the text "This part of the app hit an error. The rest of the app is still running.", and a "Try again" button. Try again clears the error and renders the page again. If the page fails again, the fallback returns. | Must | | `artifacts/competitor-lens/src/components/error-boundary.tsx` |
| APP-FE-17 | The fallback screen shows the technical error message only in development builds. Released builds show no technical detail. | Must | The code comment states the reason: messages can carry API responses and other internals | `artifacts/competitor-lens/src/components/error-boundary.tsx` |
| APP-FE-18 | When the user moves to a different address, the fallback clears automatically and the new page is shown. | Must | Address change is the reset key | `artifacts/competitor-lens/src/App.tsx`, `artifacts/competitor-lens/src/components/error-boundary.tsx` |
| APP-FE-19 | Caught errors are written to the browser console together with the component trail. The code sends no error to any external reporting service. | Should | Both the boundary and the root render option log; see Q-08 | `artifacts/competitor-lens/src/components/error-boundary.tsx`, `artifacts/competitor-lens/src/main.tsx` |
| APP-FE-20 | One notification area serves the whole app. It is placed at the top of the screen on narrow screens and at the bottom right on wider screens, with a maximum width of 420 pixels on medium and larger screens. | Must | Placement is fixed; it is not per page | `artifacts/competitor-lens/src/App.tsx`, `artifacts/competitor-lens/src/components/ui/toaster.tsx`, `artifacts/competitor-lens/src/components/ui/toast.tsx` |
| APP-FE-21 | At most one notification is held at a time. A new notification replaces the one showing; the replaced one is removed without a close step. | Must | Limit is 1; see Q-06 | `artifacts/competitor-lens/src/hooks/use-toast.ts` |
| APP-FE-22 | Each notification shows an optional bold title and an optional description, and has a close control with an X icon. The notification can be dismissed by the close control or by a swipe, as provided by the notification library. | Must | Close control has no text label; see Q-04 | `artifacts/competitor-lens/src/components/ui/toast.tsx`, `artifacts/competitor-lens/src/components/ui/toaster.tsx` |
| APP-FE-23 | A notification leaves the screen after the notification library's default display time, because the code does not set one. Dismissed notifications are removed from the shell's memory after a long delay (about 16 minutes). | Should | See A-01 and Q-05 | `artifacts/competitor-lens/src/hooks/use-toast.ts`, `artifacts/competitor-lens/src/components/ui/toast.tsx` |
| APP-FE-24 | Feedback notifications use the wording listed in section 4.1. Each message is shown for the action that triggered it; the wording is fixed in code and is not translated. | Must | Triggers are on other pages; wording is owned here | `artifacts/competitor-lens/src/pages/dashboard.tsx`, `artifacts/competitor-lens/src/pages/admin.tsx`, `artifacts/competitor-lens/src/components/access-status-page.tsx` |
| APP-FE-25 | Shared data requests are retried once if they fail, and data is refetched when the browser window regains focus. | Should | Query-client defaults | `artifacts/competitor-lens/src/App.tsx` |
| APP-FE-26 | The project runs automated accessibility scans (axe-core, rules for WCAG 2.0 A and AA, WCAG 2.1 AA, and WCAG 2.2 AA) on the dashboard screen and on the admin settings and admin users views. Each scan must return zero violations. | Should | The scan covers only these three views; see Q-11 | `artifacts/competitor-lens/src/pages/a11y-screens.test.tsx` |
| APP-FE-27 | The frontend lint check runs accessibility and React hook rules on all source files and fails on any warning. | Should | Lint runs on the source folder with zero warnings allowed | `artifacts/competitor-lens/eslint.config.js`, `artifacts/competitor-lens/package.json` |

### 4.1 Feedback notification wording (as coded)

These are the notifications the reviewed files produce. The title is shown in bold, the description below it.

| Trigger | Title | Description |
|---|---|---|
| Comparison finished successfully (dashboard) | Analysis complete | Your comparison results are ready. |
| Comparison finished with a failure (dashboard) | Analysis failed | The error text from the run, or "The comparison could not be completed." when there is none |
| Comparison input rejected before sending (dashboard) | Check your research input | The validation message for the input |
| Comparison limit reached before sending, for a non-admin (dashboard) | Daily limit reached | Your available comparisons reset with the daily allowance. |
| Comparison accepted (dashboard) | Analysis started | We’re gathering evidence for your comparison. |
| Comparison refused by the server with the limit status (dashboard) | Daily limit reached | The server's error text, or "You have reached your comparison limit for the past 24 hours." |
| Comparison refused by the server for another reason (dashboard) | Analysis could not start | The server's error text, else the error message, else "Please check your input and try again." |
| Report download failed (dashboard and admin) | Report download failed | The error message, or "Please try again." |
| Settings saved (admin) | Settings saved | The competitor maximum and default have been updated. |
| Settings not saved (admin) | Settings were not saved | Check your connection and try again. |
| Member record updated (admin) | A success title set in code | "[member name]’s membership record has been updated." |
| Member record not updated (admin) | Could not update member | The change was not saved. Refresh and try again. |
| Sign-out failed (access status pages) | Sign-out failed | Please try again. |

## 5. Business rules

None are defined for the frontend shell itself. The access rules that the shell applies are listed as functional requirements APP-FE-03 to APP-FE-06 and are taken from the access gate. Backend business rules are in `requirements-backend.md` (APP-BR-01 onward).

## 6. Assumptions

- A-01: The notification library's default display time applies because the project sets none. The exact value is not stated in the reviewed code, so no number is written in the criteria. See Q-05.
- A-02: The access gate (`artifacts/competitor-lens/src/components/auth-gate.tsx`) is not in the reviewed source set. Its redirects and states (APP-FE-03 to APP-FE-08) are recorded from reading that file as it is used by the shell. Its internal design is not specified here.
- A-03: Priorities are inferred from how each behaviour is used: Must for behaviour a user meets directly or that stops the app from working, Should for behaviour that supports or checks it. Confirm before treating them as product priorities.
- A-04: Page titles use the literal em dash character shown in the code.
- A-05: The fallback screen's "Try again" re-renders the same address; it does not reload the browser page.
- A-06: The notification area is rendered once for the app, outside the routed pages, so it is shown above any page.

## 7. Open questions

- Q-01: The not-found page shows "Did you forget to add the page to the router?". This is developer wording shown to end users. Confirm the intended wording (owner: product).
- Q-02: Page titles and descriptions persist after leaving a page (APP-FE-10). The pending, blocked, and not-found pages therefore show the title of the last page visited. Confirm whether this is intended, or whether those pages should set their own title (owner: frontend).
- Q-03: The not-found page has no way back into the app. Confirm whether a link to the root address is wanted (owner: product).
- Q-04: The notification close control has an icon and no text label. Confirm the accessible name to use, since the accessibility scans do not render notifications (owner: frontend).
- Q-05: The display time of notifications is not set in code. Confirm the intended time for each notification (owner: product).
- Q-06: Only one notification is held at a time, and a new one replaces the previous one at once, with no stacking. Confirm this is intended when two actions finish close together (owner: product).
- Q-07: The fallback screen offers only "Try again" and no link to the root address or a page reload. If a page fails on every render, the user stays on the fallback until they navigate elsewhere by the address bar or browser back control. Confirm (owner: frontend).
- Q-08: A caught error can be written to the console twice, once by the routed boundary and once by the root render option. Confirm whether one entry is wanted (owner: frontend).
- Q-09: Notifications and the fallback show their wording without any translation step. Confirm whether translation is planned (owner: product).
- Q-10: The app-wide root boundary and the routed boundary are described in the code as separating a shared navigation shell (sidebar, navbar) from the page. The current routing contains no such shell element, and the routed boundary wraps every route including the not-found page. Confirm whether a shell is planned, or whether the comment is out of date (owner: frontend).
- Q-11: The accessibility scans cover the dashboard, the admin settings view, and the admin users view only. The login, pending, blocked, not-found, fallback, and notification views are not scanned in the reviewed tests. Confirm whether these should be added (owner: frontend).
- Q-12: Two other component-level accessibility scans exist in other areas (`competitor-count-picker.test.tsx`, `search-grounding.test.tsx`). They are outside the reviewed source set. Confirm whether they belong to this area's coverage (owner: frontend).
- Q-13: Hosting configuration for direct links to addresses other than the root (for example opening `/admin` or an unknown address directly in the browser) is not in the reviewed files. Confirm how the host serves those addresses (owner: operations).

No conflicts were found between `replit.md` and the reviewed shell code for routing, access rules, or the admin route. `replit.md` does not document the health route; see `requirements-backend.md`.
