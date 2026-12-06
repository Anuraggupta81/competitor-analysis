# Report export (as built) – Acceptance Criteria (Backend)

Status: AS-BUILT. Each scenario describes the behaviour the current system shows. Scenario IDs are stable. Requirement IDs (RPT-BE, RPT-BR) refer to `requirements-backend.md`. Sample names are illustrative.

Sample data used below: a finished comparison with ID 71 for the subject "Acme Analytics" and two competitors, "Rival One" and "Rival Two". The owner is "sam@example.com". The administrator is "admin@example.com".

## Section A – Functional AC

```gherkin
Feature: Owner downloads a report of their own comparison  # RPT-BE-01 · RPT-BE-02 · RPT-BE-09

  Scenario: Owner downloads the CSV report of a finished comparison  # RPT-AC-F-001 · RPT-BE-01 · RPT-BE-09 · RPT-BR-09
    Given "sam@example.com" is an approved user
    And comparison 71 belongs to "sam@example.com" and is finished
    When they ask for the CSV report of comparison 71
    Then they receive a file named "competitor-lens-comparison-71.csv"
    And the file is delivered as a download

  Scenario: Owner downloads the PDF report of a finished comparison  # RPT-AC-F-002 · RPT-BE-02 · RPT-BE-09 · RPT-BR-09
    Given "sam@example.com" is an approved user
    And comparison 71 belongs to "sam@example.com" and is finished
    When they ask for the PDF report of comparison 71
    Then they receive a file named "competitor-lens-comparison-71.pdf"
    And the file opens as a PDF document

  Scenario: Owner's CSV report opens with the report header and summary  # RPT-AC-F-003 · RPT-BE-10 · RPT-BE-15 · RPT-BR-06
    Given "sam@example.com" owns finished comparison 71 that used 2 competitors
    When they download the CSV report of comparison 71
    Then the first rows read "Report" and "Competitor Lens comparison"
    And a row reads "Comparison ID" and "71"
    And a row reads "Competitors" and "2"
    And the rows that follow include "Executive summary" with the saved summary text

  Scenario: CSV comparison table lists each vendor with its evidence and sources  # RPT-AC-F-004 · RPT-BE-10 · RPT-BE-12 · RPT-BE-13
    Given "sam@example.com" owns finished comparison 71
    And "Acme Analytics" has the pricing source "https://acme.example/pricing" and the evidence status "verified"
    When they download the CSV report of comparison 71
    Then the "Comparison table" section has one row per product
    And the "Acme Analytics" row lists "https://acme.example/pricing" as an evidence source
    And the same row shows the evidence status "Complete: verified"

  Scenario: CSV feature matrix shows covered features with their sources  # RPT-AC-F-005 · RPT-BE-10 · RPT-BE-12
    Given "sam@example.com" owns finished comparison 71
    And the feature "Workflow automation" is covered by "Acme Analytics" with the source "https://acme.example/features"
    And "Rival One" does not cover "Workflow automation"
    When they download the CSV report of comparison 71
    Then the "Feature matrix" section lists "Workflow automation"
    And the "Acme Analytics" cell reads "Yes [Sources: https://acme.example/features]"
    And the "Rival One" cell reads "No"

  Scenario: CSV SWOT section lists each competitor and the overall comparison  # RPT-AC-F-006 · RPT-BE-10
    Given "sam@example.com" owns finished comparison 71 with SWOT findings for "Rival One" and the overall comparison
    When they download the CSV report of comparison 71
    Then the "SWOT" section lists each finding under "Strengths", "Weaknesses", "Opportunities" or "Threats"
    And each finding is labelled with the competitor name "Rival One"
    And the "Overall comparison" section lists the overall findings

  Scenario: PDF report sections appear in the agreed order  # RPT-AC-F-007 · RPT-BE-11
    Given "sam@example.com" owns finished comparison 71
    When they download the PDF report of comparison 71
    Then the first line reads "COMPETITOR LENS - COMPARISON REPORT"
    And the section headings appear in this order: "EXECUTIVE SUMMARY", "COMPARISON TABLE", "FEATURE MATRIX", "SWOT ANALYSIS", "OVERALL COMPARISON"

  Scenario: PDF keeps each vendor's evidence sources inside that vendor's section  # RPT-AC-F-008 · RPT-BE-12
    Given "sam@example.com" owns finished comparison 71
    And "Acme Analytics" has the evidence source "https://acme.example/pricing"
    And "Rival One" has the evidence source "https://rival-1.example/pricing"
    When they download the PDF report of comparison 71
    Then the line "Evidence source: https://acme.example/pricing" appears in the "Acme Analytics" section
    And the line "Evidence source: https://rival-1.example/pricing" appears in the "Rival One" section

  Scenario: PDF shows each vendor's evidence status  # RPT-AC-F-009 · RPT-BE-13 · RPT-BR-07
    Given "sam@example.com" owns finished comparison 71
    And "Acme Analytics" has the evidence status "verified"
    And "Rival One" has the evidence status "incomplete"
    And "Rival Two" has the evidence status "unverified"
    When they download the PDF report of comparison 71
    Then the "Acme Analytics" section shows "Evidence status: Complete: verified"
    And the "Rival One" section shows "Evidence status: Partial: incomplete"
    And the "Rival Two" section shows "Evidence status: No readable evidence: unverified"

  Scenario: Vendor with no evidence status saved shows "Not recorded"  # RPT-AC-F-010 · RPT-BE-13 · RPT-BR-07
    Given "sam@example.com" owns finished comparison 71
    And "Rival One" has no evidence status saved
    When they download the CSV report and the PDF report of comparison 71
    Then the "Rival One" row in the CSV shows "Not recorded"
    And the "Rival One" section of the PDF shows "Evidence status: Not recorded"

  Scenario: Vendor with no evidence sources shows "None saved" in the PDF  # RPT-AC-F-011 · RPT-BE-12
    Given "sam@example.com" owns finished comparison 71
    And "Rival Two" has no evidence sources saved
    When they download the PDF report of comparison 71
    Then the "Rival Two" section shows "Evidence sources: None saved"

  Scenario: Executive summary claims show the supporting vendor and source page title in CSV  # RPT-AC-F-012 · RPT-BE-14 · RPT-BR-08
    Given "sam@example.com" owns finished comparison 71
    And the summary claim "Acme has broader workflow coverage." is supported by "https://acme.example/features", which is titled "Workflow features"
    When they download the CSV report of comparison 71
    Then the "Executive summary" section is a table with the columns "Claim", "Supporting vendor", "Source page title" and "Source URL"
    And a row reads "Acme has broader workflow coverage.", "Acme Analytics", "Workflow features", "https://acme.example/features"

  Scenario: Executive summary claims show each source in the PDF  # RPT-AC-F-013 · RPT-BE-14 · RPT-BR-08
    Given "sam@example.com" owns finished comparison 71
    And the summary claim "Acme has broader workflow coverage." is supported by "https://acme.example/features", which is titled "Workflow features"
    When they download the PDF report of comparison 71
    Then the executive summary shows "Claim: Acme has broader workflow coverage."
    And directly under it shows "Source: Acme Analytics - Workflow features - https://acme.example/features"

  Scenario: Unsupported summary claim is shown without a source  # RPT-AC-F-014 · RPT-BE-14 · RPT-BR-08
    Given "sam@example.com" owns finished comparison 71
    And the summary claim "The vendors' support response times were not stated." has no sources
    When they download the CSV report and the PDF report of comparison 71
    Then the CSV row for that claim leaves the supporting vendor, source page title and source URL empty
    And the PDF shows "Claim: The vendors' support response times were not stated." with no "Source:" line under it

  Scenario: Summary without claims shows the saved summary text  # RPT-AC-F-015 · RPT-BE-14
    Given "sam@example.com" owns finished comparison 71 with the summary "Acme leads with workflow depth." and no summary claims
    When they download the PDF report of comparison 71
    Then the executive summary section reads "Acme leads with workflow depth."

  Scenario: Summary with no text and no claims shows the fallback sentence  # RPT-AC-F-016 · RPT-BE-14
    Given "sam@example.com" owns finished comparison 71 with no summary text and no summary claims
    When they download the CSV report of comparison 71
    Then the executive summary section reads "No executive summary is available."

  Scenario: Citations stay beside the pricing, feature and claim they support  # RPT-AC-F-017 · RPT-BE-12 · RPT-BR-08
    Given "sam@example.com" owns finished comparison 71
    And the "Team" tier of "Acme Analytics" is priced at "$1/month" with the source "https://acme.example/pricing"
    And the key feature "Shared workflows" of "Acme Analytics" has the source "https://acme.example/features"
    When they download the CSV report and the PDF report of comparison 71
    Then the CSV shows "Team: $1/month (Per user) [Sources: https://acme.example/pricing]"
    And the CSV shows "Shared workflows [Sources: https://acme.example/features]"
    And the PDF shows "Team: $1/month [Sources: https://acme.example/pricing]"

  Scenario: Competitor count uses the number the comparison actually used  # RPT-AC-F-018 · RPT-BE-15 · RPT-BR-06
    Given "sam@example.com" owns finished comparison 71 that used 4 competitors
    When they download the CSV report and the PDF report of comparison 71
    Then the CSV shows "Competitors" and "4"
    And the PDF header line reads "4 competitors - 5 products reviewed"

  Scenario: Competitor count falls back to the saved competitor list when no count was stored  # RPT-AC-F-019 · RPT-BR-06
    Given "sam@example.com" owns finished comparison 71 with no stored competitor count
    And the saved competitor list has 2 competitors
    When they download the CSV report of comparison 71
    Then the CSV shows "Competitors" and "2"

  Scenario: Competitor count falls back to the product list when no count or competitor list is stored  # RPT-AC-F-020 · RPT-BR-06
    Given "sam@example.com" owns finished comparison 71 with no stored competitor count and no saved competitor list
    And the feature matrix lists 3 products
    When they download the CSV report of comparison 71
    Then the CSV shows "Competitors" and "2"

  Scenario: Spreadsheet formula text is shown as plain text in the CSV  # RPT-AC-F-021 · RPT-BE-16 · RPT-BR-07
    Given "sam@example.com" owns finished comparison 71 whose summary is "=HYPERLINK(\"https://example.invalid\",\"Open\")"
    When they download the CSV report of comparison 71
    Then the summary cell begins with an apostrophe, so a spreadsheet shows the text instead of running it
    And the quote marks inside the text are doubled inside the cell

  Scenario: PDF text stays within plain characters and wraps long lines  # RPT-AC-F-022 · RPT-BE-17 · RPT-BR-10
    Given "sam@example.com" owns finished comparison 71 with a summary that contains a curly quote, an em dash and the letter "é"
    When they download the PDF report of comparison 71
    Then the curly quote becomes a straight quote, the em dash becomes "-", and the "é" appears as "e?"
    And no line in the PDF is longer than 92 characters

  Scenario: Long PDF report continues onto the next page after 50 lines  # RPT-AC-F-023 · RPT-BE-17
    Given "sam@example.com" owns finished comparison 71 whose report text runs to 120 lines
    When they download the PDF report of comparison 71
    Then the PDF has 3 pages
    And the first page holds 50 lines of text

  Scenario: Report reflects the comparison as stored at the time of the request  # RPT-AC-F-024 · RPT-BE-18 · RPT-BR-05
    Given "sam@example.com" downloads the CSV report of comparison 71 and it shows the summary "Acme leads with workflow depth."
    When the saved summary of comparison 71 is changed to "Acme leads on price."
    And they download the CSV report of comparison 71 again
    Then the second file shows "Acme leads on price."

  Scenario: Downloading a report does not use up the daily comparison allowance  # RPT-AC-F-025 · RPT-BR-11
    Given "sam@example.com" has used the full daily comparison allowance (10 by default) in the last 24 hours
    When they download the PDF report of comparison 71
    Then they receive the PDF report
    And they still cannot start a new comparison until the allowance resets

  Scenario: Owner can download the fifth most recent comparison  # RPT-AC-F-026 · RPT-BE-01 · RPT-BR-02
    Given "sam@example.com" has six finished comparisons, and comparison 71 is the fifth most recent by creation time
    When they download the CSV report of comparison 71
    Then they receive the CSV report

  Scenario: Owner cannot download a comparison older than their five most recent  # RPT-AC-F-027 · RPT-BE-06 · RPT-BR-02 · RPT-BR-03
    Given "sam@example.com" has six finished comparisons, and comparison 60 is the sixth most recent by creation time
    When they ask for the CSV report of comparison 60
    Then the download is refused with the message "Comparison not found."
    And no file is provided

  Scenario: Owner cannot download another user's comparison  # RPT-AC-F-028 · RPT-BE-06 · RPT-BR-03
    Given comparison 81 belongs to "other@example.com"
    And "sam@example.com" is an approved user
    When "sam@example.com" asks for the PDF report of comparison 81
    Then the download is refused with the message "Comparison not found."
    And no file is provided

  Scenario: Request for a comparison that does not exist is refused  # RPT-AC-F-029 · RPT-BE-06 · RPT-BR-03
    Given "sam@example.com" is an approved user
    When they ask for the CSV report of comparison 999999
    Then the download is refused with the message "Comparison not found."

  Scenario: Request with a comparison number that is not a number is refused  # RPT-AC-F-030 · RPT-BE-06
    Given "sam@example.com" is an approved user
    When they ask for the PDF report using "abc" as the comparison number
    Then the download is refused with the message "Comparison not found."

  Scenario: Administrator downloads the CSV report of another user's comparison  # RPT-AC-F-031 · RPT-BE-03 · RPT-BR-04 · RPT-BR-09
    Given "admin@example.com" is an approved administrator
    And comparison 71 belongs to "sam@example.com" and is finished
    When "admin@example.com" asks for the CSV report of comparison 71 using the administrator download
    Then they receive a file named "competitor-lens-comparison-71.csv"
    And the file contains the same rows that "sam@example.com" would receive

  Scenario: Administrator downloads the PDF report of a comparison outside any five-item window  # RPT-AC-F-032 · RPT-BE-04 · RPT-BR-04 · RPT-BR-09
    Given "admin@example.com" is an approved administrator
    And comparison 60 belongs to "sam@example.com", is finished, and is the sixth most recent of that user's comparisons
    When "admin@example.com" asks for the PDF report of comparison 60 using the administrator download
    Then they receive a file named "competitor-lens-comparison-60.pdf"

  Scenario: Signed-in user who is not an administrator is refused the administrator route  # RPT-AC-F-033 · RPT-BE-05 · RPT-BR-04
    Given "sam@example.com" is an approved user who is not an administrator
    When they ask for the PDF report of comparison 71 using the administrator download
    Then the download is refused with the message "Administrator access required."
    And no file is provided

  Scenario: Visitor who is not signed in is refused  # RPT-AC-F-034 · RPT-BE-05
    Given nobody is signed in
    When a visitor asks for the CSV report of comparison 71
    Then the download is refused with the message "Sign in required."

  Scenario: Pending user is refused every report download  # RPT-AC-F-035 · RPT-BE-05
    Given "pending@example.com" has signed in but is waiting for approval
    When they ask for the PDF report of comparison 71
    Then the download is refused with the reason "pending"
    And no file is provided

  Scenario: Blocked user is refused every report download  # RPT-AC-F-036 · RPT-BE-05
    Given "blocked@example.com" has been blocked by an administrator
    When they ask for the CSV report of comparison 71
    Then the download is refused with the reason "blocked"
    And no file is provided

  Scenario: Owner cannot download the report of a comparison that is still running  # RPT-AC-F-037 · RPT-BE-07 · RPT-BR-01
    Given "sam@example.com" owns comparison 72, which is still running
    When they ask for the CSV report of comparison 72
    Then the download is refused with the message "The report is available after the comparison is complete."
    And no file is provided

  Scenario: Owner cannot download the report of a comparison that failed  # RPT-AC-F-038 · RPT-BE-07 · RPT-BR-01 · Q-02
    Given "sam@example.com" owns comparison 73, which failed
    When they ask for the PDF report of comparison 73
    Then the download is refused with the message "The report is available after the comparison is complete."

  Scenario: Administrator cannot download the report of a comparison that is still running  # RPT-AC-F-039 · RPT-BE-07 · RPT-BR-01 · RPT-BR-04
    Given "admin@example.com" is an approved administrator
    And comparison 72 belongs to "sam@example.com" and is still running
    When "admin@example.com" asks for the CSV report of comparison 72 using the administrator download
    Then the download is refused with the message "The report is available after the comparison is complete."

  Scenario: Owner cannot download a finished comparison that is missing its report data  # RPT-AC-F-040 · RPT-BE-08 · RPT-BR-01
    Given "sam@example.com" owns comparison 74, which is finished but has no comparison data
    When they ask for the PDF report of comparison 74
    Then the download is refused with the message "The completed comparison is missing report data."
    And no file is provided

  Scenario: Administrator cannot download a finished comparison that is missing its SWOT data  # RPT-AC-F-041 · RPT-BE-08 · RPT-BR-01 · RPT-BR-04
    Given "admin@example.com" is an approved administrator
    And comparison 75 belongs to "sam@example.com", is finished, and has no SWOT data
    When "admin@example.com" asks for the CSV report of comparison 75 using the administrator download
    Then the download is refused with the message "The completed comparison is missing report data."
```

## Traceability

| Requirement | Functional AC |
|---|---|
| RPT-BE-01 | RPT-AC-F-001, RPT-AC-F-026 |
| RPT-BE-02 | RPT-AC-F-002 |
| RPT-BE-03 | RPT-AC-F-031 |
| RPT-BE-04 | RPT-AC-F-032 |
| RPT-BE-05 | RPT-AC-F-033, RPT-AC-F-034, RPT-AC-F-035, RPT-AC-F-036 |
| RPT-BE-06 | RPT-AC-F-027, RPT-AC-F-028, RPT-AC-F-029, RPT-AC-F-030 |
| RPT-BE-07 | RPT-AC-F-037, RPT-AC-F-038, RPT-AC-F-039 |
| RPT-BE-08 | RPT-AC-F-040, RPT-AC-F-041 |
| RPT-BE-09 | RPT-AC-F-001, RPT-AC-F-002 |
| RPT-BE-10 | RPT-AC-F-003, RPT-AC-F-004, RPT-AC-F-005, RPT-AC-F-006 |
| RPT-BE-11 | RPT-AC-F-007 |
| RPT-BE-12 | RPT-AC-F-004, RPT-AC-F-005, RPT-AC-F-008, RPT-AC-F-011, RPT-AC-F-017 |
| RPT-BE-13 | RPT-AC-F-004, RPT-AC-F-009, RPT-AC-F-010 |
| RPT-BE-14 | RPT-AC-F-012, RPT-AC-F-013, RPT-AC-F-014, RPT-AC-F-015, RPT-AC-F-016 |
| RPT-BE-15 | RPT-AC-F-003, RPT-AC-F-018 |
| RPT-BE-16 | RPT-AC-F-021 |
| RPT-BE-17 | RPT-AC-F-022, RPT-AC-F-023 |
| RPT-BE-18 | RPT-AC-F-024 |

| Business rule | Functional AC |
|---|---|
| RPT-BR-01 | RPT-AC-F-037, RPT-AC-F-038, RPT-AC-F-039, RPT-AC-F-040, RPT-AC-F-041 |
| RPT-BR-02 | RPT-AC-F-026, RPT-AC-F-027 |
| RPT-BR-03 | RPT-AC-F-027, RPT-AC-F-028, RPT-AC-F-029 |
| RPT-BR-04 | RPT-AC-F-031, RPT-AC-F-032, RPT-AC-F-033, RPT-AC-F-039, RPT-AC-F-041 |
| RPT-BR-05 | RPT-AC-F-024 |
| RPT-BR-06 | RPT-AC-F-003, RPT-AC-F-018, RPT-AC-F-019, RPT-AC-F-020 |
| RPT-BR-07 | RPT-AC-F-009, RPT-AC-F-010, RPT-AC-F-021 |
| RPT-BR-08 | RPT-AC-F-012, RPT-AC-F-013, RPT-AC-F-014, RPT-AC-F-017 |
| RPT-BR-09 | RPT-AC-F-001, RPT-AC-F-002, RPT-AC-F-031, RPT-AC-F-032 |
| RPT-BR-10 | RPT-AC-F-022 |
| RPT-BR-11 | RPT-AC-F-025 |

## Gaps

- No Functional AC is written for the PDF content when the SWOT data is missing, because the route refuses that case (RPT-BE-08). The builder's fallback line is therefore not reachable and has no scenario.
- Open question Q-02 (failed comparisons) is covered by RPT-AC-F-038 as built. The wording may change if Q-02 is decided.
- Open questions Q-01 (OpenAPI response codes), Q-05 (download audit), Q-06 (download limits) and Q-12 (PDF pagination footer) have no scenario because they concern documentation or requirements that the built system does not have.
- Q-09 (PDF accented letters) is written as observed in RPT-AC-F-022 ("e?"). If the team wants accents kept, RPT-AC-F-022 changes with the decision.
