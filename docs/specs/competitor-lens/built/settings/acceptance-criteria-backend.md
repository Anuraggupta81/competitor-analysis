# Settings (backend) – Acceptance criteria (as built)

These criteria describe what the system does today. They are written in plain English for a business reader. Each scenario title ends with its AC ID and the requirement IDs it verifies. Requirements are in `requirements-backend.md`. Frontend criteria are in `acceptance-criteria-frontend.md`.

Sample values: the administrator is "ada@example.com" and the second administrator is "grace@example.com". The approved user is "sam@example.com".

## Section A – Functional AC

```gherkin
Feature: Stored competitor settings  # SET-BE-01 · SET-BE-02 · SET-BR-06

  Scenario: The competitor settings start at a maximum of 5 and a default of 2  # SET-AC-F-001 · SET-BE-02 · SET-BE-01
    Given the competitor settings have never been saved
    When the application starts up
    Then the maximum competitors setting is 5
    And the default competitors setting is 2
    And no administrator is recorded as the last person to change them

  Scenario: Saved competitor settings survive a restart  # SET-AC-F-002 · SET-BE-02
    Given an administrator has saved a maximum of 3 and a default of 2
    When the application restarts
    Then the maximum competitors setting is still 3
    And the default competitors setting is still 2


Feature: Reading settings as an approved user  # SET-BE-07 · SET-BE-12 · SET-BE-13 · SET-BE-14

  Scenario: An approved user sees the current limits and their usage  # SET-AC-F-003 · SET-BE-07 · SET-BE-13 · SET-BE-14
    Given the maximum competitors setting is 5 and the default is 2
    And the daily allowance is 10 comparisons
    And sam@example.com has created 2 comparisons in the last 24 hours
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 5 and a default of 2
    And they see 2 comparisons used today and 8 remaining
    And they see the AI provider name and the AI service email

  Scenario: Remaining comparisons show zero once the daily allowance is used up  # SET-AC-F-004 · SET-BE-13 · SET-BR-07
    Given the daily allowance is 10 comparisons
    And sam@example.com has created 10 comparisons in the last 24 hours
    When sam@example.com asks for the competitor settings
    Then they see 10 comparisons used today and 0 remaining

  Scenario: Comparisons older than 24 hours do not count toward today's allowance  # SET-AC-F-005 · SET-BE-13 · SET-BR-07
    Given the daily allowance is 10 comparisons
    And sam@example.com created 3 comparisons 25 hours ago and none since
    When sam@example.com asks for the competitor settings
    Then they see 0 comparisons used today and 10 remaining

  Scenario: A user whose access is pending cannot read the competitor settings  # SET-AC-F-006 · SET-BE-10
    Given a signed-in user whose access is still pending approval
    When they ask for the competitor settings
    Then they are refused with an access state of "pending"
    And no competitor settings are returned

  Scenario: A blocked user cannot read the competitor settings  # SET-AC-F-007 · SET-BE-10
    Given a signed-in user whose access has been blocked
    When they ask for the competitor settings
    Then they are refused with an access state of "blocked"
    And no competitor settings are returned

  Scenario: A visitor who is not signed in cannot read the competitor settings  # SET-AC-F-008 · SET-BE-10
    Given a visitor who is not signed in
    When they ask for the competitor settings
    Then they are refused with the message "Sign in required."
    And no competitor settings are returned


Feature: Administrator reads the settings  # SET-BE-08 · SET-BE-10

  Scenario: An administrator sees who last changed the counts and when  # SET-AC-F-009 · SET-BE-08 · SET-BE-01
    Given ada@example.com saved a maximum of 4 and a default of 3 on 1 December 2026
    When ada@example.com asks for the admin competitor settings
    Then they see a maximum of 4 and a default of 3
    And they see the description "How many competitors the AI searches for and compares, 1-10"
    And they see "ada@example.com" as the last person to change the settings
    And they see the date and time of that change

  Scenario: An approved user who is not an administrator cannot read the admin settings  # SET-AC-F-010 · SET-BE-10
    Given sam@example.com is an approved user and not an administrator
    When sam@example.com asks for the admin competitor settings
    Then they are refused with the message "Administrator access required."
    And no admin competitor settings are returned


Feature: Saving the competitor counts  # SET-BE-09 · SET-BR-03 · SET-BR-08

  Scenario: An administrator saves a maximum of 7 and a default of 3  # SET-AC-F-011 · SET-BE-09 · SET-BR-03 · SET-BR-08
    Given the maximum competitors setting is 5 and the default is 2
    When ada@example.com saves a maximum of 7 and a default of 3
    Then the save succeeds
    And the saved settings show a maximum of 7 and a default of 3

  Scenario: A save records the administrator who made it and the time  # SET-AC-F-012 · SET-BE-09 · SET-BE-01
    Given the competitor settings have been saved before
    When ada@example.com saves a maximum of 7 and a default of 3
    Then the record shows "ada@example.com" as the last person to change the settings
    And the record shows the time of this save

  Scenario: The lowest allowed values are accepted  # SET-AC-F-013 · SET-BR-03
    When ada@example.com saves a maximum of 1 and a default of 1
    Then the save succeeds
    And the saved settings show a maximum of 1 and a default of 1

  Scenario: The highest allowed values are accepted  # SET-AC-F-014 · SET-BR-03
    When ada@example.com saves a maximum of 10 and a default of 10
    Then the save succeeds
    And the saved settings show a maximum of 10 and a default of 10

  Scenario: A default equal to the maximum is accepted  # SET-AC-F-015 · SET-BR-03
    When ada@example.com saves a maximum of 3 and a default of 3
    Then the save succeeds
    And the saved settings show a maximum of 3 and a default of 3

  Scenario: A maximum of zero is refused  # SET-AC-F-016 · SET-BR-03 · SET-BE-09
    When ada@example.com saves a maximum of 0 and a default of 1
    Then the save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10."
    And the saved settings do not change

  Scenario: A maximum of eleven is refused  # SET-AC-F-017 · SET-BR-03
    When ada@example.com saves a maximum of 11 and a default of 2
    Then the save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10."
    And the saved settings do not change

  Scenario: A decimal maximum is refused  # SET-AC-F-018 · SET-BR-03
    When ada@example.com saves a maximum of 2.5 and a default of 2
    Then the save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10."
    And the saved settings do not change

  Scenario: A save without a default is refused  # SET-AC-F-019 · SET-BR-03
    When ada@example.com saves a maximum of 5 and leaves the default empty
    Then the save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10."
    And the saved settings do not change

  Scenario: A default above the maximum is refused  # SET-AC-F-020 · SET-BR-03
    When ada@example.com saves a maximum of 3 and a default of 4
    Then the save is refused with the message "Default competitors cannot exceed the maximum."
    And the saved settings do not change

  Scenario: A refused save keeps the previous values and the previous administrator  # SET-AC-F-021 · SET-BR-03 · SET-BR-06
    Given ada@example.com saved a maximum of 5 and a default of 2
    When grace@example.com saves a maximum of 3 and a default of 4
    Then the save is refused
    And the saved settings still show a maximum of 5 and a default of 2
    And the last person to change the settings is still "ada@example.com"

  Scenario: An approved user who is not an administrator cannot save the counts  # SET-AC-F-022 · SET-BE-10 · SET-BE-11
    Given the maximum competitors setting is 5 and the default is 2
    When sam@example.com tries to save a maximum of 3 and a default of 2
    Then the save is refused with the message "Administrator access required."
    And the saved settings still show a maximum of 5 and a default of 2

  Scenario: A visitor who is not signed in cannot save the counts  # SET-AC-F-023 · SET-BE-10
    Given a visitor who is not signed in
    When they try to save a maximum of 3 and a default of 2
    Then the save is refused with the message "Sign in required."
    And the saved settings do not change

  Scenario: Approved users see a saved change on their next look at the settings  # SET-AC-F-024 · SET-BE-07 · SET-BR-08
    Given ada@example.com saved a maximum of 7 and a default of 3
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 7 and a default of 3


Feature: Competitor count on new comparisons  # SET-BE-03 · SET-BE-04 · SET-BE-05 · SET-BE-06 · SET-BR-04 · SET-BR-05

  Scenario: A new comparison without a chosen count uses the default and records it  # SET-AC-F-025 · SET-BE-04 · SET-BE-06 · SET-BE-03
    Given the default competitors setting is 2 and the maximum is 5
    When sam@example.com starts a comparison without choosing a competitor count
    Then the comparison is recorded with 2 competitors
    And the comparison is run with 2 competitors

  Scenario: A count of 1 is accepted  # SET-AC-F-026 · SET-BR-04
    Given the maximum competitors setting is 5
    When sam@example.com starts a comparison with a count of 1
    Then the comparison is accepted and recorded with 1 competitor

  Scenario: A count equal to the maximum is accepted  # SET-AC-F-027 · SET-BR-04
    Given the maximum competitors setting is 5
    When sam@example.com starts a comparison with a count of 5
    Then the comparison is accepted and recorded with 5 competitors

  Scenario: A count one above the maximum is refused  # SET-AC-F-028 · SET-BR-04 · SET-BE-05
    Given the maximum competitors setting is 5
    When sam@example.com starts a comparison with a count of 6
    Then the request is refused with the message "Choose between 1 and 5 competitors."
    And no new comparison is created for sam@example.com

  Scenario: A count of zero is refused  # SET-AC-F-029 · SET-BR-04 · SET-BE-05
    Given the maximum competitors setting is 5
    When sam@example.com starts a comparison with a count of 0
    Then the request is refused with the message "Choose between 1 and 5 competitors."
    And no new comparison is created for sam@example.com

  Scenario: A count above a lowered maximum is refused  # SET-AC-F-030 · SET-BR-04 · SET-BR-05 · SET-BE-05
    Given ada@example.com lowered the maximum competitors setting to 3 and the default to 2
    When sam@example.com starts a comparison with a count of 4
    Then the request is refused with the message "Choose between 1 and 3 competitors."

  Scenario: A count equal to a lowered maximum is accepted  # SET-AC-F-031 · SET-BR-04
    Given ada@example.com lowered the maximum competitors setting to 3 and the default to 2
    When sam@example.com starts a comparison with a count of 3
    Then the comparison is accepted and recorded with 3 competitors

  Scenario: A comparison created earlier keeps the count it was recorded with  # SET-AC-F-032 · SET-BE-06 · SET-BR-05
    Given sam@example.com's earlier comparison was recorded with 2 competitors
    When ada@example.com later changes the maximum competitors setting to 3
    Then the earlier comparison is still recorded with 2 competitors
    And it still lists 2 competitors

  Scenario: A changed default applies to the next comparison started without a count  # SET-AC-F-033 · SET-BE-04 · SET-BE-03 · SET-BR-05
    Given the default competitors setting is 2 and the maximum is 5
    And ada@example.com changes the default to 4
    When sam@example.com starts a comparison without choosing a competitor count
    Then the comparison is recorded with 4 competitors

  Scenario: A refused request creates no comparison  # SET-AC-F-034 · SET-BE-05
    Given the maximum competitors setting is 5
    When sam@example.com starts a comparison with a count of 9
    Then the request is refused with the message "Choose between 1 and 5 competitors."
    And the number of comparisons sam@example.com has created is unchanged


Feature: Stored values are read with repair  # SET-BR-01 · SET-BR-02

  Scenario: A stored maximum above ten is read as ten  # SET-AC-F-035 · SET-BR-01
    Given the stored maximum competitors value has been changed to "12" outside the settings screen
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 10

  Scenario: A stored maximum of zero is read as one  # SET-AC-F-036 · SET-BR-01
    Given the stored maximum competitors value is "0"
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 1

  Scenario: A stored maximum that is not a whole number is read as five  # SET-AC-F-037 · SET-BR-01
    Given the stored maximum competitors value is "1.5"
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 5

  Scenario: A missing stored default is read as two  # SET-AC-F-038 · SET-BR-02
    Given the stored default competitors value is missing
    And the maximum competitors setting is 5
    When sam@example.com asks for the competitor settings
    Then they see a default of 2

  Scenario: A missing stored default is read as one when the maximum is one  # SET-AC-F-039 · SET-BR-02
    Given the stored default competitors value is missing
    And the maximum competitors setting is 1
    When sam@example.com asks for the competitor settings
    Then they see a default of 1

  Scenario: A stored default above the maximum is read as the maximum  # SET-AC-F-040 · SET-BR-02
    Given the maximum competitors setting is 3
    And the stored default competitors value has been changed to 4 outside the settings screen
    When sam@example.com asks for the competitor settings
    Then they see a default of 3

  Scenario: A stored default of zero is read as one  # SET-AC-F-041 · SET-BR-02
    Given the maximum competitors setting is 5
    And the stored default competitors value is "0"
    When sam@example.com asks for the competitor settings
    Then they see a default of 1


Feature: Daily allowance  # SET-BR-07 · SET-BE-12

  Scenario: A user who has used nine comparisons today can start a tenth  # SET-AC-F-042 · SET-BR-07
    Given the daily allowance is 10 comparisons
    And sam@example.com has created 9 comparisons in the last 24 hours
    When sam@example.com starts a comparison
    Then the comparison is accepted

  Scenario: A user who has used all ten comparisons today is refused  # SET-AC-F-043 · SET-BR-07
    Given the daily allowance is 10 comparisons
    And sam@example.com has created 10 comparisons in the last 24 hours
    When sam@example.com starts a comparison
    Then the request is refused with the message "Daily analysis limit reached (10 per rolling 24 hours)."
    And no new comparison is created for sam@example.com

  Scenario: An administrator is not limited by the daily allowance  # SET-AC-F-044 · SET-BR-07
    Given the daily allowance is 10 comparisons
    And ada@example.com has created 10 comparisons in the last 24 hours
    When ada@example.com starts a comparison
    Then the comparison is accepted

  Scenario: The configured daily allowance is the one reported  # SET-AC-F-045 · SET-BE-12
    Given the daily allowance is configured as 7
    When sam@example.com asks for the competitor settings
    Then they see a daily allowance of 7

  Scenario: The daily allowance is 10 when it is not configured  # SET-AC-F-046 · SET-BE-12
    Given the daily allowance is not configured
    When sam@example.com asks for the competitor settings
    Then they see a daily allowance of 10

  Scenario: The daily allowance is 10 when the configured value is not a positive whole number  # SET-AC-F-047 · SET-BE-12
    Given the daily allowance is configured as 0
    When sam@example.com asks for the competitor settings
    Then they see a daily allowance of 10

  Scenario: Saving the competitor counts does not change the daily allowance  # SET-AC-F-048 · SET-BE-12
    Given the daily allowance is configured as 7
    When ada@example.com saves a maximum of 3 and a default of 2
    Then the daily allowance is still 7


Feature: Protection of stored counts and missing records  # SET-BE-11 · SET-BR-06 · SET-BE-07 · SET-BE-08

  Scenario: An approved user who is not an administrator cannot change the stored counts directly  # SET-AC-F-049 · SET-BE-11
    Given sam@example.com is an approved user and not an administrator
    When sam@example.com tries to change the stored maximum competitors value without using the settings screen
    Then the stored maximum competitors value does not change

  Scenario: An approved user still sees the defaults when the settings records are missing  # SET-AC-F-050 · SET-BE-07 · SET-BR-01 · SET-BR-02
    Given the competitor settings records are missing
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 5 and a default of 2

  Scenario: An administrator's settings request fails when the settings records are missing  # SET-AC-F-051 · SET-BE-08
    Given the competitor settings records are missing
    When ada@example.com asks for the admin competitor settings
    Then the request fails with the message "Something went wrong. Please try again."

  Scenario: Only the most recent save is kept  # SET-AC-F-052 · SET-BR-06
    Given ada@example.com saved a maximum of 7 and a default of 3
    And grace@example.com then saved a maximum of 4 and a default of 2
    When sam@example.com asks for the competitor settings
    Then they see a maximum of 4 and a default of 2
    And the last person to change the settings is "grace@example.com"
```

## Traceability

| Requirement | Functional AC | UI AC (in `acceptance-criteria-frontend.md`) |
|---|---|---|
| SET-BE-01 | SET-AC-F-001, SET-AC-F-009, SET-AC-F-012 | SET-AC-U-012, SET-AC-U-013 |
| SET-BE-02 | SET-AC-F-001, SET-AC-F-002 | – |
| SET-BE-03 | SET-AC-F-025, SET-AC-F-033 | – |
| SET-BE-04 | SET-AC-F-025, SET-AC-F-033 | SET-AC-U-023 |
| SET-BE-05 | SET-AC-F-028, SET-AC-F-029, SET-AC-F-030, SET-AC-F-034 | SET-AC-U-042 |
| SET-BE-06 | SET-AC-F-025, SET-AC-F-032 | SET-AC-U-040 |
| SET-BE-07 | SET-AC-F-003, SET-AC-F-024, SET-AC-F-050 | SET-AC-U-033 |
| SET-BE-08 | SET-AC-F-009, SET-AC-F-051 | SET-AC-U-001 |
| SET-BE-09 | SET-AC-F-011, SET-AC-F-012, SET-AC-F-016 | SET-AC-U-007 |
| SET-BE-10 | SET-AC-F-006, SET-AC-F-007, SET-AC-F-008, SET-AC-F-010, SET-AC-F-022, SET-AC-F-023 | SET-AC-U-021 |
| SET-BE-11 | SET-AC-F-022, SET-AC-F-049 | – |
| SET-BE-12 | SET-AC-F-045, SET-AC-F-046, SET-AC-F-047, SET-AC-F-048 | SET-AC-U-002 |
| SET-BE-13 | SET-AC-F-003, SET-AC-F-004, SET-AC-F-005 | SET-AC-U-035, SET-AC-U-036 |
| SET-BE-14 | SET-AC-F-003 | SET-AC-U-002 |
| SET-BR-01 | SET-AC-F-035, SET-AC-F-036, SET-AC-F-037, SET-AC-F-050 | – |
| SET-BR-02 | SET-AC-F-038, SET-AC-F-039, SET-AC-F-040, SET-AC-F-041, SET-AC-F-050 | – |
| SET-BR-03 | SET-AC-F-011, SET-AC-F-013 to SET-AC-F-021 | SET-AC-U-005, SET-AC-U-006 |
| SET-BR-04 | SET-AC-F-026 to SET-AC-F-031 | SET-AC-U-022, SET-AC-U-024, SET-AC-U-025, SET-AC-U-027, SET-AC-U-028, SET-AC-U-029 |
| SET-BR-05 | SET-AC-F-030, SET-AC-F-032, SET-AC-F-033 | – |
| SET-BR-06 | SET-AC-F-002, SET-AC-F-021, SET-AC-F-052 | – |
| SET-BR-07 | SET-AC-F-004, SET-AC-F-005, SET-AC-F-042 to SET-AC-F-044 | SET-AC-U-034, SET-AC-U-036, SET-AC-U-037 |
| SET-BR-08 | SET-AC-F-011, SET-AC-F-024 | – |

Screens: SET-SCR-01 and SET-SCR-02 are covered in `acceptance-criteria-frontend.md`.

### Gaps

- No Functional AC exercises the admin settings page directly. Screen behaviour is in `acceptance-criteria-frontend.md`.
- SET-AC-F-051 records the current generic failure for missing records. It is tied to SET-Q-04 in `requirements-backend.md` and is not a settled requirement until that question is answered.
- SET-AC-F-006 and SET-AC-F-007 check the access state only. The exact text a user sees for a pending or blocked account is not specified here.
- Every backend requirement has at least one Functional AC (checked against the table above).
