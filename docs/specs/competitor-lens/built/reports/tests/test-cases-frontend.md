# Report export (as built) – Frontend Test Cases

## Test plan summary

- **Scope:** the frontend report export controls as built: the dashboard export buttons (Export PDF, Export CSV) on the comparison result, and the administrator detail dialog buttons (PDF, CSV). Source: `requirements-frontend.md` and `acceptance-criteria-frontend.md` (section Section B – UI AC). Backend rules (RPT-BE, RPT-BR) are outside this file.
- **Test types:** ui only. Every AC in this package is a UI AC.
- **Environment:** a local or staging copy of the application with the sample comparisons below. Never production, because the tests create downloads and read them.
- **Sample data:** comparison 71 finished (subject Acme Analytics, two competitors); 72 running; 73 failed; 74 finished with no comparison data; 75 finished with no SWOT data. Users: sam@example.com (owner, approved user) and admin@example.com (administrator).
- **Passwords:** read from the environment variables `TEST_USER_PASSWORD` and `TEST_ADMIN_PASSWORD`. No password is written in this file.
- **Test set-up, not expected behaviour:** where a step says the server reply is held, released, made unreadable, or the connection is lost, the tester or runner makes that condition happen. These are test controls, not user actions.
- **Phone width:** 375 px wide, the test size used for phone-width checks.
- **Priority:** the requirements are as built and carry no priorities, so the test designer set High (export results and failure notices) or Medium (layout, states, keyboard, dialog).
- **Test cases:** 33 for 30 ACs. Each test case uses only the labels, button text and messages in the AC file.

## Test cases

### RPT-TC-U-001-01 – Result header shows the two export buttons beside the comparison title

| Field | Value |
|---|---|
| AC | RPT-AC-U-001 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-01 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 (subject Acme Analytics) on the dashboard, so its result header is shown. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |

**Steps**

1. Look at the result heading for comparison 71.
2. Look at the area beside the heading.
3. Check the label and the symbol of each button.

**Expected result**

- The heading "Acme Analytics, in context." is shown. Beside it are two buttons labelled "Export PDF" and "Export CSV". Each button has a download symbol before its label.

### RPT-TC-U-002-01 – Export PDF button is shown before Export CSV

| Field | Value |
|---|---|
| AC | RPT-AC-U-002 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-01 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |

**Steps**

1. Look at the two export buttons beside the result heading.
2. Note which button is further to the left.

**Expected result**

- "Export PDF" is shown first, to the left of the "Export CSV" button.

### RPT-TC-U-003-01 – Export buttons sit below the heading on a phone-width screen

| Field | Value |
|---|---|
| AC | RPT-AC-U-003 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-09 |
| Blocked by | None |
| Preconditions | The browser is set to a phone-width viewport of 375 px. sam@example.com is signed in. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| viewport | 375 px wide |

**Steps**

1. Open the finished comparison 71 on the dashboard at phone width.
2. Look at the order of the heading and the two export buttons.
3. Check that both export buttons are visible on the screen.

**Expected result**

- The heading "Acme Analytics, in context." is shown first. The "Export PDF" and "Export CSV" buttons appear below the heading. Both buttons are visible on the screen.

### RPT-TC-U-004-01 – Both export buttons are enabled for a finished comparison

| Field | Value |
|---|---|
| AC | RPT-AC-U-004 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-02 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |

**Steps**

1. Look at the "Export PDF" button.
2. Look at the "Export CSV" button.

**Expected result**

- The "Export PDF" button is enabled. The "Export CSV" button is enabled.

### RPT-TC-U-005-01 – Both export buttons are disabled, with no explanation, while a comparison is running

| Field | Value |
|---|---|
| AC | RPT-AC-U-005 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-02 |
| Blocked by | Q-05 |
| Preconditions | comparison 72 exists with status running. sam@example.com is signed in and has opened comparison 72 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 72 |
| status | running |

**Steps**

1. Look at the "Export PDF" button.
2. Look at the "Export CSV" button.
3. Look on the page for any text that explains why the export buttons are unavailable.

**Expected result**

- The "Export PDF" button is disabled. The "Export CSV" button is disabled. No message on the page explains why the buttons are unavailable.

### RPT-TC-U-006-01 – Both export buttons are disabled for a failed comparison

| Field | Value |
|---|---|
| AC | RPT-AC-U-006 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-02 |
| Blocked by | None |
| Preconditions | comparison 73 exists with status failed. sam@example.com is signed in and has opened comparison 73 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 73 |
| status | failed |

**Steps**

1. Look at the "Export PDF" button.
2. Look at the "Export CSV" button.

**Expected result**

- The "Export PDF" button is disabled. The "Export CSV" button is disabled.

### RPT-TC-U-007-01 – Export PDF button reads Preparing PDF and Export CSV is disabled while the file is prepared

| Field | Value |
|---|---|
| AC | RPT-AC-U-007 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-03 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | held open by the test until the check is made |

**Steps**

1. Select "Export PDF".
2. While the file is being prepared, read the label of the "Export PDF" button.
3. While the file is being prepared, look at the "Export CSV" button.

**Expected result**

- The "Export PDF" button reads "Preparing PDF…" while the file is being prepared. The "Export CSV" button is disabled at the same time.

### RPT-TC-U-008-01 – Export CSV button reads Preparing CSV and Export PDF is disabled while the file is prepared

| Field | Value |
|---|---|
| AC | RPT-AC-U-008 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-03 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | held open by the test until the check is made |

**Steps**

1. Select "Export CSV".
2. While the file is being prepared, read the label of the "Export CSV" button.
3. While the file is being prepared, look at the "Export PDF" button.

**Expected result**

- The "Export CSV" button reads "Preparing CSV…" while the file is being prepared. The "Export PDF" button is disabled at the same time.

### RPT-TC-U-009-01 – Export PDF button returns to its normal label and both buttons are enabled after the download

| Field | Value |
|---|---|
| AC | RPT-AC-U-009 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-03 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | released by the test so the file is delivered |

**Steps**

1. Select "Export PDF".
2. Wait until the file has been delivered to the browser.
3. Read the label of the "Export PDF" button.
4. Look at the "Export CSV" button.

**Expected result**

- The "Export PDF" button reads "Export PDF" again. The "Export PDF" and "Export CSV" buttons are both enabled.

### RPT-TC-U-009-02 – Export CSV button returns to its normal label and both buttons are enabled after the download

| Field | Value |
|---|---|
| AC | RPT-AC-U-009 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-03 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | released by the test so the file is delivered |

**Steps**

1. Select "Export CSV".
2. Wait until the file has been delivered to the browser.
3. Read the label of the "Export CSV" button.
4. Look at the "Export PDF" button.

**Expected result**

- The "Export CSV" button reads "Export CSV" again. The "Export PDF" and "Export CSV" buttons are both enabled.

### RPT-TC-U-010-01 – Successful PDF export saves competitor-lens-comparison-71.pdf with no confirmation on the page

| Field | Value |
|---|---|
| AC | RPT-AC-U-010 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-04 |
| Blocked by | Q-08 |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. The browser's download list is empty. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| expected_file_name | competitor-lens-comparison-71.pdf |

**Steps**

1. Select "Export PDF".
2. Wait for the browser to save the file.
3. Check the name of the saved file.
4. Look on the page for any message that confirms the download.

**Expected result**

- The browser saves a file named "competitor-lens-comparison-71.pdf". No message confirms the download on the page.

### RPT-TC-U-011-01 – Successful CSV export saves competitor-lens-comparison-71.csv

| Field | Value |
|---|---|
| AC | RPT-AC-U-011 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-04 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| expected_file_name | competitor-lens-comparison-71.csv |

**Steps**

1. Select "Export CSV".
2. Wait for the browser to save the file.
3. Check the name of the saved file.

**Expected result**

- The browser saves a file named "competitor-lens-comparison-71.csv".

### RPT-TC-U-012-01 – Failed PDF download shows the server's reason in a Report download failed notice

| Field | Value |
|---|---|
| AC | RPT-AC-U-012 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-05 |
| Blocked by | None |
| Preconditions | comparison 74 exists with status finished and no comparison data. sam@example.com is signed in and has opened comparison 74 on the dashboard. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 74 |

**Steps**

1. Select "Export PDF".
2. Look for the notice that appears.
3. Read the title and the text of the notice.
4. Check the browser's downloads list.

**Expected result**

- A notice titled "Report download failed" appears. The notice reads "The completed comparison is missing report data." No file is saved.

### RPT-TC-U-013-01 – Unreadable server reply shows the general message in the Report download failed notice

| Field | Value |
|---|---|
| AC | RPT-AC-U-013 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-05 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. The server's reply to the download request is set to a reply that is not a readable message. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | not a readable message |

**Steps**

1. Select "Export CSV".
2. Look for the notice that appears.
3. Read the title and the text of the notice.

**Expected result**

- A notice titled "Report download failed" appears. The notice reads "The report could not be downloaded."

### RPT-TC-U-014-01 – Download that cannot reach the server shows the browser's error text and restores the button labels

| Field | Value |
|---|---|
| AC | RPT-AC-U-014 |
| Type | ui |
| Priority | High |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-05 |
| Blocked by | Q-03 |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. The connection between the browser and the server is lost before the download request is sent. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| connection | lost by the test before selecting Export PDF |

**Steps**

1. Select "Export PDF".
2. Look for the notice that appears.
3. Read the title of the notice and compare its text with the error text the browser reports for the failed request.
4. Read the labels of the two export buttons.

**Expected result**

- A notice titled "Report download failed" appears. The notice shows the error text reported by the browser for the failed request. The buttons read "Export PDF" and "Export CSV" again.

### RPT-TC-U-015-01 – Detail dialog shows PDF and CSV buttons for a finished comparison

| Field | Value |
|---|---|
| AC | RPT-AC-U-015 |
| Type | ui |
| Priority | High |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-06 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of the finished comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Look at the header of the comparison detail dialog.
2. Look for the buttons labelled "PDF" and "CSV" in the header.

**Expected result**

- The dialog header shows a button labelled "PDF". The dialog header shows a button labelled "CSV".

### RPT-TC-U-016-01 – Export buttons are hidden in the dialog header while the comparison detail is loading

| Field | Value |
|---|---|
| AC | RPT-AC-U-016 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-06 |
| Blocked by | Q-06 |
| Preconditions | admin@example.com is signed in. The detail of comparison 71 has been requested from All comparisons and has not yet loaded. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |
| detail_reply | held open by the test until the check is made |

**Steps**

1. Open the detail of comparison 71 from All comparisons.
2. While the detail has not yet loaded, look at the dialog header.

**Expected result**

- The dialog header shows no "PDF" button and no "CSV" button.

### RPT-TC-U-017-01 – Export buttons are hidden in the dialog header for a comparison that is still running

| Field | Value |
|---|---|
| AC | RPT-AC-U-017 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-06 |
| Blocked by | Q-06 |
| Preconditions | comparison 72 exists with status running. admin@example.com is signed in and has opened the detail of comparison 72 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 72 |
| status | running |

**Steps**

1. Look at the header of the comparison detail dialog.

**Expected result**

- The dialog header shows no "PDF" button and no "CSV" button.

### RPT-TC-U-018-01 – Clicked PDF button reads Preparing and the CSV button is disabled while the file is prepared

| Field | Value |
|---|---|
| AC | RPT-AC-U-018 |
| Type | ui |
| Priority | High |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-06 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of the finished comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |
| server_reply | held open by the test until the check is made |

**Steps**

1. Select "PDF" in the dialog header.
2. While the file is being prepared, read the label of the "PDF" button.
3. While the file is being prepared, look at the "CSV" button.

**Expected result**

- The "PDF" button reads "Preparing…" while the file is being prepared. The "CSV" button is disabled at the same time.

### RPT-TC-U-018-02 – Clicked CSV button reads Preparing and the PDF button is disabled while the file is prepared

| Field | Value |
|---|---|
| AC | RPT-AC-U-018 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-06 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of the finished comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |
| server_reply | held open by the test until the check is made |

**Steps**

1. Select "CSV" in the dialog header.
2. While the file is being prepared, read the label of the "CSV" button.
3. While the file is being prepared, look at the "PDF" button.

**Expected result**

- The "CSV" button reads "Preparing…" while the file is being prepared. The "PDF" button is disabled at the same time.

### RPT-TC-U-019-01 – Administrator's successful CSV download saves competitor-lens-comparison-71.csv

| Field | Value |
|---|---|
| AC | RPT-AC-U-019 |
| Type | ui |
| Priority | High |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-04 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of the finished comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |
| expected_file_name | competitor-lens-comparison-71.csv |

**Steps**

1. Select "CSV" in the dialog header.
2. Wait for the browser to save the file.
3. Check the name of the saved file.
4. Read the label of the "CSV" button once the file has been delivered.

**Expected result**

- The browser saves a file named "competitor-lens-comparison-71.csv". The "CSV" button reads "CSV" again once the file is delivered.

### RPT-TC-U-019-02 – Administrator's successful PDF download saves competitor-lens-comparison-71.pdf

| Field | Value |
|---|---|
| AC | RPT-AC-U-019 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-04 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of the finished comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |
| expected_file_name | competitor-lens-comparison-71.pdf |

**Steps**

1. Select "PDF" in the dialog header.
2. Wait for the browser to save the file.
3. Check the name of the saved file.
4. Read the label of the "PDF" button once the file has been delivered.

**Expected result**

- The browser saves a file named "competitor-lens-comparison-71.pdf". The "PDF" button reads "PDF" again once the file is delivered.

### RPT-TC-U-020-01 – Administrator's failed CSV download shows the Report download failed notice

| Field | Value |
|---|---|
| AC | RPT-AC-U-020 |
| Type | ui |
| Priority | High |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-07 |
| Blocked by | None |
| Preconditions | comparison 75 exists with status finished and no SWOT data. admin@example.com is signed in and has opened the detail of comparison 75 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 75 |

**Steps**

1. Select "CSV" in the dialog header.
2. Look for the notice that appears.
3. Read the title and the text of the notice.
4. Check the browser's downloads list.

**Expected result**

- A notice titled "Report download failed" appears. The notice reads "The completed comparison is missing report data." No file is saved.

### RPT-TC-U-021-01 – Detail dialog is labelled as a read-only record

| Field | Value |
|---|---|
| AC | RPT-AC-U-021 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-08 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Read the text in the dialog header.
2. Read the title below the header.

**Expected result**

- The dialog header reads "Read-only record · #71". The title below it reads "Comparison detail".

### RPT-TC-U-022-01 – Close control closes the detail dialog and shows All comparisons again

| Field | Value |
|---|---|
| AC | RPT-AC-U-022 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-08 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Select the close control labelled "Close comparison detail".
2. Look at the screen.

**Expected result**

- The detail dialog closes. The All comparisons list is shown again.

### RPT-TC-U-023-01 – Clicking the dark area outside the dialog closes it

| Field | Value |
|---|---|
| AC | RPT-AC-U-023 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-08 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Click the dark area outside the detail dialog.
2. Look at the screen.

**Expected result**

- The detail dialog closes.

### RPT-TC-U-024-01 – Clicking inside the dialog does not close it

| Field | Value |
|---|---|
| AC | RPT-AC-U-024 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-08 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of comparison 71 from All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Click the "Comparison detail" heading inside the dialog.
2. Look at the screen.

**Expected result**

- The detail dialog stays open.

### RPT-TC-U-025-01 – Keyboard user reaches Export PDF before Export CSV in tab order

| Field | Value |
|---|---|
| AC | RPT-AC-U-025 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-10 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. No mouse is used. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| input | Tab key only |

**Steps**

1. Press the Tab key repeatedly from the top of the page.
2. Note which control receives focus first among the two export buttons.

**Expected result**

- "Export PDF" receives focus before "Export CSV".

### RPT-TC-U-026-01 – Enter on the focused Export PDF button starts the export

| Field | Value |
|---|---|
| AC | RPT-AC-U-026 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-10, RPT-FE-03 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. The "Export PDF" button has keyboard focus. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | held open by the test until the check is made |

**Steps**

1. Press the Enter key.
2. Read the label of the "Export PDF" button while the file is being prepared.

**Expected result**

- The button reads "Preparing PDF…".

### RPT-TC-U-027-01 – Space on the focused Export CSV button starts the export

| Field | Value |
|---|---|
| AC | RPT-AC-U-027 |
| Type | ui |
| Priority | Medium |
| Screen | Dashboard comparison result |
| Requirement | RPT-FE-10, RPT-FE-03 |
| Blocked by | None |
| Preconditions | sam@example.com is signed in and has opened the finished comparison 71 on the dashboard. The "Export CSV" button has keyboard focus. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison | 71 |
| server_reply | held open by the test until the check is made |

**Steps**

1. Press the Space key.
2. Read the label of the "Export CSV" button while the file is being prepared.

**Expected result**

- The button reads "Preparing CSV…".

### RPT-TC-U-028-01 – Screen reader announces the administrator detail as a dialog named Comparison detail

| Field | Value |
|---|---|
| AC | RPT-AC-U-028 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-08 |
| Blocked by | None |
| Preconditions | A screen reader (for example NVDA) is running. admin@example.com is signed in and is on All comparisons. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Open the detail of comparison 71 from All comparisons.
2. Listen to what the screen reader announces when the dialog opens.

**Expected result**

- The screen reader announces the detail as a dialog. The dialog is named "Comparison detail".

### RPT-TC-U-029-01 – Keyboard user moves through the dialog header controls in order

| Field | Value |
|---|---|
| AC | RPT-AC-U-029 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-10, RPT-FE-06, RPT-FE-08 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of the finished comparison 71 from All comparisons. The dialog is open and no mouse is used. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |
| input | Tab key only |

**Steps**

1. Press the Tab key repeatedly, starting from the dialog, and note the order in which the header controls receive focus.

**Expected result**

- "PDF" receives focus, then "CSV", then "Close comparison detail".

### RPT-TC-U-030-01 – Enter on the focused close control closes the detail dialog

| Field | Value |
|---|---|
| AC | RPT-AC-U-030 |
| Type | ui |
| Priority | Medium |
| Screen | Admin comparison detail dialog |
| Requirement | RPT-FE-08, RPT-FE-10 |
| Blocked by | None |
| Preconditions | admin@example.com is signed in and has opened the detail of comparison 71 from All comparisons. The "Close comparison detail" control has keyboard focus. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison | 71 |

**Steps**

1. Press the Enter key.
2. Look at the screen.

**Expected result**

- The detail dialog closes.

## Open questions

Questions from `requirements-frontend.md`, section 7. Where a question blocks a test case, the test case is still written and its expected result is not resolved.

| ID | Question | Effect on test cases |
|---|---|---|
| Q-01 | Escape key handling for the administrator dialog, and returning focus to the opening button. | No test case. The AC file has no scenario for it (Gap). |
| Q-02 | Visible focus style on the export buttons and the close control. | No test case. The AC file has no scenario for it (Gap). |
| Q-03 | Whether a request that cannot reach the server should show the browser's own error text or a plain message. | Blocks RPT-TC-U-014-01. |
| Q-04 | Screen reader announcements for the Preparing label and the notice. | No test case. The AC file has no scenario for it (Gap). |
| Q-05 | Whether a disabled export button needs an explanation. | Blocks RPT-TC-U-005-01. |
| Q-06 | Whether the administrator dialog should hide or disable the export buttons, to match the dashboard. | Blocks RPT-TC-U-016-01 and RPT-TC-U-017-01. |
| Q-07 | Refusal wording in the notice for blocked or pending users. | No test case. No AC covers this path. |
| Q-08 | Whether having no confirmation after a successful download is intended. | Blocks RPT-TC-U-010-01. |

## Coverage

### AC to test case

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| RPT-AC-U-001 | RPT-TC-U-001-01 | RPT-FE-01 | Dashboard comparison result |
| RPT-AC-U-002 | RPT-TC-U-002-01 | RPT-FE-01 | Dashboard comparison result |
| RPT-AC-U-003 | RPT-TC-U-003-01 | RPT-FE-09 | Dashboard comparison result |
| RPT-AC-U-004 | RPT-TC-U-004-01 | RPT-FE-02 | Dashboard comparison result |
| RPT-AC-U-005 | RPT-TC-U-005-01 | RPT-FE-02 | Dashboard comparison result |
| RPT-AC-U-006 | RPT-TC-U-006-01 | RPT-FE-02 | Dashboard comparison result |
| RPT-AC-U-007 | RPT-TC-U-007-01 | RPT-FE-03 | Dashboard comparison result |
| RPT-AC-U-008 | RPT-TC-U-008-01 | RPT-FE-03 | Dashboard comparison result |
| RPT-AC-U-009 | RPT-TC-U-009-01, RPT-TC-U-009-02 | RPT-FE-03 | Dashboard comparison result |
| RPT-AC-U-010 | RPT-TC-U-010-01 | RPT-FE-04 | Dashboard comparison result |
| RPT-AC-U-011 | RPT-TC-U-011-01 | RPT-FE-04 | Dashboard comparison result |
| RPT-AC-U-012 | RPT-TC-U-012-01 | RPT-FE-05 | Dashboard comparison result |
| RPT-AC-U-013 | RPT-TC-U-013-01 | RPT-FE-05 | Dashboard comparison result |
| RPT-AC-U-014 | RPT-TC-U-014-01 | RPT-FE-05 | Dashboard comparison result |
| RPT-AC-U-015 | RPT-TC-U-015-01 | RPT-FE-06 | Admin comparison detail dialog |
| RPT-AC-U-016 | RPT-TC-U-016-01 | RPT-FE-06 | Admin comparison detail dialog |
| RPT-AC-U-017 | RPT-TC-U-017-01 | RPT-FE-06 | Admin comparison detail dialog |
| RPT-AC-U-018 | RPT-TC-U-018-01, RPT-TC-U-018-02 | RPT-FE-06 | Admin comparison detail dialog |
| RPT-AC-U-019 | RPT-TC-U-019-01, RPT-TC-U-019-02 | RPT-FE-04 | Admin comparison detail dialog |
| RPT-AC-U-020 | RPT-TC-U-020-01 | RPT-FE-07 | Admin comparison detail dialog |
| RPT-AC-U-021 | RPT-TC-U-021-01 | RPT-FE-08 | Admin comparison detail dialog |
| RPT-AC-U-022 | RPT-TC-U-022-01 | RPT-FE-08 | Admin comparison detail dialog |
| RPT-AC-U-023 | RPT-TC-U-023-01 | RPT-FE-08 | Admin comparison detail dialog |
| RPT-AC-U-024 | RPT-TC-U-024-01 | RPT-FE-08 | Admin comparison detail dialog |
| RPT-AC-U-025 | RPT-TC-U-025-01 | RPT-FE-10 | Dashboard comparison result |
| RPT-AC-U-026 | RPT-TC-U-026-01 | RPT-FE-03, RPT-FE-10 | Dashboard comparison result |
| RPT-AC-U-027 | RPT-TC-U-027-01 | RPT-FE-03, RPT-FE-10 | Dashboard comparison result |
| RPT-AC-U-028 | RPT-TC-U-028-01 | RPT-FE-08 | Admin comparison detail dialog |
| RPT-AC-U-029 | RPT-TC-U-029-01 | RPT-FE-06, RPT-FE-08, RPT-FE-10 | Admin comparison detail dialog |
| RPT-AC-U-030 | RPT-TC-U-030-01 | RPT-FE-08, RPT-FE-10 | Admin comparison detail dialog |

ACs covered: 30 of 30.

### Requirement to test case

| Requirement | Test cases |
|---|---|
| RPT-FE-01 | RPT-TC-U-001-01, RPT-TC-U-002-01 |
| RPT-FE-02 | RPT-TC-U-004-01, RPT-TC-U-005-01, RPT-TC-U-006-01 |
| RPT-FE-03 | RPT-TC-U-007-01, RPT-TC-U-008-01, RPT-TC-U-009-01, RPT-TC-U-009-02, RPT-TC-U-026-01, RPT-TC-U-027-01 |
| RPT-FE-04 | RPT-TC-U-010-01, RPT-TC-U-011-01, RPT-TC-U-019-01, RPT-TC-U-019-02 |
| RPT-FE-05 | RPT-TC-U-012-01, RPT-TC-U-013-01, RPT-TC-U-014-01 |
| RPT-FE-06 | RPT-TC-U-015-01, RPT-TC-U-016-01, RPT-TC-U-017-01, RPT-TC-U-018-01, RPT-TC-U-018-02, RPT-TC-U-029-01 |
| RPT-FE-07 | RPT-TC-U-020-01 |
| RPT-FE-08 | RPT-TC-U-021-01, RPT-TC-U-022-01, RPT-TC-U-023-01, RPT-TC-U-024-01, RPT-TC-U-028-01, RPT-TC-U-029-01, RPT-TC-U-030-01 |
| RPT-FE-09 | RPT-TC-U-003-01 |
| RPT-FE-10 | RPT-TC-U-025-01, RPT-TC-U-026-01, RPT-TC-U-027-01, RPT-TC-U-029-01, RPT-TC-U-030-01 |

Requirements with no test case: none.

