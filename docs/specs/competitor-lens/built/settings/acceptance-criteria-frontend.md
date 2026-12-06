# Settings (frontend) – Acceptance criteria (as built)

These criteria describe what the person sees and how the screens respond today. They are written in plain English for a business reader. Each scenario title ends with its UI AC ID, the screen ID, the state where relevant, and the requirement IDs it verifies. Requirements are in `requirements-frontend.md`. Functional criteria are in `acceptance-criteria-backend.md`.

Sample values used throughout: the administrator is "ada@example.com"; the approved user is "sam@example.com". The stored maximum is 5 and the stored default is 2 unless a scenario says otherwise.

## Section B – UI AC

### SET-SCR-01 – Admin Settings tab

```gherkin
Feature: Admin Settings tab layout  # SET-SCR-01 · SET-FE-01 · SET-FE-02

  Scenario: The Settings tab shows the competitor count card with its two inputs and save action  # SET-AC-U-001 · SET-SCR-01 · state: loaded · SET-FE-01 · SET-BE-08
    Given ada@example.com is signed in as an administrator
    When ada@example.com opens the Settings tab of the admin workspace
    Then they see the heading "Comparison settings"
    And they see the text "Control how many alternatives are included in each new market comparison."
    And they see a "Competitor count" card with a "Maximum competitors" field and a "Default competitors" field
    And the "Maximum competitors" field has the help text "Choose a value from 1 to 10."
    And the "Default competitors" field has the help text "Must not exceed the maximum."
    And they see a "Save settings" button

  Scenario: The read-only panel shows the daily limit, AI provider, and AI service email with a note  # SET-AC-U-002 · SET-SCR-01 · state: loaded · SET-FE-02 · SET-BE-12 · SET-BE-14
    Given ada@example.com is on the Settings tab
    Then they see a "Read-only limits" panel
    And the panel lists "Daily limit" with the configured allowance of 10
    And the panel lists "AI provider" with the name of the active provider
    And the panel lists "AI service email" with the service address
    And the panel says "Daily limits and service attribution are managed by the workspace configuration and cannot be changed here."

  Scenario: The two fields show the saved values when the tab loads  # SET-AC-U-003 · SET-SCR-01 · state: loaded · SET-FE-03
    Given the saved maximum is 5 and the saved default is 2
    When ada@example.com opens the Settings tab
    Then the "Maximum competitors" field shows 5
    And the "Default competitors" field shows 2

  Scenario: Save settings stays disabled until a value is changed  # SET-AC-U-004 · SET-SCR-01 · state: loaded · SET-FE-05
    Given ada@example.com is on the Settings tab with the saved values 5 and 2
    Then the "Save settings" button is disabled
    When ada@example.com changes the "Maximum competitors" field to 6
    Then the "Save settings" button is enabled

  Scenario: A default above the maximum shows an alert and blocks saving  # SET-AC-U-005 · SET-SCR-01 · state: invalid · SET-FE-04 · SET-FE-05 · SET-BR-03
    Given ada@example.com is on the Settings tab
    When ada@example.com sets the "Maximum competitors" field to 3
    And sets the "Default competitors" field to 4
    Then the message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." appears on the Settings tab
    And the "Default competitors" field is marked as invalid
    And the "Save settings" button is disabled

  Scenario: A maximum of 11 or an empty field shows the same alert and blocks saving  # SET-AC-U-006 · SET-SCR-01 · state: invalid · SET-FE-04 · SET-FE-05 · SET-BR-03
    Given ada@example.com is on the Settings tab
    When ada@example.com sets the "Maximum competitors" field to 11
    Then the message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." appears
    And the "Save settings" button is disabled
    When ada@example.com clears the "Maximum competitors" field
    Then the same message is still shown
    And the "Save settings" button is disabled

  Scenario: A successful save shows the "Settings saved" notice and the new values  # SET-AC-U-007 · SET-SCR-01 · state: saved · SET-FE-06 · SET-BE-09
    Given ada@example.com is on the Settings tab with the saved values 5 and 2
    When ada@example.com sets the maximum to 7 and the default to 3 and presses "Save settings"
    Then a notice appears with the title "Settings saved"
    And the notice says "The competitor maximum and default have been updated."
    And the "Maximum competitors" field shows 7
    And the "Default competitors" field shows 3
    And the "Save settings" button is disabled again

  Scenario: A failed save shows the "Settings were not saved" notice and keeps the typed values  # SET-AC-U-008 · SET-SCR-01 · state: save failed · SET-FE-07
    Given ada@example.com is on the Settings tab
    And saving is not possible because the connection is lost
    When ada@example.com sets the maximum to 7 and the default to 3 and presses "Save settings"
    Then a notice appears with the title "Settings were not saved"
    And the notice says "Check your connection and try again."
    And the "Maximum competitors" field still shows 7
    And the "Default competitors" field still shows 3

  Scenario: Both fields are locked while a save is in progress  # SET-AC-U-009 · SET-SCR-01 · state: saving · SET-FE-09 · SET-FE-05
    Given ada@example.com has pressed "Save settings" and the save has not finished
    Then the "Maximum competitors" field is disabled
    And the "Default competitors" field is disabled
    And the "Save settings" button shows a progress indicator
    And the "Save settings" button is disabled

  Scenario: The card shows placeholder shapes while the settings load  # SET-AC-U-010 · SET-SCR-01 · state: loading · SET-FE-08
    Given the settings are still being fetched
    When ada@example.com opens the Settings tab
    Then placeholder shapes are shown in the card
    And no "Maximum competitors" or "Default competitors" field is shown

  Scenario: The card shows an error with a retry when the settings cannot be loaded  # SET-AC-U-011 · SET-SCR-01 · state: error · SET-FE-08
    Given the settings cannot be fetched
    When ada@example.com opens the Settings tab
    Then they see the title "Settings unavailable"
    And they see the text "Workspace settings could not be loaded. Your current configuration has not changed."
    And they see a retry control
    When ada@example.com uses the retry control and the settings load
    Then the "Maximum competitors" and "Default competitors" fields are shown with the saved values

  Scenario: The line under the card names the last person to change the settings and when  # SET-AC-U-012 · SET-SCR-01 · state: loaded · SET-FE-01 · SET-BE-01
    Given ada@example.com saved the settings on 1 December 2026
    When ada@example.com opens the Settings tab
    Then the line under the save button reads "Last updated by ada@example.com" followed by the date and time of the save

  Scenario: The line says no attribution is recorded when no one has changed the settings  # SET-AC-U-013 · SET-SCR-01 · state: loaded · SET-FE-01 · SET-BE-01
    Given the settings have never been changed by an administrator
    When ada@example.com opens the Settings tab
    Then the line under the save button reads "No update attribution recorded"

  Scenario: A background refresh does not overwrite values being typed  # SET-AC-U-014 · SET-SCR-01 · state: edited · SET-FE-03
    Given ada@example.com has typed 6 into the "Maximum competitors" field
    When the settings are refreshed in the background
    Then the "Maximum competitors" field still shows 6

  Scenario: The Settings tab stacks into one column on a phone  # SET-AC-U-015 · SET-SCR-01 · responsive · SET-FE-22
    Given ada@example.com is using a phone-sized screen
    When ada@example.com opens the Settings tab
    Then the competitor count card and the read-only panel appear one above the other
    And the "Save settings" button is visible without scrolling sideways

  Scenario: The Settings tab shows the form and the read-only panel side by side on a wide screen  # SET-AC-U-016 · SET-SCR-01 · responsive · SET-FE-22
    Given ada@example.com is using a desktop-sized screen
    When ada@example.com opens the Settings tab
    Then the competitor count card and the read-only panel appear side by side

  Scenario: A keyboard user can reach and use both fields and the save action in order  # SET-AC-U-017 · SET-SCR-01 · accessibility · SET-FE-21
    Given ada@example.com is on the Settings tab using only the keyboard
    When they press Tab
    Then focus moves to the "Maximum competitors" field
    When they press Tab again
    Then focus moves to the "Default competitors" field
    When they press Tab again
    Then focus moves to the "Save settings" button
    When they press Enter on the "Save settings" button
    Then the save starts

  Scenario: Each field has a visible label and its help text is linked to it  # SET-AC-U-018 · SET-SCR-01 · accessibility · SET-FE-21
    Given ada@example.com is on the Settings tab
    Then the "Maximum competitors" field has a visible label
    And its help text is read out with the field
    And the "Default competitors" field has a visible label
    And its help text is read out with the field

  Scenario: An invalid default is announced as invalid and linked to its alert  # SET-AC-U-019 · SET-SCR-01 · accessibility · SET-FE-04
    Given ada@example.com has set the default above the maximum
    Then the "Default competitors" field is announced as invalid
    And the alert message is read out with the field

  Scenario: Focus is visible on the fields and the save action  # SET-AC-U-020 · SET-SCR-01 · accessibility · SET-FE-21
    Given ada@example.com is using the keyboard on the Settings tab
    Then a visible focus ring surrounds whichever field or button has focus

  Scenario: A non-administrator does not see the Settings tab  # SET-AC-U-021 · SET-SCR-01 · SET-FE-20 · SET-BE-10
    Given sam@example.com is an approved user and not an administrator
    When sam@example.com tries to reach the admin workspace
    Then they do not see a "Settings" tab
    And they do not see the "Save settings" button
```

### SET-SCR-02 – Analysis page competitor picker and workspace settings

```gherkin
Feature: Competitor picker layout  # SET-SCR-02 · SET-FE-10 · SET-FE-11

  Scenario: The picker shows the label, the controls, the count, and the range help  # SET-AC-U-022 · SET-SCR-02 · state: ready · SET-FE-10 · SET-FE-13
    Given sam@example.com is on the analysis page
    And the stored maximum is 5 and the stored default is 2
    Then they see a group labelled "Choose competitor count"
    And the group has a field labelled "Competitors" showing 2
    And the group has a "Decrease competitors" control and an "Increase competitors" control
    And the help text under the field reads "Choose from 1 to 5."

  Scenario: The count starts at the stored default  # SET-AC-U-023 · SET-SCR-02 · state: ready · SET-FE-13 · SET-BR-04
    Given the stored default is 3 and the maximum is 5
    When sam@example.com opens the analysis page
    Then the "Competitors" field shows 3

  Scenario: The increase control is disabled at the maximum  # SET-AC-U-024 · SET-SCR-02 · state: at maximum · SET-FE-10 · SET-BR-04
    Given the stored maximum is 5
    And the count is 4
    When sam@example.com presses "Increase competitors"
    Then the "Competitors" field shows 5
    And the "Increase competitors" control is disabled

  Scenario: The decrease control is disabled at one competitor  # SET-AC-U-025 · SET-SCR-02 · state: at minimum · SET-FE-11 · SET-BR-04
    Given the count is 2
    When sam@example.com presses "Decrease competitors"
    Then the "Competitors" field shows 1
    And the "Decrease competitors" control is disabled

  Scenario: A typed number within the range is applied  # SET-AC-U-026 · SET-SCR-02 · state: ready · SET-FE-11
    Given the count is 2 and the maximum is 5
    When sam@example.com types 4 into the "Competitors" field
    Then the "Competitors" field shows 4

  Scenario: A typed number above the maximum is not applied  # SET-AC-U-027 · SET-SCR-02 · state: ready · SET-FE-11 · SET-BR-04
    Given the count is 2 and the maximum is 5
    When sam@example.com types 9 into the "Competitors" field
    Then the "Competitors" field still shows 2

  Scenario: A typed zero or an empty field is not applied  # SET-AC-U-028 · SET-SCR-02 · state: ready · SET-FE-11 · SET-BR-04
    Given the count is 2 and the maximum is 5
    When sam@example.com clears the "Competitors" field
    Then the "Competitors" field shows 2 again
    When sam@example.com types 0 into the "Competitors" field
    Then the "Competitors" field still shows 2

  Scenario: When the maximum is one, both controls are disabled and the count shows one  # SET-AC-U-029 · SET-SCR-02 · state: at minimum and maximum · SET-FE-12 · SET-BR-04
    Given the stored maximum is 1
    When sam@example.com opens the analysis page
    Then the "Competitors" field shows 1
    And the "Decrease competitors" control is disabled
    And the "Increase competitors" control is disabled

  Scenario: The picker and its input are locked while an analysis is being started  # SET-AC-U-030 · SET-SCR-02 · state: submitting · SET-FE-10
    Given sam@example.com has started an analysis
    And the analysis is still being created
    Then the "Competitors" field is disabled
    And the "Decrease competitors" and "Increase competitors" controls are disabled
    And the analysis button reads "Starting analysis…"

  Scenario: The analysis starts with the count chosen in the picker and says so  # SET-AC-U-031 · SET-SCR-02 · state: ready · SET-FE-13 · SET-FE-06
    Given the stored maximum is 5 and the stored default is 2
    And sam@example.com has raised the count to 3
    When sam@example.com enters the website "https://example.com" and presses "Analyze market"
    Then a notice appears with the title "Analysis started"
    And the notice says "We’re gathering evidence for your comparison."
```

```gherkin
Feature: Workspace settings panel and daily research  # SET-SCR-02 · SET-FE-14 · SET-FE-15 · SET-FE-16

  Scenario: The headline states the maximum number of similar tools  # SET-AC-U-032 · SET-SCR-02 · state: ready · SET-FE-14
    Given the stored maximum is 5
    When sam@example.com opens the analysis page
    Then the headline line reads "We’ll find up to 5 similar tools…"

  Scenario: The workspace settings panel shows the maximum, the remaining allowance, and the AI service email  # SET-AC-U-033 · SET-SCR-02 · state: ready · SET-FE-15 · SET-BE-07
    Given the stored maximum is 5
    And sam@example.com has 8 comparisons remaining today
    When sam@example.com opens the analysis page
    Then the "Workspace settings" panel shows "Maximum competitors" with 5
    And it shows "Available today" with 8
    And it shows "AI service attribution" with the AI service email
    And it shows the note "Comparisons summarize publicly available product information, not private customer data."

  Scenario: An administrator sees the allowance as unlimited  # SET-AC-U-034 · SET-SCR-02 · state: ready · SET-FE-15 · SET-FE-16 · SET-BR-07
    Given ada@example.com is on the analysis page as an administrator
    Then the "Workspace settings" panel shows "Available today" with "Unlimited"
    And the daily research panel says "Administrator accounts are exempt from the daily limit."

  Scenario: The daily research panel shows usage against the allowance  # SET-AC-U-035 · SET-SCR-02 · state: ready · SET-FE-16 · SET-BE-13
    Given sam@example.com has used 3 of 10 analyses today
    When sam@example.com opens the analysis page
    Then the daily research panel reads "3 of 10 analyses used today"
    And it reads "7 comparisons remaining today"

  Scenario: The remaining count uses the singular word when one remains  # SET-AC-U-036 · SET-SCR-02 · state: ready · SET-FE-16 · SET-BR-07
    Given sam@example.com has used 9 of 10 analyses today
    When sam@example.com opens the analysis page
    Then the daily research panel reads "1 comparison remaining today"

  Scenario: The analysis button is disabled and a notice appears when no allowance is left  # SET-AC-U-037 · SET-SCR-02 · state: daily limit reached · SET-FE-17 · SET-BR-07
    Given sam@example.com has used 10 of 10 analyses today
    When sam@example.com opens the analysis page
    Then the analysis button is disabled
    And the text "Daily comparison limit reached." appears near the button
    And the daily research panel reads "0 comparisons remaining today"

  Scenario: The page shows a workspace unavailable message with a retry when settings cannot load  # SET-AC-U-038 · SET-SCR-02 · state: settings unavailable · SET-FE-18
    Given the settings cannot be fetched
    When sam@example.com opens the analysis page
    Then they see the title "Workspace unavailable"
    And they see the text "We could not load your workspace settings. Try again shortly."
    And they see a "Retry" button
    When sam@example.com presses "Retry" and the settings load
    Then the analysis form is shown

  Scenario: The page shows placeholder shapes while settings load  # SET-AC-U-039 · SET-SCR-02 · state: loading · SET-FE-18
    Given the settings are still being fetched
    When sam@example.com opens the analysis page
    Then placeholder shapes are shown in place of the analysis form

  Scenario: A recent analysis shows the number of competitors recorded for it  # SET-AC-U-040 · SET-SCR-02 · state: ready · SET-FE-19 · SET-BE-06
    Given sam@example.com has a recent analysis recorded with 5 competitors
    When sam@example.com opens the analysis page
    Then that analysis in the recent list shows "5 competitors"

  Scenario: A recent analysis with no recorded count shows a dash  # SET-AC-U-041 · SET-SCR-02 · state: ready · SET-FE-19
    Given sam@example.com has a recent analysis with no recorded competitor count
    When sam@example.com opens the analysis page
    Then that analysis in the recent list shows "— competitors"

  Scenario: A refused count shows the reason under the website field  # SET-AC-U-042 · SET-SCR-02 · state: submission refused · SET-FE-13 · SET-BE-05 · SET-Q-10
    Given sam@example.com opened the analysis page when the stored maximum was 5
    And ada@example.com has since lowered the maximum to 3
    When sam@example.com enters the website "https://example.com", leaves the count at 4, and presses "Analyze market"
    Then the message "Choose between 1 and 3 competitors." appears under the website field
    And a notice appears with the title "Analysis could not start" and the same message
    And no analysis is started

  Scenario: The analysis page stacks the workspace panel under the form on a phone  # SET-AC-U-043 · SET-SCR-02 · responsive · SET-FE-22
    Given sam@example.com is using a phone-sized screen
    When sam@example.com opens the analysis page
    Then the analysis form is shown first
    And the "Workspace settings" panel appears below it
    And the competitor picker controls are at least 44 pixels square

  Scenario: The picker sits beside the workspace panel on a wide screen  # SET-AC-U-044 · SET-SCR-02 · responsive · SET-FE-22
    Given sam@example.com is using a desktop-sized screen
    When sam@example.com opens the analysis page
    Then the analysis form and the "Workspace settings" panel appear side by side

  Scenario: A keyboard user moves through the picker controls in order  # SET-AC-U-045 · SET-SCR-02 · accessibility · SET-FE-21
    Given sam@example.com is using the keyboard on the analysis page
    When they press Tab until focus reaches the "Decrease competitors" control
    And press Tab again
    Then focus moves to the "Competitors" field
    When they press Tab again
    Then focus moves to the "Increase competitors" control
    And a visible focus ring surrounds the control with focus

  Scenario: The picker's controls have accessible names and the field's help text is linked  # SET-AC-U-046 · SET-SCR-02 · accessibility · SET-FE-21
    Given sam@example.com is on the analysis page
    Then the "Competitors" field has a visible label
    And its help text "Choose from 1 to 5." is read out with it
    And the decrease control is announced as "Decrease competitors"
    And the increase control is announced as "Increase competitors"
```

## Traceability

| Requirement | Screen | Functional AC (in `acceptance-criteria-backend.md`) | UI AC |
|---|---|---|---|
| SET-FE-01 | SET-SCR-01 | SET-AC-F-009 | SET-AC-U-001, SET-AC-U-012, SET-AC-U-013 |
| SET-FE-02 | SET-SCR-01 | SET-AC-F-045 | SET-AC-U-002 |
| SET-FE-03 | SET-SCR-01 | – | SET-AC-U-003, SET-AC-U-014 |
| SET-FE-04 | SET-SCR-01 | SET-AC-F-020 | SET-AC-U-005, SET-AC-U-006, SET-AC-U-019 |
| SET-FE-05 | SET-SCR-01 | – | SET-AC-U-004, SET-AC-U-005, SET-AC-U-006, SET-AC-U-009 |
| SET-FE-06 | SET-SCR-01, SET-SCR-02 | SET-AC-F-011 | SET-AC-U-007, SET-AC-U-031 |
| SET-FE-07 | SET-SCR-01 | SET-AC-F-016 | SET-AC-U-008 |
| SET-FE-08 | SET-SCR-01 | SET-AC-F-009 | SET-AC-U-010, SET-AC-U-011 |
| SET-FE-09 | SET-SCR-01 | – | SET-AC-U-009 |
| SET-FE-10 | SET-SCR-02 | SET-AC-F-025 | SET-AC-U-022, SET-AC-U-024, SET-AC-U-030 |
| SET-FE-11 | SET-SCR-02 | SET-AC-F-026 | SET-AC-U-025, SET-AC-U-026, SET-AC-U-027, SET-AC-U-028 |
| SET-FE-12 | SET-SCR-02 | – | SET-AC-U-029 |
| SET-FE-13 | SET-SCR-02 | SET-AC-F-025, SET-AC-F-033 | SET-AC-U-022, SET-AC-U-023, SET-AC-U-031, SET-AC-U-042 |
| SET-FE-14 | SET-SCR-02 | – | SET-AC-U-032 |
| SET-FE-15 | SET-SCR-02 | SET-AC-F-003 | SET-AC-U-033, SET-AC-U-034 |
| SET-FE-16 | SET-SCR-02 | SET-AC-F-004 | SET-AC-U-034, SET-AC-U-035, SET-AC-U-036 |
| SET-FE-17 | SET-SCR-02 | SET-AC-F-043 | SET-AC-U-037 |
| SET-FE-18 | SET-SCR-02 | SET-AC-F-050 | SET-AC-U-038, SET-AC-U-039 |
| SET-FE-19 | SET-SCR-02 | SET-AC-F-032 | SET-AC-U-040, SET-AC-U-041 |
| SET-FE-20 | SET-SCR-01 | SET-AC-F-010, SET-AC-F-022 | SET-AC-U-021 |
| SET-FE-21 | SET-SCR-01, SET-SCR-02 | – | SET-AC-U-017, SET-AC-U-018, SET-AC-U-020, SET-AC-U-045, SET-AC-U-046 |
| SET-FE-22 | SET-SCR-01, SET-SCR-02 | – | SET-AC-U-015, SET-AC-U-016, SET-AC-U-043, SET-AC-U-044 |

### Gaps

- SET-FE-21 and SET-FE-22 are checked only through UI AC; they have no functional counterpart.
- SET-FE-15 shows the AI service email, which comes from configuration. The criterion does not fix the email text.
- The server's specific validation message is not shown on the admin screen (SET-FE-07, SET-Q-09). SET-AC-U-008 covers the generic message the screen does show.
- SET-Q-09, SET-Q-10 and SET-Q-11 are not decided by any scenario. SET-AC-U-042 records the current placement only and does not treat it as agreed behaviour.
- Every frontend requirement has at least one UI AC (checked against the table above).
