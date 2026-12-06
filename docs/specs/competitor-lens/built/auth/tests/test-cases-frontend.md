# Auth (Google sign-in and sessions) – Frontend Test Cases

Source: `acceptance-criteria-frontend.md` (section UI AC), `requirements-frontend.md`. Status: as built.

## Test plan summary

**Scope.** The 35 UI acceptance criteria for the sign-in page, the access gate and the sign-out controls. All test cases are type UI. Expected results come only from the UI AC. Where an open question in `requirements-frontend.md` affects an expected result, the case lists it under Blocked by and records the as-built behaviour without resolving the question.

**Environment.** A desktop browser window of 1280 px and a phone-width window of 375 px. The wide two-column layout starts at 1024 px (AUTH-FE-02). The screen reader cases (AUTH-AC-U-014, U-034, U-035) use a screen reader or the browser's accessibility tree view.

**Test data.** Signed-in states use the test accounts named in the environment variables in each case (approved, administrator, role "user", pending, blocked). No real account, password or secret is written in this file. The runner signs each account in through its own setup.

**Setup for timed and failure states.** The requirements do not say how loading, failed, configured or failed sign-out states are produced in a test environment. Each case states the condition to create. The method is open (OQ-T-03).

**Error banner addresses.** AUTH-FE-BR-01 maps each banner to the error code in the address after the sign-in page address, for example `/login?error=not_configured`.

**Priority.** High for test cases that verify a Must requirement. Medium for the Should requirement AUTH-FE-03.

**Multiple test cases per AC.** Scenarios that list several states, the scenario outline in AC U-013 (one case per row), and the boundary of the 15-second check in AC U-010 each have their own test cases.

## Test cases

### AUTH-TC-U-001-01 – Wide screen shows the identity panel beside the sign-in column

| Field | Value |
|---|---|
| AC | AUTH-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-01, AUTH-FE-02 |
| Blocked by | None |
| Preconditions | No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Viewport width | 1280 px (desktop width) |
| Address | /login |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Open the sign-in page at the address in the test data.
3. Read the browser tab title.
4. Look at the left and right halves of the page.

**Expected result**

- The browser tab title reads "Sign in — Competitor Lens".
- A dark identity panel is shown on the left.
- The sign-in column is shown on the right.

### AUTH-TC-U-002-01 – Identity panel shows the label, headline, description and footer

| Field | Value |
|---|---|
| AC | AUTH-AC-U-002 |
| Type | UI |
| Priority | Medium |
| Screen | Sign-in page |
| Requirement | AUTH-FE-03 |
| Blocked by | None |
| Preconditions | No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Viewport width | 1280 px (desktop width) |
| Address | /login |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Open the sign-in page at the address in the test data.
3. Read the identity panel from top to bottom.

**Expected result**

- The identity panel shows the label "Market research workspace".
- It shows the headline "See the market as it is, not as the pitch decks say.".
- It shows the description "A quiet place for marketers to study software competitors with clarity. Workspace access is approved by an administrator.".
- Its footer reads "Secure access · market intelligence".

### AUTH-TC-U-003-01 – Sign-in column shows the heading, the line, the button and the note

| Field | Value |
|---|---|
| AC | AUTH-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-04 |
| Blocked by | None |
| Preconditions | Google sign-in is configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Read the sign-in column.

**Expected result**

- The heading "Welcome back" is shown.
- The line "Use your Google account to access your workspace." is shown.
- A button labelled "Sign in with Google" is shown, with the Google mark.
- The note "New accounts wait for administrator approval before they can use the workspace. Service accounts are not accepted." is shown.

### AUTH-TC-U-004-01 – Sign-in column content appears in the expected top-to-bottom order

| Field | Value |
|---|---|
| AC | AUTH-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-04, AUTH-FE-08 |
| Blocked by | None |
| Preconditions | Google sign-in is not configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Read the sign-in column from top to bottom.

**Expected result**

- The heading "Welcome back" is the first item.
- The "Sign in with Google" button comes next.
- The notice "Google sign-in is not configured yet" is below the button.
- The note that starts "New accounts wait for administrator approval" is the last item.

### AUTH-TC-U-005-01 – Phone-width screen shows only the sign-in column with the brand mark above the heading

| Field | Value |
|---|---|
| AC | AUTH-AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-02 |
| Blocked by | None |
| Preconditions | Google sign-in is configured. |

**Test data**

| Field | Value |
|---|---|
| Viewport width | 375 px (phone width) |
| Address | /login |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Open the sign-in page at the address in the test data.
3. Look at the whole page.

**Expected result**

- The identity panel is not shown.
- The brand mark appears above the heading "Welcome back".
- The "Sign in with Google" button spans the full width of the sign-in column.

### AUTH-TC-U-006-01 – Status is loading and the button is not yet shown

| Field | Value |
|---|---|
| AC | AUTH-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-06 |
| Blocked by | None |
| Preconditions | The sign-in status response has not arrived yet (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data, while the sign-in status is still loading.
2. Look at the place where the button would be.

**Expected result**

- A grey placeholder bar is shown where the button will be.
- No "Sign in with Google" button is shown.
- No "not configured" notice is shown.

### AUTH-TC-U-007-01 – Status cannot be fetched and the visitor is offered a retry

| Field | Value |
|---|---|
| AC | AUTH-AC-U-007 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-07 |
| Blocked by | None |
| Preconditions | The sign-in status check fails (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Read the error block.

**Expected result**

- An error block is shown with the title "Could not reach Competitor Lens".
- It shows the detail "We could not check sign-in availability. Check your connection and retry.".
- A "Try again" button is shown.
- No "Sign in with Google" button is shown.

### AUTH-TC-U-008-01 – Retry during a check shows that it is retrying

| Field | Value |
|---|---|
| AC | AUTH-AC-U-008 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-07 |
| Blocked by | None |
| Preconditions | The sign-in status check has failed and the error block is shown. The next check is held open until the test releases it (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Select "Try again".
3. While the check is still running, look at the button.

**Expected result**

- The button reads "Retrying".
- The button is unavailable.

### AUTH-TC-U-008-02 – Sign-in button replaces the error block when the retry succeeds and sign-in is configured

| Field | Value |
|---|---|
| AC | AUTH-AC-U-008 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-07 |
| Blocked by | None |
| Preconditions | The sign-in status check has failed and the error block is shown. The retry succeeds and Google sign-in is configured (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Select "Try again".
3. Wait for the check to complete.

**Expected result**

- The "Sign in with Google" button appears in place of the error block.
- The error block with the title "Could not reach Competitor Lens" is no longer shown.

### AUTH-TC-U-009-01 – Not configured shows the disabled button and the notice

| Field | Value |
|---|---|
| AC | AUTH-AC-U-009 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-08, AUTH-FE-BR-03 |
| Blocked by | None |
| Preconditions | Google sign-in is not configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the "Sign in with Google" button and the notice below it.

**Expected result**

- The "Sign in with Google" button is shown but is unavailable.
- A notice reads "Google sign-in is not configured yet".
- The notice text reads "An administrator needs to finish setup. This page checks again every 15 seconds.".

### AUTH-TC-U-010-01 – Sign-in becomes available without a page reload

| Field | Value |
|---|---|
| AC | AUTH-AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-05, AUTH-FE-08 |
| Blocked by | None |
| Preconditions | The sign-in page is open and Google sign-in is not configured. The page has not been reloaded. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Configuration change | Google sign-in becomes configured while the page stays open |
| Wait | 15 seconds after the last check |

**Steps**

1. Open the sign-in page at the address in the test data. Google sign-in is not configured at this point.
2. Make Google sign-in configured in the test environment, while the page stays open.
3. Wait for 15 seconds since the last check. Do not reload the page.
4. Look at the sign-in column.

**Expected result**

- The notice "Google sign-in is not configured yet" is no longer shown.
- The "Sign in with Google" button is available to select.

### AUTH-TC-U-010-02 – Not-configured notice stays until 15 seconds have passed since the last check

| Field | Value |
|---|---|
| AC | AUTH-AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-05, AUTH-FE-08 |
| Blocked by | None |
| Preconditions | The sign-in page is open and Google sign-in is not configured. Google sign-in is configured in the test environment while the page stays open. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Configuration change | Google sign-in becomes configured while the page stays open |
| Wait | less than 15 seconds after the last check |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Make Google sign-in configured in the test environment, while the page stays open.
3. Look at the sign-in column before 15 seconds have passed since the last check. Do not reload the page.

**Expected result**

- The notice "Google sign-in is not configured yet" is still shown.
- The "Sign in with Google" button is still unavailable.

### AUTH-TC-U-011-01 – Configured sign-in shows an available button

| Field | Value |
|---|---|
| AC | AUTH-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-09 |
| Blocked by | None |
| Preconditions | Google sign-in is configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the "Sign in with Google" button.

**Expected result**

- The "Sign in with Google" button is available to select.
- No notice is shown.

### AUTH-TC-U-012-01 – Starting sign-in shows that Google is opening and blocks a second press

| Field | Value |
|---|---|
| AC | AUTH-AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-09, AUTH-FE-10, AUTH-FE-BR-03 |
| Blocked by | None |
| Preconditions | Google sign-in is configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Select "Sign in with Google".
3. Look at the button straight after selecting it.
4. Select the button again.

**Expected result**

- The button reads "Opening Google".
- The button is unavailable.
- A second selection does not start another sign-in.
- The browser goes to Google's sign-in page in the full browser window, not inside a frame.

### AUTH-TC-U-013-01 – Sign-in page shows the banner for: Google sign-in is not set up yet

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page because Google sign-in is not set up yet. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=not_configured |
| Error code | not_configured |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Sign-in unavailable".
- The banner text reads "Google sign-in is not configured yet. Please try again once an administrator has finished setup.".

### AUTH-TC-U-013-02 – Sign-in page shows the banner for: the Google account is a service account

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page because the Google account is a service account. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=service_account |
| Error code | service_account |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Service accounts cannot sign in".
- The banner text reads "This Google identity is a service account. Competitor Lens only accepts sign-in from a person's own Google account.".

### AUTH-TC-U-013-03 – Sign-in page shows the banner for: the account has been blocked

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01, AUTH-FE-BR-02 |
| Blocked by | Q-02 |
| Preconditions | A visitor is sent back to the sign-in page because the account has been blocked. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=blocked |
| Error code | blocked |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Access has been blocked".
- The banner text reads "This account has been blocked from Competitor Lens. Contact your administrator if you believe this is a mistake.".

### AUTH-TC-U-013-04 – Sign-in page shows the banner for: Google did not finish the sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page because Google did not finish the sign-in. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=oauth_failed |
| Error code | oauth_failed |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Google sign-in did not complete".
- The banner text reads "We could not finish signing you in with Google. Please try again.".

### AUTH-TC-U-013-05 – Sign-in page shows the banner for: the sign-in attempt expired or was opened in another tab

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page because the sign-in attempt expired or was opened in another tab. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=invalid_state |
| Error code | invalid_state |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Sign-in session expired".
- The banner text reads "The sign-in request expired or was opened in another tab. Start again from this page.".

### AUTH-TC-U-013-06 – Sign-in page shows the banner for: the email belongs to a different Google identity

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page because the email belongs to a different Google identity. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=email_conflict |
| Error code | email_conflict |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Email already linked".
- The banner text reads "This email is already associated with a different Google identity. Contact your administrator to resolve it.".

### AUTH-TC-U-013-07 – Sign-in page shows the banner for: something unexpected happened (any code not in the table)

| Field | Value |
|---|---|
| AC | AUTH-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11, AUTH-FE-BR-01 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page because something unexpected happened (any code not in the table). No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=unlisted_value |
| Error code | unlisted_value |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Look at the area above the "Sign in with Google" button.

**Expected result**

- An error banner is shown above the "Sign in with Google" button.
- The banner title reads "Sign-in failed".
- The banner text reads "Something went wrong while signing you in. Please try again.".

### AUTH-TC-U-014-01 – Error banner is announced to screen reader users

| Field | Value |
|---|---|
| AC | AUTH-AC-U-014 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11 |
| Blocked by | None |
| Preconditions | A visitor is sent back to the sign-in page after a failed sign-in (error code oauth_failed). |

**Test data**

| Field | Value |
|---|---|
| Address | /login?error=oauth_failed |
| Error code | oauth_failed |
| Tool | A screen reader or the browser accessibility tree view |

**Steps**

1. Start the screen reader.
2. Open the sign-in page at the address in the test data.
3. Listen for the announcement when the banner appears.
4. Move through the banner in reading order.

**Expected result**

- The error banner is announced as an alert when it appears.
- The title "Google sign-in did not complete" is read before the text "We could not finish signing you in with Google. Please try again.".

### AUTH-TC-U-015-01 – Clean visit shows no error banner

| Field | Value |
|---|---|
| AC | AUTH-AC-U-015 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-11 |
| Blocked by | None |
| Preconditions | No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data, with no reason in the address.

**Expected result**

- No error banner is shown.
- None of the banner titles or texts from the error table are shown.

### AUTH-TC-U-016-01 – Signed-in approved visitor who opens the sign-in page is taken to the workspace

| Field | Value |
|---|---|
| AC | AUTH-AC-U-016 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-12 |
| Blocked by | None |
| Preconditions | A signed-in approved person is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_APPROVED_ACCOUNT |
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Wait for the page to move on.
3. Select the browser Back control.

**Expected result**

- The visitor is taken to the workspace address.
- The sign-in page is not shown.
- Going back does not show the sign-in page.

### AUTH-TC-U-016-02 – Signed-in pending person who opens the sign-in page is moved on to the awaiting-approval page

| Field | Value |
|---|---|
| AC | AUTH-AC-U-016 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-12, AUTH-FE-14 |
| Blocked by | Q-01 |
| Preconditions | A signed-in person whose status is pending is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_PENDING_ACCOUNT |
| Address | /login |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Wait for the page to move on.

**Expected result**

- The visitor is taken to the workspace address, then to the awaiting-approval page.
- The sign-in page is not shown.
- Whether a message appears on the sign-in page for this case is open (Q-01). This case does not check for one.

### AUTH-TC-U-017-01 – Protected screen shows a loading view while access is checked

| Field | Value |
|---|---|
| AC | AUTH-AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-15 |
| Blocked by | None |
| Preconditions | The access check for the visitor is still running (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Look at the page while the access check is still running.

**Expected result**

- A placeholder layout of grey bars is shown.
- No workspace content is shown.

### AUTH-TC-U-018-01 – Failed access check offers a retry and shows no protected content

| Field | Value |
|---|---|
| AC | AUTH-AC-U-018 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-16 |
| Blocked by | None |
| Preconditions | The access check fails for the visitor (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Read the page.

**Expected result**

- The brand mark is shown.
- An error block is shown with the title "We couldn't confirm your access".
- It shows the detail "Your session could not be checked. Retry to continue securely.".
- A "Try again" button is shown.
- No workspace content is shown.

### AUTH-TC-U-019-01 – Retry on the access error shows that it is retrying

| Field | Value |
|---|---|
| AC | AUTH-AC-U-019 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-16 |
| Blocked by | None |
| Preconditions | The access error is shown. The next access check is held open until the test releases it (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Select "Try again".
3. While the check is still running, look at the button.

**Expected result**

- The button reads "Retrying".
- The button is unavailable.

### AUTH-TC-U-020-01 – Visitor who is not signed in and opens the workspace is sent to sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-U-020 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-13, AUTH-FE-14 |
| Blocked by | None |
| Preconditions | No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Wait for the page to move on.
3. Select the browser Back control.

**Expected result**

- The visitor is taken to the sign-in page.
- Going back does not show the workspace address.

### AUTH-TC-U-021-01 – Pending person is sent to the awaiting-approval page

| Field | Value |
|---|---|
| AC | AUTH-AC-U-021 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-13, AUTH-FE-14 |
| Blocked by | None |
| Preconditions | A signed-in person whose status is pending is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_PENDING_ACCOUNT |
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Wait for the page to move on.

**Expected result**

- The visitor is taken to the awaiting-approval page.
- No workspace content is shown.

### AUTH-TC-U-022-01 – Blocked person is sent to the blocked page

| Field | Value |
|---|---|
| AC | AUTH-AC-U-022 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-13, AUTH-FE-14 |
| Blocked by | None |
| Preconditions | A signed-in person whose status is blocked is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_BLOCKED_ACCOUNT |
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Wait for the page to move on.

**Expected result**

- The visitor is taken to the blocked page.
- No workspace content is shown.

### AUTH-TC-U-023-01 – Approved person opening the awaiting-approval page is taken to the workspace

| Field | Value |
|---|---|
| AC | AUTH-AC-U-023 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-14 |
| Blocked by | None |
| Preconditions | A signed-in person whose status is approved is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_APPROVED_ACCOUNT |
| Address | /pending |

**Steps**

1. Open the awaiting-approval page at the address in the test data.
2. Wait for the page to move on.

**Expected result**

- The visitor is taken to the workspace address.
- The awaiting-approval page is not shown.

### AUTH-TC-U-024-01 – Approved person sees the workspace once the check completes

| Field | Value |
|---|---|
| AC | AUTH-AC-U-024 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-17 |
| Blocked by | None |
| Preconditions | A signed-in person whose status is approved is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_APPROVED_ACCOUNT |
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Wait for the access check to complete.

**Expected result**

- The placeholder layout of grey bars is replaced by the workspace.
- No sign-in page, awaiting-approval page or blocked page is shown.

### AUTH-TC-U-025-01 – Person who is not an administrator is sent to the workspace from the admin page

| Field | Value |
|---|---|
| AC | AUTH-AC-U-025 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-13, AUTH-FE-14 |
| Blocked by | None |
| Preconditions | A signed-in approved person whose role is "user" is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_USER_ACCOUNT |
| Address | /admin |
| Role | user |

**Steps**

1. Open the admin page at the address in the test data.
2. Wait for the page to move on.

**Expected result**

- The visitor is taken to the workspace address.
- No admin page content is shown.

### AUTH-TC-U-026-01 – Administrator sees the admin page

| Field | Value |
|---|---|
| AC | AUTH-AC-U-026 |
| Type | UI |
| Priority | High |
| Screen | Access gate |
| Requirement | AUTH-FE-13, AUTH-FE-17 |
| Blocked by | None |
| Preconditions | A signed-in approved person whose role is "admin" is using the browser. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_ADMIN_ACCOUNT |
| Address | /admin |
| Role | admin |

**Steps**

1. Open the admin page at the address in the test data.
2. Wait for the access check to complete.

**Expected result**

- The admin page is shown. Its content is specified in another area (see Open questions OQ-T-02).
- The placeholder layout of grey bars is not shown.

### AUTH-TC-U-027-01 – Dashboard sign-out returns the person to the sign-in page

| Field | Value |
|---|---|
| AC | AUTH-AC-U-027 |
| Type | UI |
| Priority | High |
| Screen | Sign-out controls |
| Requirement | AUTH-FE-18 |
| Blocked by | None |
| Preconditions | An approved person is on the workspace. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_APPROVED_ACCOUNT |
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Select the sign-out control on the workspace (its label is open, see OQ-T-01).
3. Wait for the page to move on.
4. Select the browser Back control.

**Expected result**

- The person is taken to the sign-in page.
- Going back does not show the workspace address.

### AUTH-TC-U-028-01 – Access-state page shows the sign-out button

| Field | Value |
|---|---|
| AC | AUTH-AC-U-028 |
| Type | UI |
| Priority | High |
| Screen | Sign-out controls |
| Requirement | AUTH-FE-19 |
| Blocked by | None |
| Preconditions | A pending person is on the awaiting-approval page. |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_PENDING_ACCOUNT |
| Address | /pending |

**Steps**

1. Open the awaiting-approval page at the address in the test data.
2. Look for the sign-out button.

**Expected result**

- A "Sign out" button is shown.
- The "Sign out" button is available to select.

### AUTH-TC-U-028-02 – Access-state page sign-out shows the busy label while the request runs

| Field | Value |
|---|---|
| AC | AUTH-AC-U-028 |
| Type | UI |
| Priority | High |
| Screen | Sign-out controls |
| Requirement | AUTH-FE-19 |
| Blocked by | None |
| Preconditions | A pending person is on the awaiting-approval page. The sign-out request is held open until the test releases it (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_PENDING_ACCOUNT |
| Address | /pending |

**Steps**

1. Open the awaiting-approval page at the address in the test data.
2. Select "Sign out".
3. While the request is still running, look at the button.

**Expected result**

- The button reads "Signing out".
- The button is unavailable.

### AUTH-TC-U-029-01 – Failed sign-out on the access-state page shows a message

| Field | Value |
|---|---|
| AC | AUTH-AC-U-029 |
| Type | UI |
| Priority | High |
| Screen | Sign-out controls |
| Requirement | AUTH-FE-19 |
| Blocked by | None |
| Preconditions | A blocked person is on the blocked page. The sign-out request fails (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_BLOCKED_ACCOUNT |
| Address | /blocked |

**Steps**

1. Open the blocked page at the address in the test data.
2. Select "Sign out".
3. Wait for the message to appear.

**Expected result**

- A message appears with the title "Sign-out failed".
- The message reads "Please try again.".
- The person stays on the blocked page.

### AUTH-TC-U-030-01 – Failed sign-out on the workspace shows no message as built

| Field | Value |
|---|---|
| AC | AUTH-AC-U-030 |
| Type | UI |
| Priority | High |
| Screen | Sign-out controls |
| Requirement | AUTH-FE-18 |
| Blocked by | Q-03 |
| Preconditions | An approved person is on the workspace. The sign-out request fails (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Account | env:TEST_APPROVED_ACCOUNT |
| Address | / |

**Steps**

1. Open the workspace at the address in the test data.
2. Select the sign-out control on the workspace (its label is open, see OQ-T-01).
3. Wait for the request to finish.

**Expected result**

- No sign-out failure message is shown.

### AUTH-TC-U-031-01 – Sign-in button is reached with the keyboard and activated with Enter or Space

| Field | Value |
|---|---|
| AC | AUTH-AC-U-031 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-04, AUTH-FE-09 |
| Blocked by | None |
| Preconditions | Google sign-in is configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Keys | Tab, Enter, Space |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Press Tab repeatedly until the "Sign in with Google" button has focus.
3. Press Enter.
4. Open the sign-in page again at the address in the test data.
5. Press Tab repeatedly until the "Sign in with Google" button has focus.
6. Press Space.

**Expected result**

- The "Sign in with Google" button receives focus.
- After Enter, the button reads "Opening Google" and is unavailable, and sign-in starts.
- After Space, the button reads "Opening Google" and is unavailable, and sign-in starts.

### AUTH-TC-U-032-01 – Unavailable sign-in button is skipped by keyboard and not activated

| Field | Value |
|---|---|
| AC | AUTH-AC-U-032 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-08 |
| Blocked by | None |
| Preconditions | Google sign-in is not configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Keys | Tab, Enter, Space |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Press Tab repeatedly through the whole page and note whether the "Sign in with Google" button receives focus.
3. Select the "Sign in with Google" button with the mouse.
4. Press Enter.
5. Press Space.

**Expected result**

- The "Sign in with Google" button is marked as unavailable.
- Tab focus skips the "Sign in with Google" button.
- Pressing Enter or Space on it does nothing.
- The button keeps the text "Sign in with Google" and the browser does not go to Google.

### AUTH-TC-U-033-01 – Retry in the error block is reached with the keyboard

| Field | Value |
|---|---|
| AC | AUTH-AC-U-033 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-07, AUTH-FE-16 |
| Blocked by | None |
| Preconditions | The sign-in status error block is shown (see Open questions OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Keys | Tab, Enter |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Press Tab repeatedly until the "Try again" button has focus.
3. Press Enter.
4. While the check is still running, look at the button.

**Expected result**

- The "Try again" button receives focus.
- Pressing Enter retries the check.
- The button reads "Retrying" and is unavailable while the check runs.

### AUTH-TC-U-034-01 – Button name is the words "Sign in with Google" for screen readers

| Field | Value |
|---|---|
| AC | AUTH-AC-U-034 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-04 |
| Blocked by | None |
| Preconditions | Google sign-in is configured. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Tool | A screen reader or the browser accessibility tree view |

**Steps**

1. Open the sign-in page at the address in the test data.
2. Move the screen reader to the "Sign in with Google" button.

**Expected result**

- The button is announced as "Sign in with Google".
- The Google mark is not read out.

### AUTH-TC-U-035-01 – Sign-in column and identity panel headings are both listed for screen readers

| Field | Value |
|---|---|
| AC | AUTH-AC-U-035 |
| Type | UI |
| Priority | High |
| Screen | Sign-in page |
| Requirement | AUTH-FE-04 |
| Blocked by | None |
| Preconditions | No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| Address | /login |
| Tool | A screen reader or the browser accessibility tree view |

**Steps**

1. Open the sign-in page at the address in the test data.
2. List the headings on the page.

**Expected result**

- The heading "Welcome back" is listed for the sign-in column.
- The identity panel headline "See the market as it is, not as the pitch decks say." is listed as its own heading.

## Open questions

Open questions in `requirements-frontend.md` (Q-01 to Q-05) are referenced in Blocked by. The questions below are for the test design itself.

- **OQ-T-01:** The label of the sign-out control on the workspace is not given in the requirements or the ACs (AUTH-FE-18 says only "a sign-out control"). Cases AUTH-TC-U-027-01 and AUTH-TC-U-030-01 use the words "the sign-out control on the workspace". Confirm the visible label before the run.
- **OQ-T-02:** The content of the admin page, and the body of the awaiting-approval and blocked pages, are specified in other areas. Cases check the address, the placeholder and the absence of protected content only.
- **OQ-T-03:** The requirements do not say how the test environment produces the loading, failed-check, held-response, configuration-change and failed sign-out states. The runner must choose a method. The expected results do not depend on the method.

## Coverage

### AC to test cases

| AC | Test cases |
|---|---|
| AUTH-AC-U-001 | AUTH-TC-U-001-01 |
| AUTH-AC-U-002 | AUTH-TC-U-002-01 |
| AUTH-AC-U-003 | AUTH-TC-U-003-01 |
| AUTH-AC-U-004 | AUTH-TC-U-004-01 |
| AUTH-AC-U-005 | AUTH-TC-U-005-01 |
| AUTH-AC-U-006 | AUTH-TC-U-006-01 |
| AUTH-AC-U-007 | AUTH-TC-U-007-01 |
| AUTH-AC-U-008 | AUTH-TC-U-008-01, AUTH-TC-U-008-02 |
| AUTH-AC-U-009 | AUTH-TC-U-009-01 |
| AUTH-AC-U-010 | AUTH-TC-U-010-01, AUTH-TC-U-010-02 |
| AUTH-AC-U-011 | AUTH-TC-U-011-01 |
| AUTH-AC-U-012 | AUTH-TC-U-012-01 |
| AUTH-AC-U-013 | AUTH-TC-U-013-01, AUTH-TC-U-013-02, AUTH-TC-U-013-03, AUTH-TC-U-013-04, AUTH-TC-U-013-05, AUTH-TC-U-013-06, AUTH-TC-U-013-07 |
| AUTH-AC-U-014 | AUTH-TC-U-014-01 |
| AUTH-AC-U-015 | AUTH-TC-U-015-01 |
| AUTH-AC-U-016 | AUTH-TC-U-016-01, AUTH-TC-U-016-02 |
| AUTH-AC-U-017 | AUTH-TC-U-017-01 |
| AUTH-AC-U-018 | AUTH-TC-U-018-01 |
| AUTH-AC-U-019 | AUTH-TC-U-019-01 |
| AUTH-AC-U-020 | AUTH-TC-U-020-01 |
| AUTH-AC-U-021 | AUTH-TC-U-021-01 |
| AUTH-AC-U-022 | AUTH-TC-U-022-01 |
| AUTH-AC-U-023 | AUTH-TC-U-023-01 |
| AUTH-AC-U-024 | AUTH-TC-U-024-01 |
| AUTH-AC-U-025 | AUTH-TC-U-025-01 |
| AUTH-AC-U-026 | AUTH-TC-U-026-01 |
| AUTH-AC-U-027 | AUTH-TC-U-027-01 |
| AUTH-AC-U-028 | AUTH-TC-U-028-01, AUTH-TC-U-028-02 |
| AUTH-AC-U-029 | AUTH-TC-U-029-01 |
| AUTH-AC-U-030 | AUTH-TC-U-030-01 |
| AUTH-AC-U-031 | AUTH-TC-U-031-01 |
| AUTH-AC-U-032 | AUTH-TC-U-032-01 |
| AUTH-AC-U-033 | AUTH-TC-U-033-01 |
| AUTH-AC-U-034 | AUTH-TC-U-034-01 |
| AUTH-AC-U-035 | AUTH-TC-U-035-01 |

ACs covered: 35 of 35.

### Requirement to test cases

| Requirement | Test cases |
|---|---|
| AUTH-FE-01 | AUTH-TC-U-001-01 |
| AUTH-FE-02 | AUTH-TC-U-001-01, AUTH-TC-U-005-01 |
| AUTH-FE-03 | AUTH-TC-U-002-01 |
| AUTH-FE-04 | AUTH-TC-U-003-01, AUTH-TC-U-004-01, AUTH-TC-U-031-01, AUTH-TC-U-034-01, AUTH-TC-U-035-01 |
| AUTH-FE-05 | AUTH-TC-U-010-01, AUTH-TC-U-010-02 |
| AUTH-FE-06 | AUTH-TC-U-006-01 |
| AUTH-FE-07 | AUTH-TC-U-007-01, AUTH-TC-U-008-01, AUTH-TC-U-008-02, AUTH-TC-U-033-01 |
| AUTH-FE-08 | AUTH-TC-U-004-01, AUTH-TC-U-009-01, AUTH-TC-U-010-01, AUTH-TC-U-010-02, AUTH-TC-U-032-01 |
| AUTH-FE-09 | AUTH-TC-U-011-01, AUTH-TC-U-012-01, AUTH-TC-U-031-01 |
| AUTH-FE-10 | AUTH-TC-U-012-01 |
| AUTH-FE-11 | AUTH-TC-U-013-01, AUTH-TC-U-013-02, AUTH-TC-U-013-03, AUTH-TC-U-013-04, AUTH-TC-U-013-05, AUTH-TC-U-013-06, AUTH-TC-U-013-07, AUTH-TC-U-014-01, AUTH-TC-U-015-01 |
| AUTH-FE-12 | AUTH-TC-U-016-01, AUTH-TC-U-016-02 |
| AUTH-FE-13 | AUTH-TC-U-020-01, AUTH-TC-U-021-01, AUTH-TC-U-022-01, AUTH-TC-U-025-01, AUTH-TC-U-026-01 |
| AUTH-FE-14 | AUTH-TC-U-016-02, AUTH-TC-U-020-01, AUTH-TC-U-021-01, AUTH-TC-U-022-01, AUTH-TC-U-023-01, AUTH-TC-U-025-01 |
| AUTH-FE-15 | AUTH-TC-U-017-01 |
| AUTH-FE-16 | AUTH-TC-U-018-01, AUTH-TC-U-019-01, AUTH-TC-U-033-01 |
| AUTH-FE-17 | AUTH-TC-U-024-01, AUTH-TC-U-026-01 |
| AUTH-FE-18 | AUTH-TC-U-027-01, AUTH-TC-U-030-01 |
| AUTH-FE-19 | AUTH-TC-U-028-01, AUTH-TC-U-028-02, AUTH-TC-U-029-01 |
| AUTH-FE-BR-01 | AUTH-TC-U-013-01, AUTH-TC-U-013-02, AUTH-TC-U-013-03, AUTH-TC-U-013-04, AUTH-TC-U-013-05, AUTH-TC-U-013-06, AUTH-TC-U-013-07 |
| AUTH-FE-BR-02 | AUTH-TC-U-013-03 |
| AUTH-FE-BR-03 | AUTH-TC-U-009-01, AUTH-TC-U-012-01 |

### Requirements with no test case

- **AUTH-FE-20:** Describes how the sign-out and status requests send credentials, not what a person sees. The UI outcome is checked in AUTH-TC-U-027-01; the request-level check belongs to the backend or API test set.
- **AUTH-FE-BR-04:** Internal routing rule (the gate does not cache its own decision). It is not observable in the UI without changing the person's status mid-session, which no AC specifies.
