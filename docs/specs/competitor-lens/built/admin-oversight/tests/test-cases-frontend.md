# Admin oversight (ADM) – Frontend Test Cases

Source: `requirements-frontend.md` (ADM-FE-xx) and `acceptance-criteria-frontend.md`, section B (UI AC). This is an as-built package, so the expected results are the wording of the UI AC scenarios, copied exactly.

## Test plan summary

- **Scope:** the admin workspace at `/admin`, limited to the All comparisons, AI activity and Vendor access sections, their dialogs, shared states, responsive layout and keyboard/accessibility basics. Users and Settings are out of scope.
- **Test types:** all 80 test cases are UI (type `ui`). No functional test cases are in this file.
- **Coverage:** every one of the 71 UI AC scenarios has at least one test case. Extra cases cover the boundary and negative cases the scenarios imply (for example exactly 20 and exactly 40 records, six recent failures, zero recent failures).
- **Environment:** a local or staging instance, never production, with a seeded test dataset. Run each case at the viewport width the case states (about 375 px phone, about 1280 px desktop, otherwise the default desktop width).
- **Test identity:** an approved test administrator. The credentials come from the environment variables `TEST_ADMIN_EMAIL` and `TEST_ADMIN_PASSWORD` and are never written into this file. Use no real person's account. All fixture names and addresses (Ana, Ben, Cara, ana@example.com, processor@example.com) are fictional.
- **Test data approach:** each case lists the fixture it needs. Where a case needs a slow response or a failed request, the test environment makes it so. Those set-ups are listed in the preconditions and are not user actions.
- **Mockups:** none exist for this as-built package. Labels and messages come from the UI AC scenarios and the requirements.
- **Blocked cases:** a test case with `blocked_by` depends on an open question. Its expected result follows the AC as written. See Open questions below.

## Test cases

## Test cases: Admin workspace sections and tab navigation

### ADM-TC-U-001-01 – Admin sees the workspace title and the five section tabs in order

| Field | Value |
|---|---|
| AC | ADM-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | Admin workspace |
| Requirement | ADM-FE-01 |
| Blocked by | Q-03 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Read the page title.
3. Read the section tabs from left to right.

**Expected result**

- The page title reads "Workspace oversight".
- The section tabs read "Users", "All comparisons", "AI activity", "Vendor access" and "Settings", in that order.
- The "Users" tab is marked as the current section.

### ADM-TC-U-002-01 – Choosing the AI activity tab marks it as the current section

| Field | Value |
|---|---|
| AC | ADM-AC-U-002 |
| Type | UI |
| Priority | High |
| Screen | Admin workspace |
| Requirement | ADM-FE-01 |
| Blocked by | Q-03 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The admin page opens on the Users section. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.

**Expected result**

- The "AI activity" tab is marked as the current section.
- The "Users" tab is no longer marked as the current section.

### ADM-TC-U-003-01 – Choosing All comparisons from page 2 of AI activity shows the first page

| Field | Value |
|---|---|
| AC | ADM-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Admin workspace |
| Requirement | ADM-FE-02 |
| Blocked by | Q-03 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds 21 records (two pages). All comparisons holds 45 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| ai_activity_records | 21 |
| comparisons | 45 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Choose "Next" in the paging footer so that page 2 of the ledger is shown.
4. Choose the "All comparisons" tab.

**Expected result**

- The "All comparisons" section is shown.
- The paging footer reads "1–20 of 45".
- The footer reads "Page 1 / 3" and "Previous" is disabled.

## Test cases: All comparisons layout and content

### ADM-TC-U-010-01 – All comparisons shows its heading, note and table columns

| Field | Value |
|---|---|
| AC | ADM-AC-U-010 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-03 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds at least one comparison. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Read the heading, the note and the column headings of the table.

**Expected result**

- The heading reads "All comparisons".
- The note reads "Read-only records across every approved workspace member."
- The table columns read "Input", "Owner", "Type", "Provider", "Status" and "Created", followed by a column with no heading.

### ADM-TC-U-011-01 – Long input value is cut short on one line with the full text on hover

| Field | Value |
|---|---|
| AC | ADM-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-04 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 exists with the input value below. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| input_value | 300-character web address beginning https://acme.example/ (remaining characters are the letter a) |
| input_length | 300 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42.
4. Look at the Input cell of that row.
5. Move the mouse over the input value and wait for the tooltip.

**Expected result**

- The input value is shown on one line and cut short, not wrapped over several lines.
- Hovering over the input value shows the full 300-character web address as a tooltip.
- Below the input value the record number reads "#42".

### ADM-TC-U-012-01 – Search field has the label and placeholder

| Field | Value |
|---|---|
| AC | ADM-AC-U-012 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-05 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Look at the search field before typing anything.

**Expected result**

- The search field is labelled "Search comparisons".
- The field shows the placeholder "Filter by company or input…" while it is empty.

### ADM-TC-U-013-01 – Typing in search narrows the list and returns to the first page

| Field | Value |
|---|---|
| AC | ADM-AC-U-013 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-05 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds 45 comparisons. At least two of them have acme in the company or input (for example acme.example); the others do not. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| search_term | acme |
| comparisons | 45 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Choose "Next" in the paging footer. so that page 2 is shown.
4. Click in the field labelled "Search comparisons".
5. Type "acme".

**Expected result**

- Only comparisons whose company or input contains "acme" are listed.
- No comparison without "acme" in its company or input is listed.
- The footer reads "Page 1 / n", where n is the number of pages for the matching comparisons, and "Previous" is disabled.

### ADM-TC-U-014-01 – Spaces alone in search leave the full list unchanged

| Field | Value |
|---|---|
| AC | ADM-AC-U-014 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-05 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds 12 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 12 |
| search_term |    (three spaces) |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Read the paging footer.
4. Click in the field labelled "Search comparisons".
5. Type three spaces.

**Expected result**

- The list still holds 12 comparisons.
- The paging footer reads "1–12 of 12".
- The panel title "No comparisons match" is not shown.

### ADM-TC-U-015-01 – Member filter lists "All members" and then each member

| Field | Value |
|---|---|
| AC | ADM-AC-U-015 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-06 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Approved members Ana, Ben and Cara are loaded in the Users section. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| members | Ana, Ben, Cara |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Click the member filter labelled "Filter comparisons by user".
4. Read the options in the open list.

**Expected result**

- The first option reads "All members".
- The options "Ana", "Ben" and "Cara" follow "All members".

### ADM-TC-U-016-01 – Choosing a member shows only that member's comparisons

| Field | Value |
|---|---|
| AC | ADM-AC-U-016 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-06 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Ana has 2 comparisons and Ben has 1. No other comparisons exist (3 in total). |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| Ana_comparisons | 2 |
| Ben_comparisons | 1 |
| total_comparisons | 3 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Click the member filter labelled "Filter comparisons by user".
4. Choose "Ana".

**Expected result**

- The list shows 2 comparisons.
- Both listed comparisons show Owner "Ana".
- No comparison owned by Ben is listed.
- The paging footer reads "1–2 of 2".

### ADM-TC-U-016-02 – Choosing "All members" again restores the full list

| Field | Value |
|---|---|
| AC | ADM-AC-U-016 |
| Type | UI |
| Priority | Medium |
| Screen | All comparisons |
| Requirement | ADM-FE-06 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Ana has 2 comparisons and Ben has 1. No other comparisons exist (3 in total). |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| total_comparisons | 3 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Click the member filter labelled "Filter comparisons by user".
4. Choose "Ana".
5. Click the member filter labelled "Filter comparisons by user".
6. Choose "All members".

**Expected result**

- The list shows all 3 comparisons.
- The paging footer reads "1–3 of 3".

### ADM-TC-U-017-01 – Status pills use green for done, red for failed and amber for running

| Field | Value |
|---|---|
| AC | ADM-AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-07 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The list holds one comparison with status done, one with status failed and one with status running. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| statuses | done, failed, running |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the Status cell of the done, failed and running rows.

**Expected result**

- The "done" status is shown as a pill reading "Done" in the green tone (the raw status is capitalised by styling).
- The "failed" status is shown as a pill reading "Failed" in the red tone.
- The "running" status is shown as a pill reading "Running" in the amber tone.

### ADM-TC-U-018-01 – Inspect button opens the detail for that row

| Field | Value |
|---|---|
| AC | ADM-AC-U-018 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-08 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 of acme.example owned by Ana is in the list. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| company | acme.example |
| owner | Ana |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.

**Expected result**

- The comparison detail dialog opens.
- The dialog shows "Read-only record · #42" above the title "Comparison detail".
- The dialog shows Owner "Ana".

## Test cases: All comparisons paging footer

### ADM-TC-U-020-01 – First page shows the range, page count and disabled Previous

| Field | Value |
|---|---|
| AC | ADM-AC-U-020 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-09 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds 45 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 45 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Read the paging footer.

**Expected result**

- The paging footer reads "1–20 of 45".
- The footer reads "Page 1 / 3".
- "Previous" is disabled.
- "Next" is enabled.

### ADM-TC-U-020-02 – Exactly 20 comparisons fit on one page with both paging buttons disabled

| Field | Value |
|---|---|
| AC | ADM-AC-U-020 |
| Type | UI |
| Priority | Medium |
| Screen | All comparisons |
| Requirement | ADM-FE-09 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds exactly 20 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 20 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Read the paging footer.

**Expected result**

- The paging footer reads "1–20 of 20".
- The footer reads "Page 1 / 1".
- "Previous" and "Next" are both disabled.

### ADM-TC-U-021-01 – Last page shows the final range and disables Next

| Field | Value |
|---|---|
| AC | ADM-AC-U-021 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-09 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds 45 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 45 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Choose "Next" in the paging footer.
4. Choose "Next" in the paging footer.
5. Read the paging footer.

**Expected result**

- The paging footer reads "41–45 of 45".
- The footer reads "Page 3 / 3".
- "Next" is disabled.
- "Previous" is enabled.

### ADM-TC-U-021-02 – Exactly 40 comparisons end on page 2 with Next disabled

| Field | Value |
|---|---|
| AC | ADM-AC-U-021 |
| Type | UI |
| Priority | Medium |
| Screen | All comparisons |
| Requirement | ADM-FE-09 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds exactly 40 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 40 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Choose "Next" in the paging footer.
4. Read the paging footer.

**Expected result**

- The paging footer reads "21–40 of 40".
- The footer reads "Page 2 / 2".
- "Next" is disabled.
- "Previous" is enabled.

### ADM-TC-U-022-01 – Previous returns to the earlier page

| Field | Value |
|---|---|
| AC | ADM-AC-U-022 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-09 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds 45 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 45 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Choose "Next" in the paging footer.
4. Choose "Previous" in the paging footer.
5. Read the paging footer.

**Expected result**

- The paging footer reads "1–20 of 45".
- The footer reads "Page 1 / 3".
- "Previous" is disabled.

## Test cases: All comparisons states

### ADM-TC-U-030-01 – Loading shows placeholder rows while comparisons are fetched

| Field | Value |
|---|---|
| AC | ADM-AC-U-030 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment holds this request so that the loading state stays visible. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_list_response | held |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab. Do this while the request is still held.

**Expected result**

- Placeholder rows are shown in place of the comparison table.
- No paging footer is shown.

### ADM-TC-U-031-01 – Empty list when the search matches nothing

| Field | Value |
|---|---|
| AC | ADM-AC-U-031 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds comparisons, none of which contains the search term. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| search_term | zzz-no-match |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Click in the field labelled "Search comparisons".
4. Type "zzz-no-match".

**Expected result**

- The panel title reads "No comparisons match".
- The panel text reads "Try a different member or search term. Comparisons will appear here as they are created."
- No table is shown.
- No paging footer is shown.

### ADM-TC-U-031-02 – Empty list when the member filter has no comparisons

| Field | Value |
|---|---|
| AC | ADM-AC-U-031 |
| Type | UI |
| Priority | Medium |
| Screen | All comparisons |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Cara has no comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| member | Cara |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Click the member filter labelled "Filter comparisons by user".
4. Choose "Cara".

**Expected result**

- The panel title reads "No comparisons match".
- The panel text reads "Try a different member or search term. Comparisons will appear here as they are created."
- No table is shown.
- No paging footer is shown.

### ADM-TC-U-032-01 – Failed load shows an error panel with a retry control

| Field | Value |
|---|---|
| AC | ADM-AC-U-032 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-22, ADM-FE-23 |
| Blocked by | Q-08 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment makes this request fail with a server error. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.

**Expected result**

- The panel title reads "Comparisons unavailable".
- The panel text reads "The audit view could not load. Check your connection and retry."
- A retry control is shown in the panel.

### ADM-TC-U-033-01 – Retry reloads the list and shows it when the load succeeds

| Field | Value |
|---|---|
| AC | ADM-AC-U-033 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-23 |
| Blocked by | Q-08 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The comparison list request fails until the test environment restores it. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Read the error panel. Then restore the connection (the test environment stops failing the request).
4. Choose the retry control in the error panel.

**Expected result**

- The list is loaded and shown in place of the error panel.
- The title "Comparisons unavailable" is no longer shown.
- The first page of comparisons is shown with its paging footer.

## Test cases: Comparison detail dialog layout and content

### ADM-TC-U-040-01 – Detail dialog shows the read-only label, the number and the title

| Field | Value |
|---|---|
| AC | ADM-AC-U-040 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-10 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 exists. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.

**Expected result**

- The dialog shows "Read-only record · #42" above the title "Comparison detail".
- A close control labelled "Close comparison detail" is shown.

### ADM-TC-U-041-01 – Detail dialog lists the processing fields

| Field | Value |
|---|---|
| AC | ADM-AC-U-041 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-11 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 was processed by processor@example.com on 2 December 2026 at 10:15 and has progress step 4. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| processed_by | processor@example.com |
| processed_at | 2 December 2026 at 10:15 |
| progress_step | 4 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Read the field labels and values in the dialog.

**Expected result**

- The dialog lists the fields Owner, Input type, Provider, Status, Created, Processed by, Processed at and Progress step.
- "Processed by" shows "processor@example.com".
- "Processed at" shows 2 Dec 2026 · 10:15 (display format per assumption A-02).
- "Progress step" shows "4".

### ADM-TC-U-042-01 – Missing processing fields show Not recorded

| Field | Value |
|---|---|
| AC | ADM-AC-U-042 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-11 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #43 has no provider and has never been processed. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 43 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #43 and choose "Inspect" on that row.
4. Read the Provider, Processed by and Processed at fields in the dialog.

**Expected result**

- "Provider" shows "Not recorded".
- "Processed by" shows "Not recorded".
- "Processed at" shows "Not recorded".

### ADM-TC-U-043-01 – Execution error section appears and Summary is hidden when there is no summary

| Field | Value |
|---|---|
| AC | ADM-AC-U-043 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-11 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #43 has no summary and a recorded execution error. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 43 |
| execution_error | Vendor website could not be read. |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #43 and choose "Inspect" on that row.
4. Scroll through the dialog content.

**Expected result**

- The dialog does not show a Summary section.
- The dialog shows an "Execution error" section with the text "Vendor website could not be read."

### ADM-TC-U-043-02 – Summary section appears when a summary is recorded

| Field | Value |
|---|---|
| AC | ADM-AC-U-043 |
| Type | UI |
| Priority | Medium |
| Screen | Comparison detail |
| Requirement | ADM-FE-11 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has the summary text below and no execution error. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| summary_text | Test summary text. |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Scroll through the dialog content.

**Expected result**

- The dialog shows a Summary section with the text "Test summary text."
- The dialog does not show an "Execution error" section.

### ADM-TC-U-044-01 – Competitors and Comparison blocks show data while SWOT shows No data recorded

| Field | Value |
|---|---|
| AC | ADM-AC-U-044 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-11 |
| Blocked by | Q-06 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has competitor and comparison data but no SWOT analysis. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Scroll to the three blocks titled Competitors, Comparison and SWOT.

**Expected result**

- The three blocks are titled Competitors, Comparison and SWOT.
- The Competitors block shows its recorded data.
- The Comparison block shows its recorded data.
- The SWOT block shows "No data recorded".

### ADM-TC-U-045-01 – Dialog footer states that inspection is read-only

| Field | Value |
|---|---|
| AC | ADM-AC-U-045 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-14, ADM-FE-BR-01 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The detail dialog for comparison #42 is open. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Scroll to the footer of the dialog.
5. Look for any save, edit or delete control in the dialog.

**Expected result**

- The footer reads "Admin inspection is read-only. No controls can modify or delete comparison records."
- No save, edit or delete control is shown in the dialog.

### ADM-TC-U-046-01 – Detail dialog closes from the close control

| Field | Value |
|---|---|
| AC | ADM-AC-U-046 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-10 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The detail dialog for comparison #42 is open. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Choose "Close comparison detail".

**Expected result**

- The dialog closes.
- The All comparisons list is shown again with its paging footer.

### ADM-TC-U-047-01 – Clicking the dark area outside the dialog closes it

| Field | Value |
|---|---|
| AC | ADM-AC-U-047 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-10 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The detail dialog for comparison #42 is open. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Click the dark area outside the dialog.

**Expected result**

- The dialog closes.
- The All comparisons list is shown.

### ADM-TC-U-048-01 – Clicking inside the dialog does not close it

| Field | Value |
|---|---|
| AC | ADM-AC-U-048 |
| Type | UI |
| Priority | Medium |
| Screen | Comparison detail |
| Requirement | ADM-FE-10 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The detail dialog for comparison #42 is open. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Click the heading area of the dialog that shows "Comparison detail".

**Expected result**

- The dialog stays open.
- The title "Comparison detail" remains visible.

### ADM-TC-U-049-01 – Detail shows three placeholder rows while the record is fetched

| Field | Value |
|---|---|
| AC | ADM-AC-U-049 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment holds this request so that the loading state stays visible. (record request for comparison #42) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row. Do this while the record request is still held.

**Expected result**

- Three placeholder rows are shown inside the dialog while the record loads.

### ADM-TC-U-050-01 – Detail shows an error with a retry control when the record cannot be loaded

| Field | Value |
|---|---|
| AC | ADM-AC-U-050 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-22, ADM-FE-23 |
| Blocked by | Q-08 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The record request for comparison #42 fails. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.

**Expected result**

- The dialog shows the title "Detail unavailable".
- The text "This record could not be loaded. Try again." is shown.
- A retry control is shown in the dialog.

## Test cases: Report downloads in the detail dialog

### ADM-TC-U-060-01 – Download buttons appear for a completed comparison

| Field | Value |
|---|---|
| AC | ADM-AC-U-060 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-12, ADM-FE-BR-02 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has status done. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| status | done |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Look at the dialog header.

**Expected result**

- The buttons "PDF" and "CSV" are shown in the dialog header.
- Both the "PDF" and "CSV" buttons are enabled.

### ADM-TC-U-061-01 – Download buttons are hidden for a running comparison

| Field | Value |
|---|---|
| AC | ADM-AC-U-061 |
| Type | UI |
| Priority | Medium |
| Screen | Comparison detail |
| Requirement | ADM-FE-12, ADM-FE-BR-02 |
| Blocked by | Q-07 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #44 has status running. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 44 |
| status | running |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #44 and choose "Inspect" on that row.
4. Look at the dialog header.

**Expected result**

- No "PDF" button is shown.
- No "CSV" button is shown.

### ADM-TC-U-062-01 – Download buttons are hidden for a failed comparison

| Field | Value |
|---|---|
| AC | ADM-AC-U-062 |
| Type | UI |
| Priority | Medium |
| Screen | Comparison detail |
| Requirement | ADM-FE-12, ADM-FE-BR-02 |
| Blocked by | Q-07 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #45 has status failed. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 45 |
| status | failed |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #45 and choose "Inspect" on that row.
4. Look at the dialog header.

**Expected result**

- No "PDF" button is shown.
- No "CSV" button is shown.

### ADM-TC-U-063-01 – Both download buttons are disabled while a PDF is being prepared

| Field | Value |
|---|---|
| AC | ADM-AC-U-063 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-12 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has status done. The test environment holds this request so that the loading state stays visible. (PDF report preparation) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Choose "PDF" and do not wait for the file.
5. Look at the PDF and CSV buttons.

**Expected result**

- The "PDF" button reads "Preparing…".
- The "PDF" button is disabled.
- The "CSV" button is disabled.

### ADM-TC-U-064-01 – Successful PDF download saves a file named for the comparison

| Field | Value |
|---|---|
| AC | ADM-AC-U-064 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-12, ADM-FE-13 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has status done and its report is ready. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| file_name | competitor-lens-comparison-42.pdf |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Choose "PDF" and wait for the download to finish.

**Expected result**

- A file named "competitor-lens-comparison-42.pdf" is saved.
- No "Report download failed" message is shown.

### ADM-TC-U-065-01 – Successful CSV download saves a file named for the comparison

| Field | Value |
|---|---|
| AC | ADM-AC-U-065 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-12, ADM-FE-13 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has status done and its report is ready. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| file_name | competitor-lens-comparison-42.csv |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Choose "CSV" and wait for the download to finish.

**Expected result**

- A file named "competitor-lens-comparison-42.csv" is saved.
- No "Report download failed" message is shown.

### ADM-TC-U-066-01 – Failed download shows the server's message

| Field | Value |
|---|---|
| AC | ADM-AC-U-066 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-13 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has status done. The test environment refuses the CSV download with the message Administrator access required. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |
| refusal_message | Administrator access required. |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Choose "CSV".

**Expected result**

- A message titled "Report download failed" appears.
- The message text reads "Administrator access required."

### ADM-TC-U-067-01 – Failed download with no readable message shows the general text

| Field | Value |
|---|---|
| AC | ADM-AC-U-067 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-13 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 has status done. The test environment makes the PDF download fail with a response that has no readable message. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Choose "PDF".

**Expected result**

- A message titled "Report download failed" appears.
- The message text reads "The report could not be downloaded."

## Test cases: AI activity ledger layout and content

### ADM-TC-U-070-01 – Ledger shows its heading, note and read-only marker

| Field | Value |
|---|---|
| AC | ADM-AC-U-070 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-15 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Read the heading, the note and the marker above the table.

**Expected result**

- The heading reads "AI activity ledger".
- The note reads "Auditable records of automated work, attribution, and execution metadata."
- The marker reads "Read-only · newest first".

### ADM-TC-U-071-01 – Ledger columns are in the agreed order

| Field | Value |
|---|---|
| AC | ADM-AC-U-071 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-16 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds at least one record. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Read the column headings from left to right.

**Expected result**

- The columns read "Actor email", "User acted for", "Action", "Provider / model", "Tokens", "Pages read", "Duration", "Result" and "Time", in that order.

### ADM-TC-U-072-01 – Record shows readable action name, token totals, page counts and duration

| Field | Value |
|---|---|
| AC | ADM-AC-U-072 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-16 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. An AI activity record exists for ana@example.com with the action stored as find_competitors, 1200 input tokens, 300 output tokens, 4 pages fetched, 1 page failed and a duration of 2.5 seconds. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| actor_email | ana@example.com |
| action_stored | find_competitors |
| input_tokens | 1200 |
| output_tokens | 300 |
| pages_fetched | 4 |
| pages_failed | 1 |
| duration_seconds | 2.5 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Find the record for ana@example.com and read its cells.

**Expected result**

- The action reads "find competitors".
- The tokens read "1200 in / 300 out" with "1500 total" below.
- The pages read "4 fetched / 1 failed".
- The duration reads "2.50s".

### ADM-TC-U-073-01 – Record with missing details shows dashes and Model not recorded

| Field | Value |
|---|---|
| AC | ADM-AC-U-073 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-16 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. An AI activity record exists with no provider, no model and no token counts. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Find that record and read its Provider / model and Tokens cells.

**Expected result**

- The provider shows "—".
- The model line shows "Model not recorded".
- The tokens show "— in / — out".

### ADM-TC-U-074-01 – Successful record shows a green Success pill

| Field | Value |
|---|---|
| AC | ADM-AC-U-074 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-17 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. An AI activity record exists with a successful result. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Find that record and look at its Result cell.

**Expected result**

- The Result cell shows the "Success" pill in the green tone.

### ADM-TC-U-075-01 – Failed record shows a red Failed pill and the error text beneath

| Field | Value |
|---|---|
| AC | ADM-AC-U-075 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-17 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. An AI activity record exists with a failed result and the error text Provider request timed out after 90 seconds. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| error_text | Provider request timed out after 90 seconds. |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Find that record and look at its Result cell.
4. Move the mouse over the error text under the pill.

**Expected result**

- The Result cell shows the "Failed" pill in the red tone.
- The error text appears beneath the pill (cut short if it is long).
- Hovering over the error text shows the full message "Provider request timed out after 90 seconds."

### ADM-TC-U-076-01 – Ledger pages 20 records at a time

| Field | Value |
|---|---|
| AC | ADM-AC-U-076 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-09, ADM-FE-15 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds 21 records. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| ledger_records | 21 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Read the paging footer.
4. Choose "Next" in the paging footer.
5. Read the paging footer again.

**Expected result**

- The paging footer reads "1–20 of 21" and "Next" is enabled.
- After choosing "Next", the paging footer reads "21–21 of 21".
- "Next" is disabled.

### ADM-TC-U-076-02 – Exactly 20 ledger records fit on one page

| Field | Value |
|---|---|
| AC | ADM-AC-U-076 |
| Type | UI |
| Priority | Medium |
| Screen | AI activity |
| Requirement | ADM-FE-09, ADM-FE-15 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds exactly 20 records. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| ledger_records | 20 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Read the paging footer.

**Expected result**

- The paging footer reads "1–20 of 20".
- "Next" is disabled.

### ADM-TC-U-077-01 – Ledger shows placeholder rows while records are fetched

| Field | Value |
|---|---|
| AC | ADM-AC-U-077 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment holds this request so that the loading state stays visible. (ledger request) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab. Do this while the ledger request is still held.

**Expected result**

- Placeholder rows are shown in place of the ledger table.

### ADM-TC-U-078-01 – Empty ledger explains that no activity is recorded

| Field | Value |
|---|---|
| AC | ADM-AC-U-078 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds no records. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.
3. Read the panel.

**Expected result**

- The panel title reads "No AI activity recorded".
- The panel text reads "Auditable AI work will appear here when workspace activity is recorded."

### ADM-TC-U-079-01 – Failed ledger load shows an error with a retry control

| Field | Value |
|---|---|
| AC | ADM-AC-U-079 |
| Type | UI |
| Priority | High |
| Screen | AI activity |
| Requirement | ADM-FE-22, ADM-FE-23 |
| Blocked by | Q-08 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment makes this request fail with a server error. (ledger request) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "AI activity" tab.

**Expected result**

- The panel title reads "AI activity unavailable".
- The panel text reads "The audit ledger could not load. Check your connection and retry."
- A retry control is shown in the panel.

## Test cases: Vendor access section layout and content

### ADM-TC-U-090-01 – Vendor access section shows its heading, note and period selector

| Field | Value |
|---|---|
| AC | ADM-AC-U-090 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-18 |
| Blocked by | Q-03 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the heading, the note and the period selector.

**Expected result**

- The heading reads "Repeated vendor access failures".
- The note reads "Vendor sites ranked by the number of comparisons where their pages could not be fully read."
- A "Time period" selector labelled "Filter vendor failures by period" is shown.

### ADM-TC-U-091-01 – Period selector offers four periods and starts on All time

| Field | Value |
|---|---|
| AC | ADM-AC-U-091 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-18 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Open the period selector.

**Expected result**

- The options read "All time", "Last 7 days", "Last 30 days" and "Last 90 days", in that order.
- "All time" is selected.

### ADM-TC-U-092-01 – Choosing Last 30 days reloads the ranking and updates the summary line

| Field | Value |
|---|---|
| AC | ADM-AC-U-092 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-18, ADM-FE-21 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The vendor ranking shows 3 vendor sites for all time. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| vendor_sites_all_time | 3 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Open the period selector and choose "Last 30 days".
4. Read the summary line under the vendor table.

**Expected result**

- The vendor ranking is reloaded for the last 30 days.
- The summary line ends with "last 30 days".
- The summary line reads "N vendor sites with recorded read failures · last 30 days", where N is the number of vendor sites in that period.

### ADM-TC-U-093-01 – Elevated alert appears as an alert with the recent count

| Field | Value |
|---|---|
| AC | ADM-AC-U-093 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-19, ADM-FE-25, ADM-FE-BR-03 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. 5 vendor-failure records were recorded in the last 24 hours. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| recent_failures | 5 |
| window_hours | 24 |
| threshold | 5 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the banner above the vendor table.
4. Check how the banner is announced (as an alert).

**Expected result**

- A banner titled "Vendor access failures are elevated" appears in the red tone.
- The banner reads "5 vendor-failure scrape audit records in the last 24 hours. Alert threshold: 5 or more."
- The banner is announced as an alert.

### ADM-TC-U-093-02 – Six recent failures are still elevated

| Field | Value |
|---|---|
| AC | ADM-AC-U-093 |
| Type | UI |
| Priority | Medium |
| Screen | Vendor access |
| Requirement | ADM-FE-19, ADM-FE-BR-03 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. 6 vendor-failure records were recorded in the last 24 hours. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| recent_failures | 6 |
| window_hours | 24 |
| threshold | 5 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the banner above the vendor table.

**Expected result**

- A banner titled "Vendor access failures are elevated" appears in the red tone.
- The banner reads "6 vendor-failure scrape audit records in the last 24 hours. Alert threshold: 5 or more."

### ADM-TC-U-094-01 – Below-threshold banner reads as a status message

| Field | Value |
|---|---|
| AC | ADM-AC-U-094 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-19, ADM-FE-25, ADM-FE-BR-03 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. 4 vendor-failure records were recorded in the last 24 hours. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| recent_failures | 4 |
| window_hours | 24 |
| threshold | 5 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the banner above the vendor table.
4. Check how the banner is announced.

**Expected result**

- A neutral banner titled "Vendor access failures are below the alert threshold" appears.
- The banner shows the recent count (4), the window (24 hours) and the threshold (5 or more).
- The banner is announced as a status message, not as an alert.

### ADM-TC-U-094-02 – No recent failures shows the neutral banner with a count of zero

| Field | Value |
|---|---|
| AC | ADM-AC-U-094 |
| Type | UI |
| Priority | Medium |
| Screen | Vendor access |
| Requirement | ADM-FE-19, ADM-FE-BR-03 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. No vendor-failure records were recorded in the last 24 hours. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| recent_failures | 0 |
| window_hours | 24 |
| threshold | 5 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the banner above the vendor table.

**Expected result**

- A neutral banner titled "Vendor access failures are below the alert threshold" appears.
- The banner shows the recent count (0), the window (24 hours) and the threshold (5 or more).

### ADM-TC-U-095-01 – Alert banner is hidden while the vendor summary is loading

| Field | Value |
|---|---|
| AC | ADM-AC-U-095 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-19, ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment holds this request so that the loading state stays visible. (vendor summary request) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab. Do this while the summary request is still held.

**Expected result**

- No alert banner is shown.
- Placeholder rows are shown in place of the vendor table.

### ADM-TC-U-095-02 – Alert banner is hidden when the vendor summary fails to load

| Field | Value |
|---|---|
| AC | ADM-AC-U-095 |
| Type | UI |
| Priority | Medium |
| Screen | Vendor access |
| Requirement | ADM-FE-19, ADM-FE-23 |
| Blocked by | Q-08 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment makes this request fail with a server error. (vendor summary request) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.

**Expected result**

- No alert banner is shown.
- The panel title reads "Vendor failure summary unavailable".
- The panel text reads "The scrape audit summary could not load. Check your connection and retry."
- A retry control is shown in the panel.

### ADM-TC-U-096-01 – Vendor table shows site, count, reason and time

| Field | Value |
|---|---|
| AC | ADM-AC-U-096 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-20 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The vendor Acme Parts at https://acme.example affected 1 comparison, with the latest failure reason page timed out on 4 December 2026 at 09:30. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| vendor | Acme Parts |
| site | https://acme.example |
| affected | 1 |
| reason | page timed out |
| failure_time | 4 December 2026 at 09:30 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the column headings of the vendor table.
4. Read the row for Acme Parts.

**Expected result**

- The columns read "Vendor site", "Affected comparisons", "Latest failure reason" and "Latest failure".
- The vendor name "Acme Parts" is shown in bold, with the site address "https://acme.example" below it as a link.
- The affected count reads "1 comparison".
- The latest failure reason reads "page timed out".
- The latest failure reads "4 Dec 2026 · 09:30".

### ADM-TC-U-097-01 – Count pill uses plural wording for more than one comparison

| Field | Value |
|---|---|
| AC | ADM-AC-U-097 |
| Type | UI |
| Priority | Medium |
| Screen | Vendor access |
| Requirement | ADM-FE-20 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The vendor Acme Parts affected 3 comparisons. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| affected | 3 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the affected count for Acme Parts.

**Expected result**

- The affected count reads "3 comparisons".

### ADM-TC-U-098-01 – Site address opens in a new tab

| Field | Value |
|---|---|
| AC | ADM-AC-U-098 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-20 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The vendor Acme Parts at https://acme.example is listed. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| site | https://acme.example |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Choose the site address "https://acme.example" in the Acme Parts row.

**Expected result**

- A new browser tab opens.
- The new tab opens the address https://acme.example.
- The admin page stays open in the original tab.

### ADM-TC-U-099-01 – Summary line gives the total and the period

| Field | Value |
|---|---|
| AC | ADM-AC-U-099 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-21 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. 3 vendor sites have recorded read failures for all time. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| vendor_sites_all_time | 3 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the summary line under the vendor table.

**Expected result**

- The summary line reads "3 vendor sites with recorded read failures · all time".

### ADM-TC-U-100-01 – Empty vendor summary explains that no failures are recorded

| Field | Value |
|---|---|
| AC | ADM-AC-U-100 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-22 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. No vendor read failures are recorded. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.
3. Read the panel.

**Expected result**

- The panel title reads "No vendor read failures recorded".
- The panel text reads "Sites with unavailable pages will appear here when scrape audit records capture a failure."

### ADM-TC-U-101-01 – Failed vendor summary shows an error with a retry control

| Field | Value |
|---|---|
| AC | ADM-AC-U-101 |
| Type | UI |
| Priority | High |
| Screen | Vendor access |
| Requirement | ADM-FE-22, ADM-FE-23 |
| Blocked by | Q-08 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The test environment makes this request fail with a server error. (vendor summary request) |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "Vendor access" tab.

**Expected result**

- The panel title reads "Vendor failure summary unavailable".
- The panel text reads "The scrape audit summary could not load. Check your connection and retry."
- A retry control is shown in the panel.

## Test cases: Responsive layout

### ADM-TC-U-110-01 – Phone width keeps all five section tabs reachable

| Field | Value |
|---|---|
| AC | ADM-AC-U-110 |
| Type | UI |
| Priority | High |
| Screen | Admin workspace |
| Requirement | ADM-FE-24 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Set the browser window to about 375 pixels wide.
2. Open the admin page at /admin.
3. Scroll the tab bar sideways until the "Vendor access" tab is visible.
4. Scroll the tab bar sideways until the "Settings" tab is visible.

**Expected result**

- The section tabs scroll sideways.
- The "Vendor access" tab can be reached by scrolling.
- The "Settings" tab can be reached by scrolling.

### ADM-TC-U-111-01 – Phone width stacks the search field and the member filter

| Field | Value |
|---|---|
| AC | ADM-AC-U-111 |
| Type | UI |
| Priority | Medium |
| Screen | All comparisons |
| Requirement | ADM-FE-24 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds at least one comparison. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Set the browser window to about 375 pixels wide.
2. Open the admin page at /admin.
3. Choose the "All comparisons" tab.
4. Look at the search field and the member filter.

**Expected result**

- The search field and the member filter are stacked, one above the other.
- Both are fully visible without sideways scrolling.

### ADM-TC-U-112-01 – Phone width scrolls a wide AI activity table inside its own area

| Field | Value |
|---|---|
| AC | ADM-AC-U-112 |
| Type | UI |
| Priority | Medium |
| Screen | AI activity |
| Requirement | ADM-FE-24 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds at least one record. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Set the browser window to about 375 pixels wide.
2. Open the admin page at /admin.
3. Choose the "AI activity" tab.
4. Scroll the table sideways inside its own area.
5. Check whether the rest of the page scrolls sideways.

**Expected result**

- The table scrolls sideways inside its own area.
- The rest of the page does not scroll sideways.

### ADM-TC-U-113-01 – Desktop width shows the comparison and vendor tables without sideways scrolling

| Field | Value |
|---|---|
| AC | ADM-AC-U-113 |
| Type | UI |
| Priority | Medium |
| Screen | All comparisons |
| Requirement | ADM-FE-24 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons holds at least one comparison and Vendor access holds at least one vendor site. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Set the browser window to about 1280 pixels wide.
2. Open the admin page at /admin.
3. Choose the "All comparisons" tab.
4. Check the comparison table for a sideways scroll.
5. Choose the "Vendor access" tab.
6. Check the vendor table for a sideways scroll.

**Expected result**

- The comparison table fits the page width without a sideways scroll.
- The vendor table fits the page width without a sideways scroll.

### ADM-TC-U-114-01 – Desktop width may scroll the AI activity table sideways inside its own area only

| Field | Value |
|---|---|
| AC | ADM-AC-U-114 |
| Type | UI |
| Priority | Medium |
| Screen | AI activity |
| Requirement | ADM-FE-24 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The AI activity ledger holds at least one record. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Set the browser window to about 1280 pixels wide.
2. Open the admin page at /admin.
3. Choose the "AI activity" tab.
4. Check whether the table needs a sideways scroll to show every column.

**Expected result**

- Any sideways scroll is inside the AI activity table's own area.
- The page itself does not scroll sideways.

### ADM-TC-U-115-01 – Detail dialog fits a phone screen and scrolls its content

| Field | Value |
|---|---|
| AC | ADM-AC-U-115 |
| Type | UI |
| Priority | Medium |
| Screen | Comparison detail |
| Requirement | ADM-FE-10, ADM-FE-24 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. Comparison #42 exists. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Set the browser window to about 375 pixels wide.
2. Open the admin page at /admin.
3. Choose the "All comparisons" tab.
4. Find the row for comparison #42 and choose "Inspect" on that row.
5. Look at the size of the dialog.
6. Scroll the dialog content.

**Expected result**

- The dialog fills most of the screen.
- Its content can be scrolled within the dialog.

## Test cases: Keyboard and accessibility

### ADM-TC-U-120-01 – Every section tab can be reached and chosen by keyboard

| Field | Value |
|---|---|
| AC | ADM-AC-U-120 |
| Type | UI |
| Priority | High |
| Screen | Admin workspace |
| Requirement | ADM-FE-25 |
| Blocked by | Q-05 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Use only the keyboard. Open the admin page at /admin.
2. Move through all five section tabs with the Tab or arrow keys.
3. Press Enter on the "AI activity" tab.
4. Check the name of the navigation that contains the tabs.

**Expected result**

- The "AI activity" section opens.
- The tab bar is labelled "Admin sections".

### ADM-TC-U-121-01 – Search, member filter and period selector have accessible names

| Field | Value |
|---|---|
| AC | ADM-AC-U-121 |
| Type | UI |
| Priority | High |
| Screen | Admin workspace |
| Requirement | ADM-FE-25 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons and Vendor access sections are available. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Check the accessible name of the search field.
4. Check the accessible name of the member filter.
5. Choose the "Vendor access" tab.
6. Check the accessible name of the period selector.

**Expected result**

- The search field is announced as "Search comparisons".
- The member filter is announced as "Filter comparisons by user".
- The period selector is announced as "Filter vendor failures by period".

### ADM-TC-U-122-01 – Inspect buttons can be reached and chosen by keyboard

| Field | Value |
|---|---|
| AC | ADM-AC-U-122 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-25, ADM-FE-08 |
| Blocked by | Q-05 |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The All comparisons list has rows. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Use only the keyboard to move through the rows.
4. Move focus onto the "Inspect" button of any row and press Enter.

**Expected result**

- The comparison detail dialog opens.

### ADM-TC-U-123-01 – Detail dialog is announced as a dialog with its title

| Field | Value |
|---|---|
| AC | ADM-AC-U-123 |
| Type | UI |
| Priority | High |
| Screen | Comparison detail |
| Requirement | ADM-FE-25, ADM-FE-10 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. The detail dialog for comparison #42 opens. |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 42 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Find the row for comparison #42 and choose "Inspect" on that row.
4. Check how the dialog is announced.
5. Check the accessible name of the close control.

**Expected result**

- The dialog is announced as a dialog titled "Comparison detail".
- The close control is announced as "Close comparison detail".

### ADM-TC-U-124-01 – Paging buttons say what they do and when they are unavailable

| Field | Value |
|---|---|
| AC | ADM-AC-U-124 |
| Type | UI |
| Priority | High |
| Screen | All comparisons |
| Requirement | ADM-FE-25, ADM-FE-09 |
| Blocked by | None |
| Preconditions | Test administrator is signed in with approved administrator access (identity from test data). Fixture records are fictional. All comparisons is on its first page (1–20 of 45). |

**Test data**

| Field | Value |
|---|---|
| admin_email | env:TEST_ADMIN_EMAIL |
| admin_password | env:TEST_ADMIN_PASSWORD |
| comparisons | 45 |

**Steps**

1. Open the admin page at /admin.
2. Choose the "All comparisons" tab.
3. Check how the Previous button is announced.
4. Check how the Next button is announced.

**Expected result**

- "Previous" is announced as unavailable.
- "Next" is announced as available.

## Open questions

Questions from `requirements-frontend.md` that affect expected results (listed in `blocked_by`):

- **Q-03 (naming):** the tab, the section heading and the vendor data name differ. Blocks ADM-TC-U-001-01, ADM-TC-U-002-01, ADM-TC-U-003-01 and ADM-TC-U-090-01, which check the tab and heading wording as the ACs give them.
- **Q-05 (focus style):** no explicit visible focus style was found. Blocks the keyboard cases ADM-TC-U-120-01 and ADM-TC-U-122-01, because a tester must see which control has focus.
- **Q-06 (raw data display):** the Competitors, Comparison and SWOT blocks show formatted raw data. Blocks ADM-TC-U-044-01, which only says the blocks "show their data".
- **Q-07 (missing buttons):** no explanation is specified for the missing PDF and CSV buttons on running and failed comparisons. Blocks ADM-TC-U-061-01 and ADM-TC-U-062-01.
- **Q-08 (retry label and error wording):** the retry label comes from the shared error component. The ACs give the panel titles and texts, but not the retry label, so the retry steps say "the retry control". Blocks every error-state case: ADM-TC-U-032-01, ADM-TC-U-033-01, ADM-TC-U-050-01, ADM-TC-U-079-01, ADM-TC-U-095-02 and ADM-TC-U-101-01.

Questions that do not change an expected result in these cases (no test case is blocked):

- **Q-01 (Escape and focus):** no Escape or focus return is in any UI AC, so no case checks them.
- **Q-02 (search on every keystroke):** the cases check the result of the typed term, which is the same either way.
- **Q-04 (member list fails):** no UI AC covers a failed member list, so no case checks it.
- **Q-09 (vendor paging):** no UI AC covers paging of the vendor table.

Gaps found while writing the cases (not in the requirements open-question list; no expected result has been invented):

- **Conflict, empty lists:** ADM-FE-09 says the paging footer reads "No records" when there are none. ADM-AC-U-031 says no paging footer is shown when no comparison matches. ADM-TC-U-031-01 and ADM-TC-U-031-02 follow the AC. The conflict needs a decision, and the requirement or the AC must be changed to match.
- **Neutral banner sentence:** the below-threshold banner sentence is not given. ADM-TC-U-094-01 and ADM-TC-U-094-02 check only the title, the count, the window and the threshold, as ADM-FE-19 says.
- **Singular vendor wording:** the summary line for exactly one vendor site is not specified. No case checks it.
- **Failure and retry of the vendor banner:** the requirement says the banner is hidden when the summary fails. ADM-TC-U-095-02 covers this, using the panel wording of ADM-AC-U-101.
- **Data request timing (ADM-FE-02):** the requirement says a section's data is requested only while it is selected. No UI AC covers this, and it is not checkable from the page, so it is not tested here.
- **Test harness:** the cases need the test environment to delay or fail specific requests and to refuse a download with a given message. The harness method is not specified in the ACs.

## Coverage

### AC to test case coverage

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| ADM-AC-U-001 | ADM-TC-U-001-01 | ADM-FE-01 | Admin workspace |
| ADM-AC-U-002 | ADM-TC-U-002-01 | ADM-FE-01 | Admin workspace |
| ADM-AC-U-003 | ADM-TC-U-003-01 | ADM-FE-02 | Admin workspace |
| ADM-AC-U-010 | ADM-TC-U-010-01 | ADM-FE-03 | All comparisons |
| ADM-AC-U-011 | ADM-TC-U-011-01 | ADM-FE-04 | All comparisons |
| ADM-AC-U-012 | ADM-TC-U-012-01 | ADM-FE-05 | All comparisons |
| ADM-AC-U-013 | ADM-TC-U-013-01 | ADM-FE-05 | All comparisons |
| ADM-AC-U-014 | ADM-TC-U-014-01 | ADM-FE-05 | All comparisons |
| ADM-AC-U-015 | ADM-TC-U-015-01 | ADM-FE-06 | All comparisons |
| ADM-AC-U-016 | ADM-TC-U-016-01, ADM-TC-U-016-02 | ADM-FE-06 | All comparisons |
| ADM-AC-U-017 | ADM-TC-U-017-01 | ADM-FE-07 | All comparisons |
| ADM-AC-U-018 | ADM-TC-U-018-01 | ADM-FE-08 | All comparisons |
| ADM-AC-U-020 | ADM-TC-U-020-01, ADM-TC-U-020-02 | ADM-FE-09 | All comparisons |
| ADM-AC-U-021 | ADM-TC-U-021-01, ADM-TC-U-021-02 | ADM-FE-09 | All comparisons |
| ADM-AC-U-022 | ADM-TC-U-022-01 | ADM-FE-09 | All comparisons |
| ADM-AC-U-030 | ADM-TC-U-030-01 | ADM-FE-22 | All comparisons |
| ADM-AC-U-031 | ADM-TC-U-031-01, ADM-TC-U-031-02 | ADM-FE-22 | All comparisons |
| ADM-AC-U-032 | ADM-TC-U-032-01 | ADM-FE-22, ADM-FE-23 | All comparisons |
| ADM-AC-U-033 | ADM-TC-U-033-01 | ADM-FE-23 | All comparisons |
| ADM-AC-U-040 | ADM-TC-U-040-01 | ADM-FE-10 | Comparison detail |
| ADM-AC-U-041 | ADM-TC-U-041-01 | ADM-FE-11 | Comparison detail |
| ADM-AC-U-042 | ADM-TC-U-042-01 | ADM-FE-11 | Comparison detail |
| ADM-AC-U-043 | ADM-TC-U-043-01, ADM-TC-U-043-02 | ADM-FE-11 | Comparison detail |
| ADM-AC-U-044 | ADM-TC-U-044-01 | ADM-FE-11 | Comparison detail |
| ADM-AC-U-045 | ADM-TC-U-045-01 | ADM-FE-14, ADM-FE-BR-01 | Comparison detail |
| ADM-AC-U-046 | ADM-TC-U-046-01 | ADM-FE-10 | Comparison detail |
| ADM-AC-U-047 | ADM-TC-U-047-01 | ADM-FE-10 | Comparison detail |
| ADM-AC-U-048 | ADM-TC-U-048-01 | ADM-FE-10 | Comparison detail |
| ADM-AC-U-049 | ADM-TC-U-049-01 | ADM-FE-22 | Comparison detail |
| ADM-AC-U-050 | ADM-TC-U-050-01 | ADM-FE-22, ADM-FE-23 | Comparison detail |
| ADM-AC-U-060 | ADM-TC-U-060-01 | ADM-FE-12, ADM-FE-BR-02 | Comparison detail |
| ADM-AC-U-061 | ADM-TC-U-061-01 | ADM-FE-12, ADM-FE-BR-02 | Comparison detail |
| ADM-AC-U-062 | ADM-TC-U-062-01 | ADM-FE-12, ADM-FE-BR-02 | Comparison detail |
| ADM-AC-U-063 | ADM-TC-U-063-01 | ADM-FE-12 | Comparison detail |
| ADM-AC-U-064 | ADM-TC-U-064-01 | ADM-FE-12, ADM-FE-13 | Comparison detail |
| ADM-AC-U-065 | ADM-TC-U-065-01 | ADM-FE-12, ADM-FE-13 | Comparison detail |
| ADM-AC-U-066 | ADM-TC-U-066-01 | ADM-FE-13 | Comparison detail |
| ADM-AC-U-067 | ADM-TC-U-067-01 | ADM-FE-13 | Comparison detail |
| ADM-AC-U-070 | ADM-TC-U-070-01 | ADM-FE-15 | AI activity |
| ADM-AC-U-071 | ADM-TC-U-071-01 | ADM-FE-16 | AI activity |
| ADM-AC-U-072 | ADM-TC-U-072-01 | ADM-FE-16 | AI activity |
| ADM-AC-U-073 | ADM-TC-U-073-01 | ADM-FE-16 | AI activity |
| ADM-AC-U-074 | ADM-TC-U-074-01 | ADM-FE-17 | AI activity |
| ADM-AC-U-075 | ADM-TC-U-075-01 | ADM-FE-17 | AI activity |
| ADM-AC-U-076 | ADM-TC-U-076-01, ADM-TC-U-076-02 | ADM-FE-09, ADM-FE-15 | AI activity |
| ADM-AC-U-077 | ADM-TC-U-077-01 | ADM-FE-22 | AI activity |
| ADM-AC-U-078 | ADM-TC-U-078-01 | ADM-FE-22 | AI activity |
| ADM-AC-U-079 | ADM-TC-U-079-01 | ADM-FE-22, ADM-FE-23 | AI activity |
| ADM-AC-U-090 | ADM-TC-U-090-01 | ADM-FE-18 | Vendor access |
| ADM-AC-U-091 | ADM-TC-U-091-01 | ADM-FE-18 | Vendor access |
| ADM-AC-U-092 | ADM-TC-U-092-01 | ADM-FE-18, ADM-FE-21 | Vendor access |
| ADM-AC-U-093 | ADM-TC-U-093-01, ADM-TC-U-093-02 | ADM-FE-19, ADM-FE-25, ADM-FE-BR-03 | Vendor access |
| ADM-AC-U-094 | ADM-TC-U-094-01, ADM-TC-U-094-02 | ADM-FE-19, ADM-FE-25, ADM-FE-BR-03 | Vendor access |
| ADM-AC-U-095 | ADM-TC-U-095-01, ADM-TC-U-095-02 | ADM-FE-19, ADM-FE-22, ADM-FE-23 | Vendor access |
| ADM-AC-U-096 | ADM-TC-U-096-01 | ADM-FE-20 | Vendor access |
| ADM-AC-U-097 | ADM-TC-U-097-01 | ADM-FE-20 | Vendor access |
| ADM-AC-U-098 | ADM-TC-U-098-01 | ADM-FE-20 | Vendor access |
| ADM-AC-U-099 | ADM-TC-U-099-01 | ADM-FE-21 | Vendor access |
| ADM-AC-U-100 | ADM-TC-U-100-01 | ADM-FE-22 | Vendor access |
| ADM-AC-U-101 | ADM-TC-U-101-01 | ADM-FE-22, ADM-FE-23 | Vendor access |
| ADM-AC-U-110 | ADM-TC-U-110-01 | ADM-FE-24 | Admin workspace |
| ADM-AC-U-111 | ADM-TC-U-111-01 | ADM-FE-24 | All comparisons |
| ADM-AC-U-112 | ADM-TC-U-112-01 | ADM-FE-24 | AI activity |
| ADM-AC-U-113 | ADM-TC-U-113-01 | ADM-FE-24 | All comparisons |
| ADM-AC-U-114 | ADM-TC-U-114-01 | ADM-FE-24 | AI activity |
| ADM-AC-U-115 | ADM-TC-U-115-01 | ADM-FE-10, ADM-FE-24 | Comparison detail |
| ADM-AC-U-120 | ADM-TC-U-120-01 | ADM-FE-25 | Admin workspace |
| ADM-AC-U-121 | ADM-TC-U-121-01 | ADM-FE-25 | Admin workspace |
| ADM-AC-U-122 | ADM-TC-U-122-01 | ADM-FE-08, ADM-FE-25 | All comparisons |
| ADM-AC-U-123 | ADM-TC-U-123-01 | ADM-FE-10, ADM-FE-25 | Comparison detail |
| ADM-AC-U-124 | ADM-TC-U-124-01 | ADM-FE-09, ADM-FE-25 | All comparisons |

ACs covered: 71 of 71 UI ACs.

### Requirements with no test case

None. Every requirement ID (ADM-FE-01 to ADM-FE-25, ADM-FE-BR-01 to ADM-FE-BR-03) has at least one test case.

### Requirements covered in part only

- **ADM-FE-02:** the first-page reset is covered (ADM-TC-U-003-01). The rule that data is requested only while a section is selected is not testable from the UI ACs.
- **ADM-FE-06:** the member filter is covered. The behaviour when the member list fails to load (Q-04) is not.
- **ADM-FE-25:** names, the tab bar label, the dialog role and the paging announcements are covered. Focus handling and Escape (Q-01) and visible focus style (Q-05) are not.
- **ADM-FE-BR-01:** covered by the dialog footer and the absence of save, edit or delete controls (ADM-TC-U-045-01). Read-only behaviour of the list is not tested beyond that.

