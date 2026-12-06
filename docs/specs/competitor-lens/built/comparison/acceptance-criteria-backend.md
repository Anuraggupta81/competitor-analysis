# Competitor Lens – Comparison (Backend) – Acceptance Criteria (as built)

These criteria describe the behaviour the code has today. Each scenario ID is `CMP-AC-F-nnn`. The trailing comment on each scenario line lists the requirement and rule IDs it verifies, from `requirements-backend.md`. Sample names (Sam, Priya, Lee) and sample addresses are illustrative.

Frontend criteria for the same area are in `acceptance-criteria-frontend.md`.

## Section A – Functional AC

### Submitting a product for analysis

```gherkin
Feature: Submitting a product for analysis
  An approved user starts an analysis from a website address or a description.  # CMP-BE-01 · CMP-BE-02 · CMP-BE-07 · CMP-BE-08

  Scenario: Approved user submits a website address and an analysis starts  # CMP-AC-F-001 · CMP-BE-01 · CMP-BE-05 · CMP-BE-07 · CMP-BE-08 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance and the default competitor count
    When Sam submits the website address "https://notion.so"
    Then Sam receives a new comparison number
    And the comparison is recorded as running at step 0
    And the stored address is "https://notion.so/"
    And the comparison shows the competitor count the default allowed (2 with the default settings)
    And the analysis continues in the background while Sam is not waiting for it

  Scenario: Approved user submits a description and an analysis starts  # CMP-AC-F-002 · CMP-BE-02 · CMP-BE-07 · CMP-BR-03
    Given Sam is an approved user with an unused daily allowance
    When Sam submits a description of 120 characters that starts and ends with a space
    Then Sam receives a new comparison number
    And the stored description has no leading or trailing spaces
    And the comparison is recorded as running at step 0

  Scenario Outline: A pending or blocked user is refused and nothing is recorded  # CMP-AC-F-003 · CMP-BE-24 · CMP-BE-25
    Given Lee's access is <access state>
    When Lee submits the website address "https://notion.so"
    Then the submission is refused with the message "<message>"
    And no comparison is recorded for Lee
    And no analysis starts

    Examples:
      | access state | message |
      | pending      | pending |
      | blocked      | blocked |

  Scenario: A visitor who is not signed in is refused  # CMP-AC-F-004 · CMP-BE-24
    Given a visitor who is not signed in
    When the visitor submits the website address "https://notion.so"
    Then the submission is refused with the message "Sign in required."
    And no comparison is recorded
```

### Website address checks

```gherkin
Feature: Website address checks
  A website address is checked before anything is recorded.  # CMP-BE-03 · CMP-BR-04

  Scenario Outline: Address that is not a web address is refused  # CMP-AC-F-005 · CMP-BE-03 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance
    When Sam submits the address "<address>"
    Then the submission is refused with the message "Enter a valid public http(s) URL."
    And no comparison is recorded

    Examples:
      | address                       |
      | ftp://notion.so               |
      | notion                        |
      | https://sam:secret@notion.so  |

  Scenario Outline: Local or internal host name is refused  # CMP-AC-F-006 · CMP-BE-03 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance
    When Sam submits the address "<address>"
    Then the submission is refused with the message "Local and internal addresses are not allowed."
    And no comparison is recorded

    Examples:
      | address                        |
      | https://intranet               |
      | https://localhost:3000         |
      | https://billing.corp.internal  |
      | https://printer.local          |

  Scenario Outline: Private IP address is refused  # CMP-AC-F-007 · CMP-BE-03 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance
    When Sam submits the address "<address>"
    Then the submission is refused with the message "Private and internal IP addresses are not allowed."
    And no comparison is recorded

    Examples:
      | address                 |
      | http://10.0.0.5         |
      | https://127.0.0.1       |
      | https://192.168.1.20    |
      | https://169.254.10.10   |

  Scenario: Public IP address is accepted  # CMP-AC-F-008 · CMP-BE-03 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance
    When Sam submits the address "https://8.8.8.8"
    Then Sam receives a new comparison number
    And the stored address is "https://8.8.8.8/"

  Scenario: Name that resolves to a private address is refused  # CMP-AC-F-009 · CMP-BE-03 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance
    And the name "vendor.example.com" resolves to the private address 192.168.1.20
    When Sam submits the address "https://vendor.example.com"
    Then the submission is refused with the message "Private and internal IP addresses are not allowed."
    And no comparison is recorded

  Scenario: Name that cannot be resolved is refused  # CMP-AC-F-010 · CMP-BE-03 · CMP-BR-04
    Given Sam is an approved user with an unused daily allowance
    And the name "no-such-site.example.com" cannot be resolved
    When Sam submits the address "https://no-such-site.example.com"
    Then the submission is refused with the message "The public website host could not be resolved."
    And no comparison is recorded
```

### Description checks

```gherkin
Feature: Description checks
  A pasted description must be between 20 and 5,000 characters.  # CMP-BE-04 · CMP-BR-03

  Scenario: Description of 19 characters is refused  # CMP-AC-F-011 · CMP-BE-04 · CMP-BR-03
    Given Sam is an approved user with an unused daily allowance
    When Sam submits a description of 19 characters
    Then the submission is refused with the message "Description must be between 20 and 5000 characters."
    And no comparison is recorded

  Scenario: Description of exactly 20 characters is accepted  # CMP-AC-F-012 · CMP-BE-04 · CMP-BR-03
    Given Sam is an approved user with an unused daily allowance
    When Sam submits a description of 20 characters
    Then Sam receives a new comparison number

  Scenario: Surrounding spaces do not count toward the minimum  # CMP-AC-F-013 · CMP-BE-04 · CMP-BR-03
    Given Sam is an approved user with an unused daily allowance
    When Sam submits a description that has 19 letters and 5 spaces of padding around them
    Then the submission is refused with the message "Description must be between 20 and 5000 characters."
    And no comparison is recorded

  Scenario Outline: Description length at the upper limit  # CMP-AC-F-014 · CMP-BE-04 · CMP-BR-03
    Given Sam is an approved user with an unused daily allowance
    When Sam submits a description of <length> characters
    Then the result is "<result>"

    Examples:
      | length | result                                                                 |
      | 5000   | Sam receives a new comparison number                                   |
      | 5001   | refused with the message "Description must be between 20 and 5000 characters." |
```

### Competitor count

```gherkin
Feature: Competitor count
  The number of competitors is chosen by the user, within the administrator's maximum.  # CMP-BE-05 · CMP-BR-05

  Scenario: Default count is used when the request gives none  # CMP-AC-F-015 · CMP-BE-05 · CMP-BR-05
    Given the administrator's maximum is 5 and default is 2
    And Sam is an approved user with an unused daily allowance
    When Sam submits the website address "https://notion.so" without choosing a count
    Then the comparison records a competitor count of 2

  Scenario Outline: Counts within the range are accepted  # CMP-AC-F-016 · CMP-BE-05 · CMP-BR-05
    Given the administrator's maximum is 5
    And Sam is an approved user with an unused daily allowance
    When Sam submits the website address "https://notion.so" choosing <count> competitors
    Then the comparison records a competitor count of <count>

    Examples:
      | count |
      | 1     |
      | 5     |

  Scenario Outline: Counts outside the range are refused  # CMP-AC-F-017 · CMP-BE-05 · CMP-BE-25 · CMP-BR-05
    Given the administrator's maximum is 5
    And Sam is an approved user with an unused daily allowance
    When Sam submits the website address "https://notion.so" choosing <count> competitors
    Then the submission is refused with the message "Choose between 1 and 5 competitors."
    And no comparison is recorded

    Examples:
      | count |
      | 0     |
      | 6     |

  Scenario: Changed maximum applies to the next submission  # CMP-AC-F-018 · CMP-BE-05 · CMP-BR-05
    Given Sam has an existing comparison that recorded 5 competitors
    And the administrator changes the maximum to 3
    When Sam submits the website address "https://notion.so" choosing 4 competitors
    Then the submission is refused with the message "Choose between 1 and 3 competitors."
    And Sam's existing comparison still records 5 competitors

  Scenario: Changed default applies when no count is given  # CMP-AC-F-019 · CMP-BE-05 · CMP-BR-05
    Given the administrator's maximum is 5 and the administrator changes the default to 4
    And Sam is an approved user with an unused daily allowance
    When Sam submits the website address "https://notion.so" without choosing a count
    Then the comparison records a competitor count of 4
```

### Daily allowance

```gherkin
Feature: Daily allowance
  Each user may start a limited number of analyses in any rolling 24-hour period.  # CMP-BE-06 · CMP-BR-01 · CMP-BR-02 · CMP-BR-06

  Scenario: Tenth analysis in the last 24 hours is accepted  # CMP-AC-F-020 · CMP-BE-06 · CMP-BR-01
    Given the daily allowance is 10
    And Sam has 9 comparisons created within the last 24 hours
    When Sam submits the website address "https://notion.so"
    Then Sam receives a new comparison number
    And Sam now has 10 comparisons created within the last 24 hours

  Scenario: Eleventh analysis in the last 24 hours is refused  # CMP-AC-F-021 · CMP-BE-06 · CMP-BE-25 · CMP-BR-01 · CMP-BR-06
    Given the daily allowance is 10
    And Sam has 10 comparisons created within the last 24 hours
    When Sam submits the website address "https://notion.so"
    Then the submission is refused with the message "Daily analysis limit reached (10 per rolling 24 hours)."
    And no comparison is recorded for Sam

  Scenario: Comparisons older than 24 hours no longer count  # CMP-AC-F-022 · CMP-BE-06 · CMP-BR-01
    Given the daily allowance is 10
    And Sam has 10 comparisons, one of which was created 25 hours ago
    When Sam submits the website address "https://notion.so"
    Then Sam receives a new comparison number

  Scenario: Failed analyses still use the allowance  # CMP-AC-F-023 · CMP-BE-06 · CMP-BR-01
    Given the daily allowance is 10
    And Sam has 10 comparisons created within the last 24 hours, and 3 of them have failed
    When Sam submits the website address "https://notion.so"
    Then the submission is refused with the message "Daily analysis limit reached (10 per rolling 24 hours)."

  Scenario: Configured allowance of three is applied  # CMP-AC-F-024 · CMP-BE-06 · CMP-BR-01
    Given the daily allowance is configured as 3
    And Sam has 3 comparisons created within the last 24 hours
    When Sam submits the website address "https://notion.so"
    Then the submission is refused with the message "Daily analysis limit reached (3 per rolling 24 hours)."

  Scenario: Administrator is not limited by the allowance  # CMP-AC-F-025 · CMP-BE-06 · CMP-BR-02
    Given Priya is an administrator and has 10 comparisons created within the last 24 hours
    When Priya submits the website address "https://notion.so"
    Then Priya receives a new comparison number

  Scenario: Invalid address does not use up the last place in the allowance  # CMP-AC-F-026 · CMP-BR-06 · CMP-BE-25
    Given the daily allowance is 10
    And Sam has 9 comparisons created within the last 24 hours
    When Sam submits the address "ftp://notion.so"
    Then the submission is refused with the message "Enter a valid public http(s) URL."
    And Sam still has 9 comparisons created within the last 24 hours
    When Sam then submits the website address "https://notion.so"
    Then Sam receives a new comparison number

  Scenario: Simultaneous submissions cannot go past the allowance  # CMP-AC-F-027 · CMP-BE-26 · CMP-BR-01
    Given the daily allowance is 10
    And Sam has 9 comparisons created within the last 24 hours
    When Sam sends two submissions for "https://notion.so" at the same moment
    Then exactly one submission receives a new comparison number
    And the other is refused with the message "Daily analysis limit reached (10 per rolling 24 hours)."

  Scenario: Re-submitting a failed analysis creates a new comparison  # CMP-AC-F-028 · CMP-BR-14 · CMP-BE-06
    Given Sam has a failed comparison of "https://notion.so" that recorded 2 competitors
    When Sam submits "https://notion.so" again
    Then Sam receives a new comparison number
    And the new comparison is a separate record from the failed one
    And the new comparison uses one unit of Sam's daily allowance
```

### Background analysis stages

```gherkin
Feature: Background analysis stages
  Once accepted, the analysis runs through five stages and saves its results.  # CMP-BE-08 · CMP-BE-10 · CMP-BE-11 · CMP-BE-12 · CMP-BE-13 · CMP-BE-14 · CMP-BE-15 · CMP-BR-11 · CMP-BR-13

  Scenario: Analysis runs all five stages and completes  # CMP-AC-F-029 · CMP-BE-10 · CMP-BE-12 · CMP-BE-13 · CMP-BE-14 · CMP-BR-11 · CMP-BR-13
    Given Sam has started an analysis of "https://notion.so" with a competitor count of 2
    And the AI provider is set to Gemini
    When the analysis finishes all five stages
    Then the comparison status is done
    And the progress is step 5
    And the processed time is set
    And the competitor list holds the subject and 2 competitors
    And the comparison holds 3 products, one per subject and competitor
    And the SWOT holds 2 competitor blocks and an overall block
    And the record shows the AI provider Gemini

  Scenario: Progress is recorded as each stage starts  # CMP-AC-F-030 · CMP-BE-15 · CMP-BR-11
    Given Sam has started an analysis
    When the analysis is reading websites
    Then the progress is step 2
    When the analysis is building the SWOT analysis
    Then the progress is step 4

  Scenario: Competitors are saved before the comparison is written  # CMP-AC-F-031 · CMP-BE-10 · CMP-BE-15
    Given Sam has started an analysis that asked for 3 competitors
    When the find-competitors stage completes
    Then the record already holds the subject and 3 competitors
    And the record is still running at step 1

  Scenario: Read-websites stage records page counts and a note for incomplete sites  # CMP-AC-F-032 · CMP-BE-11 · CMP-BE-16
    Given one competitor's website could be read only partly
    When the read-websites stage completes
    Then the audit trail records the read-websites stage with the number of pages read and the number of pages that failed
    And the audit note lists the competitor's address and says it has limited data

  Scenario: Every stage is audited under the AI service identity for the owner  # CMP-AC-F-033 · CMP-BE-16 · CMP-BR-13
    Given Sam owns an analysis that completes
    When the analysis finishes
    Then the audit trail has one successful entry for each of the five stages: find competitors, read websites, compare, SWOT, and save result
    And each entry names the AI service account as the actor
    And each entry names Sam as the user acted for

  Scenario: Product with unverified evidence gets a limitation line in the summary  # CMP-AC-F-034 · CMP-BE-12 · CMP-BR-10
    Given a competitor named "Acme Forms" whose website could not be read at all
    When the comparison stage completes
    Then the executive summary ends with the line "Evidence limitation: Acme Forms could not be verified because their websites could not be read."

  Scenario: Product with unverified evidence gets "Not assessed" in every SWOT category  # CMP-AC-F-035 · CMP-BE-13 · CMP-BR-10
    Given a competitor named "Acme Forms" whose website could not be read at all
    When the SWOT stage completes
    Then each of the four categories for "Acme Forms" reads "Not assessed: no readable vendor evidence was available."

  Scenario: Product with incomplete evidence keeps its SWOT and gets no summary line  # CMP-AC-F-036 · CMP-BR-10 · CMP-BE-12
    Given a competitor named "Lumen Notes" whose website was read only partly
    When the comparison and SWOT stages complete
    Then the executive summary does not contain a limitation line for "Lumen Notes"
    And the SWOT for "Lumen Notes" contains its generated findings, not the "Not assessed" text
```

### Failures and the time limit

```gherkin
Feature: Analysis failures and the time limit
  A failed run is recorded with a readable message and keeps what it already saved.  # CMP-BE-09 · CMP-BE-17 · CMP-BE-18 · CMP-BR-09 · CMP-BR-11 · CMP-BR-12

  Scenario: A stage error marks the analysis as failed  # CMP-AC-F-037 · CMP-BE-17 · CMP-BR-11
    Given Sam has started an analysis
    When the compare stage fails with the error "The comparison output could not be read."
    Then the comparison status is failed
    And the error shown on the record is "The comparison output could not be read."
    And the processed time is set
    And no save-result entry is recorded as successful

  Scenario: A failed run keeps the competitors saved by an earlier stage  # CMP-AC-F-038 · CMP-BE-17
    Given the find-competitors stage saved 2 competitors
    When the compare stage later fails
    Then the record still holds the 2 competitors
    And the record has no comparison result

  Scenario: Missing active AI email mapping stops the analysis  # CMP-AC-F-039 · CMP-BE-09 · CMP-BE-17
    Given Sam has no active AI email mapping
    When Sam's analysis starts
    Then the comparison status is failed
    And the error on the record is "The comparison or active AI email mapping is unavailable."
    And no stage runs

  Scenario: Long error text is shortened to 1,000 characters  # CMP-AC-F-040 · CMP-BR-12 · CMP-BE-17
    Given a stage fails with an error message of 1,500 characters
    When the failure is recorded
    Then the error stored on the record has 1,000 characters or fewer

  Scenario: A failure is written to the audit trail  # CMP-AC-F-041 · CMP-BE-16 · CMP-BE-17
    Given a stage fails for Sam's analysis
    When the failure is recorded
    Then the audit trail has an unsuccessful entry for that stage
    And the entry names the AI service account as the actor and Sam as the user acted for

  Scenario: Analysis that runs longer than 4 minutes 40 seconds is stopped  # CMP-AC-F-042 · CMP-BE-18 · CMP-BR-09
    Given Sam's analysis started 4 minutes 40 seconds ago and has not finished
    Then the comparison status is failed
    And the error on the record is "Analysis timed out after 4 minutes 40 seconds. Please retry."

  Scenario: Analysis still running at 4 minutes 39 seconds is not stopped by the limit  # CMP-AC-F-043 · CMP-BR-09 · CMP-BE-18
    Given Sam's analysis started 4 minutes 39 seconds ago and is still running
    Then the comparison status is running

  Scenario: Mock provider makes no outside calls and pauses at two stages  # CMP-AC-F-044 · CMP-BE-19
    Given the AI provider is set to mock
    When Sam starts an analysis
    Then no AI or web-search service is called
    And the read-websites stage pauses about 1.5 seconds
    And the save stage pauses about 1.5 seconds
    And the analysis completes with the comparison status done
```

### Stuck analyses

```gherkin
Feature: Stuck analyses
  Analyses left running for more than ten minutes are marked as failed.  # CMP-BE-20 · CMP-BR-08

  Scenario: Stuck analysis is marked failed when the server starts  # CMP-AC-F-045 · CMP-BE-20 · CMP-BR-08
    Given a comparison that has been running for 11 minutes
    When the server starts
    Then the comparison status is failed
    And the error on the record is "Interrupted, please retry"
    And the audit trail has an unsuccessful save-result entry for it

  Scenario Outline: Age at the sweep decides whether an analysis is marked failed  # CMP-AC-F-046 · CMP-BR-08 · CMP-BE-20
    Given a comparison that has been running for <age>
    When the sweep runs
    Then the comparison status is "<status>"

    Examples:
      | age                 | status  |
      | 9 minutes 59 seconds | running |
      | exactly 10 minutes  | running |
      | 10 minutes 1 second | failed  |

  Scenario: Sweep runs every five minutes  # CMP-AC-F-047 · CMP-BE-20
    Given the server has been running for a while
    When a comparison becomes older than ten minutes while still running
    Then it is marked failed at the next sweep, which happens within five minutes

  Scenario: One sweep handles at most 100 stuck analyses, oldest first  # CMP-AC-F-048 · CMP-BE-20
    Given 150 comparisons have been running for more than ten minutes
    When the sweep runs
    Then the 100 oldest are marked failed
    And the other 50 are still running until the next sweep

  Scenario: Finished analyses are not touched by the sweep  # CMP-AC-F-049 · CMP-BE-20
    Given a comparison that is done and was created 2 hours ago
    And a comparison that is failed and was created 2 hours ago
    When the sweep runs
    Then neither comparison's status or error changes
```

### History and access to comparisons

```gherkin
Feature: History and access to comparisons
  A user sees their own five most recent comparisons and nothing else.  # CMP-BE-21 · CMP-BE-22 · CMP-BE-23 · CMP-BE-24 · CMP-BR-07

  Scenario: History lists the five most recent comparisons, newest first  # CMP-AC-F-050 · CMP-BE-21 · CMP-BR-07
    Given Sam has 7 comparisons
    When Sam asks for the history
    Then Sam sees 5 comparisons
    And they are ordered from newest to oldest
    And each item shows its number, input, status, progress step, competitor count used, creation time and error

  Scenario: Comparison outside the five most recent cannot be opened  # CMP-AC-F-051 · CMP-BE-22 · CMP-BR-07
    Given Sam has 7 comparisons and the sixth newest is number 1042
    When Sam asks for comparison 1042
    Then the message "Comparison not found." is returned

  Scenario: Comparison among the five most recent opens in full  # CMP-AC-F-052 · CMP-BE-22
    Given Sam has a done comparison that is among the five most recent
    When Sam asks for that comparison
    Then Sam sees its input, status, progress step, competitor count used, competitors, comparison, SWOT, summary and processed time

  Scenario Outline: Invalid comparison number is not found  # CMP-AC-F-053 · CMP-BE-22
    Given Sam is an approved user
    When Sam asks for comparison "<number>"
    Then the message "Comparison not found." is returned

    Examples:
      | number |
      | 0      |
      | -1     |
      | abc    |

  Scenario: Another user's comparison is not found  # CMP-AC-F-054 · CMP-BE-23
    Given Lee owns comparison 2001, which is among Lee's recent comparisons
    And Sam is an approved user
    When Sam asks for comparison 2001
    Then the message "Comparison not found." is returned

  Scenario: Administrator cannot read other users' comparisons through these routes  # CMP-AC-F-055 · CMP-BE-23
    Given Lee owns comparison 2001
    And Priya is an administrator
    When Priya asks for comparison 2001
    Then the message "Comparison not found." is returned

  Scenario: New user's history is empty  # CMP-AC-F-056 · CMP-BE-21
    Given Maya is an approved user who has never started an analysis
    When Maya asks for the history
    Then Maya sees no comparisons

  Scenario Outline: Pending or blocked user cannot read the history  # CMP-AC-F-057 · CMP-BE-24
    Given Lee's access is <access state>
    When Lee asks for the history
    Then the request is refused with the message "<message>"
    And no comparison is shown

    Examples:
      | access state | message |
      | pending      | pending |
      | blocked      | blocked |

  Scenario: Signed-out visitor cannot read the history  # CMP-AC-F-058 · CMP-BE-24
    Given a visitor who is not signed in
    When the visitor asks for the history
    Then the request is refused with the message "Sign in required."
```

### Traceability (functional)

| Requirement | Functional AC |
|---|---|
| CMP-BE-01 | CMP-AC-F-001 |
| CMP-BE-02 | CMP-AC-F-002 |
| CMP-BE-03 | CMP-AC-F-005, CMP-AC-F-006, CMP-AC-F-007, CMP-AC-F-008, CMP-AC-F-009, CMP-AC-F-010 |
| CMP-BE-04 | CMP-AC-F-011, CMP-AC-F-012, CMP-AC-F-013, CMP-AC-F-014 |
| CMP-BE-05 | CMP-AC-F-001, CMP-AC-F-015, CMP-AC-F-016, CMP-AC-F-017, CMP-AC-F-018, CMP-AC-F-019 |
| CMP-BE-06 | CMP-AC-F-020, CMP-AC-F-021, CMP-AC-F-022, CMP-AC-F-023, CMP-AC-F-024, CMP-AC-F-025, CMP-AC-F-028 |
| CMP-BE-07 | CMP-AC-F-001, CMP-AC-F-002, CMP-AC-F-029 |
| CMP-BE-08 | CMP-AC-F-001, CMP-AC-F-029 |
| CMP-BE-09 | CMP-AC-F-039 |
| CMP-BE-10 | CMP-AC-F-029, CMP-AC-F-031 |
| CMP-BE-11 | CMP-AC-F-032 |
| CMP-BE-12 | CMP-AC-F-029, CMP-AC-F-034, CMP-AC-F-036 |
| CMP-BE-13 | CMP-AC-F-029, CMP-AC-F-035 |
| CMP-BE-14 | CMP-AC-F-029 |
| CMP-BE-15 | CMP-AC-F-030, CMP-AC-F-031 |
| CMP-BE-16 | CMP-AC-F-032, CMP-AC-F-033, CMP-AC-F-041 |
| CMP-BE-17 | CMP-AC-F-037, CMP-AC-F-038, CMP-AC-F-039, CMP-AC-F-040, CMP-AC-F-041 |
| CMP-BE-18 | CMP-AC-F-042, CMP-AC-F-043 |
| CMP-BE-19 | CMP-AC-F-044 |
| CMP-BE-20 | CMP-AC-F-045, CMP-AC-F-046, CMP-AC-F-047, CMP-AC-F-048, CMP-AC-F-049 |
| CMP-BE-21 | CMP-AC-F-050, CMP-AC-F-056 |
| CMP-BE-22 | CMP-AC-F-051, CMP-AC-F-052, CMP-AC-F-053 |
| CMP-BE-23 | CMP-AC-F-054, CMP-AC-F-055 |
| CMP-BE-24 | CMP-AC-F-003, CMP-AC-F-004, CMP-AC-F-057, CMP-AC-F-058 |
| CMP-BE-25 | CMP-AC-F-003, CMP-AC-F-017, CMP-AC-F-021, CMP-AC-F-026 |
| CMP-BE-26 | CMP-AC-F-027 |
| CMP-BR-01 | CMP-AC-F-020, CMP-AC-F-021, CMP-AC-F-022, CMP-AC-F-023, CMP-AC-F-024, CMP-AC-F-027 |
| CMP-BR-02 | CMP-AC-F-025 |
| CMP-BR-03 | CMP-AC-F-002, CMP-AC-F-011, CMP-AC-F-012, CMP-AC-F-013, CMP-AC-F-014 |
| CMP-BR-04 | CMP-AC-F-001, CMP-AC-F-005 to CMP-AC-F-010 |
| CMP-BR-05 | CMP-AC-F-001, CMP-AC-F-015, CMP-AC-F-016, CMP-AC-F-017, CMP-AC-F-018, CMP-AC-F-019 |
| CMP-BR-06 | CMP-AC-F-021, CMP-AC-F-026 |
| CMP-BR-07 | CMP-AC-F-050, CMP-AC-F-051 |
| CMP-BR-08 | CMP-AC-F-045, CMP-AC-F-046 |
| CMP-BR-09 | CMP-AC-F-042, CMP-AC-F-043 |
| CMP-BR-10 | CMP-AC-F-034, CMP-AC-F-035, CMP-AC-F-036 |
| CMP-BR-11 | CMP-AC-F-029, CMP-AC-F-030, CMP-AC-F-037 |
| CMP-BR-12 | CMP-AC-F-037, CMP-AC-F-040 |
| CMP-BR-13 | CMP-AC-F-029, CMP-AC-F-033 |
| CMP-BR-14 | CMP-AC-F-028 |

### Gaps

- None for the requirements in `requirements-backend.md`. Each CMP-BE and CMP-BR item has at least one functional scenario.
- The scenarios for the sweep (CMP-AC-F-045 to CMP-AC-F-049) and the time limit (CMP-AC-F-042, CMP-AC-F-043) describe the rule and the stated times. They need a way to set time in a test environment to be verified automatically. That is a test-design matter and is not a gap in the criteria.
- CMP-AC-F-031 and CMP-AC-F-030 describe stage moments. Whether they can be observed from outside depends on the test environment.
