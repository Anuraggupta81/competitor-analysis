# App Shell (Frontend) – Test Cases

Status: as-built test plan. Source: `acceptance-criteria-frontend.md` (section UI AC) and `requirements-frontend.md`. Test cases are derived from the UI AC scenarios only. Expected results are taken from the criteria and the requirement wording.

## Test plan summary

**Scope.** The UI acceptance criteria AC-U-001 to AC-U-061 of the app shell: the not-found page, the addresses and access redirects, the access check screens, the browser tab titles and sharing details, the Something went wrong screen, the notification area, the shell-wide data behaviour, and the automated accessibility and lint checks. The frontend AC file has no Functional AC section, so there are no functional test cases here.

**Out of scope.** The content of the Sign in, awaiting-approval, access-paused, dashboard and admin pages. Those have their own specs. These tests only cover how the shell reaches those pages and what it reports around them.

**Test types.** All test cases are UI tests (`ui`). Each test case is run from a fresh browser session unless its preconditions say otherwise. A scenario with several "Then" steps that move between addresses is split into one test case per address.

**ID convention.** Test case IDs are `APP-TC-U-nnn-nn`, where `nnn` is the number of the UI AC scenario (AC-U-nnn in the criteria file). For example, AC-U-001 gives APP-TC-U-001-01 and APP-TC-U-001-02. ACs are cited as they appear in the criteria file.

**Environment.** The base address comes from the environment variable `APP_BASE_URL`. Run against a local or staging build, never production, because some tests change data. Desktop cases use a 1280-pixel-wide window. Phone cases use a 375-pixel-wide window. The criteria give no pixel values, so these are test conventions (see T-Q-04).

**Test accounts.** Values come from environment variables. No passwords are written in this file.

| Account | Email variable | Password variable | Notes |
|---|---|---|---|
| Pending | `APP_TEST_PENDING_EMAIL` | `APP_TEST_PENDING_PASSWORD` | Access pending approval |
| Blocked | `APP_TEST_BLOCKED_EMAIL` | `APP_TEST_BLOCKED_PASSWORD` | Access blocked |
| Approved | `APP_TEST_APPROVED_EMAIL` | `APP_TEST_APPROVED_PASSWORD` | Approved, not an administrator |
| Administrator | `APP_TEST_ADMIN_EMAIL` | `APP_TEST_ADMIN_PASSWORD` | Approved, with the administrator role |

**Forced states.** Some states cannot be reached by normal use: a failed access check, a page that fails, a failed save, a server refusal, a slow request, a failed sign-out. Each test case says what the test setup forces. The forcing method is test setup, not expected behaviour. The sign-in itself uses the Sign in page as specified in its own spec.

**Accessibility scans.** The automated scans cover only the dashboard, the admin settings view and the admin users view (Q-11). Scans of the other views are not part of these test cases.

## Test cases

### APP-TC-U-001-01 – Unknown address shows the not-found page

| Field | Value |
|---|---|
| AC | AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-01 |
| Requirement | APP-FE-12, APP-FE-13 |
| Blocked by | Q-01 |
| Preconditions | The visitor is not signed in. No page in the app matches the address in the test data. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /this-page-does-not-exist |

**Steps**

1. Open the base address followed by the address in the test data.
2. Wait until the page has finished loading.
3. Look at the heading and the line of text on the page.

**Expected result**

- A warning icon is shown next to the heading "404 Page Not Found".
- The line "Did you forget to add the page to the router?" is shown under the heading.

### APP-TC-U-001-02 – Near-miss address with a capital letter shows the not-found page

| Field | Value |
|---|---|
| AC | AC-U-001 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-01 |
| Requirement | APP-FE-01, APP-FE-12, APP-FE-13 |
| Blocked by | Q-13 |
| Preconditions | The visitor is not signed in. Matching of addresses is exact, so the address in the test data matches no page. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /Login |

**Steps**

1. Open the base address followed by the address in the test data.
2. Wait until the page has finished loading.
3. Look at the heading and the line of text on the page.

**Expected result**

- A warning icon is shown next to the heading "404 Page Not Found".
- The line "Did you forget to add the page to the router?" is shown under the heading.
- The Sign in page is not shown.

### APP-TC-U-002-01 – Not-found page shows no link and no button

| Field | Value |
|---|---|
| AC | AC-U-002 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-01 |
| Requirement | APP-FE-14 |
| Blocked by | Q-03 |
| Preconditions | The visitor is on the not-found page (opened from the test data address). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /this-page-does-not-exist |

**Steps**

1. Open the base address followed by the address in the test data.
2. Look over the whole page, including the card, for any link or button.

**Expected result**

- No link is shown on the page.
- No button is shown on the page.

### APP-TC-U-002-02 – Browser back control is a way to leave the not-found page

| Field | Value |
|---|---|
| AC | AC-U-002 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-01 |
| Requirement | APP-FE-14 |
| Blocked by | Q-03 |
| Preconditions | The visitor opened the sign-in address first and then typed an address that matches no page. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| first address | /login |
| address | /this-page-does-not-exist |

**Steps**

1. Open the base address followed by the first address in the test data.
2. Click in the address bar, type the address in the test data and press Enter.
3. Wait until the not-found page is shown.
4. Select the browser's back control.

**Expected result**

- The browser's back control takes the visitor away from the not-found page to the previous address.
- The not-found page is no longer shown.

### APP-TC-U-003-01 – Not-found page fits a phone-width screen

| Field | Value |
|---|---|
| AC | AC-U-003 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-01 |
| Requirement | APP-FE-13 |
| Blocked by | None |
| Preconditions | The visitor is on a phone-width screen. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| viewport width | 375 pixels (phone width) |
| address | /this-page-does-not-exist |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Open the base address followed by the address in the test data.
3. Look at the white card and the text in it.
4. Try to scroll the page sideways.

**Expected result**

- The card is centred on the page with space on both sides.
- The heading "404 Page Not Found" and the line "Did you forget to add the page to the router?" are inside the screen width.
- The page does not scroll sideways.

### APP-TC-U-004-01 – Pressing Tab on the not-found page moves focus to no control

| Field | Value |
|---|---|
| AC | AC-U-004 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-01 |
| Requirement | APP-FE-14 |
| Blocked by | Q-03 |
| Preconditions | The visitor uses only the keyboard and is on the not-found page. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /this-page-does-not-exist |
| Tab presses | 10 |

**Steps**

1. Open the base address followed by the address in the test data, without using the mouse.
2. Press the Tab key once.
3. Repeat the Tab key press until the total number of presses in the test data is reached, watching for any control that takes focus.

**Expected result**

- No control on the page takes keyboard focus at any press of the Tab key.

### APP-TC-U-005-01 – Sign-in address shows the Sign in page to a visitor who is not signed in

| Field | Value |
|---|---|
| AC | AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-01 |
| Blocked by | None |
| Preconditions | The visitor is not signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /login |

**Steps**

1. Open the base address followed by the address in the test data.
2. Wait until the page has finished loading.

**Expected result**

- The Sign in page is shown.

### APP-TC-U-005-02 – Awaiting-approval address sends a visitor who is not signed in to Sign in

| Field | Value |
|---|---|
| AC | AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-01, APP-FE-03 |
| Blocked by | None |
| Preconditions | The visitor is not signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /pending |

**Steps**

1. Open the base address followed by the address in the test data.
2. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the Sign in page.

### APP-TC-U-005-03 – Access-paused address sends a visitor who is not signed in to Sign in

| Field | Value |
|---|---|
| AC | AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-01, APP-FE-03 |
| Blocked by | None |
| Preconditions | The visitor is not signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /blocked |

**Steps**

1. Open the base address followed by the address in the test data.
2. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the Sign in page.

### APP-TC-U-006-01 – Sign-in page opens at the configured base address

| Field | Value |
|---|---|
| AC | AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-02 |
| Blocked by | None |
| Preconditions | The app is served from its configured base address. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /login |

**Steps**

1. Open the base address followed by the address in the test data.
2. Look at the address bar.

**Expected result**

- The Sign in page is shown.
- The address bar keeps the configured base address at the start of the address.

### APP-TC-U-007-01 – Signed-out visitor opening the start page is taken to Sign in

| Field | Value |
|---|---|
| AC | AC-U-007 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-03 |
| Blocked by | None |
| Preconditions | The visitor is not signed in and has just opened the app in a new browser tab. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | / (start page, the base address with nothing after it) |

**Steps**

1. Open the base address (the start page) in the browser.
2. Wait until the page has finished moving.
3. Select the browser's back control.

**Expected result**

- The visitor is taken to the Sign in page.
- After the browser's back control is selected, the start page is not shown again.

### APP-TC-U-008-01 – Pending user opening the start page is taken to the awaiting-approval page

| Field | Value |
|---|---|
| AC | AC-U-008 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-04 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the pending test account, whose access is pending approval. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | pending test account |
| email | env:APP_TEST_PENDING_EMAIL |
| password | env:APP_TEST_PENDING_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the pending test account on the Sign in page.
2. Open the start page address (the base address with nothing after it).
3. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the awaiting-approval page.
- The dashboard is not shown.

### APP-TC-U-009-01 – Blocked user opening the start page is taken to the access-paused page

| Field | Value |
|---|---|
| AC | AC-U-009 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-04 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the blocked test account, whose access has been blocked. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | blocked test account |
| email | env:APP_TEST_BLOCKED_EMAIL |
| password | env:APP_TEST_BLOCKED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the blocked test account on the Sign in page.
2. Open the start page address (the base address with nothing after it).
3. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the access-paused page.
- The dashboard is not shown.

### APP-TC-U-010-01 – Approved user opening the awaiting-approval page is taken to the start page

| Field | Value |
|---|---|
| AC | AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-05 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | /pending |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the base address followed by the address in the test data.
3. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the start page of the app (the dashboard).

### APP-TC-U-011-01 – Approved user opening the access-paused page is taken to the start page

| Field | Value |
|---|---|
| AC | AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-05 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | /blocked |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the base address followed by the address in the test data.
3. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the start page of the app (the dashboard).

### APP-TC-U-012-01 – Approved user without the admin role opening the admin page is taken to the start page

| Field | Value |
|---|---|
| AC | AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-06 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account, which does not have the administrator role. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | /admin |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the base address followed by the address in the test data.
3. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the start page of the app (the dashboard).
- The admin page is not shown.

### APP-TC-U-013-01 – Signed-out visitor opening the admin page is taken to Sign in

| Field | Value |
|---|---|
| AC | AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-06 |
| Blocked by | None |
| Preconditions | The visitor is not signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /admin |

**Steps**

1. Open the base address followed by the address in the test data.
2. Wait until the page has finished moving.

**Expected result**

- The visitor is taken to the Sign in page.

### APP-TC-U-014-01 – Loading placeholder shows while the signed-in status is checked

| Field | Value |
|---|---|
| AC | AC-U-014 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-07 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The signed-in status check is slowed down for this test (test setup: delay that status request) so the loading state can be seen. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address.
3. Look at the page while the signed-in status is still being checked.

**Expected result**

- Grey placeholder blocks are shown where the page content will appear.
- The placeholder blocks contain no words.
- None of the page content is shown.

### APP-TC-U-015-01 – Access check failure shows the message and a Try again button

| Field | Value |
|---|---|
| AC | AC-U-015 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-08 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The signed-in status check fails for this test (test setup: make that status request fail). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address.
3. Wait until the access check has failed.

**Expected result**

- The heading "We couldn't confirm your access" is shown.
- The line "Your session could not be checked. Retry to continue securely." is shown.
- A "Try again" button is shown.
- The name "Competitor Lens" is shown above the message.

### APP-TC-U-016-01 – Retry shows the Retrying label and cannot be pressed twice

| Field | Value |
|---|---|
| AC | AC-U-016 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-08 |
| Blocked by | None |
| Preconditions | The access check has failed and the "Try again" button is shown. The retry is slowed down for this test (test setup) so the label can be read. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Select the "Try again" button.
2. Look at the button label while the check runs.
3. Select the button again while it reads "Retrying".

**Expected result**

- The button reads "Retrying" while the check runs.
- The button cannot be pressed while it reads "Retrying".

### APP-TC-U-017-01 – Successful retry shows the page

| Field | Value |
|---|---|
| AC | AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-08 |
| Blocked by | None |
| Preconditions | The access check has failed once and the visitor pressed "Try again". The second check succeeds (test setup: only the first status request fails). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address.
3. Wait until the access check has failed.
4. Select the "Try again" button.
5. Wait until the check has finished.

**Expected result**

- The start page of the app is shown in place of the message.
- The heading "We couldn't confirm your access" is no longer shown.

### APP-TC-U-018-01 – Access check failure fits a phone-width screen

| Field | Value |
|---|---|
| AC | AC-U-018 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-04 |
| Requirement | APP-FE-08 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account on a phone-width screen. The signed-in status check fails for this test (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| viewport width | 375 pixels (phone width) |
| address | / (start page) |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Sign in with the approved test account on the Sign in page.
3. Open the start page address and wait until the access check has failed.
4. Look at the heading, the line of text and the "Try again" button.
5. Try to reach the "Try again" button by scrolling, without scrolling sideways.

**Expected result**

- The heading, the line of text and the "Try again" button all fit within the screen width.
- The "Try again" button can be reached without sideways scrolling.

### APP-TC-U-019-01 – Sign-in page sets the browser tab title

| Field | Value |
|---|---|
| AC | AC-U-019 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-09 |
| Blocked by | None |
| Preconditions | The visitor is not signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /login |
| expected tab title | Sign in — Competitor Lens |

**Steps**

1. Open the base address followed by the address in the test data in a new browser tab.
2. Wait until the page has finished loading.
3. Read the title shown on the browser tab.

**Expected result**

- The browser tab shows the title "Sign in — Competitor Lens".

### APP-TC-U-020-01 – Dashboard sets the browser tab title

| Field | Value |
|---|---|
| AC | AC-U-020 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-09 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |
| expected tab title | Dashboard — Competitor Lens |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address.
3. Read the title shown on the browser tab.

**Expected result**

- The browser tab shows the title "Dashboard — Competitor Lens".

### APP-TC-U-021-01 – Admin page sets the browser tab title

| Field | Value |
|---|---|
| AC | AC-U-021 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-09 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the administrator test account. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| address | /admin |
| expected tab title | Administration — Competitor Lens |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the base address followed by the address in the test data.
3. Read the title shown on the browser tab.

**Expected result**

- The browser tab shows the title "Administration — Competitor Lens".

### APP-TC-U-022-01 – Default title shows when the page sets none

| Field | Value |
|---|---|
| AC | AC-U-022 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-11 |
| Blocked by | None |
| Preconditions | No page of the app has set its own title yet. The app's HTML is read directly, before any page script runs. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| expected default title | Competitor Lens |

**Steps**

1. Open a new browser tab and open the base address page source (view source).
2. Find the page title in the source.

**Expected result**

- The page title in the app's HTML is "Competitor Lens".

### APP-TC-U-023-01 – Sharing description carries the product line

| Field | Value |
|---|---|
| AC | AC-U-023 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-11 |
| Blocked by | None |
| Preconditions | The app's address is available to a link-preview tool that reads the page details. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| expected preview title | Competitor Lens |
| expected preview description | A focused competitor research workspace for marketers who want clarity about software markets. Access by invitation and approval. |

**Steps**

1. Open the base address in a link-preview tool, or view the page source and find the sharing tags.
2. Read the title and the description in the preview details.

**Expected result**

- The preview shows the title "Competitor Lens".
- The description reads "A focused competitor research workspace for marketers who want clarity about software markets. Access by invitation and approval."

### APP-TC-U-024-01 – Tab title from the dashboard stays after moving to the awaiting-approval page

| Field | Value |
|---|---|
| AC | AC-U-024 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-10 |
| Blocked by | Q-02 |
| Preconditions | The visitor is signed in with the approved test account and has the dashboard open with the tab title "Dashboard — Competitor Lens". |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | /pending |
| expected tab title | Dashboard — Competitor Lens |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address and check the browser tab title.
3. Open the base address followed by the address in the test data.
4. Wait until the page has finished moving.
5. Read the title shown on the browser tab.

**Expected result**

- The visitor is taken to the start page of the app.
- The browser tab still shows "Dashboard — Competitor Lens".

### APP-TC-U-025-01 – Tab title from the previous page stays on the not-found page

| Field | Value |
|---|---|
| AC | AC-U-025 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-05 |
| Requirement | APP-FE-10 |
| Blocked by | Q-02 |
| Preconditions | The visitor has the sign-in page open with the tab title "Sign in — Competitor Lens". |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| first address | /login |
| address | /this-page-does-not-exist |
| expected tab title | Sign in — Competitor Lens |

**Steps**

1. Open the base address followed by the first address in the test data and check the browser tab title.
2. In the same tab, type the address in the test data in the address bar and press Enter.
3. Wait until the page has finished loading.
4. Read the title shown on the browser tab.

**Expected result**

- The not-found page is shown.
- The browser tab shows the title "Sign in — Competitor Lens".

### APP-TC-U-026-01 – A page that fails shows the Something went wrong screen

| Field | Value |
|---|---|
| AC | AC-U-026 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-15, APP-FE-16 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account and has a page open. The page fails while it is being shown (test setup: force that page to fail). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address.
3. Wait until the page fails and the error screen appears.

**Expected result**

- The heading "Something went wrong" is shown.
- The line "This part of the app hit an error. The rest of the app is still running." is shown.
- A "Try again" button is shown.

### APP-TC-U-027-01 – Try again shows the page again

| Field | Value |
|---|---|
| AC | AC-U-027 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-16 |
| Blocked by | None |
| Preconditions | The Something went wrong screen is showing for the start page. The failure is cleared for this test (test setup), so the page renders on the next try. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Select the "Try again" button.

**Expected result**

- The start page is shown again.
- The heading "Something went wrong" and its line of text are no longer shown.

### APP-TC-U-028-01 – Repeated failure returns the Something went wrong screen

| Field | Value |
|---|---|
| AC | AC-U-028 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-16 |
| Blocked by | None |
| Preconditions | The visitor has pressed "Try again" and the page is still failing (test setup: keep the failure in place). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Select the "Try again" button.
2. Wait until the page fails again.

**Expected result**

- The Something went wrong screen is shown again.
- The heading and the line of text are the same as before: "Something went wrong" and "This part of the app hit an error. The rest of the app is still running."

### APP-TC-U-029-01 – Released build hides technical detail

| Field | Value |
|---|---|
| AC | AC-U-029 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-17 |
| Blocked by | None |
| Preconditions | The app is running as a released build (not development mode). A page fails (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| build | released build |

**Steps**

1. Open the app's released build at the base address.
2. Cause a page to fail (test setup).
3. Read the Something went wrong screen.

**Expected result**

- The heading "Something went wrong" is shown.
- The Something went wrong screen shows no technical error text.

### APP-TC-U-030-01 – Development build shows the technical error text

| Field | Value |
|---|---|
| AC | AC-U-030 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-17 |
| Blocked by | None |
| Preconditions | The app is running in development mode. A page fails (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| build | development mode |

**Steps**

1. Open the app in development mode at the base address.
2. Cause a page to fail (test setup).
3. Read the Something went wrong screen.

**Expected result**

- The Something went wrong screen shows the technical error text of the failure.
- The technical error text is shown in a grey box above the "Try again" button.

### APP-TC-U-031-01 – Moving to another address clears the Something went wrong screen

| Field | Value |
|---|---|
| AC | AC-U-031 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-18 |
| Blocked by | None |
| Preconditions | The Something went wrong screen is showing for one page. The failure applies only to that page (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| address | /login |

**Steps**

1. Look at the Something went wrong screen.
2. Click in the address bar, type the address in the test data and press Enter.
3. Wait until the page has finished loading.

**Expected result**

- The Sign in page is shown.
- The Something went wrong screen is no longer shown.

### APP-TC-U-032-01 – Something went wrong screen fits a phone-width screen

| Field | Value |
|---|---|
| AC | AC-U-032 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-16 |
| Blocked by | None |
| Preconditions | The Something went wrong screen is showing on a phone-width screen (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| viewport width | 375 pixels (phone width) |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Look at the heading, the line of text and the "Try again" button.

**Expected result**

- The heading "Something went wrong" fits within the screen width.
- The line "This part of the app hit an error. The rest of the app is still running." fits within the screen width.
- The "Try again" button fits within the screen width.

### APP-TC-U-033-01 – Keyboard user presses Try again with Enter

| Field | Value |
|---|---|
| AC | AC-U-033 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-16 |
| Blocked by | None |
| Preconditions | The Something went wrong screen is showing. The visitor uses only the keyboard. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| key | Enter |

**Steps**

1. Press the Tab key until the "Try again" button has keyboard focus.
2. Press the key in the test data.

**Expected result**

- The page is shown again.

### APP-TC-U-033-02 – Keyboard user presses Try again with Space

| Field | Value |
|---|---|
| AC | AC-U-033 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-16 |
| Blocked by | None |
| Preconditions | The Something went wrong screen is showing. The visitor uses only the keyboard. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| key | Space |

**Steps**

1. Press the Tab key until the "Try again" button has keyboard focus.
2. Press the key in the test data.

**Expected result**

- The page is shown again.

### APP-TC-U-034-01 – The error is recorded in the developer console

| Field | Value |
|---|---|
| AC | AC-U-034 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-02 |
| Requirement | APP-FE-19 |
| Blocked by | Q-08 |
| Preconditions | The visitor has the browser's developer console open on the Console view. A page fails (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |

**Steps**

1. Open the browser's developer console at the Console view.
2. Cause a page to fail (test setup).
3. Read the new entries in the console.

**Expected result**

- The console shows the error message.
- The console shows the place in the page where the error happened.

### APP-TC-U-035-01 – Notifications appear at the top of a phone-width screen

| Field | Value |
|---|---|
| AC | AC-U-035 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-20 |
| Blocked by | None |
| Preconditions | The visitor is on a phone-width screen. The administrator is signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| viewport width | 375 pixels (phone width) |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Sign in with the administrator test account on the Sign in page.
3. Cause a notification to be shown, using the trigger in the test data.
4. Look at where the notification appears on the screen.

**Expected result**

- The notification appears at the top of the screen.
- The notification spans the screen width.

### APP-TC-U-036-01 – Notifications appear at the bottom right of a wide screen

| Field | Value |
|---|---|
| AC | AC-U-036 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-20 |
| Blocked by | None |
| Preconditions | The visitor is on a desktop-width screen. The administrator is signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| viewport width | 1280 pixels (desktop width) |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |

**Steps**

1. Set the browser window to the viewport width in the test data.
2. Sign in with the administrator test account on the Sign in page.
3. Cause a notification to be shown, using the trigger in the test data.
4. Look at where the notification appears and measure its width.

**Expected result**

- The notification appears in the bottom right corner of the screen.
- The notification is no wider than 420 pixels.

### APP-TC-U-037-01 – A new notification replaces the one showing

| Field | Value |
|---|---|
| AC | AC-U-037 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-21 |
| Blocked by | Q-06 |
| Preconditions | The visitor is signed in with the approved test account. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| first title | Analysis started |
| second title | Report download failed |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Submit a valid research input on the dashboard so that "Analysis started" is shown.
3. While it is still showing, cause a report download to fail so that "Report download failed" is shown.
4. Look at the notification area.

**Expected result**

- Only the notification "Report download failed" is shown.
- The notification "Analysis started" is no longer on the screen.

### APP-TC-U-038-01 – Notification shows a bold title and a description below it

| Field | Value |
|---|---|
| AC | AC-U-038 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-22 |
| Blocked by | None |
| Preconditions | The administrator is signed in. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Cause a notification to be shown, using the trigger in the test data.
3. Look at the title and the description of the notification.

**Expected result**

- The title "Settings saved" is shown in bold.
- The description "The competitor maximum and default have been updated." sits under the title.

### APP-TC-U-039-01 – Close control dismisses the notification

| Field | Value |
|---|---|
| AC | AC-U-039 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-22 |
| Blocked by | None |
| Preconditions | A notification is showing. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |

**Steps**

1. Cause a notification to be shown, using the trigger in the test data.
2. Select the close control (the X icon) on the notification.

**Expected result**

- The notification leaves the screen.

### APP-TC-U-040-01 – Swiping a notification away dismisses it

| Field | Value |
|---|---|
| AC | AC-U-040 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-22 |
| Blocked by | None |
| Preconditions | A notification is showing on a touch screen. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |
| gesture | swipe to the side |

**Steps**

1. Cause a notification to be shown on a touch screen (or touch emulation), using the trigger in the test data.
2. Place a finger on the notification and swipe it to the side.

**Expected result**

- The notification leaves the screen.

### APP-TC-U-041-01 – Keyboard user reaches the close control with Enter

| Field | Value |
|---|---|
| AC | AC-U-041 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-22 |
| Blocked by | Q-04 |
| Preconditions | A notification is showing. The visitor uses only the keyboard. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |
| key | Enter |

**Steps**

1. Cause a notification to be shown, using the trigger in the test data.
2. Press the Tab key until the close control of the notification has keyboard focus.
3. Press the key in the test data.

**Expected result**

- The notification leaves the screen.

### APP-TC-U-041-02 – Keyboard user reaches the close control with Space

| Field | Value |
|---|---|
| AC | AC-U-041 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-22 |
| Blocked by | Q-04 |
| Preconditions | A notification is showing. The visitor uses only the keyboard. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |
| key | Space |

**Steps**

1. Cause a notification to be shown, using the trigger in the test data.
2. Press the Tab key until the close control of the notification has keyboard focus.
3. Press the key in the test data.

**Expected result**

- The notification leaves the screen.

### APP-TC-U-042-01 – Notification leaves the screen after its default display time

| Field | Value |
|---|---|
| AC | AC-U-042 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-23 |
| Blocked by | Q-05 |
| Preconditions | A notification is showing and the visitor does not interact with it. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| trigger | saving the competitor settings successfully (see APP-TC-U-051-01) |

**Steps**

1. Cause a notification to be shown, using the trigger in the test data.
2. Do not touch the notification or the page. Note the time the notification appeared.
3. Wait until its default display time has passed.
4. Look at the notification area.

**Expected result**

- After its default display time has passed, the notification is no longer on the screen.

### APP-TC-U-043-01 – Accepted comparison shows "Analysis started"

| Field | Value |
|---|---|
| AC | AC-U-043 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account and is on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address (the dashboard).
3. Enter the research input in the test data.
4. Submit the research input.

**Expected result**

- The notification "Analysis started" is shown.
- Its description reads "We’re gathering evidence for your comparison."

### APP-TC-U-044-01 – Finished comparison shows "Analysis complete"

| Field | Value |
|---|---|
| AC | AC-U-044 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. A comparison started by this user has finished successfully (test setup: let the run complete). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Wait until the comparison has finished successfully.
3. Look at the notification area.

**Expected result**

- The notification "Analysis complete" is shown.
- Its description reads "Your comparison results are ready."

### APP-TC-U-045-01 – Failed comparison shows "Analysis failed" with the error text from the run

| Field | Value |
|---|---|
| AC | AC-U-045 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. A comparison started by this user finishes with a failure, and the run returns error text (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Wait until the comparison has finished with a failure.
3. Look at the title and the description of the notification.

**Expected result**

- The notification "Analysis failed" is shown.
- The description shows the error text returned by the run, exactly as the run returned it.

### APP-TC-U-045-02 – Failed comparison with no error text shows the default description

| Field | Value |
|---|---|
| AC | AC-U-045 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. A comparison started by this user finishes with a failure, and the run returns no error text (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Wait until the comparison has finished with a failure.
3. Look at the title and the description of the notification.

**Expected result**

- The notification "Analysis failed" is shown.
- The description reads "The comparison could not be completed."

### APP-TC-U-046-01 – Rejected research input shows a check message

| Field | Value |
|---|---|
| AC | AC-U-046 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account and is on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | an input the dashboard cannot accept (the dashboard's own validation decides which input this is) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address (the dashboard).
3. Enter the research input in the test data.
4. Submit the research input.

**Expected result**

- The notification "Check your research input" is shown.
- The description shows the reason the input was not accepted.

### APP-TC-U-047-01 – Non-admin with no comparisons left sees Daily limit reached before sending

| Field | Value |
|---|---|
| AC | AC-U-047 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account, which is not an administrator. The account has no comparisons left today (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address (the dashboard).
3. Enter the research input in the test data.
4. Submit the research input.

**Expected result**

- The notification "Daily limit reached" is shown.
- Its description reads "Your available comparisons reset with the daily allowance."
- No comparison is started: no "Analysis started" notification appears.

### APP-TC-U-048-01 – Server refusal for the daily limit shows Daily limit reached with the server message

| Field | Value |
|---|---|
| AC | AC-U-048 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The server refuses the comparison because the user has reached the limit for the past 24 hours, and the refusal includes a message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Look at the title and the description of the notification.

**Expected result**

- The notification "Daily limit reached" is shown.
- The description shows the server's message exactly as the server gave it.

### APP-TC-U-048-02 – Server refusal for the daily limit with no server message shows the default description

| Field | Value |
|---|---|
| AC | AC-U-048 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The server refuses the comparison because the user has reached the limit for the past 24 hours, and the refusal includes no message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Look at the title and the description of the notification.

**Expected result**

- The notification "Daily limit reached" is shown.
- The description reads "You have reached your comparison limit for the past 24 hours."

### APP-TC-U-049-01 – Other server refusal shows Analysis could not start with the server message

| Field | Value |
|---|---|
| AC | AC-U-049 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The server refuses the comparison for a reason other than the limit, and the refusal includes a message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Look at the title and the description of the notification.

**Expected result**

- The notification "Analysis could not start" is shown.
- The description shows the server's message exactly as the server gave it.

### APP-TC-U-049-02 – Other server refusal with no server message shows the error's own message

| Field | Value |
|---|---|
| AC | AC-U-049 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The server refuses the comparison for a reason other than the limit, gives no message, and the error has its own message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Look at the title and the description of the notification.

**Expected result**

- The notification "Analysis could not start" is shown.
- The description shows the error's own message.

### APP-TC-U-049-03 – Other server refusal with no message of any kind shows the default description

| Field | Value |
|---|---|
| AC | AC-U-049 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The server refuses the comparison for a reason other than the limit, and neither the server nor the error gives a message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| research input | a valid research input (the values are set by the dashboard spec) |

**Steps**

1. Start a comparison as in APP-TC-U-043-01.
2. Look at the title and the description of the notification.

**Expected result**

- The notification "Analysis could not start" is shown.
- The description reads "Please check your input and try again."

### APP-TC-U-050-01 – Failed report download shows Report download failed with the error message

| Field | Value |
|---|---|
| AC | AC-U-050 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. A report download fails with an error message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Ask to download a comparison report whose download fails.
3. Look at the title and the description of the notification.

**Expected result**

- The notification "Report download failed" is shown.
- The description shows the error message.

### APP-TC-U-050-02 – Failed report download with no error message shows the default description

| Field | Value |
|---|---|
| AC | AC-U-050 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. A report download fails and gives no error message (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Ask to download a comparison report whose download fails.
3. Look at the title and the description of the notification.

**Expected result**

- The notification "Report download failed" is shown.
- The description reads "Please try again."

### APP-TC-U-051-01 – Saved admin settings show Settings saved

| Field | Value |
|---|---|
| AC | AC-U-051 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The administrator is signed in and the save succeeds. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| competitor maximum | a new valid value (chosen by the tester within the settings rules) |
| competitor default | a new valid value (chosen by the tester within the settings rules) |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the administration page.
3. Change the competitor maximum and the competitor default to the values in the test data.
4. Save the changes.
5. Look at the title and the description of the notification.

**Expected result**

- The notification "Settings saved" is shown.
- The description reads "The competitor maximum and default have been updated."

### APP-TC-U-052-01 – Settings that fail to save show Settings were not saved

| Field | Value |
|---|---|
| AC | AC-U-052 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The administrator is signed in. The save of the competitor settings fails (test setup: block the save request or the connection). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the administration page.
3. Change a competitor setting and save the changes.
4. Look at the title and the description of the notification.

**Expected result**

- The notification "Settings were not saved" is shown.
- The description reads "Check your connection and try again."

### APP-TC-U-053-01 – Member change shows the member's name in the confirmation

| Field | Value |
|---|---|
| AC | AC-U-053 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The administrator is signed in. The change to a member's access is saved. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| member name | env:APP_TEST_MEMBER_NAME |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the administration page at the users view.
3. Change the access of the member named in the test data and save the change.
4. Look at the confirmation notification.

**Expected result**

- A confirmation notification is shown.
- The description reads the member's name from the test data followed by "’s membership record has been updated."

### APP-TC-U-054-01 – Member change that fails shows Could not update member

| Field | Value |
|---|---|
| AC | AC-U-054 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The administrator is signed in. The change to a member's access is not saved (test setup: make the save fail). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the administration page at the users view.
3. Change the access of a member and save the change.
4. Look at the title and the description of the notification.

**Expected result**

- The notification "Could not update member" is shown.
- The description reads "The change was not saved. Refresh and try again."

### APP-TC-U-055-01 – Failed sign-out shows Sign-out failed

| Field | Value |
|---|---|
| AC | AC-U-055 |
| Type | UI |
| Priority | High |
| Screen | SCR-APP-03 |
| Requirement | APP-FE-24 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The sign-out fails (test setup: make the sign-out request fail). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Select "Sign out".
3. Look at the title and the description of the notification.

**Expected result**

- The notification "Sign-out failed" is shown.
- The description reads "Please try again."

### APP-TC-U-056-01 – A failed data request is tried once more before any error is shown

| Field | Value |
|---|---|
| AC | AC-U-056 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-25 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The first data request for the page fails and the second succeeds (test setup: fail only the first request). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address.
3. Wait until the page has finished loading.

**Expected result**

- No error message is shown on the page.
- The page is shown without an error.

### APP-TC-U-057-01 – Data on screen refreshes when the visitor returns to the browser window

| Field | Value |
|---|---|
| AC | AC-U-057 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-25 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account and has the start page open. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address and wait until it has loaded.
3. Switch to another window or tab.
4. Switch back to the app's browser window.

**Expected result**

- The data on the page is requested again from the system when the window is returned to.
- The page shows the refreshed data.

### APP-TC-U-058-01 – Dashboard passes the automated accessibility scan

| Field | Value |
|---|---|
| AC | AC-U-058 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-26 |
| Blocked by | None |
| Preconditions | The visitor is signed in with the approved test account. The dashboard is rendered for the automated check. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account (not an administrator) |
| email | env:APP_TEST_APPROVED_EMAIL |
| password | env:APP_TEST_APPROVED_PASSWORD |
| standards | WCAG 2.0 A and AA, WCAG 2.1 AA, WCAG 2.2 AA |
| address | / (start page) |

**Steps**

1. Sign in with the approved test account on the Sign in page.
2. Open the start page address and wait until the dashboard has loaded.
3. Run the project's automated accessibility scan on the dashboard against the standards in the test data.
4. Read the scan result.
5. Check the accessible name of the competitor count control with the browser's accessibility view.

**Expected result**

- The scan reports no violations.
- The competitor count control is named "Competitors" for screen readers.

### APP-TC-U-059-01 – Admin settings pass the automated accessibility scan

| Field | Value |
|---|---|
| AC | AC-U-059 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-26 |
| Blocked by | None |
| Preconditions | The administrator is signed in. The admin settings view is rendered for the automated check. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| standards | WCAG 2.0 A and AA, WCAG 2.1 AA, WCAG 2.2 AA |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the administration page at the settings view.
3. Run the project's automated accessibility scan on the admin settings view against the standards in the test data.
4. Read the scan result.
5. Check the accessible names of the maximum and the default competitor fields with the browser's accessibility view.

**Expected result**

- The scan reports no violations.
- The maximum competitor field and the default competitor field each have a name for screen readers.

### APP-TC-U-060-01 – Admin users view passes the automated accessibility scan

| Field | Value |
|---|---|
| AC | AC-U-060 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-26 |
| Blocked by | None |
| Preconditions | The administrator is signed in. The admin users view is rendered for the automated check, with an AI service account listed (test setup). |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| account | approved test account with the administrator role |
| email | env:APP_TEST_ADMIN_EMAIL |
| password | env:APP_TEST_ADMIN_PASSWORD |
| standards | WCAG 2.0 A and AA, WCAG 2.1 AA, WCAG 2.2 AA |
| AI service account | env:APP_TEST_AI_SERVICE_EMAIL |

**Steps**

1. Sign in with the administrator test account on the Sign in page.
2. Open the administration page at the users view.
3. Run the project's automated accessibility scan on the admin users view against the standards in the test data.
4. Read the scan result.
5. Look at the row of the AI service account and at any control that could change its email.

**Expected result**

- The scan reports no violations.
- The AI service account row is marked as read-only.
- No control to change the AI service email is shown.

### APP-TC-U-061-01 – Frontend lint check covers accessibility and React hook rules

| Field | Value |
|---|---|
| AC | AC-U-061 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-27 |
| Blocked by | None |
| Preconditions | The frontend source is ready for the release check. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| check | frontend lint check |

**Steps**

1. Run the frontend lint check on the frontend source.
2. Read which rule groups the check applies.

**Expected result**

- The check covers accessibility rules and React hook rules.
- The check passes only when no warnings are reported.

### APP-TC-U-061-02 – Frontend lint check fails on a warning with no error

| Field | Value |
|---|---|
| AC | AC-U-061 |
| Type | UI |
| Priority | Medium |
| Screen | SCR-APP-06 |
| Requirement | APP-FE-27 |
| Blocked by | None |
| Preconditions | A copy of the frontend source is used for this test, so the project itself is not changed (test setup). The copy contains one file that produces a warning and no error. |

**Test data**

| Field | Value |
|---|---|
| base address | env:APP_BASE_URL |
| check | frontend lint check |
| input | copy of the frontend source with one warning-only file (test setup) |

**Steps**

1. Run the frontend lint check on the copy of the frontend source.
2. Read the result of the check.
3. Read whether any error is reported.

**Expected result**

- The check fails.
- The failure is reported although no error is reported.

## Open questions

Requirement open questions (Q-01 to Q-13) are listed in `requirements-frontend.md` and referenced in each test case's Blocked by field. The questions below are for the test plan itself.

- T-Q-01: AC-U-024 is written for an approved user. An approved user who opens the awaiting-approval address is sent to the start page (AC-U-010), so the test checks the tab title after that move. Confirm the scenario is wanted as written.
- T-Q-02: AC-U-053 gives no title for the member confirmation. Requirement 4.1 says the title is set in code. The tests check the description only. Confirm the title text, so the title can be checked too.
- T-Q-03: AC-U-059 says the maximum and default competitor fields are named for screen readers, but does not give the names. The test checks that each field has a name. Confirm the names to check.
- T-Q-04: The phone width (375 pixels) and the desktop width (1280 pixels) are test conventions. The criteria say only phone-width and desktop-width. Confirm the widths.
- T-Q-05: The sign-in form labels and the admin page labels are defined in their own specs, not in this one. The steps refer to the Sign in page, the administration page and the dashboard by name only. Confirm the labels when those specs are available.

## Coverage

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| AC-U-001 | APP-TC-U-001-01, APP-TC-U-001-02 | APP-FE-01, APP-FE-12, APP-FE-13 | SCR-APP-01 |
| AC-U-002 | APP-TC-U-002-01, APP-TC-U-002-02 | APP-FE-14 | SCR-APP-01 |
| AC-U-003 | APP-TC-U-003-01 | APP-FE-13 | SCR-APP-01 |
| AC-U-004 | APP-TC-U-004-01 | APP-FE-14 | SCR-APP-01 |
| AC-U-005 | APP-TC-U-005-01, APP-TC-U-005-02, APP-TC-U-005-03 | APP-FE-01, APP-FE-03 | SCR-APP-04 |
| AC-U-006 | APP-TC-U-006-01 | APP-FE-02 | SCR-APP-04 |
| AC-U-007 | APP-TC-U-007-01 | APP-FE-03 | SCR-APP-04 |
| AC-U-008 | APP-TC-U-008-01 | APP-FE-04 | SCR-APP-04 |
| AC-U-009 | APP-TC-U-009-01 | APP-FE-04 | SCR-APP-04 |
| AC-U-010 | APP-TC-U-010-01 | APP-FE-05 | SCR-APP-04 |
| AC-U-011 | APP-TC-U-011-01 | APP-FE-05 | SCR-APP-04 |
| AC-U-012 | APP-TC-U-012-01 | APP-FE-06 | SCR-APP-04 |
| AC-U-013 | APP-TC-U-013-01 | APP-FE-06 | SCR-APP-04 |
| AC-U-014 | APP-TC-U-014-01 | APP-FE-07 | SCR-APP-04 |
| AC-U-015 | APP-TC-U-015-01 | APP-FE-08 | SCR-APP-04 |
| AC-U-016 | APP-TC-U-016-01 | APP-FE-08 | SCR-APP-04 |
| AC-U-017 | APP-TC-U-017-01 | APP-FE-08 | SCR-APP-04 |
| AC-U-018 | APP-TC-U-018-01 | APP-FE-08 | SCR-APP-04 |
| AC-U-019 | APP-TC-U-019-01 | APP-FE-09 | SCR-APP-05 |
| AC-U-020 | APP-TC-U-020-01 | APP-FE-09 | SCR-APP-05 |
| AC-U-021 | APP-TC-U-021-01 | APP-FE-09 | SCR-APP-05 |
| AC-U-022 | APP-TC-U-022-01 | APP-FE-11 | SCR-APP-05 |
| AC-U-023 | APP-TC-U-023-01 | APP-FE-11 | SCR-APP-05 |
| AC-U-024 | APP-TC-U-024-01 | APP-FE-10 | SCR-APP-05 |
| AC-U-025 | APP-TC-U-025-01 | APP-FE-10 | SCR-APP-05 |
| AC-U-026 | APP-TC-U-026-01 | APP-FE-15, APP-FE-16 | SCR-APP-02 |
| AC-U-027 | APP-TC-U-027-01 | APP-FE-16 | SCR-APP-02 |
| AC-U-028 | APP-TC-U-028-01 | APP-FE-16 | SCR-APP-02 |
| AC-U-029 | APP-TC-U-029-01 | APP-FE-17 | SCR-APP-02 |
| AC-U-030 | APP-TC-U-030-01 | APP-FE-17 | SCR-APP-02 |
| AC-U-031 | APP-TC-U-031-01 | APP-FE-18 | SCR-APP-02 |
| AC-U-032 | APP-TC-U-032-01 | APP-FE-16 | SCR-APP-02 |
| AC-U-033 | APP-TC-U-033-01, APP-TC-U-033-02 | APP-FE-16 | SCR-APP-02 |
| AC-U-034 | APP-TC-U-034-01 | APP-FE-19 | SCR-APP-02 |
| AC-U-035 | APP-TC-U-035-01 | APP-FE-20 | SCR-APP-03 |
| AC-U-036 | APP-TC-U-036-01 | APP-FE-20 | SCR-APP-03 |
| AC-U-037 | APP-TC-U-037-01 | APP-FE-21 | SCR-APP-03 |
| AC-U-038 | APP-TC-U-038-01 | APP-FE-22 | SCR-APP-03 |
| AC-U-039 | APP-TC-U-039-01 | APP-FE-22 | SCR-APP-03 |
| AC-U-040 | APP-TC-U-040-01 | APP-FE-22 | SCR-APP-03 |
| AC-U-041 | APP-TC-U-041-01, APP-TC-U-041-02 | APP-FE-22 | SCR-APP-03 |
| AC-U-042 | APP-TC-U-042-01 | APP-FE-23 | SCR-APP-03 |
| AC-U-043 | APP-TC-U-043-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-044 | APP-TC-U-044-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-045 | APP-TC-U-045-01, APP-TC-U-045-02 | APP-FE-24 | SCR-APP-03 |
| AC-U-046 | APP-TC-U-046-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-047 | APP-TC-U-047-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-048 | APP-TC-U-048-01, APP-TC-U-048-02 | APP-FE-24 | SCR-APP-03 |
| AC-U-049 | APP-TC-U-049-01, APP-TC-U-049-02, APP-TC-U-049-03 | APP-FE-24 | SCR-APP-03 |
| AC-U-050 | APP-TC-U-050-01, APP-TC-U-050-02 | APP-FE-24 | SCR-APP-03 |
| AC-U-051 | APP-TC-U-051-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-052 | APP-TC-U-052-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-053 | APP-TC-U-053-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-054 | APP-TC-U-054-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-055 | APP-TC-U-055-01 | APP-FE-24 | SCR-APP-03 |
| AC-U-056 | APP-TC-U-056-01 | APP-FE-25 | SCR-APP-06 |
| AC-U-057 | APP-TC-U-057-01 | APP-FE-25 | SCR-APP-06 |
| AC-U-058 | APP-TC-U-058-01 | APP-FE-26 | SCR-APP-06 |
| AC-U-059 | APP-TC-U-059-01 | APP-FE-26 | SCR-APP-06 |
| AC-U-060 | APP-TC-U-060-01 | APP-FE-26 | SCR-APP-06 |
| AC-U-061 | APP-TC-U-061-01, APP-TC-U-061-02 | APP-FE-27 | SCR-APP-06 |

**ACs covered:** 61 of 61.

**Requirements with no test case:** none. All 27 requirements (APP-FE-01 to APP-FE-27) have at least one test case.
