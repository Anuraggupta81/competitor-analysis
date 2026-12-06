# Competitor Lens – Access states and user administration: Frontend Test Cases

Status: as-built test plan for the frontend UI acceptance criteria (`acceptance-criteria-frontend.md`, section UI AC). Requirements: `requirements-frontend.md`. Backend rules are covered by a separate plan and are not repeated here.

## Test plan summary

- **Scope:** Pending page (`/pending`), Blocked page (`/blocked`), the access gate that routes each person, the Admin page Users tab (`/admin`), the Admin link in the workspace (`/`), and sign-out on the access pages.
- **Test types:** all cases are `ui` (what a person sees and can do). There are no functional cases in this plan.
- **Viewports:** desktop 1280 px wide for wide-screen cases; phone 375 px wide for phone-width cases. The acceptance criteria do not give exact widths, so these values are test choices.
- **Test accounts:** the sample people in the acceptance criteria. Priya Nair (pending), Sam Okafor (approved member), Dana Reyes (approved administrator), Lee Tan (blocked), plus the AI service identity (role service). Accounts are signed in with the test environment's normal sign-in method, which is outside this spec. No real secret is written in these files. If the sign-in needs a password, the runner reads it from `env:TEST_USER_PASSWORD`.
- **Test states that need set-up:** some cases need a state the acceptance criteria describe but do not say how to produce, such as a slow or failed sign-out, a failed access check, a slow or failed member list, or a change held while saving. The test case states the condition. The runner chooses the mechanism in the test environment. This is listed under Open questions.
- **Run order:** each case starts from a fresh sign-in unless it says otherwise.
- **Priority:** High for main paths and business-visible rules; Medium for states, keyboard, responsive, tooltip and tag checks.

## Test cases

### ACC-TC-U-001-01 – Pending page explains that the request is waiting

| Field | Value |
|---|---|
| AC | ACC-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-01 |
| Blocked by | none |
| Preconditions | Priya Nair has signed in and her account is pending. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| email | priya.nair@example.com |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Read the label, the headings and the explanation on the page.

**Expected result**

The label "Awaiting approval" is shown; the heading "Your request is with an administrator." is shown; the explanation reads "Your account is ready for review. An administrator must approve membership before comparisons and workspace records become available. There’s nothing else you need to do."; the page heading reads "One last step, then you’re in."

### ACC-TC-U-002-01 – Pending page shows the signed-in email and side note on a wide screen

| Field | Value |
|---|---|
| AC | ACC-AC-U-002 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-03 |
| Blocked by | none |
| Preconditions | Priya Nair has signed in and her account is pending. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| email | priya.nair@example.com |
| viewport | desktop, 1280 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the desktop width in the test data.
3. Open the pending page at /pending.
4. Read the text under the explanation and the side panel.

**Expected result**

The email "priya.nair@example.com" is shown under the explanation; the side panel reads "Secure access is reviewed by your administrator."; the side panel footer reads "Competitor Lens · access control".

### ACC-TC-U-002-02 – Side panel sits beside the explanation on a wide screen

| Field | Value |
|---|---|
| AC | ACC-AC-U-002 |
| Type | UI |
| Priority | Medium |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-03 |
| Blocked by | none |
| Preconditions | Priya Nair has signed in and her account is pending. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| viewport | desktop, 1280 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the desktop width in the test data.
3. Open the pending page at /pending.
4. Compare the position of the side panel with the position of the explanation.

**Expected result**

The side panel is shown beside the explanation, in the same row, and not below it.

### ACC-TC-U-003-01 – Pending page header offers Sign out and no button to open the workspace

| Field | Value |
|---|---|
| AC | ACC-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-04 |
| Blocked by | none |
| Preconditions | Priya Nair is signed in and is on the pending page. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Read the header of the page.
4. Read every button on the page.

**Expected result**

The header shows a button labelled "Sign out"; no button on the page opens the workspace.

### ACC-TC-U-004-01 – Blocked page explains that access is paused

| Field | Value |
|---|---|
| AC | ACC-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-02 |
| Blocked by | none |
| Preconditions | Lee Tan has signed in and his account is blocked. |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| email | lee@example.com |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the blocked page at /blocked.
3. Read the label, the headings and the explanation on the page.

**Expected result**

The label "Access blocked" is shown; the heading "This account cannot enter the workspace." is shown; the explanation reads "Your account has been blocked from Competitor Lens. If you believe this is a mistake, contact your workspace administrator."; the page heading reads "Access is paused."

### ACC-TC-U-005-01 – Blocked page shows the signed-in email and side note

| Field | Value |
|---|---|
| AC | ACC-AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-03 |
| Blocked by | none |
| Preconditions | Lee Tan has signed in and his account is blocked. |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| email | lee@example.com |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the blocked page at /blocked.
3. Read the text under the explanation.
4. Read the side panel.

**Expected result**

The email "lee@example.com" is shown under the explanation; the side panel reads "Membership is governed by your administrator."

### ACC-TC-U-006-01 – Sign out from the pending page takes the person to the sign-in page

| Field | Value |
|---|---|
| AC | ACC-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-04 |
| Blocked by | none |
| Preconditions | Priya Nair is signed in and is on the pending page. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Select "Sign out".
4. Wait until the page changes.

**Expected result**

The sign-in page is shown; the pending page is no longer shown (the label "Awaiting approval" is not visible).

### ACC-TC-U-007-01 – Sign-out button reads "Signing out" while sign-out is in progress

| Field | Value |
|---|---|
| AC | ACC-AC-U-007 |
| Type | UI |
| Priority | Medium |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-04 |
| Blocked by | none |
| Preconditions | Lee Tan is signed in and is on the blocked page. The sign-out takes long enough to observe the in-progress state (see the test plan). |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the blocked page at /blocked.
3. Select "Sign out".
4. Read the button while the sign-out is still in progress.

**Expected result**

While the sign-out is in progress the button reads "Signing out".

### ACC-TC-U-007-02 – Signing-out button cannot be selected again until sign-out finishes

| Field | Value |
|---|---|
| AC | ACC-AC-U-007 |
| Type | UI |
| Priority | Medium |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-04 |
| Blocked by | none |
| Preconditions | Lee Tan is signed in and is on the blocked page. The sign-out takes long enough to observe the in-progress state (see the test plan). |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the blocked page at /blocked.
3. Select "Sign out".
4. While the button reads "Signing out", try to select it again.

**Expected result**

While the button reads "Signing out" it cannot be selected; it stays unavailable until the sign-out finishes.

### ACC-TC-U-008-01 – Failed sign-out shows a notice and keeps the person on the blocked page

| Field | Value |
|---|---|
| AC | ACC-AC-U-008 |
| Type | UI |
| Priority | High |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-04 |
| Blocked by | none |
| Preconditions | Lee Tan is signed in and is on the blocked page. Sign-out fails in this test (the way the failure is produced is set by the test environment, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the blocked page at /blocked.
3. Select "Sign out".
4. Read the notice that appears.
5. Check which page is shown.

**Expected result**

A notice titled "Sign-out failed" appears; the notice says "Please try again."; the blocked page is still shown (the label "Access blocked" is visible).

### ACC-TC-U-009-01 – Person who is not signed in is sent to sign-in from the pending page address

| Field | Value |
|---|---|
| AC | ACC-AC-U-009 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Nobody is signed in. The browser has no active session. |

**Test data**

| Field | Value |
|---|---|
| account | none (signed out) |

**Steps**
1. Open the pending page at /pending.

**Expected result**

The sign-in page is shown; the label "Awaiting approval" is not shown.

### ACC-TC-U-010-01 – Blocked person opening the pending page sees the blocked page

| Field | Value |
|---|---|
| AC | ACC-AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Lee Tan is signed in and his account is blocked. |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.

**Expected result**

The blocked page is shown with the label "Access blocked"; the pending page label "Awaiting approval" is not shown.

### ACC-TC-U-011-01 – Pending person opening the blocked page sees the pending page

| Field | Value |
|---|---|
| AC | ACC-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Priya Nair is signed in and her account is pending. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the blocked page at /blocked.

**Expected result**

The pending page is shown with the label "Awaiting approval"; the blocked page label "Access blocked" is not shown.

### ACC-TC-U-012-01 – Approved member opening the pending page is taken to the workspace

| Field | Value |
|---|---|
| AC | ACC-AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | Workspace (/) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Sam Okafor is signed in and his account is approved. |

**Test data**

| Field | Value |
|---|---|
| account | Sam Okafor |
| email | sam@example.com |
| role | user |
| status | approved |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.

**Expected result**

Sam Okafor is taken to the workspace (the address is /); the pending page is not shown.

### ACC-TC-U-013-01 – Approved non-administrator opening the admin page is taken to the workspace

| Field | Value |
|---|---|
| AC | ACC-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Admin page (/admin) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Sam Okafor is signed in with the role "user" and the status "approved". |

**Test data**

| Field | Value |
|---|---|
| account | Sam Okafor |
| email | sam@example.com |
| role | user |
| status | approved |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.

**Expected result**

Sam Okafor is taken to the workspace (the address is /); no member information is shown: no member names, member emails, or role and status tags appear, and the admin page title "Workspace oversight" is not shown.

### ACC-TC-U-014-01 – Pending person opening the admin page sees the pending page

| Field | Value |
|---|---|
| AC | ACC-AC-U-014 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Priya Nair is signed in with the status "pending". |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.

**Expected result**

The pending page is shown with the label "Awaiting approval"; the admin page title "Workspace oversight" is not shown.

### ACC-TC-U-015-01 – Blocked person opening the workspace address sees the blocked page

| Field | Value |
|---|---|
| AC | ACC-AC-U-015 |
| Type | UI |
| Priority | High |
| Screen | Blocked page (/blocked) |
| Requirement | ACC-FE-05 |
| Blocked by | none |
| Preconditions | Lee Tan is signed in and his account is blocked. |

**Test data**

| Field | Value |
|---|---|
| account | Lee Tan |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the workspace address at /.

**Expected result**

The blocked page is shown with the label "Access blocked"; the workspace is not shown.

### ACC-TC-U-016-01 – Grey placeholder bars show while access is being checked

| Field | Value |
|---|---|
| AC | ACC-AC-U-016 |
| Type | UI |
| Priority | Medium |
| Screen | Access gate (all protected pages), shown on /pending |
| Requirement | ACC-FE-06 |
| Blocked by | none |
| Preconditions | Priya Nair opens the pending page while her access check is still running. The test environment holds the check in progress (see the test plan). |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. While the access check is still running, look at the page.

**Expected result**

Grey loading bars are shown in place of the page content; no access page text is shown yet (the label "Awaiting approval", the heading and the explanation are not visible).

### ACC-TC-U-017-01 – Failed access check shows a retry option

| Field | Value |
|---|---|
| AC | ACC-AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | Access gate (all protected pages), shown on /pending |
| Requirement | ACC-FE-07 |
| Blocked by | none |
| Preconditions | Priya Nair opens the pending page and her access cannot be checked (the failure is produced by the test environment, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Read the message shown in place of the page.

**Expected result**

The heading "We couldn't confirm your access" is shown; the detail "Your session could not be checked. Retry to continue securely." is shown; a button labelled "Try again" is shown.

### ACC-TC-U-018-01 – Retry button reads "Retrying" while it tries again

| Field | Value |
|---|---|
| AC | ACC-AC-U-018 |
| Type | UI |
| Priority | Medium |
| Screen | Access gate (all protected pages), shown on /pending |
| Requirement | ACC-FE-07 |
| Blocked by | none |
| Preconditions | Priya Nair sees the failed access check (see the test plan for how the failure and the slow retry are produced). |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Select "Try again".
4. Read the button while the retry is still running.

**Expected result**

While the retry is running the button reads "Retrying".

### ACC-TC-U-018-02 – Retrying button cannot be selected while the retry runs

| Field | Value |
|---|---|
| AC | ACC-AC-U-018 |
| Type | UI |
| Priority | Medium |
| Screen | Access gate (all protected pages), shown on /pending |
| Requirement | ACC-FE-07 |
| Blocked by | none |
| Preconditions | Priya Nair sees the failed access check and the retry is held in progress (see the test plan). |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Select "Try again".
4. While the button reads "Retrying", try to select it again.

**Expected result**

While the button reads "Retrying" it cannot be selected.

### ACC-TC-U-019-01 – Pending person returning to the browser window after approval is taken to the workspace

| Field | Value |
|---|---|
| AC | ACC-AC-U-019 |
| Type | UI |
| Priority | High |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-08 |
| Blocked by | none |
| Preconditions | Priya Nair is signed in with a pending account and the pending page is open in browser window 1. Dana Reyes (approved administrator) is signed in in browser window 2, which is a separate browser session. |

**Test data**

| Field | Value |
|---|---|
| pending person | Priya Nair |
| administrator | Dana Reyes |
| email | priya.nair@example.com |

**Steps**
1. In browser window 1, sign in as Priya Nair and open the pending page at /pending.
2. In browser window 2, open the admin page at /admin as Dana Reyes.
3. In browser window 2, select "Approve" on Priya Nair's row.
4. Wait for the notice "Access approved" to appear.
5. Switch back to browser window 1 and bring it to the front.

**Expected result**

Priya Nair is taken to the workspace (the address is /); the pending page is no longer shown.

### ACC-TC-U-020-01 – Admin page opens on the Users tab

| Field | Value |
|---|---|
| AC | ACC-AC-U-020 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-09 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| email | dana@example.com |
| role | admin |
| status | approved |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the page title and the tabs.

**Expected result**

The page title reads "Workspace oversight"; the tabs read "Users", "All comparisons", "AI activity", "Vendor access", and "Settings" in that order; the "Users" tab is marked as the current section.

### ACC-TC-U-021-01 – Membership heading, description and member count are shown

| Field | Value |
|---|---|
| AC | ACC-AC-U-021 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-09 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. The member list has 4 members: Dana Reyes, Sam Okafor, Priya Nair and Lee Tan. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| member count | 4 |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the section heading, the description and the count above the table.

**Expected result**

The section heading reads "Membership"; the description reads "Approve access and manage roles. AI attribution is fixed and read-only."; the count reads "4 members".

### ACC-TC-U-022-01 – Member count uses the singular for one member

| Field | Value |
|---|---|
| AC | ACC-AC-U-022 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-09 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. The member list lists only Dana Reyes. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| member list | Dana Reyes only |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the member count.

**Expected result**

The count reads "1 member".

### ACC-TC-U-023-01 – Member table has the expected columns in order

| Field | Value |
|---|---|
| AC | ACC-AC-U-023 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-10 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and the Users tab lists members. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the column headings of the member table from left to right.

**Expected result**

The column headings read "Member", "Role", "Status", "AI email (read-only)", "Created", "Last login", and "Governance" in that order.

### ACC-TC-U-024-01 – Member row shows name, email and the AI email

| Field | Value |
|---|---|
| AC | ACC-AC-U-024 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-10, ACC-FE-11 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Sam Okafor is a member whose active AI email is the AI service address for the test environment (the address is not given in the acceptance criteria, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Sam Okafor |
| email | sam@example.com |
| AI email | AI service address of the test environment |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Sam Okafor's row and read the Member column and the AI email column.

**Expected result**

Sam Okafor's row shows the name "Sam Okafor" and the email "sam@example.com"; the AI email column shows the AI service address of the test environment.

### ACC-TC-U-024-02 – AI email column is read-only

| Field | Value |
|---|---|
| AC | ACC-AC-U-024 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-10 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Sam Okafor is a member with an active AI email. |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Sam Okafor |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. In Sam Okafor's row, look at the AI email value.
4. Try to select the AI email value and type a new address.

**Expected result**

The AI email value in Sam Okafor's row cannot be edited; no text box or edit control is offered in the AI email column.

### ACC-TC-U-025-01 – Member with no AI email shows "Not assigned"

| Field | Value |
|---|---|
| AC | ACC-AC-U-025 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-11 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Priya Nair has no active AI email. |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Priya Nair |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Priya Nair's row and read the AI email column.

**Expected result**

Priya Nair's row shows "Not assigned" in the AI email column.

### ACC-TC-U-026-01 – Dates show day, month, year and time

| Field | Value |
|---|---|
| AC | ACC-AC-U-026 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-11 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Sam Okafor was created on 6 December 2026 at 09:30 and last signed in at 14:05 the same day. |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Sam Okafor |
| created | 6 Dec 2026 09:30 |
| last login | 6 Dec 2026 14:05 |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Sam Okafor's row and read the Created and Last login columns.

**Expected result**

Sam Okafor's row shows "6 Dec 2026 · 09:30" under Created and "6 Dec 2026 · 14:05" under Last login.

### ACC-TC-U-027-01 – Missing last sign-in shows "Not recorded"

| Field | Value |
|---|---|
| AC | ACC-AC-U-027 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-11 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Priya Nair has no recorded last sign-in time. |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Priya Nair |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Priya Nair's row and read the Last login column.

**Expected result**

Priya Nair's row shows "Not recorded" under Last login.

### ACC-TC-U-028-01 – Administrator row shows role and status as green tags

| Field | Value |
|---|---|
| AC | ACC-AC-U-028 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-10 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and her row is in the member list with the role "admin" and the status "approved". |

**Test data**

| Field | Value |
|---|---|
| member | Dana Reyes |
| role | admin |
| status | approved |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Dana Reyes's row and read the Role and Status columns.

**Expected result**

Dana Reyes's row shows the role "admin" with the green tag style; it shows the status "approved" with the green tag style.

### ACC-TC-U-028-02 – Pending user row shows role and status as blue and amber tags

| Field | Value |
|---|---|
| AC | ACC-AC-U-028 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-10 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and Priya Nair's row has the role "user" and the status "pending". |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Priya Nair |
| role | user |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Priya Nair's row and read the Role and Status columns.

**Expected result**

Priya Nair's row shows the role "user" with the blue tag style; it shows the status "pending" with the amber tag style.

### ACC-TC-U-029-01 – Table footer explains service accounts and self-protection

| Field | Value |
|---|---|
| AC | ACC-AC-U-029 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-10 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and the Users tab lists members. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Scroll to the bottom of the member table and read the footer.

**Expected result**

The footer of the table reads "Service accounts are read-only and cannot sign in. Self-blocking and self-demotion are unavailable here."

### ACC-TC-U-030-01 – Pending member row offers Approve, Block and Make admin but not Make user

| Field | Value |
|---|---|
| AC | ACC-AC-U-030 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-12 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Priya Nair is a member with the role "user" and the status "pending". |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Priya Nair |
| role | user |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the action buttons on Priya Nair's row.

**Expected result**

Priya Nair's row offers "Approve", "Block" and "Make admin"; her row does not offer "Make user".

### ACC-TC-U-031-01 – Approved administrator row offers Block and Make user but not Approve or Make admin

| Field | Value |
|---|---|
| AC | ACC-AC-U-031 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-12 |
| Blocked by | none |
| Preconditions | A second approved administrator (a person other than Dana Reyes) is signed in. Dana Reyes is a different administrator with the status "approved". |

**Test data**

| Field | Value |
|---|---|
| viewed by | second approved administrator |
| member | Dana Reyes |
| status | approved |

**Steps**
1. Sign in as the second approved administrator.
2. Open the admin page at /admin.
3. Read the action buttons on Dana Reyes's row.

**Expected result**

The row for Dana Reyes offers "Block" and "Make user"; it does not offer "Approve" and does not offer "Make admin".

### ACC-TC-U-032-01 – Blocked member row offers Approve and Make admin but not Block

| Field | Value |
|---|---|
| AC | ACC-AC-U-032 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-12 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Lee Tan is a member with the role "user" and the status "blocked". |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | Lee Tan |
| role | user |
| status | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the action buttons on Lee Tan's row.

**Expected result**

Lee Tan's row offers "Approve" and "Make admin"; his row does not offer "Block".

### ACC-TC-U-033-01 – Service account row shows Read-only and no action buttons

| Field | Value |
|---|---|
| AC | ACC-AC-U-033 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-12 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. The AI service identity is listed as a member with the role "service". |

**Test data**

| Field | Value |
|---|---|
| viewed by | Dana Reyes |
| member | AI service identity |
| role | service |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find the row of the AI service identity.
4. Read the Governance column and look for any action buttons in the row.

**Expected result**

The row shows "Read-only" in the Governance column; the row shows no action buttons.

### ACC-TC-U-034-01 – Own row is marked "(you)"

| Field | Value |
|---|---|
| AC | ACC-AC-U-034 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-13 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| email | dana@example.com |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Find Dana Reyes's own row and read her name.

**Expected result**

Dana Reyes's own row shows "(you)" after her name.

### ACC-TC-U-034-02 – Own row Block and Make user buttons cannot be selected

| Field | Value |
|---|---|
| AC | ACC-AC-U-034 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-13 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| email | dana@example.com |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Dana Reyes's own row, try to select the "Block" button.
4. On the same row, try to select the "Make user" button.

**Expected result**

The "Block" button on Dana Reyes's own row cannot be selected; the "Make user" button on her own row cannot be selected.

### ACC-TC-U-035-01 – Hovering over the disabled Block button on own row shows the reason

| Field | Value |
|---|---|
| AC | ACC-AC-U-035 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-13 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| button | Block (own row) |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Move the mouse pointer over the disabled "Block" button on Dana Reyes's own row.

**Expected result**

A tip appears that reads "You cannot block your own account".

### ACC-TC-U-036-01 – Hovering over the disabled Make user button on own row shows the reason

| Field | Value |
|---|---|
| AC | ACC-AC-U-036 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-13 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| button | Make user (own row) |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Move the mouse pointer over the disabled "Make user" button on Dana Reyes's own row.

**Expected result**

A tip appears that reads "You cannot demote your own account".

### ACC-TC-U-037-01 – Keyboard focus skips the disabled buttons on the own row

| Field | Value |
|---|---|
| AC | ACC-AC-U-037 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-13, ACC-FE-20 |
| Blocked by | Q-06 |
| Preconditions | Dana Reyes is signed in as an approved administrator. The tester uses the keyboard only. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| input | keyboard only |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin using only the keyboard.
3. Press Tab to move through the buttons of Dana Reyes's own row, one press at a time.

**Expected result**

The "Block" and "Make user" buttons on Dana Reyes's own row are skipped in the keyboard order; keyboard focus does not stop on either of them.

### ACC-TC-U-038-01 – Approving a pending member shows a success notice and updates the row

| Field | Value |
|---|---|
| AC | ACC-AC-U-038 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-15, ACC-FE-16 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Priya Nair is a member with the status "pending". |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Priya Nair |
| status before | pending |
| status after | approved |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Priya Nair's row, select "Approve".
4. Read the notice that appears and Priya Nair's row.

**Expected result**

A notice titled "Access approved" appears; the notice says "Priya Nair’s membership record has been updated."; Priya Nair's row shows the status "approved"; the "Approve" button is no longer shown on her row.

### ACC-TC-U-039-01 – Blocking a member shows a success notice

| Field | Value |
|---|---|
| AC | ACC-AC-U-039 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-15 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Sam Okafor is an approved member. |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Sam Okafor |
| status after | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Sam Okafor's row, select "Block".
4. Read the notice that appears and Sam Okafor's row.

**Expected result**

A notice titled "Member blocked" appears; the notice says "Sam Okafor’s membership record has been updated."; Sam Okafor's row shows the status "blocked".

### ACC-TC-U-040-01 – Granting admin shows "Administrator granted"

| Field | Value |
|---|---|
| AC | ACC-AC-U-040 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-15 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Sam Okafor is a member with the role "user". |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Sam Okafor |
| role before | user |
| role after | admin |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Sam Okafor's row, select "Make admin".
4. Read the notice that appears and Sam Okafor's row.

**Expected result**

A notice titled "Administrator granted" appears; Sam Okafor's row shows the role "admin".

### ACC-TC-U-041-01 – Removing admin shows "Role updated"

| Field | Value |
|---|---|
| AC | ACC-AC-U-041 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-15 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Another administrator with the status "approved" (not Dana Reyes) is listed. |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| other administrator | any approved administrator other than Dana Reyes |
| role before | admin |
| role after | user |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On the other administrator's row, select "Make user".
4. Read the notice that appears and that row.

**Expected result**

A notice titled "Role updated" appears; that row shows the role "user".

### ACC-TC-U-042-01 – Failed change shows a notice and leaves the row as it was

| Field | Value |
|---|---|
| AC | ACC-AC-U-042 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-15 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and is viewing Priya Nair's pending row. The change cannot be saved in this test (the failure is produced by the test environment, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Priya Nair |
| status | pending |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Priya Nair's row, select "Approve".
4. Read the notice that appears and Priya Nair's row.

**Expected result**

A notice titled "Could not update member" appears; the notice says "The change was not saved. Refresh and try again."; Priya Nair's row still shows the status "pending".

### ACC-TC-U-043-01 – Block takes effect straight away with no confirmation step

| Field | Value |
|---|---|
| AC | ACC-AC-U-043 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-16 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Sam Okafor is an approved member. |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Sam Okafor |
| status after | blocked |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Sam Okafor's row, select "Block".
4. Check whether any question or dialog asks you to confirm.
5. Read Sam Okafor's row without selecting anything else.

**Expected result**

No confirmation question is shown; Sam Okafor's row shows the status "blocked" straight away, without a further click.

### ACC-TC-U-044-01 – While one change is being saved, every row action is unavailable

| Field | Value |
|---|---|
| AC | ACC-AC-U-044 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-14 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. Dana has selected "Approve" on Priya Nair's row and the change is still being saved (the saving is held in progress by the test environment, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member with change in progress | Priya Nair |
| other members | Sam Okafor, Lee Tan, Dana Reyes |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. On Priya Nair's row, select "Approve".
4. While the change is still being saved, try to select an action button on each member row: Priya Nair, Sam Okafor, Lee Tan and Dana Reyes.

**Expected result**

The action buttons on every member row cannot be selected while the change is being saved.

### ACC-TC-U-045-01 – Member list shows five grey placeholder rows while loading

| Field | Value |
|---|---|
| AC | ACC-AC-U-045 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-17 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. The member list is still loading (the slow load is held by the test environment, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. While the member list is still loading, count the placeholder rows in the table area.

**Expected result**

Five grey placeholder rows are shown.

### ACC-TC-U-046-01 – Member list failure shows a retry option

| Field | Value |
|---|---|
| AC | ACC-AC-U-046 |
| Type | UI |
| Priority | High |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-17 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. The member list cannot be loaded (the failure is produced by the test environment, see the test plan). |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the message shown in the table area.

**Expected result**

The heading reads "Member list unavailable"; the detail reads "We couldn't load membership records. Your permissions have not changed."; a "Try again" button is shown.

### ACC-TC-U-047-01 – Keyboard user can Tab to the Sign out button on the pending page

| Field | Value |
|---|---|
| AC | ACC-AC-U-047 |
| Type | UI |
| Priority | Medium |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-04 |
| Blocked by | Q-06 |
| Preconditions | Priya Nair is signed in and is on the pending page. The tester uses the keyboard only, without the mouse. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |
| input | keyboard only |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Press Tab repeatedly from the top of the page until the "Sign out" button has focus.
4. Stop pressing Tab.

**Expected result**

The "Sign out" button can be reached with the Tab key and has keyboard focus.

### ACC-TC-U-047-02 – Enter or Space on the focused Sign out button starts sign-out

| Field | Value |
|---|---|
| AC | ACC-AC-U-047 |
| Type | UI |
| Priority | Medium |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-04 |
| Blocked by | Q-06 |
| Preconditions | Priya Nair is signed in and is on the pending page. The tester uses the keyboard only. Run once with Enter and once with Space, signing in again for each run. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| status | pending |
| input | keyboard only |

**Steps**
1. Sign in with the test account in the test data.
2. Open the pending page at /pending.
3. Press Tab until the "Sign out" button has focus.
4. Press Enter.
5. Sign in again and repeat steps 2 and 3, then press Space instead of Enter.

**Expected result**

Pressing Enter on "Sign out" starts the sign-out; pressing Space on "Sign out" starts the sign-out; in both runs the sign-out starts and the button reads "Signing out" while it runs.

### ACC-TC-U-047-03 – Empty member list says that accounts appear after sign-in

| Field | Value |
|---|---|
| AC | ACC-AC-U-047 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-17 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. There are no member accounts (see the test plan on the duplicate AC ID ACC-AC-U-047). |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member count | 0 |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the message shown in the table area.

**Expected result**

The heading reads "No members yet"; the detail reads "Workspace accounts will appear here after a user signs in."

### ACC-TC-U-048-01 – Admin sections are grouped and the current section is marked

| Field | Value |
|---|---|
| AC | ACC-AC-U-048 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page (/admin) |
| Requirement | ACC-FE-20 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and is on the Users tab. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| current section | Users |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin.
3. Read the label of the section navigation.
4. Check which section is marked as the current page.

**Expected result**

The section navigation is labelled "Admin sections"; the "Users" section is marked as the current page; the other sections are not marked as current.

### ACC-TC-U-049-01 – Pending page stacks on a phone-width screen with the key text readable

| Field | Value |
|---|---|
| AC | ACC-AC-U-049 |
| Type | UI |
| Priority | Medium |
| Screen | Pending page (/pending) |
| Requirement | ACC-FE-18 |
| Blocked by | none |
| Preconditions | Priya Nair is signed in with a pending account. |

**Test data**

| Field | Value |
|---|---|
| account | Priya Nair |
| viewport | phone, 375 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the phone width in the test data.
3. Open the pending page at /pending.
4. Read the page from top to bottom and try to see the "Sign out" button without scrolling sideways.

**Expected result**

The explanation and the side panel appear one above the other; the "Sign out" button is visible without scrolling sideways; no text is cut off.

### ACC-TC-U-050-01 – Admin header hides the Administrator badge and name on a phone-width screen

| Field | Value |
|---|---|
| AC | ACC-AC-U-050 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page (/admin) |
| Requirement | ACC-FE-18 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| viewport | phone, 375 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the phone width in the test data.
3. Open the admin page at /admin.
4. Read the admin header.

**Expected result**

The "Administrator" badge is not shown; the name and email block in the header is not shown.

### ACC-TC-U-051-01 – Member table scrolls sideways inside its own box on a phone

| Field | Value |
|---|---|
| AC | ACC-AC-U-051 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-18 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator and is on the Users tab. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| viewport | phone, 375 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the phone width in the test data.
3. Open the admin page at /admin on the Users tab.
4. Scroll the member table sideways.

**Expected result**

The member table scrolls inside its own box; the rest of the page does not scroll sideways.

### ACC-TC-U-052-01 – Admin section tabs can be scrolled sideways on a phone

| Field | Value |
|---|---|
| AC | ACC-AC-U-052 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page (/admin) |
| Requirement | ACC-FE-18 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| viewport | phone, 375 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the phone width in the test data.
3. Open the admin page at /admin.
4. Scroll the section tabs sideways until the last tab is visible.

**Expected result**

All five section tabs can be reached by scrolling sideways: "Users", "All comparisons", "AI activity", "Vendor access" and "Settings".

### ACC-TC-U-053-01 – Workspace shows no Admin link to an approved non-administrator

| Field | Value |
|---|---|
| AC | ACC-AC-U-053 |
| Type | UI |
| Priority | High |
| Screen | Workspace (/) |
| Requirement | ACC-FE-19 |
| Blocked by | none |
| Preconditions | Sam Okafor is signed in with the role "user" and the status "approved". |

**Test data**

| Field | Value |
|---|---|
| account | Sam Okafor |
| role | user |
| status | approved |
| viewport | desktop, 1280 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Open the workspace at /.
3. Read the header.

**Expected result**

No "Admin" link is shown in the header.

### ACC-TC-U-053-02 – Workspace shows no Admin button to an approved non-administrator on a phone-width screen

| Field | Value |
|---|---|
| AC | ACC-AC-U-053 |
| Type | UI |
| Priority | Medium |
| Screen | Workspace (/) |
| Requirement | ACC-FE-19 |
| Blocked by | none |
| Preconditions | Sam Okafor is signed in with the role "user" and the status "approved". |

**Test data**

| Field | Value |
|---|---|
| account | Sam Okafor |
| role | user |
| status | approved |
| viewport | phone, 375 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Set the browser window to the phone width in the test data.
3. Open the workspace at /.
4. Read the header and any menu shown in it.

**Expected result**

No "Admin" link or "Admin" button is shown in the header.

### ACC-TC-U-054-01 – Workspace shows an Admin link to an approved administrator

| Field | Value |
|---|---|
| AC | ACC-AC-U-054 |
| Type | UI |
| Priority | High |
| Screen | Workspace (/) |
| Requirement | ACC-FE-19 |
| Blocked by | none |
| Preconditions | Dana Reyes is signed in as an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| account | Dana Reyes |
| role | admin |
| status | approved |
| viewport | desktop, 1280 px wide |

**Steps**
1. Sign in with the test account in the test data.
2. Open the workspace at /.
3. Read the header.

**Expected result**

The "Admin" link is shown in the header.

### ACC-TC-U-055-01 – Keyboard user can reach the Approve button on a pending member row

| Field | Value |
|---|---|
| AC | ACC-AC-U-055 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-12, ACC-FE-20 |
| Blocked by | Q-06 |
| Preconditions | Dana Reyes is signed in as an approved administrator and uses the keyboard only. Priya Nair is a member with the status "pending". |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Priya Nair |
| input | keyboard only |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin using only the keyboard.
3. Press Tab until the "Approve" button on Priya Nair's row has focus.

**Expected result**

The "Approve" button on Priya Nair's row can be reached with the keyboard and has keyboard focus.

### ACC-TC-U-055-02 – Enter or Space on the focused Approve button approves the member

| Field | Value |
|---|---|
| AC | ACC-AC-U-055 |
| Type | UI |
| Priority | Medium |
| Screen | Admin page, Users tab (/admin) |
| Requirement | ACC-FE-12, ACC-FE-20 |
| Blocked by | Q-06 |
| Preconditions | Dana Reyes is signed in as an approved administrator and uses the keyboard only. Priya Nair is a member with the status "pending". Run once with Enter and once with Space, signing in again for each run. |

**Test data**

| Field | Value |
|---|---|
| administrator | Dana Reyes |
| member | Priya Nair |
| input | keyboard only |

**Steps**
1. Sign in with the test account in the test data.
2. Open the admin page at /admin using only the keyboard.
3. Press Tab until the "Approve" button on Priya Nair's row has focus.
4. Press Enter.
5. Sign in again and repeat steps 2 and 3, then press Space instead of Enter.

**Expected result**

Pressing Enter on "Approve" approves Priya Nair: the notice "Access approved" appears and her row shows the status "approved"; pressing Space does the same.

## Open questions

These are questions for the spec owner. Each one is a gap in the acceptance criteria, a conflict, or a set-up detail the expected result depends on. Questions that already exist in `requirements-frontend.md` are referenced by their Q number.

1. **Duplicate AC ID (ACC-AC-U-047).** `acceptance-criteria-frontend.md` uses `ACC-AC-U-047` twice: for the keyboard sign-out on the Pending page, and for the empty member list on the Admin page. The test cases for the first are `ACC-TC-U-047-01` and `-02`. The test case for the second is `ACC-TC-U-047-03`. The AC author should renumber one scenario. Test IDs are kept stable here until then.
2. **AI service address value (ACC-AC-U-024).** The acceptance criteria say the AI email column shows "the AI service address" but do not give the address. The expected result therefore refers to the address of the test environment. Confirm the value so the check can be exact.
3. **Set-up of in-progress and failed states.** The acceptance criteria describe these states but not how to create them: the sign-out in progress and failing (ACC-AC-U-007, -008), the access check in progress and failing (ACC-AC-U-016, -017), the retry in progress (ACC-AC-U-018), the member list loading, failing and empty (ACC-AC-U-045, -046, -047), and a change being saved or failing (ACC-AC-U-042, -044). The expected results do not depend on the method, but the runner needs one.
4. **Time zone for dates (ACC-AC-U-026).** The acceptance criteria give 09:30 and 14:05 without a time zone. The test assumes the times are shown in the test environment's time zone. Confirm the zone.
5. **Phone and desktop widths.** The acceptance criteria say "wide screen" and "phone-width screen" without a width. The plan uses 1280 px and 375 px. Confirm the breakpoint at which the admin header hides its badge and name (ACC-AC-U-050), since the requirement says only "below the small-screen breakpoint".
6. **Narrow-screen Admin link (ACC-AC-U-053, ACC-FE-19).** The acceptance criteria cover the header on a wide screen. ACC-FE-19 says the Admin link is a button on narrow screens. `ACC-TC-U-053-02` checks that an approved non-administrator sees neither the link nor the button on a phone. Confirm this reading.
7. **Second administrator (ACC-AC-U-031, ACC-AC-U-041).** The acceptance criteria refer to "a different administrator" without naming one. The plan uses any second approved administrator. Confirm the test account to use.
8. **"Try again" after a member list failure (ACC-AC-U-046).** The acceptance criteria show the button but not what it does. No case checks its result. Confirm the expected behaviour before adding one.
9. **Cached data on sign-out (ACC-FE-04).** The requirement says cached data is cleared on a successful sign-out. No acceptance criterion states this, so no case checks it.
10. **Not tested because no acceptance criterion covers them.** These requirement notes are not checked by any case: the brief flash before an approved person is redirected (Q-01); whether a per-row busy indicator is wanted (Q-02); search and paging for the member list (Q-03); whether the Pending page should refresh on a timer rather than on window focus (Q-04); whether notices are announced to assistive technology (Q-07); the server's specific reason for a refused self-change (Q-08); and the default admin tab (Q-09). The tooltip reasons on own-row buttons are checked for hover only (ACC-TC-U-035-01, -036-01), so keyboard and screen-reader access to them (Q-05) is not checked.

### Questions that block an expected result

Q-06 (focus style for the sign-out and member action buttons) blocks the keyboard cases that confirm focus can be seen. They are listed with `blocked_by: Q-06`: ACC-TC-U-037-01, ACC-TC-U-047-01, ACC-TC-U-047-02, ACC-TC-U-055-01, ACC-TC-U-055-02.

## Coverage

### Acceptance criteria to test cases

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| ACC-AC-U-001 | ACC-TC-U-001-01 | ACC-FE-01 | Pending page (/pending) |
| ACC-AC-U-002 | ACC-TC-U-002-01, ACC-TC-U-002-02 | ACC-FE-03 | Pending page (/pending) |
| ACC-AC-U-003 | ACC-TC-U-003-01 | ACC-FE-04 | Pending page (/pending) |
| ACC-AC-U-004 | ACC-TC-U-004-01 | ACC-FE-02 | Blocked page (/blocked) |
| ACC-AC-U-005 | ACC-TC-U-005-01 | ACC-FE-03 | Blocked page (/blocked) |
| ACC-AC-U-006 | ACC-TC-U-006-01 | ACC-FE-04 | Pending page (/pending) |
| ACC-AC-U-007 | ACC-TC-U-007-01, ACC-TC-U-007-02 | ACC-FE-04 | Blocked page (/blocked) |
| ACC-AC-U-008 | ACC-TC-U-008-01 | ACC-FE-04 | Blocked page (/blocked) |
| ACC-AC-U-047 (duplicate ID, see open question 1) | ACC-TC-U-047-01, ACC-TC-U-047-02, ACC-TC-U-047-03 | ACC-FE-04, ACC-FE-17 | Pending page (/pending) |
| ACC-AC-U-009 | ACC-TC-U-009-01 | ACC-FE-05 | Pending page (/pending) |
| ACC-AC-U-010 | ACC-TC-U-010-01 | ACC-FE-05 | Blocked page (/blocked) |
| ACC-AC-U-011 | ACC-TC-U-011-01 | ACC-FE-05 | Pending page (/pending) |
| ACC-AC-U-012 | ACC-TC-U-012-01 | ACC-FE-05 | Workspace (/) |
| ACC-AC-U-013 | ACC-TC-U-013-01 | ACC-FE-05 | Admin page (/admin) |
| ACC-AC-U-014 | ACC-TC-U-014-01 | ACC-FE-05 | Pending page (/pending) |
| ACC-AC-U-015 | ACC-TC-U-015-01 | ACC-FE-05 | Blocked page (/blocked) |
| ACC-AC-U-016 | ACC-TC-U-016-01 | ACC-FE-06 | Access gate (all protected pages), shown on /pending |
| ACC-AC-U-017 | ACC-TC-U-017-01 | ACC-FE-07 | Access gate (all protected pages), shown on /pending |
| ACC-AC-U-018 | ACC-TC-U-018-01, ACC-TC-U-018-02 | ACC-FE-07 | Access gate (all protected pages), shown on /pending |
| ACC-AC-U-019 | ACC-TC-U-019-01 | ACC-FE-08 | Pending page (/pending) |
| ACC-AC-U-020 | ACC-TC-U-020-01 | ACC-FE-09 | Admin page, Users tab (/admin) |
| ACC-AC-U-021 | ACC-TC-U-021-01 | ACC-FE-09 | Admin page, Users tab (/admin) |
| ACC-AC-U-022 | ACC-TC-U-022-01 | ACC-FE-09 | Admin page, Users tab (/admin) |
| ACC-AC-U-023 | ACC-TC-U-023-01 | ACC-FE-10 | Admin page, Users tab (/admin) |
| ACC-AC-U-024 | ACC-TC-U-024-01, ACC-TC-U-024-02 | ACC-FE-10, ACC-FE-11 | Admin page, Users tab (/admin) |
| ACC-AC-U-025 | ACC-TC-U-025-01 | ACC-FE-11 | Admin page, Users tab (/admin) |
| ACC-AC-U-026 | ACC-TC-U-026-01 | ACC-FE-11 | Admin page, Users tab (/admin) |
| ACC-AC-U-027 | ACC-TC-U-027-01 | ACC-FE-11 | Admin page, Users tab (/admin) |
| ACC-AC-U-028 | ACC-TC-U-028-01, ACC-TC-U-028-02 | ACC-FE-10 | Admin page, Users tab (/admin) |
| ACC-AC-U-029 | ACC-TC-U-029-01 | ACC-FE-10 | Admin page, Users tab (/admin) |
| ACC-AC-U-030 | ACC-TC-U-030-01 | ACC-FE-12 | Admin page, Users tab (/admin) |
| ACC-AC-U-031 | ACC-TC-U-031-01 | ACC-FE-12 | Admin page, Users tab (/admin) |
| ACC-AC-U-032 | ACC-TC-U-032-01 | ACC-FE-12 | Admin page, Users tab (/admin) |
| ACC-AC-U-033 | ACC-TC-U-033-01 | ACC-FE-12 | Admin page, Users tab (/admin) |
| ACC-AC-U-034 | ACC-TC-U-034-01, ACC-TC-U-034-02 | ACC-FE-13 | Admin page, Users tab (/admin) |
| ACC-AC-U-035 | ACC-TC-U-035-01 | ACC-FE-13 | Admin page, Users tab (/admin) |
| ACC-AC-U-036 | ACC-TC-U-036-01 | ACC-FE-13 | Admin page, Users tab (/admin) |
| ACC-AC-U-037 | ACC-TC-U-037-01 | ACC-FE-13, ACC-FE-20 | Admin page, Users tab (/admin) |
| ACC-AC-U-038 | ACC-TC-U-038-01 | ACC-FE-15, ACC-FE-16 | Admin page, Users tab (/admin) |
| ACC-AC-U-039 | ACC-TC-U-039-01 | ACC-FE-15 | Admin page, Users tab (/admin) |
| ACC-AC-U-040 | ACC-TC-U-040-01 | ACC-FE-15 | Admin page, Users tab (/admin) |
| ACC-AC-U-041 | ACC-TC-U-041-01 | ACC-FE-15 | Admin page, Users tab (/admin) |
| ACC-AC-U-042 | ACC-TC-U-042-01 | ACC-FE-15 | Admin page, Users tab (/admin) |
| ACC-AC-U-043 | ACC-TC-U-043-01 | ACC-FE-16 | Admin page, Users tab (/admin) |
| ACC-AC-U-044 | ACC-TC-U-044-01 | ACC-FE-14 | Admin page, Users tab (/admin) |
| ACC-AC-U-045 | ACC-TC-U-045-01 | ACC-FE-17 | Admin page, Users tab (/admin) |
| ACC-AC-U-046 | ACC-TC-U-046-01 | ACC-FE-17 | Admin page, Users tab (/admin) |
| ACC-AC-U-048 | ACC-TC-U-048-01 | ACC-FE-20 | Admin page (/admin) |
| ACC-AC-U-049 | ACC-TC-U-049-01 | ACC-FE-18 | Pending page (/pending) |
| ACC-AC-U-050 | ACC-TC-U-050-01 | ACC-FE-18 | Admin page (/admin) |
| ACC-AC-U-051 | ACC-TC-U-051-01 | ACC-FE-18 | Admin page, Users tab (/admin) |
| ACC-AC-U-052 | ACC-TC-U-052-01 | ACC-FE-18 | Admin page (/admin) |
| ACC-AC-U-053 | ACC-TC-U-053-01, ACC-TC-U-053-02 | ACC-FE-19 | Workspace (/) |
| ACC-AC-U-054 | ACC-TC-U-054-01 | ACC-FE-19 | Workspace (/) |
| ACC-AC-U-055 | ACC-TC-U-055-01, ACC-TC-U-055-02 | ACC-FE-12, ACC-FE-20 | Admin page, Users tab (/admin) |

ACs covered: 55 of 55 unique AC IDs (56 scenarios in the file).

### Requirements with no test case

None. Every frontend requirement (ACC-FE-01 to ACC-FE-20) has at least one test case.

