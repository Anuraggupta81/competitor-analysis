# Report export (as built) – Acceptance Criteria (Frontend)

Status: AS-BUILT. Each scenario describes what the current screens show. Scenario IDs are stable. Requirement IDs (RPT-FE) refer to `requirements-frontend.md`; RPT-BE and RPT-BR IDs refer to `requirements-backend.md`. Screens are named by page, because this package has no mockups (no SCR IDs).

Sample data: comparison 71 for the subject "Acme Analytics", finished, with two competitors. The owner is "sam@example.com". The administrator is "admin@example.com". Downloaded files are named "competitor-lens-comparison-71.pdf" or ".csv".

## Section B – UI AC

```gherkin
Feature: Dashboard export buttons – layout and content  # Dashboard comparison result · RPT-FE-01 · RPT-FE-09

  Scenario: Result header shows the two export buttons beside the comparison title  # RPT-AC-U-001 · RPT-FE-01
    Given "sam@example.com" has opened the finished comparison 71 on the dashboard
    Then the result heading "Acme Analytics, in context." is shown
    And beside it are two buttons labelled "Export PDF" and "Export CSV"
    And each button has a download symbol before its label

  Scenario: Export PDF button comes before Export CSV  # RPT-AC-U-002 · RPT-FE-01
    Given "sam@example.com" has opened the finished comparison 71 on the dashboard
    Then the "Export PDF" button is shown first, to the left of the "Export CSV" button

  Scenario: On a phone-width screen the export buttons sit below the heading  # RPT-AC-U-003 · RPT-FE-09
    Given "sam@example.com" opens the finished comparison 71 on a phone-width screen
    Then the heading "Acme Analytics, in context." is shown first
    And the "Export PDF" and "Export CSV" buttons appear below it
    And both buttons are visible on the screen

Feature: Dashboard export buttons – enabled and disabled states  # Dashboard comparison result · RPT-FE-02

  Scenario: Both export buttons are enabled for a finished comparison  # RPT-AC-U-004 · RPT-FE-02
    Given "sam@example.com" has opened the finished comparison 71
    Then the "Export PDF" button is enabled
    And the "Export CSV" button is enabled

  Scenario: Both export buttons are disabled while a comparison is still running  # RPT-AC-U-005 · RPT-FE-02
    Given "sam@example.com" has opened comparison 72, which is still running
    Then the "Export PDF" button is disabled
    And the "Export CSV" button is disabled
    And no message explains why the buttons are unavailable

  Scenario: Both export buttons are disabled for a comparison that failed  # RPT-AC-U-006 · RPT-FE-02
    Given "sam@example.com" has opened comparison 73, which failed
    Then the "Export PDF" button is disabled
    And the "Export CSV" button is disabled

Feature: Dashboard export buttons – preparing a download  # Dashboard comparison result · RPT-FE-03

  Scenario: Export PDF shows "Preparing PDF…" while the file is prepared  # RPT-AC-U-007 · RPT-FE-03
    Given "sam@example.com" has opened the finished comparison 71
    When they select "Export PDF"
    Then the button reads "Preparing PDF…" while the file is being prepared
    And the "Export CSV" button is disabled at the same time

  Scenario: Export CSV shows "Preparing CSV…" while the file is prepared  # RPT-AC-U-008 · RPT-FE-03
    Given "sam@example.com" has opened the finished comparison 71
    When they select "Export CSV"
    Then the button reads "Preparing CSV…" while the file is being prepared
    And the "Export PDF" button is disabled at the same time

  Scenario: Export buttons return to their normal labels after the download finishes  # RPT-AC-U-009 · RPT-FE-03
    Given "sam@example.com" has selected "Export PDF" and the file has been delivered
    Then the button reads "Export PDF" again
    And both export buttons are enabled again

Feature: Dashboard export – successful download  # Dashboard comparison result · RPT-FE-04 · RPT-BE-09

  Scenario: Successful PDF export saves the file with the comparison number in its name  # RPT-AC-U-010 · RPT-FE-04 · RPT-BR-09
    Given "sam@example.com" has opened the finished comparison 71
    When they select "Export PDF"
    Then the browser saves a file named "competitor-lens-comparison-71.pdf"
    And no message confirms the download on the page

  Scenario: Successful CSV export saves the file with the comparison number in its name  # RPT-AC-U-011 · RPT-FE-04 · RPT-BR-09
    Given "sam@example.com" has opened the finished comparison 71
    When they select "Export CSV"
    Then the browser saves a file named "competitor-lens-comparison-71.csv"

Feature: Dashboard export – failed download  # Dashboard comparison result · RPT-FE-05

  Scenario: Failed download shows the server's reason in a "Report download failed" notice  # RPT-AC-U-012 · RPT-FE-05 · RPT-BE-08
    Given "sam@example.com" has opened comparison 74, which is finished but has no comparison data
    When they select "Export PDF"
    Then a notice titled "Report download failed" appears
    And the notice reads "The completed comparison is missing report data."
    And no file is saved

  Scenario: Failed download with an unreadable reply shows the general message  # RPT-AC-U-013 · RPT-FE-05
    Given "sam@example.com" has opened the finished comparison 71
    And the server's reply to the download request is not a readable message
    When they select "Export CSV"
    Then a notice titled "Report download failed" appears
    And the notice reads "The report could not be downloaded."

  Scenario: Download that cannot reach the server shows the browser's error text  # RPT-AC-U-014 · RPT-FE-05
    Given "sam@example.com" has opened the finished comparison 71
    And the connection to the server is lost
    When they select "Export PDF"
    Then a notice titled "Report download failed" appears
    And the notice shows the error text reported by the browser
    And both export buttons return to their normal labels

Feature: Administrator comparison detail – export buttons  # Admin comparison detail dialog · RPT-FE-06

  Scenario: Detail dialog shows "PDF" and "CSV" buttons for a finished comparison  # RPT-AC-U-015 · RPT-FE-06
    Given "admin@example.com" has opened the detail of finished comparison 71 from All comparisons
    Then the dialog header shows a button labelled "PDF"
    And the dialog header shows a button labelled "CSV"

  Scenario: Export buttons are hidden while the comparison detail is still loading  # RPT-AC-U-016 · RPT-FE-06
    Given "admin@example.com" has opened the detail of comparison 71
    And the detail has not yet loaded
    Then the dialog header shows no "PDF" or "CSV" button

  Scenario: Export buttons are hidden for a comparison that is still running  # RPT-AC-U-017 · RPT-FE-06
    Given "admin@example.com" has opened the detail of comparison 72, which is still running
    Then the dialog header shows no "PDF" or "CSV" button

  Scenario: Administrator's clicked button reads "Preparing…" and both buttons are disabled  # RPT-AC-U-018 · RPT-FE-06
    Given "admin@example.com" has opened the detail of finished comparison 71
    When they select "PDF"
    Then the "PDF" button reads "Preparing…" while the file is being prepared
    And the "CSV" button is disabled at the same time

  Scenario: Administrator's successful download saves the file with the comparison number in its name  # RPT-AC-U-019 · RPT-FE-04 · RPT-BR-09
    Given "admin@example.com" has opened the detail of finished comparison 71
    When they select "CSV"
    Then the browser saves a file named "competitor-lens-comparison-71.csv"
    And the "CSV" button reads "CSV" again once the file is delivered

  Scenario: Administrator's failed download shows the "Report download failed" notice  # RPT-AC-U-020 · RPT-FE-07 · RPT-BE-08
    Given "admin@example.com" has opened the detail of comparison 75, which is finished but has no SWOT data
    When they select "CSV"
    Then a notice titled "Report download failed" appears
    And the notice reads "The completed comparison is missing report data."
    And no file is saved

Feature: Administrator comparison detail – read-only record and closing  # Admin comparison detail dialog · RPT-FE-08

  Scenario: Detail dialog is labelled as a read-only record  # RPT-AC-U-021 · RPT-FE-08
    Given "admin@example.com" has opened the detail of comparison 71
    Then the dialog header reads "Read-only record · #71"
    And the title below it reads "Comparison detail"

  Scenario: Close control closes the detail dialog  # RPT-AC-U-022 · RPT-FE-08
    Given "admin@example.com" has opened the detail of comparison 71
    When they select the close control labelled "Close comparison detail"
    Then the detail dialog closes
    And the All comparisons list is shown again

  Scenario: Clicking outside the dialog closes it  # RPT-AC-U-023 · RPT-FE-08
    Given "admin@example.com" has opened the detail of comparison 71
    When they click the dark area outside the dialog
    Then the detail dialog closes

  Scenario: Clicking inside the dialog does not close it  # RPT-AC-U-024 · RPT-FE-08
    Given "admin@example.com" has opened the detail of comparison 71
    When they click the "Comparison detail" heading
    Then the detail dialog stays open

Feature: Export controls – keyboard and screen reader basics  # RPT-FE-08 · RPT-FE-10

  Scenario: Keyboard user reaches the dashboard export buttons in order  # RPT-AC-U-025 · RPT-FE-10
    Given "sam@example.com" is using only the keyboard on the finished comparison 71
    When they move through the page with the Tab key to the result heading's buttons
    Then "Export PDF" receives focus before "Export CSV"

  Scenario: Keyboard user starts a PDF export with Enter  # RPT-AC-U-026 · RPT-FE-10 · RPT-FE-03
    Given "sam@example.com" has focus on the "Export PDF" button for the finished comparison 71
    When they press Enter
    Then the button reads "Preparing PDF…"

  Scenario: Keyboard user starts a CSV export with Space  # RPT-AC-U-027 · RPT-FE-10 · RPT-FE-03
    Given "sam@example.com" has focus on the "Export CSV" button for the finished comparison 71
    When they press Space
    Then the button reads "Preparing CSV…"

  Scenario: Screen reader announces the administrator detail as a dialog named "Comparison detail"  # RPT-AC-U-028 · RPT-FE-08
    Given "admin@example.com" has opened the detail of comparison 71
    Then a screen reader announces the detail as a dialog
    And the dialog is named "Comparison detail"

  Scenario: Keyboard user reaches the administrator export buttons and close control in order  # RPT-AC-U-029 · RPT-FE-10 · RPT-FE-06 · RPT-FE-08
    Given "admin@example.com" is using only the keyboard on the finished comparison 71 in the detail dialog
    When they move through the dialog header with the Tab key
    Then "PDF" receives focus, then "CSV", then "Close comparison detail"

  Scenario: Keyboard user closes the administrator detail with the close control  # RPT-AC-U-030 · RPT-FE-08 · RPT-FE-10
    Given "admin@example.com" has focus on the "Close comparison detail" control
    When they press Enter
    Then the detail dialog closes
```

## Traceability

| Requirement | UI AC |
|---|---|
| RPT-FE-01 | RPT-AC-U-001, RPT-AC-U-002 |
| RPT-FE-02 | RPT-AC-U-004, RPT-AC-U-005, RPT-AC-U-006 |
| RPT-FE-03 | RPT-AC-U-007, RPT-AC-U-008, RPT-AC-U-009, RPT-AC-U-026, RPT-AC-U-027 |
| RPT-FE-04 | RPT-AC-U-010, RPT-AC-U-011, RPT-AC-U-019 |
| RPT-FE-05 | RPT-AC-U-012, RPT-AC-U-013, RPT-AC-U-014 |
| RPT-FE-06 | RPT-AC-U-015, RPT-AC-U-016, RPT-AC-U-017, RPT-AC-U-018, RPT-AC-U-029 |
| RPT-FE-07 | RPT-AC-U-020 |
| RPT-FE-08 | RPT-AC-U-021, RPT-AC-U-022, RPT-AC-U-023, RPT-AC-U-024, RPT-AC-U-028, RPT-AC-U-030 |
| RPT-FE-09 | RPT-AC-U-003 |
| RPT-FE-10 | RPT-AC-U-025, RPT-AC-U-026, RPT-AC-U-027, RPT-AC-U-029, RPT-AC-U-030 |

## Gaps

- The focus outline on the export buttons (Q-02 in `requirements-frontend.md`) has no scenario, because the source sets no explicit focus style and the expected style is not decided.
- Escape closing the administrator dialog (Q-01) has no scenario, because no Escape handling was found in the source.
- Screen reader announcements of the "Preparing" label and of the notice (Q-04) have no scenario, for the same reason.
- Q-03 (browser error text) is covered as built by RPT-AC-U-014. If the team changes the wording, that scenario changes.
- Q-06 (admin buttons hidden rather than disabled) is covered as built by RPT-AC-U-016 and RPT-AC-U-017.
