# Access states and user administration – Frontend Requirements (as built)

Status: AS-BUILT. This file describes what the interface does today. Business rules are in `requirements-backend.md` (ACC-BR-xx) and are not repeated here.

## 1. Summary

The interface has two access-state pages, the Pending page (`/pending`) and the Blocked page (`/blocked`), which explain why a signed-in person cannot yet use the workspace. A gate around each protected page sends people to the page that matches their status. Administrators manage members in the Users tab of the admin page (`/admin`): they can approve accounts, block them, and grant or remove the admin role, with feedback after each change. Service accounts appear as read-only, and an administrator's own row cannot be blocked or demoted.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Pending person | Understand that the request is waiting and that nothing else is needed | Sees the Pending page |
| Blocked person | Understand that access is paused and who to contact | Sees the Blocked page |
| Approved member (non-admin) | Use the workspace; not see admin areas | Never sees the Admin link |
| Administrator | Approve, block, and change roles for members; see each member's status | Uses the Users tab of `/admin` |

## 3. Scope

**In scope (this file):**
- The Pending and Blocked pages and their content.
- Sign-out on those pages.
- Routing rules that send each status to the right page (the gate).
- The loading and session-check-failure states of the gate.
- The Users tab of the admin page: layout, columns, row actions, feedback, and its loading, error, and empty states.
- The Admin link in the workspace header, as it depends on role.

**Out of scope (this file):**
- The sign-in page, Google sign-in, and its error display.
- The other admin tabs (All comparisons, AI activity, Vendor access, Settings) and the comparison detail dialog.
- The workspace dashboard beyond the Admin link.
- Backend rules; see `requirements-backend.md`.

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| ACC-FE-01 | The Pending page shows the label "Awaiting approval", the heading "Your request is with an administrator.", and the explanation "Your account is ready for review. An administrator must approve membership before comparisons and workspace records become available. There’s nothing else you need to do." The page heading reads "One last step, then you’re in." | Must | Page is shown only to pending accounts (gate). | `artifacts/competitor-lens/src/pages/pending.tsx`; `artifacts/competitor-lens/src/components/access-status-page.tsx` |
| ACC-FE-02 | The Blocked page shows the label "Access blocked", the heading "This account cannot enter the workspace.", and the explanation "Your account has been blocked from Competitor Lens. If you believe this is a mistake, contact your workspace administrator." The page heading reads "Access is paused." | Must | Page is shown only to blocked accounts (gate). | `artifacts/competitor-lens/src/pages/blocked.tsx`; `artifacts/competitor-lens/src/components/access-status-page.tsx` |
| ACC-FE-03 | Both access pages show a side panel with a short note: "Secure access is reviewed by your administrator." (Pending) or "Membership is governed by your administrator." (Blocked), with the footer "Competitor Lens · access control". The signed-in email is shown under the explanation when it is known. | Must | | `artifacts/competitor-lens/src/components/access-status-page.tsx` |
| ACC-FE-04 | Both access pages have a "Sign out" button in the header. While signing out it reads "Signing out" and is unavailable. On success the person's cached data is cleared and they are taken to the sign-in page. On failure a notice "Sign-out failed" with "Please try again." appears and the person stays on the page. | Must | | `artifacts/competitor-lens/src/components/access-status-page.tsx` |
| ACC-FE-05 | The gate sends people to the page that matches their state: no signed-in person goes to sign-in; a pending person goes to the Pending page; a blocked person goes to the Blocked page; an approved person opening either access page goes to the workspace; an approved person who is not an administrator opening the admin page goes to the workspace. | Must | Applies to the pages `/pending`, `/blocked`, `/admin`, and the workspace. | `artifacts/competitor-lens/src/components/auth-gate.tsx`; `artifacts/competitor-lens/src/App.tsx` |
| ACC-FE-06 | While the person's access is being checked, the gate shows a placeholder of grey loading bars in place of the page. | Must | | `artifacts/competitor-lens/src/components/auth-gate.tsx` (`status-auth-loading`) |
| ACC-FE-07 | When the access check fails, the gate shows "We couldn't confirm your access" with the detail "Your session could not be checked. Retry to continue securely." and a "Try again" button. While retrying, the button reads "Retrying" and is unavailable. | Must | | `artifacts/competitor-lens/src/components/auth-gate.tsx`; `artifacts/competitor-lens/src/components/brand.tsx` (`QueryError`) |
| ACC-FE-08 | The access check is repeated when the browser window regains focus (the application-wide default). A pending person who returns to the window after approval is taken to the workspace. The access pages do not poll on a timer. | Must | Behaviour follows from the shared query default; see Q-04. | `artifacts/competitor-lens/src/App.tsx` (`refetchOnWindowFocus`); `artifacts/competitor-lens/src/components/auth-gate.tsx` |
| ACC-FE-09 | The admin page opens on the Users tab. The page title is "Workspace oversight". The Users section heading is "Membership", with the description "Approve access and manage roles. AI attribution is fixed and read-only." A count shows "1 member" or "N members". | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` |
| ACC-FE-10 | The member table has the columns Member, Role, Status, AI email (read-only), Created, Last login, and Governance. Each member row shows avatar or initials, name, and email. The footer reads "Service accounts are read-only and cannot sign in. Self-blocking and self-demotion are unavailable here." | Must | Table has a minimum width of 1100 px inside a horizontally scrollable box. | `artifacts/competitor-lens/src/pages/admin.tsx` (`AdminWorkspace`, `UserRow`) |
| ACC-FE-11 | Dates show as "d MMM yyyy · HH:mm". A missing date shows "Not recorded". A missing AI email shows "Not assigned". | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (`fmtDate`, `UserRow`) |
| ACC-FE-12 | Row actions depend on the member's state. Not-approved members show **Approve**. Members who are not blocked show **Block**. Admins show **Make user**; non-admins show **Make admin**. Service accounts show "Read-only" with no action buttons. | Must | Actions are buttons with visible text. | `artifacts/competitor-lens/src/pages/admin.tsx` (`UserRow`) |
| ACC-FE-13 | On the administrator's own row, the name is followed by "(you)", and the **Block** and **Make user** buttons are unavailable. Their reasons appear as tooltips: "You cannot block your own account" and "You cannot demote your own account". | Must | The tooltips are not shown to keyboard users; see Q-05. | `artifacts/competitor-lens/src/pages/admin.tsx` (`UserRow`) |
| ACC-FE-14 | While any member change is being saved, every row action button for every member is unavailable. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (`pending` prop) |
| ACC-FE-15 | Success shows a notice and refreshes the member list: "Access approved", "Member blocked", "Role updated" (demoting an admin), or "Administrator granted" (promoting a member). The description reads "[name]’s membership record has been updated." A failure shows "Could not update member" with "The change was not saved. Refresh and try again." and the row keeps its previous values. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (`performUpdate`) |
| ACC-FE-16 | Approve, Block, Make user, and Make admin act immediately. No confirmation step is shown. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (`UserRow`) |
| ACC-FE-17 | The member list shows a loading placeholder of five grey rows while loading; "Member list unavailable" with the detail "We couldn't load membership records. Your permissions have not changed." and a "Try again" button on error; and "No members yet" with "Workspace accounts will appear here after a user signs in." when there are no members. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (`LoadingRows`, `PanelState`, `QueryError`) |
| ACC-FE-18 | On narrow screens the access pages stack their content in one column, with the side panel below the main text. The admin header hides the "Administrator" badge and the name and email block below the small-screen breakpoint. The member table scrolls sideways inside its own box. | Must | | `artifacts/competitor-lens/src/components/access-status-page.tsx`; `artifacts/competitor-lens/src/pages/admin.tsx` |
| ACC-FE-19 | The workspace header shows an "Admin" link only to a signed-in person whose role is admin. | Must | Shown in the header on wide screens and as a button on narrow screens. | `artifacts/competitor-lens/src/pages/dashboard.tsx` (lines 176 and 200) |
| ACC-FE-20 | Admin section navigation is a labelled list of buttons. The active section carries the current-page marker. The row action buttons are native buttons with visible text. | Must | Focus styling and the disabled-reason announcement are open; see Q-05 and Q-06. | `artifacts/competitor-lens/src/pages/admin.tsx` (`tabs-admin`, `UserRow`) |

## 5. Business rules

See `requirements-backend.md`, section 5 (ACC-BR-01 to ACC-BR-09). Frontend behaviour that depends on them is recorded above, for example ACC-FE-13 (self-protection) and ACC-FE-12 (service accounts).

## 6. Assumptions

- **A-01:** Screens are identified by route and name, not by screen IDs. No mockups were created for this as-built spec, so no `SCR-` IDs are assigned.
- **A-02:** Text quoted is the exact text in the code, including curly apostrophes ("you’re", "There’s", "[name]’s").
- **A-03:** Heading and label strings are the text shown to people. Colours are described in words only where the colour carries meaning (for example, a green pill for admin).
- **A-04:** The "Retrying" and "Try again" wording comes from the shared error component used across the application.
- **A-05:** Priorities are all "Must" because every item is built and in use (see backend A-01).

## 7. Open questions

- **Q-01 (code shows the page briefly):** The gate renders the access page's content for an approved person for a moment before it redirects them to the workspace. Is a brief flash acceptable, or should the gate render nothing until the redirect?
- **Q-02 (code, no loading state for approval changes):** Row action buttons are not individually shown as busy; all are unavailable while one change saves. Is a per-row busy indicator wanted?
- **Q-03:** The admin Users tab has no search or paging, and the list is fully loaded at once. Confirm the expected size before adding either (also in the backend file, Q-06).
- **Q-04:** Pending people learn of approval only when they return to the window or another action re-checks access. The Pending page does not poll. Is that the intended behaviour, or should it refresh on a timer?
- **Q-05:** The reason for a disabled "Block" or "Make user" button on the administrator's own row is shown only as a tooltip. Keyboard and screen reader users may not receive it. Should the reason be given as visible text or as an accessible description?
- **Q-06:** The access pages' Sign out button and the member action buttons do not define an explicit focus style in the code; they rely on the browser's default focus outline. Is a defined focus style required?
- **Q-07:** Feedback notices (toasts) for approval and block changes are not described as announcements to assistive technology in the code. Confirm whether the notices must be announced.
- **Q-08:** A server refusal of a self-change shows the generic "Could not update member" notice, not the server's specific reason. See also backend Q-07.
- **Q-09:** The Users tab is the default admin tab. Confirm that no other admin tab should be the default.
