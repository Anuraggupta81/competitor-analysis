# Competitor Lens – Comparison (Frontend) – Test Cases

Status: as built. Source: `requirements-frontend.md` (CMP-FE-01 to CMP-FE-27, open questions Q-FE-01 to Q-FE-12) and `acceptance-criteria-frontend.md` (CMP-AC-U-001 to CMP-AC-U-094). The backend rules in `requirements-backend.md` are not repeated here.

## Test plan summary

- **Scope:** the dashboard workspace on the home page: header, sidebar, analysis form, competitor count picker, daily allowance, submission outcomes, recent list, result area (running, completed, failed), notices, loading and unavailable states, responsive layout, and keyboard and screen reader basics.
- **Test types:** UI only (type `ui`). Every test case is derived from one UI AC scenario. Extra cases are added only for scenario outlines, for each listed state, and for boundary values stated by CMP-FE-06, CMP-FE-07 or CMP-FE-25.
- **Environment:** a test environment with the home page reachable in a desktop browser (about 1280 px wide) and at phone width (375 px, by device emulation or a real phone). The tester uses the seeded accounts Sam (approved user), Priya (administrator) and Maya (approved user with no comparisons). Sign-in is outside this area.
- **Test data:** exact values are in each test case table. No secret values are needed in this area. Where a case needs a state the user cannot create by hand (a slow start, a refused submission, a failed load, a setting such as the AI provider or the maximum competitor count), the test environment sets it up, and the test case says so under Preconditions.
- **Expected results:** taken from the wording in the ACs. Where the ACs do not give exact text, the case says so and checks only what the AC states.
- **Blocked cases:** a test case lists in `blocked_by` each open question from `requirements-frontend.md` that makes its expected result uncertain. The conflict is not resolved here. See Open questions below.

## Test cases

### CMP-TC-U-001-01 – Home page shows the header, the navigation and the provider badge

| Field | Value |
|---|---|
| AC | CMP-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-01 |
| Blocked by | Q-FE-05 |
| Preconditions | Sam is signed in as an approved user. The AI provider is set to gemini. |

**Test data**

| Field | Value |
|---|---|
| user | Sam (approved user) |
| provider setting | gemini |
| badge | Demo · Gemini |

**Steps**

1. Open the home page as Sam.
2. Read the browser tab title.
3. Read the header.
4. Look for an "Admin" link in the header.

**Expected result**

- The browser tab is titled "Dashboard — Competitor Lens".
- The header shows the product name and a "Dashboard" link marked as the current page.
- The header shows the badge "Demo · Gemini".
- No "Admin" link is shown.

### CMP-TC-U-002-01 – Administrator sees the Admin link in the navigation

| Field | Value |
|---|---|
| AC | CMP-AC-U-002 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-01 |
| Blocked by | None |
| Preconditions | Priya is signed in as an administrator. |

**Test data**

| Field | Value |
|---|---|
| user | Priya (administrator) |

**Steps**

1. Open the home page as Priya.
2. Read the header.
3. Reduce the browser window to phone width.
4. Read the navigation below the header.

**Expected result**

- The header shows an "Admin" link next to the "Dashboard" link.
- At phone width, the page below the header shows an "Admin" link in the navigation.

### CMP-TC-U-003-01 – Provider badge reads Live · OpenAI when the provider is openai

| Field | Value |
|---|---|
| AC | CMP-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-01, CMP-FE-27 |
| Blocked by | Q-FE-05 |
| Preconditions | Sam is signed in as an approved user. The AI provider is set to openai. |

**Test data**

| Field | Value |
|---|---|
| user | Sam (approved user) |
| provider setting | openai |
| badge | Live · OpenAI |

**Steps**

1. Open the home page as Sam.
2. Read the badge in the header.

**Expected result**

- The badge reads "Live · OpenAI".

### CMP-TC-U-003-02 – Provider badge reads Demo · Gemini when the provider is gemini

| Field | Value |
|---|---|
| AC | CMP-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-01, CMP-FE-27 |
| Blocked by | Q-FE-05 |
| Preconditions | Sam is signed in as an approved user. The AI provider is set to gemini. |

**Test data**

| Field | Value |
|---|---|
| user | Sam (approved user) |
| provider setting | gemini |
| badge | Demo · Gemini |

**Steps**

1. Open the home page as Sam.
2. Read the badge in the header.

**Expected result**

- The badge reads "Demo · Gemini".

### CMP-TC-U-003-03 – Provider badge reads Demo · Mock when the provider is mock

| Field | Value |
|---|---|
| AC | CMP-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-01, CMP-FE-27 |
| Blocked by | Q-FE-05 |
| Preconditions | Sam is signed in as an approved user. The AI provider is set to mock. |

**Test data**

| Field | Value |
|---|---|
| user | Sam (approved user) |
| provider setting | mock |
| badge | Demo · Mock |

**Steps**

1. Open the home page as Sam.
2. Read the badge in the header.

**Expected result**

- The badge reads "Demo · Mock".

### CMP-TC-U-004-01 – Sidebar shows the New analysis button, the recent list count and the Daily research panel

| Field | Value |
|---|---|
| AC | CMP-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-02 |
| Blocked by | Q-FE-01 |
| Preconditions | Sam is signed in as an approved user. Sam has 3 comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | Sam (approved user) |
| comparisons | 3 |

**Steps**

1. Open the home page as Sam.
2. Read the top of the sidebar.
3. Read the heading and count above the recent list.
4. Scroll to the bottom of the sidebar.

**Expected result**

- The sidebar shows a "New analysis" button at the top.
- Below it the heading "Recent (last 5)" shows the count "3/5".
- Below the list a "Daily research" panel is shown.

### CMP-TC-U-005-01 – Form shows the heading, the input choice and the submit button

| Field | Value |
|---|---|
| AC | CMP-AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-03 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. |

**Test data**

| Field | Value |
|---|---|
| user | Sam (approved user) |

**Steps**

1. Open the home page as Sam.
2. Read the analysis form.

**Expected result**

- The form shows the small label "Start with a source" and the heading "What should we compare?".
- Two choices are shown side by side: "Website URL" and "Paste context".
- The note "Analysis uses your available daily allowance. No unsupported claims are invented." is shown.
- An "Analyze market" button is shown at the bottom right of the form.

### CMP-TC-U-006-01 – Website URL choice shows the address field and the four example addresses

| Field | Value |
|---|---|
| AC | CMP-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-04 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Website URL" choice is selected. |

**Test data**

| Field | Value |
|---|---|
| choice | Website URL |
| placeholder | https://yourproduct.com |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".

**Expected result**

- The field is labelled "Product website URL" and is empty.
- The field shows the placeholder "https://yourproduct.com".
- Four example addresses follow the field in this order: "notion.so", "hubspot.com", "mailchimp.com", "figma.com".

### CMP-TC-U-007-01 – Example address fills the field with a full web address

| Field | Value |
|---|---|
| AC | CMP-AC-U-007 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-04 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Website URL" choice is selected and the field is empty. |

**Test data**

| Field | Value |
|---|---|
| example chosen | notion.so |
| expected field value | https://notion.so |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Select the example "notion.so".

**Expected result**

- The field shows "https://notion.so".
- No message appears under the field.

### CMP-TC-U-008-01 – Paste context choice shows the description field, its counter and hint

| Field | Value |
|---|---|
| AC | CMP-AC-U-008 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-05 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. |

**Test data**

| Field | Value |
|---|---|
| choice | Paste context |
| counter | 0 / 5,000 |
| hint | 20–5,000 characters |

**Steps**

1. Open the home page as Sam.
2. Select "Paste context".

**Expected result**

- The field is labelled "Product description" and is empty.
- The counter reads "0 / 5,000".
- The hint reads "20–5,000 characters".
- The example addresses are not shown.

### CMP-TC-U-009-01 – Short description shows the minimum-length hint in amber

| Field | Value |
|---|---|
| AC | CMP-AC-U-009 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-05 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Paste context" choice is selected. |

**Test data**

| Field | Value |
|---|---|
| typed text | abcdefghijkl |
| characters | 12 |

**Steps**

1. Select "Paste context".
2. Select the "Product description" field.
3. Type "abcdefghijkl".

**Expected result**

- The hint changes to "At least 20 characters" in amber.
- The counter reads "12 / 5,000".

### CMP-TC-U-010-01 – Description of 20 characters shows the normal hint

| Field | Value |
|---|---|
| AC | CMP-AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-05 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Paste context" choice is selected. |

**Test data**

| Field | Value |
|---|---|
| typed text | abcdefghijklmnopqrst |
| characters | 20 |

**Steps**

1. Select "Paste context".
2. Select the "Product description" field.
3. Type "abcdefghijklmnopqrst".

**Expected result**

- The hint reads "20–5,000 characters" in the normal colour.
- The counter reads "20 / 5,000".

### CMP-TC-U-011-01 – Description field stops at 5,000 characters

| Field | Value |
|---|---|
| AC | CMP-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-05 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Paste context" choice is selected and the description holds 4,999 characters. |

**Test data**

| Field | Value |
|---|---|
| starting text | the letter a repeated 4,999 times |
| further text | bbbbb (5 characters) |
| limit | 5000 |

**Steps**

1. Select "Paste context".
2. Select the "Product description" field and type 4,999 characters.
3. Type 5 more characters (bbbbb).

**Expected result**

- The counter reads "5,000 / 5,000".
- The field accepts no further characters.

### CMP-TC-U-012-01 – Switching choices keeps the text already typed

| Field | Value |
|---|---|
| AC | CMP-AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-03 |
| Blocked by | Q-FE-07 |
| Preconditions | Sam is signed in as an approved user. "https://notion.so" is typed in the website field. |

**Test data**

| Field | Value |
|---|---|
| typed text | https://notion.so |
| characters | 17 |

**Steps**

1. Select "Website URL".
2. Select the "Product website URL" field and type "https://notion.so".
3. Select "Paste context".

**Expected result**

- The "Product description" field shows "https://notion.so".
- The counter reads "17 / 5,000".

### CMP-TC-U-013-01 – Picker shows the label, the stepper and the range hint

| Field | Value |
|---|---|
| AC | CMP-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-06 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The administrator's maximum is 5 and the default is 2. |

**Test data**

| Field | Value |
|---|---|
| maximum | 5 |
| default | 2 |

**Steps**

1. Open the home page as Sam.
2. Read the "Competitors" picker in the analysis form.

**Expected result**

- The picker is labelled "Competitors".
- It shows a decrease button, the number 2, and an increase button.
- The hint reads "Choose from 1 to 5.".

### CMP-TC-U-014-01 – Decrease button is unavailable at one competitor

| Field | Value |
|---|---|
| AC | CMP-AC-U-014 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-06 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The competitor count is 1. |

**Test data**

| Field | Value |
|---|---|
| count | 1 |

**Steps**

1. Open the home page as Sam.
2. Select "Decrease competitors" until the count reads 1.
3. Try to select "Decrease competitors" again.

**Expected result**

- The "Decrease competitors" button cannot be used.
- The count still reads 1.

### CMP-TC-U-015-01 – Increase button is unavailable at the maximum

| Field | Value |
|---|---|
| AC | CMP-AC-U-015 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-06 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The administrator's maximum is 5 and the competitor count is 5. |

**Test data**

| Field | Value |
|---|---|
| maximum | 5 |
| count | 5 |

**Steps**

1. Open the home page as Sam.
2. Select "Increase competitors" until the count reads 5.
3. Try to select "Increase competitors" again.

**Expected result**

- The "Increase competitors" button cannot be used.
- The count reads 5.

### CMP-TC-U-016-01 – Typed count outside the range is ignored

| Field | Value |
|---|---|
| AC | CMP-AC-U-016 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-06 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The competitor count is 2. |

**Test data**

| Field | Value |
|---|---|
| first entry | 9 |
| second entry | 4 |

**Steps**

1. Open the home page as Sam.
2. Select all the text in the number field of the "Competitors" picker and type "9".
3. Leave the number field.
4. Select all the text in the number field and type "4".

**Expected result**

- After typing "9", the count stays at 2.
- After typing "4", the count reads 4.

### CMP-TC-U-016-02 – Typed count of zero or above the maximum is ignored

| Field | Value |
|---|---|
| AC | CMP-AC-U-016 |
| Type | UI |
| Priority | Medium |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-06 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The administrator's maximum is 5 and the competitor count is 2. |

**Test data**

| Field | Value |
|---|---|
| first entry | 0 |
| second entry | 6 |

**Steps**

1. Open the home page as Sam.
2. Select all the text in the number field of the "Competitors" picker and type "0".
3. Leave the number field.
4. Select all the text in the number field and type "6".
5. Leave the number field.

**Expected result**

- After typing "0", the count stays at 2.
- After typing "6", the count stays at 2.

### CMP-TC-U-017-01 – Picker is disabled while an analysis is starting

| Field | Value |
|---|---|
| AC | CMP-AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-06, CMP-FE-07 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The start of an analysis is held so that it stays in progress (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |
| competitors | 2 |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Select "Analyze market".

**Expected result**

- While the start is in progress, the "Decrease competitors" button cannot be used.
- The "Increase competitors" button cannot be used.
- The number field of the "Competitors" picker cannot be used.

### CMP-TC-U-018-01 – Analyze market is disabled while the input is empty

| Field | Value |
|---|---|
| AC | CMP-AC-U-018 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-07 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Website URL" choice is selected and the field is empty. |

**Test data**

| Field | Value |
|---|---|
| website |  |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Read the "Analyze market" button.

**Expected result**

- The "Analyze market" button cannot be used.

### CMP-TC-U-019-01 – Analyze market cannot be used with a 19-character description

| Field | Value |
|---|---|
| AC | CMP-AC-U-019 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-05, CMP-FE-07 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Paste context" choice is selected. |

**Test data**

| Field | Value |
|---|---|
| typed text | abcdefghijklmnopqrs |
| characters | 19 |

**Steps**

1. Select "Paste context".
2. Select the "Product description" field.
3. Type "abcdefghijklmnopqrs".
4. Read the "Analyze market" button.

**Expected result**

- The "Analyze market" button cannot be used.

### CMP-TC-U-019-02 – Analyze market can be used with a 20-character description

| Field | Value |
|---|---|
| AC | CMP-AC-U-019 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-05, CMP-FE-07 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The "Paste context" choice is selected. |

**Test data**

| Field | Value |
|---|---|
| typed text | abcdefghijklmnopqrst |
| characters | 20 |

**Steps**

1. Select "Paste context".
2. Select the "Product description" field.
3. Type "abcdefghijklmnopqrst".
4. Read the "Analyze market" button.

**Expected result**

- The "Analyze market" button can be used.

### CMP-TC-U-020-01 – Analyze market is disabled and a note shows when the daily allowance is used up

| Field | Value |
|---|---|
| AC | CMP-AC-U-020 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-07, CMP-FE-09 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has used all 10 of the 10 analyses allowed today. Sam has entered a website address. |

**Test data**

| Field | Value |
|---|---|
| allowance | 10 |
| used | 10 |
| website | https://notion.so |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Read the "Analyze market" button and the text below it.

**Expected result**

- The "Analyze market" button cannot be used.
- The note "Daily comparison limit reached." appears under the button.

### CMP-TC-U-021-01 – Administrator is never blocked by the daily allowance

| Field | Value |
|---|---|
| AC | CMP-AC-U-021 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-07, CMP-FE-09 |
| Blocked by | None |
| Preconditions | Priya is signed in as an administrator. Priya has entered a website address. |

**Test data**

| Field | Value |
|---|---|
| user | Priya (administrator) |
| website | https://notion.so |

**Steps**

1. Open the home page as Priya.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Read the "Analyze market" button.
5. Read the "Available today" value in the workspace settings panel.
6. Read the note in the sidebar.

**Expected result**

- The "Analyze market" button can be used.
- The "Available today" value reads "Unlimited".
- The sidebar note reads "Administrator accounts are exempt from the daily limit.".

### CMP-TC-U-022-01 – Button shows progress while the analysis is starting

| Field | Value |
|---|---|
| AC | CMP-AC-U-022 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-07 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The start of an analysis is held so that it stays in progress (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Select "Analyze market".
5. Read the button while the start is in progress.
6. Try to select the button again.

**Expected result**

- The button reads "Starting analysis…" with a spinning icon.
- The button cannot be used again until the start completes.

### CMP-TC-U-023-01 – Refused website address shows its message under the field

| Field | Value |
|---|---|
| AC | CMP-AC-U-023 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-08 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. "ftp://notion.so" is typed in the website field. |

**Test data**

| Field | Value |
|---|---|
| website | ftp://notion.so |
| message | Enter a valid public http(s) URL. |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "ftp://notion.so" in the "Product website URL" field.
4. Select "Analyze market".

**Expected result**

- The message "Enter a valid public http(s) URL." appears under the field in red.
- The field is marked as invalid for screen readers.
- The message is read out together with the field.

### CMP-TC-U-024-01 – Private address shows its message under the field

| Field | Value |
|---|---|
| AC | CMP-AC-U-024 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-08 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. "http://10.0.0.5" is typed in the website field. |

**Test data**

| Field | Value |
|---|---|
| website | http://10.0.0.5 |
| message | Private and internal IP addresses are not allowed. |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "http://10.0.0.5" in the "Product website URL" field.
4. Select "Analyze market".

**Expected result**

- The message "Private and internal IP addresses are not allowed." appears under the field.

### CMP-TC-U-025-01 – Typing again clears the message

| Field | Value |
|---|---|
| AC | CMP-AC-U-025 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-08 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The message "Enter a valid public http(s) URL." is showing under the website field. |

**Test data**

| Field | Value |
|---|---|
| website | ftp://notion.so |
| edit | add the letter s at the end |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "ftp://notion.so" in the "Product website URL" field and select "Analyze market".
4. Select the end of the text in the "Product website URL" field and type the letter s.

**Expected result**

- The message "Enter a valid public http(s) URL." disappears.
- The field is no longer marked as invalid.

### CMP-TC-U-026-01 – Address without a web scheme is stopped by the browser

| Field | Value |
|---|---|
| AC | CMP-AC-U-026 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-08 |
| Blocked by | Q-FE-02 |
| Preconditions | Sam is signed in as an approved user. "notion.so" is typed in the website field. |

**Test data**

| Field | Value |
|---|---|
| website | notion.so |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "notion.so" in the "Product website URL" field.
4. Select "Analyze market".

**Expected result**

- The browser shows its own validation message on the field.
- The message "Enter a valid public http(s) URL." does not appear.
- No new analysis appears in the recent list or in the result area.

### CMP-TC-U-027-01 – Refused description shows its message under the field

| Field | Value |
|---|---|
| AC | CMP-AC-U-027 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-08, CMP-FE-05 |
| Blocked by | Q-FE-04 |
| Preconditions | Sam is signed in as an approved user. The server refuses the description with the message "Description must be between 20 and 5000 characters." (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| description | abcdefghijklmnopqrst |
| message | Description must be between 20 and 5000 characters. |

**Steps**

1. Open the home page as Sam.
2. Select "Paste context".
3. Type "abcdefghijklmnopqrst" in the "Product description" field.
4. Select "Analyze market".

**Expected result**

- The message "Description must be between 20 and 5000 characters." appears under the description field.

### CMP-TC-U-028-01 – Sidebar shows usage, the bar and the remaining count

| Field | Value |
|---|---|
| AC | CMP-AC-U-028 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-09 |
| Blocked by | Q-FE-01 |
| Preconditions | Sam is signed in as an approved user. Sam has used 4 of the 10 analyses allowed today. |

**Test data**

| Field | Value |
|---|---|
| allowance | 10 |
| used | 4 |
| remaining | 6 |

**Steps**

1. Open the home page as Sam.
2. Read the "Daily research" panel in the sidebar.

**Expected result**

- The panel reads "4 of 10 analyses used today".
- The usage bar is 40% full.
- The text reads "6 comparisons remaining today".

### CMP-TC-U-029-01 – Singular wording when one analysis remains

| Field | Value |
|---|---|
| AC | CMP-AC-U-029 |
| Type | UI |
| Priority | Medium |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-09 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has used 9 of the 10 analyses allowed today. |

**Test data**

| Field | Value |
|---|---|
| allowance | 10 |
| used | 9 |
| remaining | 1 |

**Steps**

1. Open the home page as Sam.
2. Read the "Daily research" panel in the sidebar.

**Expected result**

- The text reads "1 comparison remaining today".

### CMP-TC-U-030-01 – Settings panel shows the maximum, the remaining count and the research note

| Field | Value |
|---|---|
| AC | CMP-AC-U-030 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-09 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has 6 analyses remaining today and the maximum is 5. |

**Test data**

| Field | Value |
|---|---|
| used | 4 |
| allowance | 10 |
| remaining | 6 |
| maximum competitors | 5 |

**Steps**

1. Open the home page as Sam.
2. Read the workspace settings panel.

**Expected result**

- The panel shows "Maximum competitors" with the value 5.
- The panel shows "Available today" with the value 6.
- The panel shows the "AI service attribution" line with a service email address.
- The panel shows the research note "Comparisons summarize publicly available product information, not private customer data.".

### CMP-TC-U-031-01 – Remaining count reaches zero

| Field | Value |
|---|---|
| AC | CMP-AC-U-031 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-09 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has used all 10 analyses allowed today. |

**Test data**

| Field | Value |
|---|---|
| allowance | 10 |
| used | 10 |
| remaining | 0 |

**Steps**

1. Open the home page as Sam.
2. Read the workspace settings panel.
3. Read the text under the "Analyze market" button.

**Expected result**

- The settings panel shows "Available today" with the value 0.
- The note "Daily comparison limit reached." appears under the submit button.

### CMP-TC-U-032-01 – Successful submission opens the new analysis and clears the field

| Field | Value |
|---|---|
| AC | CMP-AC-U-032 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-10 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The page is open and no analysis is running. |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |
| competitors | 2 |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Check that the competitor count reads 2.
5. Select "Analyze market".

**Expected result**

- The result area shows the new analysis in the running state.
- The address in the page shows the new analysis number.
- The "Product website URL" field is empty again.
- A notice titled "Analysis started" appears with the text "We’re gathering evidence for your comparison.".

### CMP-TC-U-033-01 – Submission refused for the daily allowance shows a notice

| Field | Value |
|---|---|
| AC | CMP-AC-U-033 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-11 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The server refuses the submission with "Daily analysis limit reached (10 per rolling 24 hours)." (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |
| server message | Daily analysis limit reached (10 per rolling 24 hours). |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Select "Analyze market".

**Expected result**

- A notice titled "Daily limit reached" appears with the text "Daily analysis limit reached (10 per rolling 24 hours).".
- The "Product website URL" field still shows "https://notion.so".

### CMP-TC-U-034-01 – Other failed submission shows a notice

| Field | Value |
|---|---|
| AC | CMP-AC-U-034 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-11 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The analysis service cannot be reached (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Select "Analyze market".

**Expected result**

- A notice titled "Analysis could not start" appears with the server text describing the problem.
- The "Product website URL" field still shows "https://notion.so".

### CMP-TC-U-035-01 – List shows placeholders while it loads

| Field | Value |
|---|---|
| AC | CMP-AC-U-035 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The recent list request is held so that it stays loading (set up by the test environment). |

**Test data**

None.

**Steps**

1. Open the home page as Sam.
2. Look at the recent list in the sidebar while it loads.

**Expected result**

- Three grey placeholder bars appear in the sidebar list.

### CMP-TC-U-036-01 – List error offers a retry

| Field | Value |
|---|---|
| AC | CMP-AC-U-036 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The recent list cannot be loaded (set up by the test environment). |

**Test data**

None.

**Steps**

1. Open the home page as Sam.
2. Read the recent list in the sidebar.

**Expected result**

- The text "History unavailable." appears with a "Retry" button.

### CMP-TC-U-036-02 – Retry shows the placeholders again while the list loads

| Field | Value |
|---|---|
| AC | CMP-AC-U-036 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The recent list cannot be loaded at first, and the retry request is held so that it stays loading. |

**Test data**

None.

**Steps**

1. Open the home page as Sam.
2. Select "Retry".
3. Look at the recent list while it loads.

**Expected result**

- The placeholders appear again while the list loads.

### CMP-TC-U-037-01 – Empty list says so

| Field | Value |
|---|---|
| AC | CMP-AC-U-037 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Maya is signed in as an approved user and has no comparisons. Maya has no comparisons. |

**Test data**

| Field | Value |
|---|---|
| comparisons | 0 |

**Steps**

1. Open the home page as Maya.
2. Read the recent list in the sidebar.
3. Read the count above the list.

**Expected result**

- The sidebar shows a dashed box with the text "No comparisons yet".
- The count reads "0/5".

### CMP-TC-U-038-01 – Each item shows the host, status, competitor count and age

| Field | Value |
|---|---|
| AC | CMP-AC-U-038 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has a completed analysis of "https://notion.so" that used 2 competitors, created 5 minutes ago. |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |
| competitors | 2 |
| age | 5 minutes ago |
| status | done |

**Steps**

1. Open the home page as Sam.
2. Read the list item for "notion.so" in the sidebar.

**Expected result**

- The list item shows "notion.so".
- A status pill reading "done" is shown.
- The item shows "2 competitors".
- The item shows a time such as "5 minutes ago".

### CMP-TC-U-039-01 – List shows no more than five items

| Field | Value |
|---|---|
| AC | CMP-AC-U-039 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has 7 comparisons. |

**Test data**

| Field | Value |
|---|---|
| comparisons | 7 |
| shown | 5 |

**Steps**

1. Open the home page as Sam.
2. Count the items in the recent list.
3. Read the count above the list.

**Expected result**

- The list shows 5 items, the newest first.
- The count reads "5/5".

### CMP-TC-U-039-02 – List with exactly five comparisons shows all five

| Field | Value |
|---|---|
| AC | CMP-AC-U-039 |
| Type | UI |
| Priority | Medium |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has 5 comparisons. |

**Test data**

| Field | Value |
|---|---|
| comparisons | 5 |

**Steps**

1. Open the home page as Sam.
2. Count the items in the recent list.
3. Read the count above the list.

**Expected result**

- The list shows 5 items, the newest first.
- The count reads "5/5".

### CMP-TC-U-040-01 – Selected item is marked as current

| Field | Value |
|---|---|
| AC | CMP-AC-U-040 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-12, CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam is viewing comparison 1042. |

**Test data**

| Field | Value |
|---|---|
| viewing | comparison 1042 |

**Steps**

1. Open the home page as Sam and select the list item for comparison 1042.
2. Read the list item for comparison 1042 with a screen reader or in the accessibility view.

**Expected result**

- The item for comparison 1042 is highlighted.
- It is announced as the current item.

### CMP-TC-U-041-01 – Most recent analysis is shown when none is named in the address

| Field | Value |
|---|---|
| AC | CMP-AC-U-041 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has comparisons 1042 and 1040, with 1042 the newer. |

**Test data**

| Field | Value |
|---|---|
| comparisons | 1042 (newer), 1040 |

**Steps**

1. Open the home page as Sam with no comparison named in the address.

**Expected result**

- The result area shows comparison 1042.

### CMP-TC-U-042-01 – Selecting an item in the list opens it

| Field | Value |
|---|---|
| AC | CMP-AC-U-042 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam is viewing comparison 1042. |

**Test data**

| Field | Value |
|---|---|
| from | comparison 1042 |
| select | comparison 1040 |

**Steps**

1. Open the home page as Sam.
2. Select the list item for comparison 1040.

**Expected result**

- The result area shows comparison 1040.
- The address in the page names comparison 1040.

### CMP-TC-U-043-01 – Result area shows a placeholder while one analysis loads

| Field | Value |
|---|---|
| AC | CMP-AC-U-043 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1040 is selected and its details are still loading (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| comparison | 1040 |

**Steps**

1. Open the home page as Sam.
2. Select the list item for comparison 1040.
3. Read the result area while the details load.

**Expected result**

- The text "Loading comparison details" appears with grey placeholder blocks.

### CMP-TC-U-044-01 – Analysis that cannot be loaded shows the error and a retry

| Field | Value |
|---|---|
| AC | CMP-AC-U-044 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1040 cannot be loaded (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| comparison | 1040 |

**Steps**

1. Open the home page as Sam.
2. Select the list item for comparison 1040.
3. Read the result area.

**Expected result**

- The text "This comparison could not load." appears.
- The text "Your history is still safe. Retry loading the comparison." appears.
- A "Retry" button is shown.

### CMP-TC-U-044-02 – Retry loads the analysis after an error

| Field | Value |
|---|---|
| AC | CMP-AC-U-044 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1040 cannot be loaded at first and loads on the retry (set up by the test environment). |

**Test data**

| Field | Value |
|---|---|
| comparison | 1040 |

**Steps**

1. Open the home page as Sam.
2. Select the list item for comparison 1040.
3. Select "Retry".

**Expected result**

- After the details load, the result of comparison 1040 is shown.

### CMP-TC-U-045-01 – New analysis view shows the empty prompt when there is no history

| Field | Value |
|---|---|
| AC | CMP-AC-U-045 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-13 |
| Blocked by | None |
| Preconditions | Maya is signed in as an approved user and has no comparisons. |

**Test data**

| Field | Value |
|---|---|
| comparisons | 0 |

**Steps**

1. Open the home page as Maya.

**Expected result**

- The result area heading reads "No comparisons yet".
- The text reads "Enter a product URL or describe the category. Your research history and evidence-led comparison will be collected in this workspace.".

### CMP-TC-U-046-01 – New analysis view prompts for a first analysis when there is history

| Field | Value |
|---|---|
| AC | CMP-AC-U-046 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-02, CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has comparisons. |

**Test data**

| Field | Value |
|---|---|
| comparisons | at least 1 |

**Steps**

1. Open the home page as Sam.
2. Select "New analysis".

**Expected result**

- The result area heading reads "Your next market view starts here.".
- No result is shown.

### CMP-TC-U-047-01 – New analysis button clears the field and opens the form

| Field | Value |
|---|---|
| AC | CMP-AC-U-047 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-02, CMP-FE-13 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam has typed "https://notion.so" and is viewing comparison 1042. |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |
| viewing | comparison 1042 |

**Steps**

1. Open the home page as Sam and select the list item for comparison 1042.
2. Select "Website URL" and type "https://notion.so" in the "Product website URL" field.
3. Select "New analysis".

**Expected result**

- The address in the page shows no comparison.
- The "Product website URL" field is empty.

### CMP-TC-U-048-01 – Running view shows the analysed input, the status line and the five steps

| Field | Value |
|---|---|
| AC | CMP-AC-U-048 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-14 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 for "https://notion.so" is running at step 2. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| website | https://notion.so |
| step | 2 |

**Steps**

1. Open the home page as Sam and select comparison 1042.

**Expected result**

- A panel reads "Analysing notion.so" with a "Running" badge.
- The status line reads "Step 2 of 5: Reading public homepages and pricing pages.".
- Five step markers show "Finding competitors", "Reading websites", "Comparing products", "Building SWOT" and "Done" in that order.
- Step 1 shows a tick and step 2 is the highlighted step.

### CMP-TC-U-049-01 – Step line changes with each stage

| Field | Value |
|---|---|
| AC | CMP-AC-U-049 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-14 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is running at step 1 with 2 competitors. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| competitors | 2 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the status line.
3. Wait until the analysis reaches step 3 on the server and the page updates.

**Expected result**

- The status line reads "Step 1 of 5: Finding 2 similar tools." at first.
- When the analysis reaches step 3, the status line reads "Step 3 of 5: Comparing prices, features, position, tone and offers.".

### CMP-TC-U-050-01 – Competitors appear once they are found

| Field | Value |
|---|---|
| AC | CMP-AC-U-050 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-14 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has saved 2 competitors and is at step 2. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| competitors saved | 2 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the running panel.

**Expected result**

- The panel shows "Competitors found (2)".
- A card is shown for each of the 2 competitors.

### CMP-TC-U-051-01 – Running view does not show result tabs

| Field | Value |
|---|---|
| AC | CMP-AC-U-051 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-14 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is running. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Look at the result area.

**Expected result**

- No result tabs are shown.
- No attribution line is shown.

### CMP-TC-U-052-01 – Running analysis refreshes by itself

| Field | Value |
|---|---|
| AC | CMP-AC-U-052 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-15 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is running at step 2. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| step on server | 3 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the status line.
3. Let the analysis move to step 3 on the server.
4. Do not reload the page. Read the status line within about two seconds.

**Expected result**

- Within about two seconds the status line shows step 3 without Sam reloading the page.

### CMP-TC-U-053-01 – Refresh stops once the analysis has finished

| Field | Value |
|---|---|
| AC | CMP-AC-U-053 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-15 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has just become done and no other analysis is running. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Wait until comparison 1042 shows as done.
3. Change a later detail of comparison 1042 on the server and wait about ten seconds without reloading the page.

**Expected result**

- The page does not pick up the later change without a reload.
- The page stops checking for changes until another analysis is running.

### CMP-TC-U-054-01 – Result heading, meta line and metric tiles

| Field | Value |
|---|---|
| AC | CMP-AC-U-054 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-16 |
| Blocked by | Q-FE-05 |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done for "Notion" with 2 competitors, using the provider Live · OpenAI, and was processed 5 minutes ago. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| subject | Notion |
| competitors | 2 |
| provider | Live · OpenAI |
| typical price range | $10–$25 per user per month |
| free plans reviewed | 3 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the small label and heading above the tabs.
3. Read the line under the heading.
4. Read the three metric tiles.

**Expected result**

- The small label reads "Comparison / #1042".
- The heading reads "Notion, in context.".
- The line reads "Analysed 5 minutes ago · 2 competitors · Live · OpenAI".
- The "Competitors" tile shows 2.
- The "Typical price range" tile shows "$10–$25 per user per month".
- The "Free plans" tile shows a count followed by "of 3 reviewed products".

### CMP-TC-U-055-01 – Typical price range shows a fallback when none is available

| Field | Value |
|---|---|
| AC | CMP-AC-U-055 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-16 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done without a typical price range. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the "Typical price range" tile.

**Expected result**

- The "Typical price range" tile reads "Not available".

### CMP-TC-U-056-01 – Four result tabs are shown in order with Summary selected

| Field | Value |
|---|---|
| AC | CMP-AC-U-056 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-16 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the tabs under the heading.

**Expected result**

- Four tabs appear in this order: "Summary", "Comparison", "Feature matrix", "SWOT".
- "Summary" is the selected tab.

### CMP-TC-U-057-01 – Choosing a tab shows only its content

| Field | Value |
|---|---|
| AC | CMP-AC-U-057 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-16 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done and Sam is on the Summary tab. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "SWOT".

**Expected result**

- The SWOT content is shown.
- The Summary content is hidden.
- "SWOT" is the selected tab.

### CMP-TC-U-058-01 – Attribution line closes the completed result

| Field | Value |
|---|---|
| AC | CMP-AC-U-058 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-27 |
| Blocked by | Q-FE-05 |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done, was processed 5 minutes ago, and used the provider Live · OpenAI. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| provider | Live · OpenAI |
| processed | 5 minutes ago |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Scroll to the bottom of the result area.

**Expected result**

- The line at the bottom reads "Generated with Live · OpenAI · updated 5 minutes ago. Validate material decisions against primary sources.".

### CMP-TC-U-059-01 – Executive summary shows claims with their source links

| Field | Value |
|---|---|
| AC | CMP-AC-U-059 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-17 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has an executive summary with the claim "Notion leads on documents." that cites the page "notion.so/pricing" for "Notion". |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| claim | Notion leads on documents. |
| source page | notion.so/pricing |
| product | Notion |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Summary".
3. Read the executive summary.

**Expected result**

- Under the heading "Executive summary" the claim text "Notion leads on documents." is shown.
- Beneath it "Notion" and a link reading "notion.so/pricing" are shown.

### CMP-TC-U-060-01 – Executive summary without claims shows its text

| Field | Value |
|---|---|
| AC | CMP-AC-U-060 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-17 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has an executive summary text but no claim list. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Summary".
3. Read the executive summary.

**Expected result**

- The summary text is shown as one block of plain text.

### CMP-TC-U-061-01 – Products reviewed show the subject first and each competitor after it

| Field | Value |
|---|---|
| AC | CMP-AC-U-061 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-17 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has the subject "Notion" and the competitors "Acme Forms" and "Lumen Notes". |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| subject | Notion |
| competitors | Acme Forms, Lumen Notes |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Summary".
3. Read the "Products reviewed" section.

**Expected result**

- The section "Products reviewed" reads "2 competitors · 3 products".
- The subject card is tagged "Subject" and is shown first.
- Each competitor card shows its name, its one-line description and its address.

### CMP-TC-U-062-01 – Product without a description says so

| Field | Value |
|---|---|
| AC | CMP-AC-U-062 |
| Type | UI |
| Priority | Medium |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-17 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The competitor "Lumen Notes" in comparison 1042 has no one-line description. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| competitor | Lumen Notes |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Summary".
3. Read the card for "Lumen Notes".

**Expected result**

- The card reads "No positioning summary recorded.".

### CMP-TC-U-063-01 – Comparison table has the seven columns in order

| Field | Value |
|---|---|
| AC | CMP-AC-U-063 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-18 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the column headings of the table.

**Expected result**

- The table has the columns "Product", "Pricing", "Key features", "Market position", "Tone", "Current offers" and "Evidence pages", in that order.

### CMP-TC-U-064-01 – Subject row is highlighted and tagged

| Field | Value |
|---|---|
| AC | CMP-AC-U-064 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-18 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done with the subject "Notion". |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| subject | Notion |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the "Notion" row and the competitor rows.

**Expected result**

- The "Notion" row is shaded and shows the tag "Subject".
- The competitor rows are not shaded.

### CMP-TC-U-065-01 – Missing details show plain fallbacks

| Field | Value |
|---|---|
| AC | CMP-AC-U-065 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-18 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A product in comparison 1042 has no pricing tiers, no current offers and no evidence pages. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| product | a product with no pricing, offers or evidence |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the row for that product.

**Expected result**

- Its pricing cell reads "Not found".
- Its offers cell reads "No current offer identified".
- Its evidence cell reads "No evidence pages saved".

### CMP-TC-U-066-01 – Free plan is described for a product that has a free plan

| Field | Value |
|---|---|
| AC | CMP-AC-U-066 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-18 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A product in comparison 1042 has a free plan. |

**Test data**

| Field | Value |
|---|---|
| option | a free plan |
| expected pricing cell | Free plan |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the pricing cell for that product.

**Expected result**

- Its pricing cell reads "Free plan".

### CMP-TC-U-066-02 – Free trial is described for a product that has a free trial

| Field | Value |
|---|---|
| AC | CMP-AC-U-066 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-18 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A product in comparison 1042 has a free trial. |

**Test data**

| Field | Value |
|---|---|
| option | a free trial |
| expected pricing cell | Free trial |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the pricing cell for that product.

**Expected result**

- Its pricing cell reads "Free trial".

### CMP-TC-U-066-03 – No free option is described when neither is identified

| Field | Value |
|---|---|
| AC | CMP-AC-U-066 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-18 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A product in comparison 1042 has neither a free plan nor a free trial. |

**Test data**

| Field | Value |
|---|---|
| option | neither |
| expected pricing cell | No free option identified |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the pricing cell for that product.

**Expected result**

- Its pricing cell reads "No free option identified".

### CMP-TC-U-067-01 – Feature matrix shows a mark for each product

| Field | Value |
|---|---|
| AC | CMP-AC-U-067 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-19 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has the feature "Shared docs" that Notion has and Acme Forms does not have. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| feature | Shared docs |
| available for | Notion |
| not identified for | Acme Forms |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Feature matrix".

**Expected result**

- The table lists "Shared docs" as a row.
- Under "Notion" the row shows a tick labelled "Available", and the sources for the tick appear as links beneath it.
- Under "Acme Forms" the row shows a cross labelled "Not identified".

### CMP-TC-U-068-01 – SWOT shows the overall block and one card per competitor

| Field | Value |
|---|---|
| AC | CMP-AC-U-068 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-20 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 has a SWOT analysis with 2 competitors for the subject "Notion". |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| subject | Notion |
| competitors | 2 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "SWOT".

**Expected result**

- The first block reads "Overall comparison".
- A heading reads "Each competitor relative to Notion".
- Each competitor has a card with the four headings "Strengths", "Weaknesses", "Opportunities" and "Threats", in that order.

### CMP-TC-U-069-01 – Unverified competitor shows the not-assessed text

| Field | Value |
|---|---|
| AC | CMP-AC-U-069 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-20 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. "Acme Forms" in comparison 1042 had no readable website evidence. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| competitor | Acme Forms |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "SWOT".
3. Read the card for "Acme Forms".

**Expected result**

- Each of the four categories for "Acme Forms" reads "Not assessed: no readable vendor evidence was available.".

### CMP-TC-U-070-01 – No saved SWOT says so

| Field | Value |
|---|---|
| AC | CMP-AC-U-070 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-20 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done without a SWOT analysis. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "SWOT".

**Expected result**

- The panel reads "SWOT analysis" with the text "No SWOT findings were saved for this comparison.".

### CMP-TC-U-071-01 – Notice lists the products with limited data

| Field | Value |
|---|---|
| AC | CMP-AC-U-071 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-21 |
| Blocked by | Q-FE-09 |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done and "Acme Forms" and "Lumen Notes" have limited data. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| products with limited data | Acme Forms, Lumen Notes |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the area above the tabs.
3. Read the text under the notice heading.

**Expected result**

- Above the tabs a notice reads "Limited data for Acme Forms, Lumen Notes.".
- Below it the text "Some vendor pages could not be read or contained too little text. Their comparison details are marked below; verify them directly before relying on them." is shown.
- The notice is announced to screen readers when it appears.

### CMP-TC-U-072-01 – Products with limited data are labelled in the Comparison tab

| Field | Value |
|---|---|
| AC | CMP-AC-U-072 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-21 |
| Blocked by | Q-FE-09 |
| Preconditions | Sam is signed in as an approved user. "Acme Forms" in comparison 1042 has limited data. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| product | Acme Forms |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Comparison".
3. Read the name cell for "Acme Forms".

**Expected result**

- The "Acme Forms" name cell carries the label "Limited data".

### CMP-TC-U-073-01 – No notice when every product was read

| Field | Value |
|---|---|
| AC | CMP-AC-U-073 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-21 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1042 is done and every product was read in full. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Read the area above the tabs.

**Expected result**

- No "Limited data" notice is shown above the tabs.

### CMP-TC-U-074-01 – Failed analysis explains the stop and shows the saved error

| Field | Value |
|---|---|
| AC | CMP-AC-U-074 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-22 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1043 for "https://notion.so" has failed with the error "Analysis timed out after 4 minutes 40 seconds. Please retry.". |

**Test data**

| Field | Value |
|---|---|
| comparison | 1043 |
| website | https://notion.so |
| saved error | Analysis timed out after 4 minutes 40 seconds. Please retry. |

**Steps**

1. Open the home page as Sam and select comparison 1043.
2. Read the panel.

**Expected result**

- The panel heading reads "Analysis stopped before completion".
- The text shows "Analysis timed out after 4 minutes 40 seconds. Please retry.".
- A "Retry original input" button is shown.

### CMP-TC-U-075-01 – Failed analysis without a saved error uses the default sentence

| Field | Value |
|---|---|
| AC | CMP-AC-U-075 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-22 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Comparison 1043 has failed without an error message. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1043 |

**Steps**

1. Open the home page as Sam and select comparison 1043.
2. Read the panel.

**Expected result**

- The text reads "The source could not be processed. You can retry the original input.".

### CMP-TC-U-076-01 – Retry sends the same input and count as a new analysis

| Field | Value |
|---|---|
| AC | CMP-AC-U-076 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-22 |
| Blocked by | Q-FE-11 |
| Preconditions | Sam is signed in as an approved user. Comparison 1043 for "https://notion.so" failed after using 3 competitors. |

**Test data**

| Field | Value |
|---|---|
| comparison 1043 website | https://notion.so |
| competitors | 3 |

**Steps**

1. Open the home page as Sam and select comparison 1043.
2. Select "Retry original input".
3. Read the button while the retry is sent.
4. Read the top of the recent list.
5. Read the result area.

**Expected result**

- The "Retry original input" button shows a spinning icon and cannot be used while the retry is sent.
- A new analysis for "https://notion.so" with 3 competitors appears at the top of the list in the running state.
- The page opens the new analysis.

### CMP-TC-U-077-01 – Completion notice appears once while the page stays open

| Field | Value |
|---|---|
| AC | CMP-AC-U-077 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-23 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam is watching comparison 1042 run. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam and select comparison 1042 while it runs.
2. Wait until the analysis finishes successfully.
3. Wait about ten seconds without reloading the page.

**Expected result**

- A notice titled "Analysis complete" appears with the text "Your comparison results are ready.".
- The notice does not repeat while the page stays open.

### CMP-TC-U-078-01 – Failure notice shows the saved error

| Field | Value |
|---|---|
| AC | CMP-AC-U-078 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-23 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam is watching comparison 1042 run. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| saved error | Interrupted, please retry |

**Steps**

1. Open the home page as Sam and select comparison 1042 while it runs.
2. Wait until the analysis fails.

**Expected result**

- A notice titled "Analysis failed" appears with the text "Interrupted, please retry".

### CMP-TC-U-079-01 – Failure notice falls back to a default sentence

| Field | Value |
|---|---|
| AC | CMP-AC-U-079 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-23 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Sam is watching comparison 1042 run. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| saved error | none |

**Steps**

1. Open the home page as Sam and select comparison 1042 while it runs.
2. Wait until the analysis fails without an error message.

**Expected result**

- The notice text reads "The comparison could not be completed.".

### CMP-TC-U-080-01 – Opening an older completed analysis also shows the completion notice

| Field | Value |
|---|---|
| AC | CMP-AC-U-080 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-23 |
| Blocked by | Q-FE-06 |
| Preconditions | Sam is signed in as an approved user. Comparison 1040 was completed earlier and is the most recent comparison. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1040 |

**Steps**

1. Open the home page as Sam with no comparison named in the address.

**Expected result**

- A notice titled "Analysis complete" appears when comparison 1040 first loads.

### CMP-TC-U-081-01 – Workspace shows placeholders while it loads

| Field | Value |
|---|---|
| AC | CMP-AC-U-081 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-24 |
| Blocked by | None |
| Preconditions | The workspace settings and the signed-in details are still loading (set up by the test environment). |

**Test data**

None.

**Steps**

1. Open the home page as Sam.
2. Look at the sidebar and the form while they load.

**Expected result**

- Grey placeholder blocks take the place of the sidebar and the form.
- No form fields are shown.

### CMP-TC-U-082-01 – Workspace unavailable offers a retry

| Field | Value |
|---|---|
| AC | CMP-AC-U-082 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-24 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The workspace settings cannot be loaded (set up by the test environment). |

**Test data**

None.

**Steps**

1. Open the home page as Sam.
2. Read the workspace area.

**Expected result**

- The heading "Workspace unavailable" is shown.
- The text "We could not load your workspace settings. Try again shortly." is shown.
- A "Retry" button is shown.

### CMP-TC-U-082-02 – Retry shows the workspace once the settings load

| Field | Value |
|---|---|
| AC | CMP-AC-U-082 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-24 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The workspace settings cannot be loaded at first and load on the retry (set up by the test environment). |

**Test data**

None.

**Steps**

1. Open the home page as Sam.
2. Select "Retry".

**Expected result**

- When the settings load, the workspace appears.

### CMP-TC-U-083-01 – Phone width puts the navigation under the New analysis button

| Field | Value |
|---|---|
| AC | CMP-AC-U-083 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Phone width, 375 px wide (device emulation or a real phone). |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| user | Sam (approved user) |

**Steps**

1. Open the home page as Sam at phone width.
2. Read the top navigation and the sidebar.
3. Read the header.

**Expected result**

- The top navigation links are hidden.
- A "Dashboard" link sits under the "New analysis" button in the sidebar.
- The provider badge is hidden in the header.

### CMP-TC-U-083-02 – Phone width also shows the Admin link under the New analysis button for administrators

| Field | Value |
|---|---|
| AC | CMP-AC-U-083 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25 |
| Blocked by | None |
| Preconditions | Priya is signed in as an administrator. Phone width, 375 px wide (device emulation or a real phone). |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| user | Priya (administrator) |

**Steps**

1. Open the home page as Priya at phone width.
2. Read the sidebar under the "New analysis" button.

**Expected result**

- An "Admin" link is shown under the "New analysis" button.

### CMP-TC-U-084-01 – Phone width hides the daily research panel but keeps the remaining count

| Field | Value |
|---|---|
| AC | CMP-AC-U-084 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25, CMP-FE-09 |
| Blocked by | Q-FE-10 |
| Preconditions | Sam is signed in as an approved user. Phone width, 375 px wide (device emulation or a real phone). Sam has used 4 of the 10 analyses allowed today. |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| remaining | 6 |

**Steps**

1. Open the home page as Sam at phone width.
2. Look for the "Daily research" panel.
3. Read the workspace settings panel.
4. Scroll to the "Analyze market" button.

**Expected result**

- The "Daily research" panel with its usage bar is not shown.
- The "Available today" value is still shown in the settings panel.
- The "Analyze market" button remains visible below the form.

### CMP-TC-U-085-01 – Phone width stacks the form, the settings and the result in one column

| Field | Value |
|---|---|
| AC | CMP-AC-U-085 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Phone width, 375 px wide (device emulation or a real phone). Comparison 1042 is done. |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| comparison | 1042 |

**Steps**

1. Open the home page as Sam at phone width and select comparison 1042.
2. Read the order of the recent list, the form, the settings and the result.
3. Select a result tab.

**Expected result**

- The recent list appears above the form.
- The workspace settings appear below the form.
- The result tabs remain visible and can be used.

### CMP-TC-U-086-01 – Wide comparison table scrolls sideways inside its own box

| Field | Value |
|---|---|
| AC | CMP-AC-U-086 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Phone width, 375 px wide (device emulation or a real phone). Comparison 1042 is done. |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| comparison | 1042 |

**Steps**

1. Open the home page as Sam at phone width and select comparison 1042.
2. Select "Comparison".
3. Scroll the table sideways.

**Expected result**

- The table can be scrolled sideways inside its own box.
- The rest of the page does not scroll sideways.

### CMP-TC-U-086-02 – Wide feature matrix scrolls sideways inside its own box

| Field | Value |
|---|---|
| AC | CMP-AC-U-086 |
| Type | UI |
| Priority | Medium |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Phone width, 375 px wide (device emulation or a real phone). Comparison 1042 is done. |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| comparison | 1042 |

**Steps**

1. Open the home page as Sam at phone width and select comparison 1042.
2. Select "Feature matrix".
3. Scroll the table sideways.

**Expected result**

- The table can be scrolled sideways inside its own box.
- The rest of the page does not scroll sideways.

### CMP-TC-U-087-01 – Progress step names hide on the narrowest screens

| Field | Value |
|---|---|
| AC | CMP-AC-U-087 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-25 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. Phone width, 375 px wide (device emulation or a real phone). Comparison 1042 is running. |

**Test data**

| Field | Value |
|---|---|
| width | 375 px |
| comparison | 1042 |

**Steps**

1. Open the home page as Sam at phone width and select comparison 1042.
2. Read the five step markers.

**Expected result**

- The five step numbers remain visible.
- The step names under them are hidden.

### CMP-TC-U-088-01 – Keyboard reaches every control in the form in order

| Field | Value |
|---|---|
| AC | CMP-AC-U-088 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The keyboard only is used. |

**Test data**

| Field | Value |
|---|---|
| input | Tab key only |

**Steps**

1. Open the home page as Sam and place the keyboard focus at the top of the page.
2. Press Tab once and note the control that receives focus. Repeat until the "Analyze market" button has focus.

**Expected result**

- Each control receives a visible focus ring, in this order: the "New analysis" button, the recent items, the input choices, the field, the example addresses, the count controls, and the "Analyze market" button.

### CMP-TC-U-089-01 – Enter in the website field starts the analysis

| Field | Value |
|---|---|
| AC | CMP-AC-U-089 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26, CMP-FE-07 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. "https://notion.so" is typed in the website field. |

**Test data**

| Field | Value |
|---|---|
| website | https://notion.so |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "https://notion.so" in the "Product website URL" field.
4. Press Enter in the field.

**Expected result**

- The analysis starts as if "Analyze market" had been selected.
- A notice titled "Analysis started" appears.
- The "Product website URL" field is empty again.

### CMP-TC-U-090-01 – Input choices announce which one is selected

| Field | Value |
|---|---|
| AC | CMP-AC-U-090 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26, CMP-FE-03 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A screen reader is used on the input choices. |

**Test data**

| Field | Value |
|---|---|
| choices | Website URL, Paste context |

**Steps**

1. Open the home page as Sam with a screen reader.
2. Move to the "Website URL" choice and read what is announced.
3. Move to "Paste context" and select it.

**Expected result**

- "Website URL" is announced as selected.
- "Paste context" is announced as selected after it is selected.

### CMP-TC-U-091-01 – Field label and message are read together

| Field | Value |
|---|---|
| AC | CMP-AC-U-091 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26, CMP-FE-08 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The website field shows the message "Enter a valid public http(s) URL.". |

**Test data**

| Field | Value |
|---|---|
| website | ftp://notion.so |
| message | Enter a valid public http(s) URL. |

**Steps**

1. Open the home page as Sam.
2. Select "Website URL".
3. Type "ftp://notion.so" in the "Product website URL" field and select "Analyze market".
4. Move the keyboard focus to the "Product website URL" field with a screen reader running.

**Expected result**

- The field label "Product website URL", its invalid state and the message "Enter a valid public http(s) URL." are all read.

### CMP-TC-U-092-01 – Competitor controls have names

| Field | Value |
|---|---|
| AC | CMP-AC-U-092 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26, CMP-FE-06 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A screen reader is used on the competitor picker. |

**Test data**

None.

**Steps**

1. Open the home page as Sam with a screen reader.
2. Move through the "Competitors" picker and listen to each control.

**Expected result**

- The controls are named "Decrease competitors", "Competitors" and "Increase competitors".

### CMP-TC-U-093-01 – Step changes are announced without moving focus

| Field | Value |
|---|---|
| AC | CMP-AC-U-093 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26, CMP-FE-14 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. A screen reader is used while comparison 1042 runs. |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |

**Steps**

1. Open the home page as Sam with a screen reader and select comparison 1042.
2. Place the keyboard focus on the "Analyze market" button or another control.
3. Wait until the analysis moves to the next step.

**Expected result**

- The new step line is announced politely.
- Keyboard focus stays where Sam left it.

### CMP-TC-U-094-01 – Source links say where they go

| Field | Value |
|---|---|
| AC | CMP-AC-U-094 |
| Type | UI |
| Priority | High |
| Screen | Dashboard workspace (home page) |
| Requirement | CMP-FE-26, CMP-FE-17 |
| Blocked by | None |
| Preconditions | Sam is signed in as an approved user. The Summary tab of comparison 1042 shows the source link "notion.so/pricing" for "Notion". |

**Test data**

| Field | Value |
|---|---|
| comparison | 1042 |
| source link | notion.so/pricing |
| product | Notion |

**Steps**

1. Open the home page as Sam and select comparison 1042.
2. Select "Summary".
3. Move to the link "notion.so/pricing" with a screen reader.
4. Read the link's name and select it.

**Expected result**

- The link is announced with its destination, for example "Open Notion source for summary claim", followed by the claim and the page name.
- The link opens in a new tab.

## Open questions

The questions below are from `requirements-frontend.md`. Each one that makes an expected result uncertain is listed against the test cases it blocks. The test cases are written to the ACs as they stand, and no conflict is resolved here.

| ID | Question | Test cases blocked |
|---|---|---|
| Q-FE-01 | "Reset" wording versus the rolling window | CMP-TC-U-004-01, CMP-TC-U-028-01 |
| Q-FE-02 | Browser validation on the address field | CMP-TC-U-026-01 |
| Q-FE-03 | Empty-input message is unreachable | None (no AC expected result depends on it) |
| Q-FE-04 | Two wordings for the description rule | CMP-TC-U-027-01 |
| Q-FE-05 | Provider labels and the word Demo | CMP-TC-U-001-01, CMP-TC-U-003-01, CMP-TC-U-003-02, CMP-TC-U-003-03, CMP-TC-U-054-01, CMP-TC-U-058-01 |
| Q-FE-06 | Completion notice on first view of an old analysis | CMP-TC-U-080-01 |
| Q-FE-07 | Shared value across input types | CMP-TC-U-012-01 |
| Q-FE-08 | Selection and count after reload | None (no AC expected result depends on it) |
| Q-FE-09 | Limited data wording for incomplete and unverified products | CMP-TC-U-071-01, CMP-TC-U-072-01 |
| Q-FE-10 | Daily usage bar hidden on phones | CMP-TC-U-084-01 |
| Q-FE-11 | Retry uses the allowance | CMP-TC-U-076-01 |
| Q-FE-12 | Header copy shows the maximum | None (no AC expected result depends on it) |

Test designer notes (not in the requirements file; they need a decision before the affected cases can be marked as final):

- **TD-Q-01:** The attribution line with no processed time has no exact wording in CMP-FE-27 or the ACs. No test case checks it. Needed before a case can be written.
- **TD-Q-02:** CMP-AC-U-030 expects "a service email address" but the address is not given. The case checks that the line and an address are present, not which address.
- **TD-Q-03:** CMP-AC-U-034 expects "a description of the problem". CMP-FE-11 says the server text is shown, so the case uses that. Confirm the server text is the intended description.
- **TD-Q-04:** CMP-FE-25 says the step names hide "on the smallest widths", while CMP-AC-U-087 says "phone width". The case uses 375 px. Confirm the breakpoint.
- **TD-Q-05:** The phone width used for CMP-AC-U-083 to CMP-AC-U-087 (375 px) is a test assumption, not a value from the requirements. Confirm it.
- **TD-Q-06:** Q-FE-12 (amber header line) has no AC and no test case. It is not tested.
- **TD-Q-07:** Q-FE-03 and Q-FE-08 do not block any AC expected result. They are not tested.

## Coverage

### Acceptance criteria to test cases

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| CMP-AC-U-001 | CMP-TC-U-001-01 | CMP-FE-01 | Dashboard workspace (home page) |
| CMP-AC-U-002 | CMP-TC-U-002-01 | CMP-FE-01 | Dashboard workspace (home page) |
| CMP-AC-U-003 | CMP-TC-U-003-01, CMP-TC-U-003-02, CMP-TC-U-003-03 | CMP-FE-01, CMP-FE-27 | Dashboard workspace (home page) |
| CMP-AC-U-004 | CMP-TC-U-004-01 | CMP-FE-02 | Dashboard workspace (home page) |
| CMP-AC-U-005 | CMP-TC-U-005-01 | CMP-FE-03 | Dashboard workspace (home page) |
| CMP-AC-U-006 | CMP-TC-U-006-01 | CMP-FE-04 | Dashboard workspace (home page) |
| CMP-AC-U-007 | CMP-TC-U-007-01 | CMP-FE-04 | Dashboard workspace (home page) |
| CMP-AC-U-008 | CMP-TC-U-008-01 | CMP-FE-05 | Dashboard workspace (home page) |
| CMP-AC-U-009 | CMP-TC-U-009-01 | CMP-FE-05 | Dashboard workspace (home page) |
| CMP-AC-U-010 | CMP-TC-U-010-01 | CMP-FE-05 | Dashboard workspace (home page) |
| CMP-AC-U-011 | CMP-TC-U-011-01 | CMP-FE-05 | Dashboard workspace (home page) |
| CMP-AC-U-012 | CMP-TC-U-012-01 | CMP-FE-03 | Dashboard workspace (home page) |
| CMP-AC-U-013 | CMP-TC-U-013-01 | CMP-FE-06 | Dashboard workspace (home page) |
| CMP-AC-U-014 | CMP-TC-U-014-01 | CMP-FE-06 | Dashboard workspace (home page) |
| CMP-AC-U-015 | CMP-TC-U-015-01 | CMP-FE-06 | Dashboard workspace (home page) |
| CMP-AC-U-016 | CMP-TC-U-016-01, CMP-TC-U-016-02 | CMP-FE-06 | Dashboard workspace (home page) |
| CMP-AC-U-017 | CMP-TC-U-017-01 | CMP-FE-06, CMP-FE-07 | Dashboard workspace (home page) |
| CMP-AC-U-018 | CMP-TC-U-018-01 | CMP-FE-07 | Dashboard workspace (home page) |
| CMP-AC-U-019 | CMP-TC-U-019-01, CMP-TC-U-019-02 | CMP-FE-05, CMP-FE-07 | Dashboard workspace (home page) |
| CMP-AC-U-020 | CMP-TC-U-020-01 | CMP-FE-07, CMP-FE-09 | Dashboard workspace (home page) |
| CMP-AC-U-021 | CMP-TC-U-021-01 | CMP-FE-07, CMP-FE-09 | Dashboard workspace (home page) |
| CMP-AC-U-022 | CMP-TC-U-022-01 | CMP-FE-07 | Dashboard workspace (home page) |
| CMP-AC-U-023 | CMP-TC-U-023-01 | CMP-FE-08 | Dashboard workspace (home page) |
| CMP-AC-U-024 | CMP-TC-U-024-01 | CMP-FE-08 | Dashboard workspace (home page) |
| CMP-AC-U-025 | CMP-TC-U-025-01 | CMP-FE-08 | Dashboard workspace (home page) |
| CMP-AC-U-026 | CMP-TC-U-026-01 | CMP-FE-08 | Dashboard workspace (home page) |
| CMP-AC-U-027 | CMP-TC-U-027-01 | CMP-FE-05, CMP-FE-08 | Dashboard workspace (home page) |
| CMP-AC-U-028 | CMP-TC-U-028-01 | CMP-FE-09 | Dashboard workspace (home page) |
| CMP-AC-U-029 | CMP-TC-U-029-01 | CMP-FE-09 | Dashboard workspace (home page) |
| CMP-AC-U-030 | CMP-TC-U-030-01 | CMP-FE-09 | Dashboard workspace (home page) |
| CMP-AC-U-031 | CMP-TC-U-031-01 | CMP-FE-09 | Dashboard workspace (home page) |
| CMP-AC-U-032 | CMP-TC-U-032-01 | CMP-FE-10 | Dashboard workspace (home page) |
| CMP-AC-U-033 | CMP-TC-U-033-01 | CMP-FE-11 | Dashboard workspace (home page) |
| CMP-AC-U-034 | CMP-TC-U-034-01 | CMP-FE-11 | Dashboard workspace (home page) |
| CMP-AC-U-035 | CMP-TC-U-035-01 | CMP-FE-12 | Dashboard workspace (home page) |
| CMP-AC-U-036 | CMP-TC-U-036-01, CMP-TC-U-036-02 | CMP-FE-12 | Dashboard workspace (home page) |
| CMP-AC-U-037 | CMP-TC-U-037-01 | CMP-FE-12 | Dashboard workspace (home page) |
| CMP-AC-U-038 | CMP-TC-U-038-01 | CMP-FE-12 | Dashboard workspace (home page) |
| CMP-AC-U-039 | CMP-TC-U-039-01, CMP-TC-U-039-02 | CMP-FE-12 | Dashboard workspace (home page) |
| CMP-AC-U-040 | CMP-TC-U-040-01 | CMP-FE-12, CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-041 | CMP-TC-U-041-01 | CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-042 | CMP-TC-U-042-01 | CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-043 | CMP-TC-U-043-01 | CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-044 | CMP-TC-U-044-01, CMP-TC-U-044-02 | CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-045 | CMP-TC-U-045-01 | CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-046 | CMP-TC-U-046-01 | CMP-FE-02, CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-047 | CMP-TC-U-047-01 | CMP-FE-02, CMP-FE-13 | Dashboard workspace (home page) |
| CMP-AC-U-048 | CMP-TC-U-048-01 | CMP-FE-14 | Dashboard workspace (home page) |
| CMP-AC-U-049 | CMP-TC-U-049-01 | CMP-FE-14 | Dashboard workspace (home page) |
| CMP-AC-U-050 | CMP-TC-U-050-01 | CMP-FE-14 | Dashboard workspace (home page) |
| CMP-AC-U-051 | CMP-TC-U-051-01 | CMP-FE-14 | Dashboard workspace (home page) |
| CMP-AC-U-052 | CMP-TC-U-052-01 | CMP-FE-15 | Dashboard workspace (home page) |
| CMP-AC-U-053 | CMP-TC-U-053-01 | CMP-FE-15 | Dashboard workspace (home page) |
| CMP-AC-U-054 | CMP-TC-U-054-01 | CMP-FE-16 | Dashboard workspace (home page) |
| CMP-AC-U-055 | CMP-TC-U-055-01 | CMP-FE-16 | Dashboard workspace (home page) |
| CMP-AC-U-056 | CMP-TC-U-056-01 | CMP-FE-16 | Dashboard workspace (home page) |
| CMP-AC-U-057 | CMP-TC-U-057-01 | CMP-FE-16 | Dashboard workspace (home page) |
| CMP-AC-U-058 | CMP-TC-U-058-01 | CMP-FE-27 | Dashboard workspace (home page) |
| CMP-AC-U-059 | CMP-TC-U-059-01 | CMP-FE-17 | Dashboard workspace (home page) |
| CMP-AC-U-060 | CMP-TC-U-060-01 | CMP-FE-17 | Dashboard workspace (home page) |
| CMP-AC-U-061 | CMP-TC-U-061-01 | CMP-FE-17 | Dashboard workspace (home page) |
| CMP-AC-U-062 | CMP-TC-U-062-01 | CMP-FE-17 | Dashboard workspace (home page) |
| CMP-AC-U-063 | CMP-TC-U-063-01 | CMP-FE-18 | Dashboard workspace (home page) |
| CMP-AC-U-064 | CMP-TC-U-064-01 | CMP-FE-18 | Dashboard workspace (home page) |
| CMP-AC-U-065 | CMP-TC-U-065-01 | CMP-FE-18 | Dashboard workspace (home page) |
| CMP-AC-U-066 | CMP-TC-U-066-01, CMP-TC-U-066-02, CMP-TC-U-066-03 | CMP-FE-18 | Dashboard workspace (home page) |
| CMP-AC-U-067 | CMP-TC-U-067-01 | CMP-FE-19 | Dashboard workspace (home page) |
| CMP-AC-U-068 | CMP-TC-U-068-01 | CMP-FE-20 | Dashboard workspace (home page) |
| CMP-AC-U-069 | CMP-TC-U-069-01 | CMP-FE-20 | Dashboard workspace (home page) |
| CMP-AC-U-070 | CMP-TC-U-070-01 | CMP-FE-20 | Dashboard workspace (home page) |
| CMP-AC-U-071 | CMP-TC-U-071-01 | CMP-FE-21 | Dashboard workspace (home page) |
| CMP-AC-U-072 | CMP-TC-U-072-01 | CMP-FE-21 | Dashboard workspace (home page) |
| CMP-AC-U-073 | CMP-TC-U-073-01 | CMP-FE-21 | Dashboard workspace (home page) |
| CMP-AC-U-074 | CMP-TC-U-074-01 | CMP-FE-22 | Dashboard workspace (home page) |
| CMP-AC-U-075 | CMP-TC-U-075-01 | CMP-FE-22 | Dashboard workspace (home page) |
| CMP-AC-U-076 | CMP-TC-U-076-01 | CMP-FE-22 | Dashboard workspace (home page) |
| CMP-AC-U-077 | CMP-TC-U-077-01 | CMP-FE-23 | Dashboard workspace (home page) |
| CMP-AC-U-078 | CMP-TC-U-078-01 | CMP-FE-23 | Dashboard workspace (home page) |
| CMP-AC-U-079 | CMP-TC-U-079-01 | CMP-FE-23 | Dashboard workspace (home page) |
| CMP-AC-U-080 | CMP-TC-U-080-01 | CMP-FE-23 | Dashboard workspace (home page) |
| CMP-AC-U-081 | CMP-TC-U-081-01 | CMP-FE-24 | Dashboard workspace (home page) |
| CMP-AC-U-082 | CMP-TC-U-082-01, CMP-TC-U-082-02 | CMP-FE-24 | Dashboard workspace (home page) |
| CMP-AC-U-083 | CMP-TC-U-083-01, CMP-TC-U-083-02 | CMP-FE-25 | Dashboard workspace (home page) |
| CMP-AC-U-084 | CMP-TC-U-084-01 | CMP-FE-09, CMP-FE-25 | Dashboard workspace (home page) |
| CMP-AC-U-085 | CMP-TC-U-085-01 | CMP-FE-25 | Dashboard workspace (home page) |
| CMP-AC-U-086 | CMP-TC-U-086-01, CMP-TC-U-086-02 | CMP-FE-25 | Dashboard workspace (home page) |
| CMP-AC-U-087 | CMP-TC-U-087-01 | CMP-FE-25 | Dashboard workspace (home page) |
| CMP-AC-U-088 | CMP-TC-U-088-01 | CMP-FE-26 | Dashboard workspace (home page) |
| CMP-AC-U-089 | CMP-TC-U-089-01 | CMP-FE-07, CMP-FE-26 | Dashboard workspace (home page) |
| CMP-AC-U-090 | CMP-TC-U-090-01 | CMP-FE-03, CMP-FE-26 | Dashboard workspace (home page) |
| CMP-AC-U-091 | CMP-TC-U-091-01 | CMP-FE-08, CMP-FE-26 | Dashboard workspace (home page) |
| CMP-AC-U-092 | CMP-TC-U-092-01 | CMP-FE-06, CMP-FE-26 | Dashboard workspace (home page) |
| CMP-AC-U-093 | CMP-TC-U-093-01 | CMP-FE-14, CMP-FE-26 | Dashboard workspace (home page) |
| CMP-AC-U-094 | CMP-TC-U-094-01 | CMP-FE-17, CMP-FE-26 | Dashboard workspace (home page) |

### Requirements to test cases

| Requirement | Test cases |
|---|---|
| CMP-FE-01 | CMP-TC-U-001-01, CMP-TC-U-002-01, CMP-TC-U-003-01, CMP-TC-U-003-02, CMP-TC-U-003-03 |
| CMP-FE-02 | CMP-TC-U-004-01, CMP-TC-U-046-01, CMP-TC-U-047-01 |
| CMP-FE-03 | CMP-TC-U-005-01, CMP-TC-U-012-01, CMP-TC-U-090-01 |
| CMP-FE-04 | CMP-TC-U-006-01, CMP-TC-U-007-01 |
| CMP-FE-05 | CMP-TC-U-008-01, CMP-TC-U-009-01, CMP-TC-U-010-01, CMP-TC-U-011-01, CMP-TC-U-019-01, CMP-TC-U-019-02, CMP-TC-U-027-01 |
| CMP-FE-06 | CMP-TC-U-013-01, CMP-TC-U-014-01, CMP-TC-U-015-01, CMP-TC-U-016-01, CMP-TC-U-016-02, CMP-TC-U-017-01, CMP-TC-U-092-01 |
| CMP-FE-07 | CMP-TC-U-017-01, CMP-TC-U-018-01, CMP-TC-U-019-01, CMP-TC-U-019-02, CMP-TC-U-020-01, CMP-TC-U-021-01, CMP-TC-U-022-01, CMP-TC-U-089-01 |
| CMP-FE-08 | CMP-TC-U-023-01, CMP-TC-U-024-01, CMP-TC-U-025-01, CMP-TC-U-026-01, CMP-TC-U-027-01, CMP-TC-U-091-01 |
| CMP-FE-09 | CMP-TC-U-020-01, CMP-TC-U-021-01, CMP-TC-U-028-01, CMP-TC-U-029-01, CMP-TC-U-030-01, CMP-TC-U-031-01, CMP-TC-U-084-01 |
| CMP-FE-10 | CMP-TC-U-032-01 |
| CMP-FE-11 | CMP-TC-U-033-01, CMP-TC-U-034-01 |
| CMP-FE-12 | CMP-TC-U-035-01, CMP-TC-U-036-01, CMP-TC-U-036-02, CMP-TC-U-037-01, CMP-TC-U-038-01, CMP-TC-U-039-01, CMP-TC-U-039-02, CMP-TC-U-040-01 |
| CMP-FE-13 | CMP-TC-U-040-01, CMP-TC-U-041-01, CMP-TC-U-042-01, CMP-TC-U-043-01, CMP-TC-U-044-01, CMP-TC-U-044-02, CMP-TC-U-045-01, CMP-TC-U-046-01, CMP-TC-U-047-01 |
| CMP-FE-14 | CMP-TC-U-048-01, CMP-TC-U-049-01, CMP-TC-U-050-01, CMP-TC-U-051-01, CMP-TC-U-093-01 |
| CMP-FE-15 | CMP-TC-U-052-01, CMP-TC-U-053-01 |
| CMP-FE-16 | CMP-TC-U-054-01, CMP-TC-U-055-01, CMP-TC-U-056-01, CMP-TC-U-057-01 |
| CMP-FE-17 | CMP-TC-U-059-01, CMP-TC-U-060-01, CMP-TC-U-061-01, CMP-TC-U-062-01, CMP-TC-U-094-01 |
| CMP-FE-18 | CMP-TC-U-063-01, CMP-TC-U-064-01, CMP-TC-U-065-01, CMP-TC-U-066-01, CMP-TC-U-066-02, CMP-TC-U-066-03 |
| CMP-FE-19 | CMP-TC-U-067-01 |
| CMP-FE-20 | CMP-TC-U-068-01, CMP-TC-U-069-01, CMP-TC-U-070-01 |
| CMP-FE-21 | CMP-TC-U-071-01, CMP-TC-U-072-01, CMP-TC-U-073-01 |
| CMP-FE-22 | CMP-TC-U-074-01, CMP-TC-U-075-01, CMP-TC-U-076-01 |
| CMP-FE-23 | CMP-TC-U-077-01, CMP-TC-U-078-01, CMP-TC-U-079-01, CMP-TC-U-080-01 |
| CMP-FE-24 | CMP-TC-U-081-01, CMP-TC-U-082-01, CMP-TC-U-082-02 |
| CMP-FE-25 | CMP-TC-U-083-01, CMP-TC-U-083-02, CMP-TC-U-084-01, CMP-TC-U-085-01, CMP-TC-U-086-01, CMP-TC-U-086-02, CMP-TC-U-087-01 |
| CMP-FE-26 | CMP-TC-U-088-01, CMP-TC-U-089-01, CMP-TC-U-090-01, CMP-TC-U-091-01, CMP-TC-U-092-01, CMP-TC-U-093-01, CMP-TC-U-094-01 |
| CMP-FE-27 | CMP-TC-U-003-01, CMP-TC-U-003-02, CMP-TC-U-003-03, CMP-TC-U-058-01 |

**Requirements with no test case:** none. All CMP-FE-01 to CMP-FE-27 have at least one test case.

**Acceptance criteria with no test case:** none. All 94 scenarios (CMP-AC-U-001 to CMP-AC-U-094) have at least one test case.

**Totals:** 106 test cases, all of type UI. 16 of them have one or more blocking open questions.
