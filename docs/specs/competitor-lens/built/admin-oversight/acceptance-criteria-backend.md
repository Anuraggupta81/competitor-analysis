# Admin oversight (ADM) – Backend Acceptance Criteria (as built)

Source requirements: `requirements-backend.md` (ADM-BE-xx, ADM-BR-xx).

## Section A – Functional AC

```gherkin
Feature: Access to admin oversight views  # ADM-BE-01 · ADM-BE-02 · ADM-BE-03 · ADM-BE-04 · ADM-BR-01

  Scenario: Visitor who is not signed in is refused the comparison list  # ADM-AC-F-001 · ADM-BE-01 · ADM-BR-01
    Given a visitor who is not signed in
    When they ask for the list of all comparisons
    Then they are refused with the message "Sign in required."
    And no comparison records are returned

  Scenario: Member whose account is pending approval is refused the AI activity ledger  # ADM-AC-F-002 · ADM-BE-02 · ADM-BR-01
    Given a signed-in member whose account is pending approval
    When they ask for the AI activity ledger
    Then they are refused with the access state "pending"
    And no audit records are returned

  Scenario: Member whose account is blocked is refused the vendor failure summary  # ADM-AC-F-003 · ADM-BE-02 · ADM-BR-01
    Given a signed-in member whose account is blocked
    When they ask for the vendor failure summary
    Then they are refused with the access state "blocked"
    And no vendor failure data is returned

  Scenario Outline: Approved member is refused each admin view  # ADM-AC-F-004 · ADM-BE-03 · ADM-BR-01
    Given a signed-in member with an approved account and the member role
    When they ask for the <view>
    Then they are refused with the message "Administrator access required."
    And no oversight data is returned

    Examples:
      | view                         |
      | list of all comparisons      |
      | detail of one comparison     |
      | AI activity ledger           |
      | vendor failure summary       |

  Scenario: Administrator loses access and is refused on the next request  # ADM-AC-F-005 · ADM-BE-04 · ADM-BR-01
    Given Sam is an approved administrator who is signed in
    And another administrator changes Sam's access to an ordinary member
    When Sam asks for the list of all comparisons
    Then Sam is refused with the message "Administrator access required."

Feature: All comparisons list  # ADM-BE-05 · ADM-BE-06 · ADM-BE-07 · ADM-BE-08 · ADM-BE-11

  Scenario: Administrator sees comparisons from every member, newest first  # ADM-AC-F-010 · ADM-BE-05 · ADM-BE-08 · ADM-BE-11
    Given Ana created a comparison of "acme.example" on 1 December
    And Ben created a text comparison of "Northwind pricing page" on 3 December
    And Cara created a comparison of "globex.example" on 2 December
    When an administrator asks for the list of all comparisons
    Then the list holds all three comparisons in this order: Ben's, Cara's, Ana's
    And each item shows the owner's email, input type, input value, provider, status and created time

  Scenario: Administrator sees a comparison that a member has not yet finished  # ADM-AC-F-011 · ADM-BE-08 · ADM-BE-11
    Given Ana's comparison of "acme.example" is still running
    When an administrator asks for the list of all comparisons
    Then the item for that comparison shows the status "running"

  Scenario: Owner filter shows only that member's comparisons  # ADM-AC-F-012 · ADM-BE-06
    Given Ana has 2 comparisons and Ben has 1 comparison
    When an administrator asks for the list of all comparisons filtered to Ana
    Then the list holds 2 comparisons, both owned by Ana
    And the total is 2

  Scenario: Search finds a comparison by part of its input, ignoring letter case  # ADM-AC-F-013 · ADM-BE-06
    Given a comparison whose input value is "Acme Cloud Pricing"
    When an administrator searches the comparison list for "CLOUD pri"
    Then the list holds that comparison

  Scenario: Search finds a comparison by the owner's email  # ADM-AC-F-014 · ADM-BE-06
    Given Ana, whose email is "ana@example.com", owns a comparison of "acme.example"
    When an administrator searches the comparison list for "ana@example"
    Then the list holds Ana's comparison

  Scenario: Search with no match returns an empty list with a total of zero  # ADM-AC-F-015 · ADM-BE-06
    Given no comparison has the input value or owner email "zzz-no-match"
    When an administrator searches the comparison list for "zzz-no-match"
    Then the list holds no comparisons
    And the total is 0

  Scenario: Empty search applies no filter  # ADM-AC-F-016 · ADM-BR-04
    Given there are 4 comparisons in total
    When an administrator asks for the list with an empty search
    Then the list holds all 4 comparisons
    And the total is 4

  Scenario: Search text of exactly 200 characters is accepted  # ADM-AC-F-017 · ADM-BE-06 · ADM-BR-04
    Given there are comparisons in the system
    When an administrator searches the comparison list with 200 characters of text
    Then the search is accepted and the list is shown

  Scenario: Search text of 201 characters is refused  # ADM-AC-F-018 · ADM-BE-07 · ADM-BR-04
    When an administrator searches the comparison list with 201 characters of text
    Then the request is refused with the message "Invalid comparison filters."
    And no comparison records are returned

  Scenario: Page of 100 is accepted and holds at most 100 comparisons  # ADM-AC-F-019 · ADM-BE-07 · ADM-BR-03
    Given there are 150 comparisons in the system
    When an administrator asks for the list with a page size of 100
    Then the list holds 100 comparisons
    And the total is 150

  Scenario: Page size of 101 is refused  # ADM-AC-F-020 · ADM-BE-07 · ADM-BR-03
    When an administrator asks for the list with a page size of 101
    Then the request is refused with the message "Invalid comparison filters."

  Scenario: Page size of 0 is refused  # ADM-AC-F-021 · ADM-BE-07 · ADM-BR-03
    When an administrator asks for the list with a page size of 0
    Then the request is refused with the message "Invalid comparison filters."

  Scenario: List without paging choices shows 25 comparisons from the start  # ADM-AC-F-022 · ADM-BE-07 · ADM-BR-03
    Given there are 30 comparisons in the system
    When an administrator asks for the list of all comparisons without choosing a page
    Then the list holds the first 25 comparisons
    And the total is 30

  Scenario: Page beyond the last record is empty but still reports the total  # ADM-AC-F-023 · ADM-BE-07
    Given there are 30 comparisons in the system
    When an administrator asks for the page that starts after the 30th record
    Then the list holds no comparisons
    And the total is 30

  Scenario: Owner filter of zero is refused  # ADM-AC-F-024 · ADM-BE-07
    When an administrator asks for the list filtered to member number 0
    Then the request is refused with the message "Invalid comparison filters."

Feature: Comparison detail  # ADM-BE-09 · ADM-BE-10 · ADM-BE-11 · ADM-BR-02

  Scenario: Administrator opens a completed comparison and sees everything recorded  # ADM-AC-F-030 · ADM-BE-09 · ADM-BE-11
    Given Ana's comparison of "acme.example" finished with 3 competitors, a comparison table, a SWOT analysis and a summary
    And the processing was completed by the service identity on 2 December
    When an administrator opens that comparison
    Then they see the owner's email, input type, input value, provider, status "done" and created time
    And they see the progress step, the three competitor, comparison and SWOT results, the summary, and the processed-by email and processed time

  Scenario: Failed comparison shows the recorded error  # ADM-AC-F-031 · ADM-BE-09
    Given Ben's comparison of "globex.example" failed with the error "Vendor website could not be read."
    When an administrator opens that comparison
    Then the status shows "failed"
    And the error "Vendor website could not be read." is shown

  Scenario: Comparison with no processing record shows empty fields as not recorded  # ADM-AC-F-032 · ADM-BE-09
    Given Cara's comparison of "initech.example" is still running and has no summary
    When an administrator opens that comparison
    Then the processed-by email is shown as empty
    And the processed-at time is shown as empty
    And the summary is shown as empty

  Scenario: Unknown comparison number is refused  # ADM-AC-F-033 · ADM-BE-10
    When an administrator opens the comparison with number 999999
    Then the request is refused with the message "Comparison not found."

  Scenario: Comparison number that is not a positive whole number is refused  # ADM-AC-F-034 · ADM-BE-10
    When an administrator opens the comparison with number "0"
    Then the request is refused with the message "Invalid comparison id."

  Scenario: Opening a comparison does not change it  # ADM-AC-F-035 · ADM-BR-02
    Given Ana's comparison of "acme.example" has status "done" and a recorded summary
    When an administrator opens that comparison
    Then the comparison still has status "done" and the same summary
    And the comparison list still shows the same record once

Feature: AI activity ledger  # ADM-BE-12 · ADM-BE-13 · ADM-BE-14 · ADM-BR-02 · ADM-BR-03

  Scenario: Ledger lists AI actions newest first, showing the service identity and the member  # ADM-AC-F-040 · ADM-BE-12 · ADM-BE-13
    Given an AI action taken for Ana by the service identity on 1 December
    And an AI action taken for Ben by the service identity on 3 December
    When an administrator asks for the AI activity ledger
    Then the first record is Ben's action and the second is Ana's
    And each record shows the actor email as the service identity and the "user acted for" email as the member

  Scenario: Ledger record shows the usage and timing details that were recorded  # ADM-AC-F-041 · ADM-BE-13
    Given an AI comparison action for Ana used a provider and model, 1,200 input tokens, 300 output tokens, took 2,500 milliseconds, and fetched 4 pages with 1 failed
    When an administrator asks for the AI activity ledger
    Then that record shows the provider, the model, 1,200 input tokens, 300 output tokens, 2,500 milliseconds, 4 pages fetched and 1 failed

  Scenario: Failed AI action shows the failure and its error text  # ADM-AC-F-042 · ADM-BE-13
    Given an AI action for Ana failed with the error "Provider request timed out."
    When an administrator asks for the AI activity ledger
    Then that record shows success as false
    And it shows the error "Provider request timed out."

  Scenario: Ledger record with unrecorded details shows them as empty  # ADM-AC-F-043 · ADM-BE-13
    Given an AI action for Ana with no provider, model, token counts or page counts recorded
    When an administrator asks for the AI activity ledger
    Then that record shows the provider, model, token counts and page counts as empty

  Scenario: Ledger shows 25 records per page by default  # ADM-AC-F-044 · ADM-BE-12 · ADM-BR-03
    Given there are 30 AI actions in the ledger
    When an administrator asks for the AI activity ledger without choosing a page
    Then the ledger holds the 25 newest records
    And the total is 30

  Scenario: Ledger page size of 101 is refused  # ADM-AC-F-045 · ADM-BE-12 · ADM-BR-03
    When an administrator asks for the AI activity ledger with a page size of 101
    Then the request is refused with the message "Invalid AI activity page."

  Scenario: Viewing the ledger does not change any record  # ADM-AC-F-046 · ADM-BE-14 · ADM-BR-02
    Given the ledger holds 30 AI actions
    When an administrator views the ledger
    Then the ledger still holds 30 AI actions
    And the records shown are unchanged

Feature: Vendor failure summary  # ADM-BE-15 · ADM-BE-16 · ADM-BE-17 · ADM-BE-18 · ADM-BE-19 · ADM-BE-20 · ADM-BR-06 · ADM-BR-07 · ADM-BR-08 · ADM-BR-09

  Scenario: Period defaults to all time  # ADM-AC-F-050 · ADM-BE-15 · ADM-BR-06
    Given a vendor failure recorded 100 days ago for "shop.example"
    When an administrator asks for the vendor failure summary without choosing a period
    Then "shop.example" is listed

  Scenario: Unknown period is refused  # ADM-AC-F-051 · ADM-BE-15
    When an administrator asks for the vendor failure summary for the period "2d"
    Then the request is refused with the message "Invalid vendor failure period."

  Scenario Outline: Period keeps only failures from the chosen number of days  # ADM-AC-F-052 · ADM-BE-16 · ADM-BR-06
    Given a vendor failure for "shop.example" recorded <recorded> days ago
    When an administrator asks for the vendor failure summary for the period "<period>"
    Then "shop.example" is <listed>

    Examples:
      | period | recorded | listed     |
      | 7d     | 6        | listed     |
      | 7d     | 8        | not listed |
      | 30d    | 29       | listed     |
      | 30d    | 31       | not listed |
      | 90d    | 89       | listed     |
      | 90d    | 91       | not listed |

  Scenario: Records that are not vendor failures are ignored  # ADM-AC-F-053 · ADM-BE-17 · ADM-BR-08
    Given a scrape record for "shop.example" whose error does not begin with the vendor failure prefix
    And a non-scrape AI action whose error names "shop.example"
    When an administrator asks for the vendor failure summary
    Then "shop.example" is not listed
    And the total is 0

  Scenario: Entries without a valid site address are skipped and the rest still count  # ADM-AC-F-054 · ADM-BE-17
    Given a scrape failure whose vendor text lists "Mystery Store" with no site address and "Acme Parts (https://acme.example/shop)"
    When an administrator asks for the vendor failure summary
    Then "Acme Parts" is listed with site "https://acme.example"
    And "Mystery Store" is not listed

  Scenario: Missing failure reason is replaced with the standard text  # ADM-AC-F-055 · ADM-BE-18
    Given a scrape failure lists "Acme Parts (https://acme.example)" with no reason
    When an administrator asks for the vendor failure summary
    Then the latest failure reason for "Acme Parts" is "No page-level failure reason was recorded."

  Scenario: Www and http variants of one site are counted as one vendor  # ADM-AC-F-056 · ADM-BE-18 · ADM-BR-09
    Given a scrape failure lists "Acme Parts (http://www.Acme.example/a)" for Ana's comparison
    And a scrape failure lists "Acme Parts (https://acme.example/b)" for Ben's comparison
    When an administrator asks for the vendor failure summary
    Then one vendor is listed with site "https://acme.example"
    And it shows 2 affected comparisons

  Scenario: Same vendor failing twice in one comparison is counted once  # ADM-AC-F-057 · ADM-BE-19 · ADM-BR-08
    Given two scrape failures for Ana's comparison both list "Acme Parts (https://acme.example)"
    When an administrator asks for the vendor failure summary
    Then "Acme Parts" shows 1 affected comparison

  Scenario: Latest reason and time come from the most recent failure  # ADM-AC-F-058 · ADM-BE-19
    Given a scrape failure on 1 December lists "Acme Parts (https://acme.example) — robots.txt disallows reading"
    And a scrape failure on 4 December lists "Acme Parts (https://acme.example) — page timed out"
    When an administrator asks for the vendor failure summary
    Then the latest failure reason for "Acme Parts" is "page timed out"
    And the latest failure time is 4 December

  Scenario: Vendors are ranked by affected comparisons, then latest failure, then site name  # ADM-AC-F-059 · ADM-BE-20
    Given "beta.example" affects 3 comparisons with its latest failure on 2 December
    And "alpha.example" affects 3 comparisons with its latest failure on 4 December
    And "gamma.example" affects 1 comparison with its latest failure on 5 December
    When an administrator asks for the vendor failure summary
    Then the vendors are listed in this order: "alpha.example", "beta.example", "gamma.example"

  Scenario: Vendor list holds at most 100 sites while the total counts all of them  # ADM-AC-F-060 · ADM-BE-20 · ADM-BR-07
    Given 103 different vendor sites have recorded failures
    When an administrator asks for the vendor failure summary
    Then the list holds 100 vendors
    And the total is 103

  Scenario: No recorded failures gives an empty summary  # ADM-AC-F-061 · ADM-BE-20 · ADM-BR-05
    Given no scrape failure has been recorded
    When an administrator asks for the vendor failure summary
    Then the list holds no vendors
    And the total is 0
    And the alert is not triggered

Feature: Vendor failure alert  # ADM-BE-21 · ADM-BR-05

  Scenario: Four recent failure records do not trigger the alert  # ADM-AC-F-070 · ADM-BE-21 · ADM-BR-05
    Given 4 scrape failure records with vendor failures were recorded in the last 24 hours
    When an administrator asks for the vendor failure summary
    Then the recent failure count is 4
    And the alert is not triggered

  Scenario: Five recent failure records trigger the alert  # ADM-AC-F-071 · ADM-BE-21 · ADM-BR-05
    Given 5 scrape failure records with vendor failures were recorded in the last 24 hours
    When an administrator asks for the vendor failure summary
    Then the recent failure count is 5
    And the alert is triggered

  Scenario: Alert window is fixed at 24 hours and ignores the chosen period  # ADM-AC-F-072 · ADM-BE-21 · ADM-BR-05
    Given 6 scrape failure records with vendor failures were recorded 3 days ago
    And 4 scrape failure records with vendor failures were recorded 2 hours ago
    When an administrator asks for the vendor failure summary for the period "7d"
    Then the recent failure count is 4
    And the alert is not triggered
    And the alert reports a window of 24 hours and a threshold of 5

  Scenario: Records older than 24 hours do not count toward the alert  # ADM-AC-F-073 · ADM-BE-21 · ADM-BR-05
    Given 5 scrape failure records with vendor failures were recorded 25 hours ago
    When an administrator asks for the vendor failure summary
    Then the recent failure count is 0
    And the alert is not triggered

Feature: Comparison report downloads for administrators  # ADM-BE-22 · ADM-BE-03

  Scenario: Administrator downloads the report of a completed comparison  # ADM-AC-F-080 · ADM-BE-22
    Given Ana's comparison of "acme.example" has status "done"
    When an administrator asks for its CSV report
    Then the report is provided as a file for download

  Scenario: Member is refused an administrator report download  # ADM-AC-F-081 · ADM-BE-22 · ADM-BE-03
    Given Ana is an approved member who owns a completed comparison
    When Ana asks for the administrator CSV report of that comparison
    Then she is refused with the message "Administrator access required."
```

## Traceability

| Requirement | Functional AC |
|---|---|
| ADM-BE-01 | ADM-AC-F-001 |
| ADM-BE-02 | ADM-AC-F-002, ADM-AC-F-003 |
| ADM-BE-03 | ADM-AC-F-004, ADM-AC-F-081 |
| ADM-BE-04 | ADM-AC-F-005 |
| ADM-BE-05 | ADM-AC-F-010 |
| ADM-BE-06 | ADM-AC-F-012, ADM-AC-F-013, ADM-AC-F-014, ADM-AC-F-015, ADM-AC-F-017 |
| ADM-BE-07 | ADM-AC-F-018, ADM-AC-F-019, ADM-AC-F-020, ADM-AC-F-021, ADM-AC-F-022, ADM-AC-F-023, ADM-AC-F-024 |
| ADM-BE-08 | ADM-AC-F-010, ADM-AC-F-011 |
| ADM-BE-09 | ADM-AC-F-030, ADM-AC-F-031, ADM-AC-F-032 |
| ADM-BE-10 | ADM-AC-F-033, ADM-AC-F-034 |
| ADM-BE-11 | ADM-AC-F-010, ADM-AC-F-011, ADM-AC-F-030 |
| ADM-BE-12 | ADM-AC-F-040, ADM-AC-F-044, ADM-AC-F-045 |
| ADM-BE-13 | ADM-AC-F-040, ADM-AC-F-041, ADM-AC-F-042, ADM-AC-F-043 |
| ADM-BE-14 | ADM-AC-F-046 |
| ADM-BE-15 | ADM-AC-F-050, ADM-AC-F-051 |
| ADM-BE-16 | ADM-AC-F-052, ADM-AC-F-053 |
| ADM-BE-17 | ADM-AC-F-053, ADM-AC-F-054 |
| ADM-BE-18 | ADM-AC-F-055, ADM-AC-F-056 |
| ADM-BE-19 | ADM-AC-F-056, ADM-AC-F-057, ADM-AC-F-058 |
| ADM-BE-20 | ADM-AC-F-059, ADM-AC-F-060, ADM-AC-F-061 |
| ADM-BE-21 | ADM-AC-F-061, ADM-AC-F-070, ADM-AC-F-071, ADM-AC-F-072, ADM-AC-F-073 |
| ADM-BE-22 | ADM-AC-F-080, ADM-AC-F-081 |
| ADM-BR-01 | ADM-AC-F-001, ADM-AC-F-002, ADM-AC-F-003, ADM-AC-F-004 |
| ADM-BR-02 | ADM-AC-F-035, ADM-AC-F-046 |
| ADM-BR-03 | ADM-AC-F-019, ADM-AC-F-020, ADM-AC-F-021, ADM-AC-F-022, ADM-AC-F-044, ADM-AC-F-045 |
| ADM-BR-04 | ADM-AC-F-016, ADM-AC-F-017, ADM-AC-F-018 |
| ADM-BR-05 | ADM-AC-F-061, ADM-AC-F-070, ADM-AC-F-071, ADM-AC-F-072, ADM-AC-F-073 |
| ADM-BR-06 | ADM-AC-F-050, ADM-AC-F-052 |
| ADM-BR-07 | ADM-AC-F-060 |
| ADM-BR-08 | ADM-AC-F-053, ADM-AC-F-057 |
| ADM-BR-09 | ADM-AC-F-056 |

Gaps: none. Every ADM-BE and ADM-BR ID has at least one functional AC. Q-02 (search wildcards), Q-03 (alert and period), Q-05 (report ownership) and Q-06 (no paging of vendor query) are open; no AC was written for their unresolved outcomes.
