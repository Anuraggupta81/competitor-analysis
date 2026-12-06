# Competitor Discovery – Search Sources Panel – Test Cases (Frontend, UI)

## Test plan summary

- **Scope:** the search sources panel inside the dashboard comparison result, as built (DSC-SCR-01). Requirements: `requirements-frontend.md` (DSC-FE-01 to DSC-FE-12). Acceptance criteria: `acceptance-criteria-frontend.md`, section UI AC (DSC-AC-U-001 to DSC-AC-U-026).
- **Test type:** all cases are UI (`ui`). Priority follows the requirement: Must gives High, Should gives Medium.
- **Environment:** a local or staging build of the application. Never production, because the tests create comparisons.
- **Test data:** comparisons are created in advance with the sources, queries and suggestion blocks listed in each case. Secret values come from environment variables (`env:` prefix) and are never written in this file.
- **Labels and messages:** taken from the acceptance criteria and the requirements file. No mockups exist for this as-built area, so the wording in the ACs is the only reference.
- **Results:** each expected result is one or more checks. A failed check is a failing result, not a reason to change the expected result.

## Test cases

### DSC-TC-U-001-01 – Panel appears in a finished comparison that has search sources

| Field | Value |
|---|---|
| AC | DSC-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-01 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Scroll through the comparison result and find the search sources panel.

**Expected result**

- A panel titled "Competitor search sources" is shown inside the comparison result.

### DSC-TC-U-002-01 – Panel is a labelled region whose heading matches its label

| Field | Value |
|---|---|
| AC | DSC-AC-U-002 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-04 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Find the search sources panel in the comparison result.
4. Open the browser developer tools and view the accessibility tree at the panel.

**Expected result**

- The panel is announced as a region named "Competitor search sources".
- The heading inside the panel reads "Competitor search sources".

### DSC-TC-U-003-01 – Source appears as a link with its title, an outgoing-link arrow and its address

| Field | Value |
|---|---|
| AC | DSC-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-05 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Look at the source list in the search sources panel.
4. Move the pointer over the link "Pricing page" and read the address shown at the bottom of the browser window.

**Expected result**

- The panel shows a link with the text "Pricing page".
- The link is marked with an outgoing-link arrow.
- The link leads to "https://vendor.example/pricing".

### DSC-TC-U-004-01 – Source link opens in a new tab and the new tab does not receive the comparison page address

| Field | Value |
|---|---|
| AC | DSC-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-05 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources (see test data). A page that shows the referrer address it receives is available (see open question OQ-T-03). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| referrer_check_page | a page that displays the referrer it received (OQ-T-03) |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Select the link "Pricing page" in the search sources panel.
4. Look at the browser tab that opens.
5. On the new tab, check the referrer shown by the referrer check page.

**Expected result**

- The page opens in a new browser tab.
- The new tab does not receive the address of the comparison page (no referrer is sent).

### DSC-TC-U-005-01 – Sources are listed in the order the search returned them

| Field | Value |
|---|---|
| AC | DSC-AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-05 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has three search sources in the order below. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_sources_in_order | First result | https://vendor.example/first; Second result | https://vendor.example/second; Third result | https://vendor.example/third |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Read the list of links in the search sources panel from top to bottom.

**Expected result**

- The links are listed in the order "First result", "Second result", "Third result".

### DSC-TC-U-006-01 – Panel shows the no-sources message when the comparison has no source links

| Field | Value |
|---|---|
| AC | DSC-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | empty |
| Requirement | DSC-FE-06 |
| Blocked by | Q-01 |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search grounding with no source links. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_sources | none |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Look at the search sources panel in the comparison result.

**Expected result**

- The panel shows the message "No source links were returned."
- No source links are shown in the panel.

**Blocked by open question:** Q-01 (code versus intent): the owner may change the no-sources message or save the sources; the expected message may change.

### DSC-TC-U-006-02 – No-sources message after a page reload of a Gemini comparison (open question Q-01)

| Field | Value |
|---|---|
| AC | DSC-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | empty |
| Requirement | DSC-FE-06 |
| Blocked by | Q-01 |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search grounding with no source links after the page is reloaded (see open question Q-01). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_sources | none after reload |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Reload the browser page.
4. Look at the search sources panel in the comparison result.

**Expected result**

- The panel shows the message "No source links were returned."
- No source links are shown in the panel.

**Blocked by open question:** Q-01 (code versus intent): the owner may change the no-sources message or save the sources; the expected message may change.

### DSC-TC-U-007-01 – Search queries line lists each query separated by a middle dot

| Field | Value |
|---|---|
| AC | DSC-AC-U-007 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-07 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources and the two search queries below. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| search_queries | vendor alternatives; vendor pricing |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Read the line below the source links in the search sources panel.

**Expected result**

- The panel shows the line "Search queries: vendor alternatives · vendor pricing".

### DSC-TC-U-008-01 – Search queries line is hidden when the comparison has no search queries

| Field | Value |
|---|---|
| AC | DSC-AC-U-008 |
| Type | UI |
| Priority | Medium |
| Screen | DSC-SCR-01 |
| State | empty |
| Requirement | DSC-FE-07 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources and no search queries. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| search_queries | none |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Read the whole search sources panel.

**Expected result**

- The panel shows no line beginning "Search queries".

### DSC-TC-U-009-01 – Panel content appears in the fixed order for a Gemini comparison

| Field | Value |
|---|---|
| AC | DSC-AC-U-009 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-04, DSC-FE-05, DSC-FE-07, DSC-FE-08 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search sources, search queries and a suggestion block (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| search_queries | vendor alternatives |
| suggestion_block | present |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Read the search sources panel from top to bottom.

**Expected result**

- From top to bottom the panel shows: the heading "Competitor search sources", the source links, the line "Search queries: vendor alternatives", then the sub-heading "Google Search Suggestions" with its preview box.

### DSC-TC-U-010-01 – Suggestion block shows under its sub-heading in a full-width preview box about 144 pixels tall

| Field | Value |
|---|---|
| AC | DSC-AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-08 |
| Blocked by | Q-03 |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search sources, search queries and a suggestion block (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block | present |
| expected_height | about 144 pixels (see OQ-T-02) |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Find the sub-heading "Google Search Suggestions" in the panel.
4. Look at the preview box directly below the sub-heading.
5. Measure the width and height of the preview box with the browser developer tools.

**Expected result**

- The sub-heading "Google Search Suggestions" is shown.
- A preview box is shown below the sub-heading and holds the suggestion block.
- The preview box is the full width of the panel.
- The preview box is about 144 pixels tall.

**Blocked by open question:** Q-03: the owner may change the fixed 144-pixel height or the cut-off behaviour.

### DSC-TC-U-011-01 – Script in the suggestion block does not run

| Field | Value |
|---|---|
| AC | DSC-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | disabled |
| Requirement | DSC-FE-08 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has a suggestion block that contains a script which would write the text SCRIPT-RAN on the page. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block_script | document.body.append('SCRIPT-RAN') |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Wait until the comparison result has finished loading.
4. Look at the whole comparison page, including the preview box, for the text "SCRIPT-RAN".

**Expected result**

- The text "SCRIPT-RAN" does not appear anywhere on the page or in the preview box.

### DSC-TC-U-011-02 – Preview box does not receive the comparison page address

| Field | Value |
|---|---|
| AC | DSC-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | disabled |
| Requirement | DSC-FE-08 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has a suggestion block that contains a script which would write the comparison page address into the preview box. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block_script | write the address of the page that contains the preview box |
| page_address | the address shown in the browser address bar on the comparison page |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Wait until the comparison result has finished loading.
4. Look at the preview box and the rest of the comparison page for any web address.

**Expected result**

- No address of the comparison page is shown in the preview box or elsewhere on the page.

### DSC-TC-U-011-03 – Preview box cannot open pop-ups, submit forms or use device features

| Field | Value |
|---|---|
| AC | DSC-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | disabled |
| Requirement | DSC-FE-08 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has a suggestion block that contains a link which tries to open a new window, a form with a submit button, and a request for camera access. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block_contents | link that opens a new window; form with a Submit button; camera access request |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Select the link inside the preview box.
4. Select the submit button of the form inside the preview box.
5. Watch for any new browser window and any browser permission prompt for the camera.

**Expected result**

- No pop-up window or new browser tab opens.
- The form is not submitted and the comparison page does not reload.
- No browser permission prompt for the camera appears.

### DSC-TC-U-012-01 – Image in the suggestion block does not appear on the page and shows no alert

| Field | Value |
|---|---|
| AC | DSC-AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | disabled |
| Requirement | DSC-FE-08, DSC-FE-09 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has a suggestion block that contains an image which fails to load and has an error handler that shows "alert". |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block_contents | image that fails to load, with an error handler that shows an alert |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Wait until the comparison result has finished loading.
4. Look for any browser alert dialog.
5. Look at the comparison page outside the preview box for the image.

**Expected result**

- No image from the suggestion block appears on the comparison page.
- No alert is shown.

### DSC-TC-U-012-02 – Suggestion text is not shown as page text outside the preview box

| Field | Value |
|---|---|
| AC | DSC-AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | disabled |
| Requirement | DSC-FE-08, DSC-FE-09 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has a suggestion block whose text is "Suggestion text fixture". |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block_text | Suggestion text fixture |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Wait until the comparison result has finished loading.
4. Look at the comparison page outside the preview box for the text "Suggestion text fixture".

**Expected result**

- The text "Suggestion text fixture" is not shown as page text outside the preview box.

### DSC-TC-U-013-01 – Source title containing markup is shown as plain text

| Field | Value |
|---|---|
| AC | DSC-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-09 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has a search source whose title is written below. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | <b>Bold</b> pricing | https://vendor.example/bold |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Read the link in the search sources panel.

**Expected result**

- The link text reads exactly "<b>Bold</b> pricing", including the angle brackets.
- No part of the title is shown in bold.

### DSC-TC-U-014-01 – No panel and no placeholder appear when the comparison has no search grounding

| Field | Value |
|---|---|
| AC | DSC-AC-U-014 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | empty |
| Requirement | DSC-FE-02 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has no search grounding. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_grounding | none |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Read the whole comparison result, including the area below the comparison details.

**Expected result**

- The comparison result shows no panel titled "Competitor search sources".
- No placeholder for the panel is shown.

### DSC-TC-U-015-01 – Panel appears below the progress steps while the analysis is still running

| Field | Value |
|---|---|
| AC | DSC-AC-U-015 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | loading |
| Requirement | DSC-FE-03 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A comparison owned by the test user is still running, has found its competitors and has search sources. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| comparison_status | running |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the running comparison from the dashboard list.
3. Read the comparison result from top to bottom.

**Expected result**

- The progress steps are shown first.
- The search sources panel is shown below the progress steps.

### DSC-TC-U-016-01 – Panel stays visible for a failed comparison, with the failure notice below it

| Field | Value |
|---|---|
| AC | DSC-AC-U-016 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | error |
| Requirement | DSC-FE-03 |
| Blocked by | Q-04 |
| Preconditions | The test user is an approved user and can sign in. A comparison owned by the test user failed after discovery and has search sources. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| comparison_status | failed |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the failed comparison from the dashboard list.
3. Read the comparison result from top to bottom.

**Expected result**

- The search sources panel is shown.
- The failure notice is shown below the panel.

**Blocked by open question:** Q-04: the owner may decide that sources from a failed comparison are not shown.

### DSC-TC-U-017-01 – Loading view replaces the panel while comparison details load

| Field | Value |
|---|---|
| AC | DSC-AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | loading |
| Requirement | DSC-FE-12 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. The comparison details request is slowed down in the browser developer tools so that details are still loading. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| network | details request slowed down |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Look at the comparison result while the details are still loading.

**Expected result**

- The comparison result shows the loading view "Loading comparison details".
- The search sources panel is not shown.

### DSC-TC-U-018-01 – Error message replaces the panel when comparison details cannot load

| Field | Value |
|---|---|
| AC | DSC-AC-U-018 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | error |
| Requirement | DSC-FE-12 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. The comparison details request is made to fail in the browser developer tools. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| network | details request blocked |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Look at the comparison result.

**Expected result**

- The comparison result shows the message "This comparison could not load."
- The search sources panel is not shown.

### DSC-TC-U-019-01 – Panel has no buttons or text fields, and its only links are the source links

| Field | Value |
|---|---|
| AC | DSC-AC-U-019 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | disabled |
| Requirement | DSC-FE-10 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search sources, search queries and a suggestion block (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| search_queries | vendor alternatives |
| suggestion_block | present |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Look at the search sources panel for any button.
4. Look at the search sources panel for any text box.
5. Press Tab from the start of the page and note every stop inside the panel.

**Expected result**

- The panel contains no buttons.
- The panel contains no text fields.
- The only links in the panel are the source links.

### DSC-TC-U-020-01 – At phone width long source links wrap onto new lines and the panel does not scroll sideways

| Field | Value |
|---|---|
| AC | DSC-AC-U-020 |
| Type | UI |
| Priority | Medium |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-11 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has five source titles of 60 or more characters each. The browser window is 375 pixels wide (see open question OQ-T-05). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_sources | five long titles, each 60 or more characters |
| window_width | 375 pixels |

**Steps**

1. Set the browser window to 375 pixels wide.
2. Sign in with the email and password in the test data.
3. Open the finished comparison from the dashboard list.
4. Read the five source links in the search sources panel.
5. Try to scroll the panel sideways.

**Expected result**

- Each of the five source links is fully readable.
- The links wrap onto new lines inside the panel.
- The panel does not scroll sideways.

### DSC-TC-U-021-01 – At phone width the suggestion preview box keeps the width of the panel

| Field | Value |
|---|---|
| AC | DSC-AC-U-021 |
| Type | UI |
| Priority | Medium |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-11 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search sources, search queries and a suggestion block (see test data). The browser window is 375 pixels wide (see open question OQ-T-05). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block | present |
| window_width | 375 pixels |

**Steps**

1. Set the browser window to 375 pixels wide.
2. Sign in with the email and password in the test data.
3. Open the finished Gemini comparison from the dashboard list.
4. Look at the preview box below the "Google Search Suggestions" sub-heading.
5. Check whether the preview box reaches past the edge of the panel.

**Expected result**

- The preview box fills the width of the panel.
- The preview box does not extend past the panel edge.

### DSC-TC-U-022-01 – Keyboard user reaches every source link in order and opens one with Enter

| Field | Value |
|---|---|
| AC | DSC-AC-U-022 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-05, DSC-FE-10 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has the three search sources in the order below. |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_sources_in_order | First result | https://vendor.example/first; Second result | https://vendor.example/second; Third result | https://vendor.example/third |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Click an empty area of the page, then press Tab repeatedly and note each source link that receives focus.
4. When the link "Second result" has focus, press Enter.

**Expected result**

- Each source link receives focus in the order the links appear: "First result", "Second result", "Third result".
- Pressing Enter on the focused "Second result" link opens it in a new tab.

### DSC-TC-U-023-01 – Focused source link shows a visible focus outline (open question Q-02)

| Field | Value |
|---|---|
| AC | DSC-AC-U-023 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-05 |
| Blocked by | Q-02 |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Press Tab until the link "Pricing page" has keyboard focus.
4. Look at the link while it has focus.

**Expected result**

- A focus outline is visible around the link "Pricing page".
- The outline is the browser's default focus outline, because the panel sets none of its own.

**Blocked by open question:** Q-02: the owner may require an explicit visible focus style, which would change the expected outline.

### DSC-TC-U-024-01 – Suggestion preview box is announced by its title

| Field | Value |
|---|---|
| AC | DSC-AC-U-024 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-10 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search sources, search queries and a suggestion block (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| suggestion_block | present |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Open the browser developer tools and view the accessibility tree at the preview box below "Google Search Suggestions".

**Expected result**

- The preview box is announced by the title "Google Search Suggestions".

### DSC-TC-U-025-01 – Decorative icons are not read out by screen readers

| Field | Value |
|---|---|
| AC | DSC-AC-U-025 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-10 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished comparison owned by the test user has search sources (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| search_queries | vendor alternatives |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished comparison from the dashboard list.
3. Open the browser developer tools and view the accessibility tree at the search sources panel.
4. Check the search icon in the panel heading and the arrow after the "Pricing page" link.

**Expected result**

- The search icon is not read out.
- The outgoing-link arrow is not read out.

### DSC-TC-U-026-01 – Automated accessibility check of the panel finds no WCAG 2.2 AA violations

| Field | Value |
|---|---|
| AC | DSC-AC-U-026 |
| Type | UI |
| Priority | High |
| Screen | DSC-SCR-01 |
| State | success |
| Requirement | DSC-FE-10 |
| Blocked by | None |
| Preconditions | The test user is an approved user and can sign in. A finished Gemini comparison owned by the test user has search sources, search queries and a suggestion block (see test data). |

**Test data**

| Field | Value |
|---|---|
| email | env:TEST_USER_EMAIL |
| password | env:TEST_USER_PASSWORD |
| search_source | Pricing page | https://vendor.example/pricing |
| suggestion_block | present |
| check_scope | search sources panel, excluding the contents of the preview box (see OQ-T-01) |

**Steps**

1. Sign in with the email and password in the test data.
2. Open the finished Gemini comparison from the dashboard list.
3. Run the project's automated accessibility check on the search sources panel, excluding the contents of the preview box.
4. Read the check results.

**Expected result**

- The check reports no violations against the WCAG 2.2 AA rules for the panel, outside the contents of the preview box.

## Open questions

**From the requirements file (these block the expected results listed):**

- **Q-01** (code versus intent): blocks DSC-TC-U-006-01 and DSC-TC-U-006-02. The no-sources message may change, or sources may be saved after reload. The expected result is the AC wording and is not resolved here.
- **Q-02** (focus style): blocks DSC-TC-U-023-01. The expected outline is the browser default unless the owner requires an explicit style.
- **Q-03** (fixed height): blocks DSC-TC-U-010-01. The 144-pixel height and the cut-off behaviour are to be confirmed.
- **Q-04** (failed comparisons): blocks DSC-TC-U-016-01. Whether sources from a failed comparison should be shown is to be confirmed.

**Test-method questions (do not block an expected result, but the tester must settle them before running):**

- **OQ-T-01:** AC DSC-AC-U-026 names no accessibility tool. Use the project's own check and state the rule set used (WCAG 2.2 AA, as the AC says).
- **OQ-T-02:** AC DSC-AC-U-010 says "about 144 pixels" and gives no tolerance. Agree a measurement tolerance before running DSC-TC-U-010-01.
- **OQ-T-03:** AC DSC-AC-U-004 needs a page that shows the referrer it receives. The test environment must provide one.
- **OQ-T-04:** AC DSC-AC-U-016 gives no wording for the failure notice. DSC-TC-U-016-01 checks only that it is shown below the panel.
- **OQ-T-05:** "phone width" in DSC-AC-U-020 and DSC-AC-U-021 is taken as 375 pixels here. Confirm the width.
- **OQ-T-06:** Checks that a script does not run, that pop-ups do not open (DSC-AC-U-011) and that the focus outline is the browser default (DSC-AC-U-023) depend on how the harness observes the page. The expected results are the AC wording only.
- **OQ-T-07:** Lazy loading of the preview box, which DSC-FE-08 mentions, is not observable from the UI and has no AC. No test case checks it.

## Coverage

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| DSC-AC-U-001 – Panel appears in a comparison result that has search sources | DSC-TC-U-001-01 | DSC-FE-01 | DSC-SCR-01 |
| DSC-AC-U-002 – Panel is labelled and its heading matches its label | DSC-TC-U-002-01 | DSC-FE-04 | DSC-SCR-01 |
| DSC-AC-U-003 – Each source appears as a link with its title and an arrow | DSC-TC-U-003-01 | DSC-FE-05 | DSC-SCR-01 |
| DSC-AC-U-004 – Source links open in a new tab without passing on the page address | DSC-TC-U-004-01 | DSC-FE-05 | DSC-SCR-01 |
| DSC-AC-U-005 – Sources appear in the order the search returned them | DSC-TC-U-005-01 | DSC-FE-05 | DSC-SCR-01 |
| DSC-AC-U-006 – No-sources message when the comparison has no source links | DSC-TC-U-006-01, DSC-TC-U-006-02 | DSC-FE-06 | DSC-SCR-01 |
| DSC-AC-U-007 – Search queries line lists queries separated by a middle dot | DSC-TC-U-007-01 | DSC-FE-07 | DSC-SCR-01 |
| DSC-AC-U-008 – Search queries line hidden when there are no queries | DSC-TC-U-008-01 | DSC-FE-07 | DSC-SCR-01 |
| DSC-AC-U-009 – Panel content appears in a fixed order | DSC-TC-U-009-01 | DSC-FE-04, DSC-FE-05, DSC-FE-07, DSC-FE-08 | DSC-SCR-01 |
| DSC-AC-U-010 – Suggestion block in a full-width preview box under a sub-heading | DSC-TC-U-010-01 | DSC-FE-08 | DSC-SCR-01 |
| DSC-AC-U-011 – Suggestion preview cannot run scripts or reach the page | DSC-TC-U-011-01, DSC-TC-U-011-02, DSC-TC-U-011-03 | DSC-FE-08 | DSC-SCR-01 |
| DSC-AC-U-012 – Suggestion markup never becomes part of the page | DSC-TC-U-012-01, DSC-TC-U-012-02 | DSC-FE-08, DSC-FE-09 | DSC-SCR-01 |
| DSC-AC-U-013 – Source titles with markup are shown as plain text | DSC-TC-U-013-01 | DSC-FE-09 | DSC-SCR-01 |
| DSC-AC-U-014 – No panel and no placeholder without search grounding | DSC-TC-U-014-01 | DSC-FE-02 | DSC-SCR-01 |
| DSC-AC-U-015 – Panel appears below progress steps while running | DSC-TC-U-015-01 | DSC-FE-03 | DSC-SCR-01 |
| DSC-AC-U-016 – Panel stays visible when the analysis failed after discovery | DSC-TC-U-016-01 | DSC-FE-03 | DSC-SCR-01 |
| DSC-AC-U-017 – Loading view shown instead of the panel | DSC-TC-U-017-01 | DSC-FE-12 | DSC-SCR-01 |
| DSC-AC-U-018 – Error message shown instead of the panel | DSC-TC-U-018-01 | DSC-FE-12 | DSC-SCR-01 |
| DSC-AC-U-019 – Panel offers no buttons or form fields | DSC-TC-U-019-01 | DSC-FE-10 | DSC-SCR-01 |
| DSC-AC-U-020 – At phone width source links wrap | DSC-TC-U-020-01 | DSC-FE-11 | DSC-SCR-01 |
| DSC-AC-U-021 – At phone width the suggestion preview keeps the panel width | DSC-TC-U-021-01 | DSC-FE-11 | DSC-SCR-01 |
| DSC-AC-U-022 – Keyboard user reaches every source link in order | DSC-TC-U-022-01 | DSC-FE-05, DSC-FE-10 | DSC-SCR-01 |
| DSC-AC-U-023 – Focused source link shows a visible focus outline | DSC-TC-U-023-01 | DSC-FE-05 | DSC-SCR-01 |
| DSC-AC-U-024 – Screen readers announce the preview box by its title | DSC-TC-U-024-01 | DSC-FE-10 | DSC-SCR-01 |
| DSC-AC-U-025 – Decorative icons are not read out | DSC-TC-U-025-01 | DSC-FE-10 | DSC-SCR-01 |
| DSC-AC-U-026 – Automated accessibility check finds no violations | DSC-TC-U-026-01 | DSC-FE-10 | DSC-SCR-01 |

ACs covered: 26 of 26.

**Requirements with no test case:**

- DSC-FE-BR-01 (the panel shows only what the backend returns and does not change it). No AC covers it, and no test case is written without an AC.
- DSC-FE-BR-02 (the panel is informational and changes nothing). No AC covers it, and no test case is written without an AC.
