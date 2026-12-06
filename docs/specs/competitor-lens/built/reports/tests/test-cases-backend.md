# Report export (as built) - Backend Test Cases

## Test plan summary

- **Scope:** the backend report download routes for a finished comparison: CSV and PDF, owner and administrator routes, access refusals, not-ready and missing-data refusals, and the content and file rules in the report. Source: `acceptance-criteria-backend.md` (Section A, Functional AC) and `requirements-backend.md`.
- **Status of the spec:** as built. Requirement priorities are "As built" in the requirements file, so the test priority below is set by this plan: High for access control, refusals and the main download paths; Medium for content rules and fallbacks.
- **Environment:** a local or staging API. The base URL comes from the environment variable `env:BASE_URL`. Never run against production, because the tests create comparisons and change saved summaries.
- **Test data approach:** fixed sample comparisons (IDs 60, 71, 72, 73, 74, 75, 81 and 999999 as named in each test case), sample users (sam@example.com, admin@example.com, pending@example.com, blocked@example.com, other@example.com), and passwords read from environment variables. Each test case states the fixture state it needs. The fixture setup method is not part of this spec (see open questions).
- **Test types:** functional only (`type: functional`). Each request is a backend API call. File checks open the downloaded file and read its content.
- **Expected results** come only from the Functional AC scenarios and the rules in the requirements file. Where a result depends on an open question, the test case lists the question in its blocked-by field.
- **Counts:** 54 test cases for 41 functional acceptance criteria.

## Test cases

### RPT-TC-F-001-01 - Owner downloads the CSV report of a finished comparison

| Field | Value |
|---|---|
| AC | RPT-AC-F-001 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-01, RPT-BE-09, RPT-BR-09 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| expected_file_name | competitor-lens-comparison-71.csv |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Check that the response is a file download and not an error message.
4. Check that the file name is the expected file name in test data.

**Expected result**

The request returns a download named competitor-lens-comparison-71.csv with content type text/csv, and no error is returned.

### RPT-TC-F-002-01 - Owner downloads the PDF report of a finished comparison

| Field | Value |
|---|---|
| AC | RPT-AC-F-002 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-02, RPT-BE-09, RPT-BR-09 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| expected_file_name | competitor-lens-comparison-71.pdf |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Check that the response is a file download and not an error message.
4. Check that the file name is the expected file name in test data.
5. Open the saved file in a PDF reader or extract its text.

**Expected result**

The request returns a download named competitor-lens-comparison-71.pdf with content type application/pdf. The file opens as a PDF document with no error.

### RPT-TC-F-003-01 - CSV header block and executive summary

| Field | Value |
|---|---|
| AC | RPT-AC-F-003 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-10, RPT-BE-15, RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The comparison has no summary claims. Saved summary: "Acme leads with workflow depth." |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| saved_summary | Acme leads with workflow depth. |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Check the first rows of the file.
6. Find the row whose first cell is "Comparison ID".
7. Find the row whose first cell is "Competitors".
8. Find the row whose first cell is "Executive summary".

**Expected result**

The first rows contain the cells "Report" and "Competitor Lens comparison". A row reads "Comparison ID" and "71". A row reads "Competitors" and "2". A row starting "Executive summary" contains the saved summary text "Acme leads with workflow depth."

### RPT-TC-F-004-01 - CSV comparison table lists each product with its evidence source and status

| Field | Value |
|---|---|
| AC | RPT-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-10, RPT-BE-12, RPT-BE-13 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Acme Analytics has the pricing source "https://acme.example/pricing" and the evidence status "verified". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| products | Acme Analytics, Rival One, Rival Two |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the section "Comparison table".

**Expected result**

The "Comparison table" section has 3 product rows: Acme Analytics, Rival One and Rival Two. The Acme Analytics row lists "https://acme.example/pricing" as an evidence source and shows the evidence status "Complete: verified".

### RPT-TC-F-005-01 - CSV feature matrix shows covered features with their sources

| Field | Value |
|---|---|
| AC | RPT-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-10, RPT-BE-12 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The feature "Workflow automation" is covered by Acme Analytics with the source "https://acme.example/features". Rival One does not cover "Workflow automation". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| feature | Workflow automation |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the section "Feature matrix".

**Expected result**

The "Feature matrix" section lists "Workflow automation". The Acme Analytics cell reads "Yes [Sources: https://acme.example/features]". The Rival One cell reads "No".

### RPT-TC-F-006-01 - CSV SWOT section lists each finding with the competitor name

| Field | Value |
|---|---|
| AC | RPT-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-10 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. SWOT findings are saved for Rival One and for the overall comparison. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| competitor | Rival One |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the section "SWOT".
6. Find the section "Overall comparison".

**Expected result**

The "SWOT" section lists each finding under "Strengths", "Weaknesses", "Opportunities" or "Threats". Each finding is labelled with the competitor name "Rival One". The "Overall comparison" section lists the overall findings.

### RPT-TC-F-006-02 - CSV sections appear in the agreed order

| Field | Value |
|---|---|
| AC | RPT-AC-F-006 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-10 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Note the order in which the section names first appear, reading from the top of the file.

**Expected result**

The sections appear in this order: report header block, "Executive summary", "Comparison table", "Feature matrix", "SWOT", "Overall comparison".

### RPT-TC-F-007-01 - PDF sections appear in the agreed order

| Field | Value |
|---|---|
| AC | RPT-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-11 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Read the first line of text.
6. Note the order of the section headings.

**Expected result**

The first line reads "COMPETITOR LENS - COMPARISON REPORT". The header lines follow the title. The section headings appear in this order: "EXECUTIVE SUMMARY", "COMPARISON TABLE", "FEATURE MATRIX", "SWOT ANALYSIS", "OVERALL COMPARISON".

### RPT-TC-F-008-01 - PDF keeps each vendor's evidence sources in that vendor's section

| Field | Value |
|---|---|
| AC | RPT-AC-F-008 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-12 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Acme Analytics has the evidence source "https://acme.example/pricing". Rival One has the evidence source "https://rival-1.example/pricing". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Acme Analytics" section and the "Rival One" section.

**Expected result**

The line "Evidence source: https://acme.example/pricing" appears in the "Acme Analytics" section. The line "Evidence source: https://rival-1.example/pricing" appears in the "Rival One" section.

### RPT-TC-F-009-01 - PDF shows the verified status for Acme Analytics

| Field | Value |
|---|---|
| AC | RPT-AC-F-009 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-13, RPT-BR-07 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Acme Analytics has the evidence status "verified". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| vendor | Acme Analytics |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Acme Analytics" section.

**Expected result**

The "Acme Analytics" section shows "Evidence status: Complete: verified".

### RPT-TC-F-009-02 - PDF shows the incomplete status for Rival One

| Field | Value |
|---|---|
| AC | RPT-AC-F-009 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-13, RPT-BR-07 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Rival One has the evidence status "incomplete". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| vendor | Rival One |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Rival One" section.

**Expected result**

The "Rival One" section shows "Evidence status: Partial: incomplete".

### RPT-TC-F-009-03 - PDF shows the unverified status for Rival Two

| Field | Value |
|---|---|
| AC | RPT-AC-F-009 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-13, RPT-BR-07 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Rival Two has the evidence status "unverified". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| vendor | Rival Two |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Rival Two" section.

**Expected result**

The "Rival Two" section shows "Evidence status: No readable evidence: unverified".

### RPT-TC-F-010-01 - CSV shows "Not recorded" when a vendor has no evidence status

| Field | Value |
|---|---|
| AC | RPT-AC-F-010 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-13, RPT-BR-07 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Rival One has no evidence status saved. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| vendor | Rival One |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the "Rival One" row in the "Comparison table" section.

**Expected result**

The "Rival One" row in the CSV shows "Not recorded" as its evidence status.

### RPT-TC-F-010-02 - PDF shows "Not recorded" when a vendor has no evidence status

| Field | Value |
|---|---|
| AC | RPT-AC-F-010 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-13, RPT-BR-07 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Rival One has no evidence status saved. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| vendor | Rival One |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Rival One" section.

**Expected result**

The "Rival One" section of the PDF shows "Evidence status: Not recorded".

### RPT-TC-F-011-01 - PDF shows "None saved" when a vendor has no evidence sources

| Field | Value |
|---|---|
| AC | RPT-AC-F-011 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-12 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Rival Two has no evidence sources saved. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| vendor | Rival Two |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Rival Two" section.

**Expected result**

The "Rival Two" section shows "Evidence sources: None saved".

### RPT-TC-F-012-01 - CSV executive summary is a claims table with supporting sources

| Field | Value |
|---|---|
| AC | RPT-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-14, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The summary claim "Acme has broader workflow coverage." is supported by "https://acme.example/features", whose page title is "Workflow features". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the "Executive summary" section.

**Expected result**

The "Executive summary" section is a table with the columns "Claim", "Supporting vendor", "Source page title" and "Source URL". A row reads "Acme has broader workflow coverage.", "Acme Analytics", "Workflow features", "https://acme.example/features".

### RPT-TC-F-013-01 - PDF executive summary shows each claim and its source

| Field | Value |
|---|---|
| AC | RPT-AC-F-013 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-14, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The summary claim "Acme has broader workflow coverage." is supported by "https://acme.example/features", whose page title is "Workflow features". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "EXECUTIVE SUMMARY" section.

**Expected result**

The executive summary shows "Claim: Acme has broader workflow coverage." and directly under it "Source: Acme Analytics - Workflow features - https://acme.example/features".

### RPT-TC-F-014-01 - CSV leaves the source cells empty for a claim with no sources

| Field | Value |
|---|---|
| AC | RPT-AC-F-014 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-14, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The summary claim "The vendors' support response times were not stated." has no sources. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the row whose claim is "The vendors' support response times were not stated.".

**Expected result**

The row for that claim shows the claim text, and its "Supporting vendor", "Source page title" and "Source URL" cells are empty.

### RPT-TC-F-014-02 - PDF shows an unsupported claim with no Source line

| Field | Value |
|---|---|
| AC | RPT-AC-F-014 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-14, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The summary claim "The vendors' support response times were not stated." has no sources. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the claim in the executive summary.

**Expected result**

The PDF shows "Claim: The vendors' support response times were not stated." and no line beginning "Source:" appears under it.

### RPT-TC-F-015-01 - Executive summary shows the saved summary text when there are no claims

| Field | Value |
|---|---|
| AC | RPT-AC-F-015 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-14 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. Saved summary: "Acme leads with workflow depth.". The comparison has no summary claims. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| saved_summary | Acme leads with workflow depth. |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "EXECUTIVE SUMMARY" section.

**Expected result**

The executive summary section reads "Acme leads with workflow depth.".

### RPT-TC-F-016-01 - Executive summary shows the fallback sentence when there is no text and no claims

| Field | Value |
|---|---|
| AC | RPT-AC-F-016 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-14 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The comparison has no summary text and no summary claims. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the "Executive summary" section.

**Expected result**

The executive summary section reads "No executive summary is available.".

### RPT-TC-F-017-01 - CSV shows the pricing tier with its source

| Field | Value |
|---|---|
| AC | RPT-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-12, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The "Team" tier of Acme Analytics is priced at "$1/month" with the price unit "Per user" and the source "https://acme.example/pricing". The key feature "Shared workflows" of Acme Analytics has the source "https://acme.example/features". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the pricing row for the "Team" tier of Acme Analytics.

**Expected result**

The CSV shows "Team: $1/month (Per user) [Sources: https://acme.example/pricing]".

### RPT-TC-F-017-02 - CSV shows the key feature with its source

| Field | Value |
|---|---|
| AC | RPT-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-12, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The "Team" tier of Acme Analytics is priced at "$1/month" with the price unit "Per user" and the source "https://acme.example/pricing". The key feature "Shared workflows" of Acme Analytics has the source "https://acme.example/features". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.
5. Find the key feature "Shared workflows".

**Expected result**

The CSV shows "Shared workflows [Sources: https://acme.example/features]".

### RPT-TC-F-017-03 - PDF shows the pricing tier with its source

| Field | Value |
|---|---|
| AC | RPT-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-12, RPT-BR-08 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The "Team" tier of Acme Analytics is priced at "$1/month" with the price unit "Per user" and the source "https://acme.example/pricing". The key feature "Shared workflows" of Acme Analytics has the source "https://acme.example/features". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the "Team" tier of Acme Analytics.

**Expected result**

The PDF shows "Team: $1/month [Sources: https://acme.example/pricing]".

### RPT-TC-F-018-01 - CSV competitor count is the number the comparison used

| Field | Value |
|---|---|
| AC | RPT-AC-F-018 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-15, RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. The comparison used 4 competitors (5 products reviewed). Stored competitor count is 4. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| stored_count | 4 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.

**Expected result**

The CSV shows "Competitors" and "4".

### RPT-TC-F-018-02 - PDF header line shows the competitor count and products reviewed

| Field | Value |
|---|---|
| AC | RPT-AC-F-018 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-15, RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. The comparison used 4 competitors (5 products reviewed). Stored competitor count is 4. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| stored_count | 4 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Read the header lines below the title.

**Expected result**

The PDF header line reads "4 competitors - 5 products reviewed".

### RPT-TC-F-019-01 - CSV competitor count falls back to the saved competitor list

| Field | Value |
|---|---|
| AC | RPT-AC-F-019 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. No competitor count is stored. The saved competitor list has 2 competitors. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| saved_list_count | 2 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.

**Expected result**

The CSV shows "Competitors" and "2".

### RPT-TC-F-020-01 - CSV competitor count falls back to the product list

| Field | Value |
|---|---|
| AC | RPT-AC-F-020 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. No competitor count is stored and there is no saved competitor list. The feature matrix lists 3 products. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| matrix_products | 3 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.

**Expected result**

The CSV shows "Competitors" and "2".

### RPT-TC-F-020-02 - CSV competitor count is zero when the product list has one product

| Field | Value |
|---|---|
| AC | RPT-AC-F-020 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. No competitor count is stored and there is no saved competitor list. The feature matrix lists 1 products. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| matrix_products | 1 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.

**Expected result**

The CSV shows "Competitors" and "0".

### RPT-TC-F-020-03 - CSV competitor count is never below zero when the product list is empty

| Field | Value |
|---|---|
| AC | RPT-AC-F-020 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BR-06 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. No competitor count is stored and there is no saved competitor list. The feature matrix lists 0 products. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| matrix_products | 0 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a spreadsheet or text editor.

**Expected result**

The CSV shows "Competitors" and "0", not a negative number.

### RPT-TC-F-021-01 - CSV stores a formula-like summary as text

| Field | Value |
|---|---|
| AC | RPT-AC-F-021 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-16, RPT-BR-07 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The saved summary is =HYPERLINK("https://example.invalid","Open"). |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| saved_summary | =HYPERLINK("https://example.invalid","Open") |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file as plain text, not in a spreadsheet.
5. Find the summary cell in the "Executive summary" section.

**Expected result**

The summary cell begins with an apostrophe before the equals sign, and the double quote marks inside the text are doubled, so the cell reads as text. In a spreadsheet it shows =HYPERLINK("https://example.invalid","Open") and does not create a link.

### RPT-TC-F-021-02 - CSV protects a summary that starts with a minus sign

| Field | Value |
|---|---|
| AC | RPT-AC-F-021 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-16, RPT-BR-07 |
| Blocked by | Q-07 |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The saved summary is "-5% price gap versus Rival One.". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| saved_summary | -5% price gap versus Rival One. |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file as plain text, not in a spreadsheet.
5. Find the summary cell in the "Executive summary" section.

**Expected result**

The summary cell begins with an apostrophe before the minus sign, so a spreadsheet shows the text.

### RPT-TC-F-022-01 - PDF replaces typographic characters with plain characters

| Field | Value |
|---|---|
| AC | RPT-AC-F-022 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-17, RPT-BR-10 |
| Blocked by | Q-09 |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The saved summary is "Acme’s pricing — café tiers", containing a curly apostrophe, an em dash and the letter é. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Find the summary text in the "EXECUTIVE SUMMARY" section.

**Expected result**

The curly apostrophe appears as a straight apostrophe, the em dash appears as "-", and the letter é appears as "e?".

### RPT-TC-F-022-02 - PDF wraps long lines at 92 characters

| Field | Value |
|---|---|
| AC | RPT-AC-F-022 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-17, RPT-BR-10 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The saved summary is "Acme’s pricing — café tiers", containing a curly apostrophe, an em dash and the letter é. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Count the characters in each line of text in the PDF.

**Expected result**

No line of text in the PDF is longer than 92 characters.

### RPT-TC-F-023-01 - PDF continues onto new pages after 50 lines

| Field | Value |
|---|---|
| AC | RPT-AC-F-023 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-17 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The report text runs to 120 lines. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| report_lines | 120 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Count the pages in the PDF.
6. Count the lines of text on the first page.

**Expected result**

The PDF has 3 pages. The first page holds 50 lines of text.

### RPT-TC-F-024-01 - A second download shows the changed summary

| Field | Value |
|---|---|
| AC | RPT-AC-F-024 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-18, RPT-BR-05 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv (sent twice) |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The saved summary is "Acme leads with workflow depth.". |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| first_summary | Acme leads with workflow depth. |
| changed_summary | Acme leads on price. |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field and save the file as first file.
3. Change the saved summary of comparison 71 to "Acme leads on price." (see open questions for the method).
4. Send the same request again and save the file as second file.
5. Open both files and find the executive summary in each.

**Expected result**

The first file shows "Acme leads with workflow depth.". The second file shows "Acme leads on price." and does not show "Acme leads with workflow depth.".

### RPT-TC-F-025-01 - Downloading a report does not use the daily comparison allowance

| Field | Value |
|---|---|
| AC | RPT-AC-F-025 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BR-11 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. The user has used the full daily comparison allowance (10 by default) in the last 24 hours. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| daily_allowance | 10 |
| allowance_used_before | 10 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Save the downloaded file.
4. Open the saved file in a PDF reader or extract its text.
5. Try to start a new comparison from the app (the start route is not part of this report spec).

**Expected result**

The PDF is returned as a download named competitor-lens-comparison-71.pdf. Starting a new comparison is still refused. The number of comparisons counted against the allowance is still 10, the same as before the download.

### RPT-TC-F-026-01 - Owner downloads the fifth most recent comparison

| Field | Value |
|---|---|
| AC | RPT-AC-F-026 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-01, RPT-BR-02 |
| Blocked by | Q-03 |
| Request | GET /comparisons/71/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator) and has six finished comparisons. Comparisons are ranked by creation time, newest first. Comparison 71 is the fifth most recent. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |
| expected_file_name | competitor-lens-comparison-71.csv |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Check that the response is a file download and not an error message.

**Expected result**

The request returns the CSV report as a download named competitor-lens-comparison-71.csv.

### RPT-TC-F-027-01 - Owner is refused a CSV of the sixth most recent comparison

| Field | Value |
|---|---|
| AC | RPT-AC-F-027 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-06, RPT-BR-02, RPT-BR-03 |
| Blocked by | Q-03, Q-04 |
| Request | GET /comparisons/60/report.csv |
| Preconditions | sam@example.com is an approved user (not an administrator) and has six finished comparisons. Comparisons are ranked by creation time, newest first. Comparison 60 is the sixth most recent. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 60 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "Comparison not found." No file is returned.

### RPT-TC-F-027-02 - Owner is refused a PDF of the sixth most recent comparison

| Field | Value |
|---|---|
| AC | RPT-AC-F-027 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-06, RPT-BR-02, RPT-BR-03 |
| Blocked by | Q-03, Q-04 |
| Request | GET /comparisons/60/report.pdf |
| Preconditions | sam@example.com is an approved user (not an administrator) and has six finished comparisons. Comparisons are ranked by creation time, newest first. Comparison 60 is the sixth most recent. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 60 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "Comparison not found." No file is returned.

### RPT-TC-F-028-01 - Owner is refused a PDF of another user's comparison

| Field | Value |
|---|---|
| AC | RPT-AC-F-028 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-06, RPT-BR-03 |
| Blocked by | Q-04 |
| Request | GET /comparisons/81/report.pdf |
| Preconditions | sam@example.com is an approved user. Comparison 81 belongs to other@example.com and is finished. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 81 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "Comparison not found." No file is returned.

### RPT-TC-F-029-01 - Owner is refused a comparison that does not exist

| Field | Value |
|---|---|
| AC | RPT-AC-F-029 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-06, RPT-BR-03 |
| Blocked by | Q-04 |
| Request | GET /comparisons/999999/report.csv |
| Preconditions | sam@example.com is an approved user. No comparison with ID 999999 exists. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 999999 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "Comparison not found.".

### RPT-TC-F-030-01 - Owner is refused a request whose comparison number is not a number

| Field | Value |
|---|---|
| AC | RPT-AC-F-030 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirements | RPT-BE-06 |
| Blocked by | None |
| Request | GET /comparisons/abc/report.pdf |
| Preconditions | sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | abc |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "Comparison not found.".

### RPT-TC-F-031-01 - Administrator downloads another user's CSV with the same rows the owner gets

| Field | Value |
|---|---|
| AC | RPT-AC-F-031 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-03, RPT-BR-04, RPT-BR-09 |
| Blocked by | None |
| Request | GET /admin/comparisons/71/report.csv (as administrator); GET /comparisons/71/report.csv (as owner) |
| Preconditions | sam@example.com is an approved user (not an administrator). Comparison 71 belongs to sam@example.com, has status done, has comparison data and SWOT data, and is among that user's five most recent comparisons. Subject: Acme Analytics. Competitors: Rival One and Rival Two. Stored competitor count is 2. admin@example.com is an approved administrator. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| admin_user | admin@example.com |
| comparison_id | 71 |
| expected_file_name | competitor-lens-comparison-71.csv |

**Steps**

1. Sign in as sam@example.com (test data user). Send GET /comparisons/71/report.csv and save the file as owner file.
2. Sign out, then sign in as the administrator in test data.
3. Send GET /admin/comparisons/71/report.csv and save the file as admin file.
4. Compare the owner file and the admin file line by line.

**Expected result**

The admin download is a file named competitor-lens-comparison-71.csv. Its rows are identical to the rows in the owner file, with no differences.

### RPT-TC-F-032-01 - Administrator downloads the PDF of a comparison outside the owner's five-item window

| Field | Value |
|---|---|
| AC | RPT-AC-F-032 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-04, RPT-BR-04, RPT-BR-09 |
| Blocked by | None |
| Request | GET /admin/comparisons/60/report.pdf |
| Preconditions | admin@example.com is an approved administrator. Comparison 60 belongs to sam@example.com, is finished, and is that user's sixth most recent comparison. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 60 |
| expected_file_name | competitor-lens-comparison-60.pdf |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Check that the response is a file download and not an error message.
4. Check that the file name is the expected file name in test data.

**Expected result**

The request returns a download named competitor-lens-comparison-60.pdf with content type application/pdf.

### RPT-TC-F-033-01 - Non-administrator is refused the administrator download route

| Field | Value |
|---|---|
| AC | RPT-AC-F-033 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-05, RPT-BR-04 |
| Blocked by | None |
| Request | GET /admin/comparisons/71/report.pdf |
| Preconditions | sam@example.com is an approved user who is not an administrator. Comparison 71 belongs to sam@example.com and is finished. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "Administrator access required." No file is returned.

### RPT-TC-F-034-01 - Visitor who is not signed in is refused the CSV download

| Field | Value |
|---|---|
| AC | RPT-AC-F-034 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-05 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv (no session) |
| Preconditions | Nobody is signed in. Comparison 71 exists. |

**Test data**

| Field | Value |
|---|---|
| comparison_id | 71 |

**Steps**

1. Do not sign in. Send the request shown in the request field.
2. Read the message shown in the response.

**Expected result**

The download is refused with the message "Sign in required.".

### RPT-TC-F-035-01 - Pending user is refused every report download

| Field | Value |
|---|---|
| AC | RPT-AC-F-035 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-05 |
| Blocked by | None |
| Request | GET /comparisons/71/report.pdf |
| Preconditions | pending@example.com has signed in but is waiting for approval. Comparison 71 exists. |

**Test data**

| Field | Value |
|---|---|
| user | pending@example.com |
| password | env:TEST_PENDING_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the reason given in the response.

**Expected result**

The download is refused with the reason "pending" and no file is returned.

### RPT-TC-F-036-01 - Blocked user is refused every report download

| Field | Value |
|---|---|
| AC | RPT-AC-F-036 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-05 |
| Blocked by | None |
| Request | GET /comparisons/71/report.csv |
| Preconditions | blocked@example.com has been blocked by an administrator. Comparison 71 exists. |

**Test data**

| Field | Value |
|---|---|
| user | blocked@example.com |
| password | env:TEST_BLOCKED_PASSWORD |
| comparison_id | 71 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the reason given in the response.

**Expected result**

The download is refused with the reason "blocked" and no file is returned.

### RPT-TC-F-037-01 - Owner is refused the report of a comparison that is still running

| Field | Value |
|---|---|
| AC | RPT-AC-F-037 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-07, RPT-BR-01 |
| Blocked by | None |
| Request | GET /comparisons/72/report.csv |
| Preconditions | sam@example.com is an approved user. Comparison 72 belongs to sam@example.com and is still running. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 72 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "The report is available after the comparison is complete." No file is returned.

### RPT-TC-F-038-01 - Owner is refused the PDF of a comparison that failed

| Field | Value |
|---|---|
| AC | RPT-AC-F-038 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-07, RPT-BR-01 |
| Blocked by | Q-02 |
| Request | GET /comparisons/73/report.pdf |
| Preconditions | sam@example.com is an approved user. Comparison 73 belongs to sam@example.com and has failed. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 73 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "The report is available after the comparison is complete.".

### RPT-TC-F-039-01 - Administrator is refused the report of a comparison that is still running

| Field | Value |
|---|---|
| AC | RPT-AC-F-039 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-07, RPT-BR-01, RPT-BR-04 |
| Blocked by | None |
| Request | GET /admin/comparisons/72/report.csv |
| Preconditions | admin@example.com is an approved administrator. Comparison 72 belongs to sam@example.com and is still running. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 72 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "The report is available after the comparison is complete.".

### RPT-TC-F-040-01 - Owner is refused a finished comparison that is missing its comparison data

| Field | Value |
|---|---|
| AC | RPT-AC-F-040 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-08, RPT-BR-01 |
| Blocked by | None |
| Request | GET /comparisons/74/report.pdf |
| Preconditions | sam@example.com is an approved user. Comparison 74 belongs to sam@example.com, has status done, and has no comparison data. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| password | env:TEST_USER_PASSWORD |
| comparison_id | 74 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "The completed comparison is missing report data." No file is returned.

### RPT-TC-F-041-01 - Administrator is refused a finished comparison that is missing its SWOT data

| Field | Value |
|---|---|
| AC | RPT-AC-F-041 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirements | RPT-BE-08, RPT-BR-01, RPT-BR-04 |
| Blocked by | None |
| Request | GET /admin/comparisons/75/report.csv |
| Preconditions | admin@example.com is an approved administrator. Comparison 75 belongs to sam@example.com, has status done, and has no SWOT data. |

**Test data**

| Field | Value |
|---|---|
| user | admin@example.com |
| password | env:TEST_ADMIN_PASSWORD |
| comparison_id | 75 |

**Steps**

1. Sign in as the user in test data.
2. Send the request shown in the request field.
3. Read the message shown in the response.

**Expected result**

The download is refused with the message "The completed comparison is missing report data.".

## Open questions

Questions below are from the requirements file (blocked-by IDs) or from gaps found while designing these tests. Each one is recorded here, and no expected result was invented to answer it.

- **Q-02** (failed comparisons): blocks RPT-TC-F-038-01. The wording for a failed comparison may change.
- **Q-03** (five-comparison window): blocks RPT-TC-F-026-01, RPT-TC-F-027-01 and RPT-TC-F-027-02. The window rule is as built and needs confirmation.
- **Q-04** (indistinguishable refusals): blocks RPT-TC-F-027-01, RPT-TC-F-027-02, RPT-TC-F-028-01 and RPT-TC-F-029-01. The single "Comparison not found." message is as built and needs confirmation.
- **Q-07** (spreadsheet safety for values such as "-5%"): blocks RPT-TC-F-021-02.
- **Q-09** (PDF accented letters): blocks RPT-TC-F-022-01. The "e?" result is as built.
- **Gap G-1 (HTTP status codes):** the acceptance criteria give the refusal messages but no HTTP status codes. The tests check the messages and the absence or presence of a file, not the status code. Requirements Q-01 covers the mismatch with the OpenAPI file.
- **Gap G-2 (reason field name):** RPT-TC-F-035-01 and RPT-TC-F-036-01 check the reason value ("pending" or "blocked"). The name of the response field that carries the reason is not stated in the acceptance criteria.
- **Gap G-3 (fixtures):** the spec does not say how to create comparisons in each state (running, failed, missing data, 4 competitors, 120-line report text) or how to change a saved summary (RPT-TC-F-024-01). Testers prepare these as seeded data.
- **Gap G-4 (allowance route):** the route that starts a new comparison is not named in the report spec, so RPT-TC-F-025-01 uses the app's start action.
- **Not tested:** Q-05 (download audit), Q-06 (download limits), Q-08 (CSV encoding), Q-10 (excluded data), Q-11 (unexpected server error) and Q-12 (PDF footer). The acceptance criteria have no scenario for them.

## Coverage

### Acceptance criteria to test cases

| AC | Scenario | Test cases | Requirements |
|---|---|---|---|
| RPT-AC-F-001 | Owner downloads the CSV report of a finished comparison | RPT-TC-F-001-01 | RPT-BE-01, RPT-BE-09, RPT-BR-09 |
| RPT-AC-F-002 | Owner downloads the PDF report of a finished comparison | RPT-TC-F-002-01 | RPT-BE-02, RPT-BE-09, RPT-BR-09 |
| RPT-AC-F-003 | Owner's CSV report opens with the report header and summary | RPT-TC-F-003-01 | RPT-BE-10, RPT-BE-15, RPT-BR-06 |
| RPT-AC-F-004 | CSV comparison table lists each vendor with its evidence and sources | RPT-TC-F-004-01 | RPT-BE-10, RPT-BE-12, RPT-BE-13 |
| RPT-AC-F-005 | CSV feature matrix shows covered features with their sources | RPT-TC-F-005-01 | RPT-BE-10, RPT-BE-12 |
| RPT-AC-F-006 | CSV SWOT section lists each competitor and the overall comparison | RPT-TC-F-006-01, RPT-TC-F-006-02 | RPT-BE-10 |
| RPT-AC-F-007 | PDF report sections appear in the agreed order | RPT-TC-F-007-01 | RPT-BE-11 |
| RPT-AC-F-008 | PDF keeps each vendor's evidence sources inside that vendor's section | RPT-TC-F-008-01 | RPT-BE-12 |
| RPT-AC-F-009 | PDF shows each vendor's evidence status | RPT-TC-F-009-01, RPT-TC-F-009-02, RPT-TC-F-009-03 | RPT-BE-13, RPT-BR-07 |
| RPT-AC-F-010 | Vendor with no evidence status saved shows "Not recorded" | RPT-TC-F-010-01, RPT-TC-F-010-02 | RPT-BE-13, RPT-BR-07 |
| RPT-AC-F-011 | Vendor with no evidence sources shows "None saved" in the PDF | RPT-TC-F-011-01 | RPT-BE-12 |
| RPT-AC-F-012 | Executive summary claims show the supporting vendor and source page title in CSV | RPT-TC-F-012-01 | RPT-BE-14, RPT-BR-08 |
| RPT-AC-F-013 | Executive summary claims show each source in the PDF | RPT-TC-F-013-01 | RPT-BE-14, RPT-BR-08 |
| RPT-AC-F-014 | Unsupported summary claim is shown without a source | RPT-TC-F-014-01, RPT-TC-F-014-02 | RPT-BE-14, RPT-BR-08 |
| RPT-AC-F-015 | Summary without claims shows the saved summary text | RPT-TC-F-015-01 | RPT-BE-14 |
| RPT-AC-F-016 | Summary with no text and no claims shows the fallback sentence | RPT-TC-F-016-01 | RPT-BE-14 |
| RPT-AC-F-017 | Citations stay beside the pricing, feature and claim they support | RPT-TC-F-017-01, RPT-TC-F-017-02, RPT-TC-F-017-03 | RPT-BE-12, RPT-BR-08 |
| RPT-AC-F-018 | Competitor count uses the number the comparison actually used | RPT-TC-F-018-01, RPT-TC-F-018-02 | RPT-BE-15, RPT-BR-06 |
| RPT-AC-F-019 | Competitor count falls back to the saved competitor list when no count was stored | RPT-TC-F-019-01 | RPT-BR-06 |
| RPT-AC-F-020 | Competitor count falls back to the product list when no count or competitor list is stored | RPT-TC-F-020-01, RPT-TC-F-020-02, RPT-TC-F-020-03 | RPT-BR-06 |
| RPT-AC-F-021 | Spreadsheet formula text is shown as plain text in the CSV | RPT-TC-F-021-01, RPT-TC-F-021-02 | RPT-BE-16, RPT-BR-07 |
| RPT-AC-F-022 | PDF text stays within plain characters and wraps long lines | RPT-TC-F-022-01, RPT-TC-F-022-02 | RPT-BE-17, RPT-BR-10 |
| RPT-AC-F-023 | Long PDF report continues onto the next page after 50 lines | RPT-TC-F-023-01 | RPT-BE-17 |
| RPT-AC-F-024 | Report reflects the comparison as stored at the time of the request | RPT-TC-F-024-01 | RPT-BE-18, RPT-BR-05 |
| RPT-AC-F-025 | Downloading a report does not use up the daily comparison allowance | RPT-TC-F-025-01 | RPT-BR-11 |
| RPT-AC-F-026 | Owner can download the fifth most recent comparison | RPT-TC-F-026-01 | RPT-BE-01, RPT-BR-02 |
| RPT-AC-F-027 | Owner cannot download a comparison older than their five most recent | RPT-TC-F-027-01, RPT-TC-F-027-02 | RPT-BE-06, RPT-BR-02, RPT-BR-03 |
| RPT-AC-F-028 | Owner cannot download another user's comparison | RPT-TC-F-028-01 | RPT-BE-06, RPT-BR-03 |
| RPT-AC-F-029 | Request for a comparison that does not exist is refused | RPT-TC-F-029-01 | RPT-BE-06, RPT-BR-03 |
| RPT-AC-F-030 | Request with a comparison number that is not a number is refused | RPT-TC-F-030-01 | RPT-BE-06 |
| RPT-AC-F-031 | Administrator downloads the CSV report of another user's comparison | RPT-TC-F-031-01 | RPT-BE-03, RPT-BR-04, RPT-BR-09 |
| RPT-AC-F-032 | Administrator downloads the PDF report of a comparison outside any five-item window | RPT-TC-F-032-01 | RPT-BE-04, RPT-BR-04, RPT-BR-09 |
| RPT-AC-F-033 | Signed-in user who is not an administrator is refused the administrator route | RPT-TC-F-033-01 | RPT-BE-05, RPT-BR-04 |
| RPT-AC-F-034 | Visitor who is not signed in is refused | RPT-TC-F-034-01 | RPT-BE-05 |
| RPT-AC-F-035 | Pending user is refused every report download | RPT-TC-F-035-01 | RPT-BE-05 |
| RPT-AC-F-036 | Blocked user is refused every report download | RPT-TC-F-036-01 | RPT-BE-05 |
| RPT-AC-F-037 | Owner cannot download the report of a comparison that is still running | RPT-TC-F-037-01 | RPT-BE-07, RPT-BR-01 |
| RPT-AC-F-038 | Owner cannot download the report of a comparison that failed | RPT-TC-F-038-01 | RPT-BE-07, RPT-BR-01 |
| RPT-AC-F-039 | Administrator cannot download the report of a comparison that is still running | RPT-TC-F-039-01 | RPT-BE-07, RPT-BR-01, RPT-BR-04 |
| RPT-AC-F-040 | Owner cannot download a finished comparison that is missing its report data | RPT-TC-F-040-01 | RPT-BE-08, RPT-BR-01 |
| RPT-AC-F-041 | Administrator cannot download a finished comparison that is missing its SWOT data | RPT-TC-F-041-01 | RPT-BE-08, RPT-BR-01, RPT-BR-04 |

### Requirement IDs with no test case

None. Every RPT-BE-01 to RPT-BE-18 and RPT-BR-01 to RPT-BR-11 has at least one test case.
