# Admin oversight (ADM) – Frontend Acceptance Criteria (as built)

Source requirements: `requirements-frontend.md` (ADM-FE-xx). No mockups were produced for this as-built package, so scenarios refer to the admin workspace sections by name and to ADM-FE IDs instead of SCR IDs.

## Section B – UI AC

```gherkin
Feature: Admin workspace sections and tab navigation  # ADM-FE-01 · ADM-FE-02

  Scenario: Admin sees the workspace title and the five section tabs in order  # ADM-AC-U-001 · ADM-FE-01
    Given an approved administrator opens the admin workspace
    Then they see the title "Workspace oversight"
    And the section tabs read "Users", "All comparisons", "AI activity", "Vendor access" and "Settings", in that order
    And the "Users" tab is marked as the current section

  Scenario: Choosing a section marks it as current  # ADM-AC-U-002 · ADM-FE-01
    Given the administrator is on the "Users" section
    When they choose "AI activity"
    Then the "AI activity" tab is marked as the current section
    And the "Users" tab is no longer marked as current

  Scenario: Choosing a section returns to its first page  # ADM-AC-U-003 · ADM-FE-02
    Given the administrator is on page 2 of the "AI activity" ledger
    When they choose "All comparisons"
    Then the "All comparisons" list shows its first page

Feature: All comparisons layout and content  # ADM-FE-03 · ADM-FE-04

  Scenario: All comparisons section shows its heading, note and table columns  # ADM-AC-U-010 · ADM-FE-03
    Given the administrator opens the "All comparisons" section with at least one comparison
    Then they see the heading "All comparisons"
    And they see the note "Read-only records across every approved workspace member."
    And the table columns read "Input", "Owner", "Type", "Provider", "Status" and "Created", followed by a column with no heading

  Scenario: Long input values are cut short with the full text on hover  # ADM-AC-U-011 · ADM-FE-04
    Given a comparison whose input value is a 300-character web address
    When the administrator opens the "All comparisons" section
    Then the input value is shown on one line and cut short
    And hovering over it shows the full web address
    And below it they see the record number, such as "#42"

  Scenario: Search field has a label and a hint  # ADM-AC-U-012 · ADM-FE-05
    Given the administrator opens the "All comparisons" section
    Then they see a search field labelled "Search comparisons"
    And it shows the placeholder "Filter by company or input…"

  Scenario: Typing in search narrows the list and returns to the first page  # ADM-AC-U-013 · ADM-FE-05
    Given the administrator is on page 2 of the "All comparisons" list
    When they type "acme" into the search field
    Then only comparisons matching "acme" are listed
    And the list shows page 1

  Scenario: Spaces alone in search show the full list  # ADM-AC-U-014 · ADM-FE-05
    Given the "All comparisons" list holds 12 comparisons
    When the administrator types three spaces into the search field
    Then the list still holds 12 comparisons

  Scenario: Member filter lists "All members" and then each member  # ADM-AC-U-015 · ADM-FE-06
    Given the members Ana, Ben and Cara are approved
    When the administrator opens the member filter labelled "Filter comparisons by user"
    Then the first option reads "All members"
    And the options Ana, Ben and Cara follow

  Scenario: Choosing a member shows only that member's comparisons  # ADM-AC-U-016 · ADM-FE-06
    Given Ana has 2 comparisons and Ben has 1
    When the administrator chooses "Ana" in the member filter
    Then the list shows 2 comparisons, both owned by Ana
    And the paging footer reads "1–2 of 2"

  Scenario: Status pills use green for done, red for failed and amber for running  # ADM-AC-U-017 · ADM-FE-07
    Given the list holds one comparison with status "done", one with "failed" and one with "running"
    When the administrator opens the "All comparisons" section
    Then the "done" pill is shown in green
    And the "failed" pill is shown in red
    And the "running" pill is shown in amber

  Scenario: Inspect button opens the detail for that row  # ADM-AC-U-018 · ADM-FE-08
    Given the list shows comparison #42 of "acme.example" owned by Ana
    When the administrator chooses "Inspect" on that row
    Then the comparison detail dialog opens for comparison #42

Feature: All comparisons paging footer  # ADM-FE-09

  Scenario: First page shows the range and the page count  # ADM-AC-U-020 · ADM-FE-09 · state: success
    Given the "All comparisons" list holds 45 comparisons
    When the administrator opens the section
    Then the paging footer reads "1–20 of 45"
    And it reads "Page 1 / 3"
    And "Previous" is disabled
    And "Next" is enabled

  Scenario: Last page shows the final range and disables Next  # ADM-AC-U-021 · ADM-FE-09
    Given the "All comparisons" list holds 45 comparisons
    When the administrator chooses "Next" twice
    Then the paging footer reads "41–45 of 45"
    And it reads "Page 3 / 3"
    And "Next" is disabled

  Scenario: Previous returns to the earlier page  # ADM-AC-U-022 · ADM-FE-09
    Given the administrator is on page 2 of the "All comparisons" list
    When they choose "Previous"
    Then the paging footer reads "1–20 of 45"

Feature: All comparisons states  # ADM-FE-22 · ADM-FE-23

  Scenario: Loading shows placeholder rows while comparisons are fetched  # ADM-AC-U-030 · ADM-FE-22 · state: loading
    Given the administrator opens the "All comparisons" section
    While the list is being fetched
    Then placeholder rows are shown in place of the table
    And no pager is shown

  Scenario: Empty list explains that no comparisons match  # ADM-AC-U-031 · ADM-FE-22 · state: empty
    Given no comparison matches the current search and member filter
    Then the panel title reads "No comparisons match"
    And the panel text reads "Try a different member or search term. Comparisons will appear here as they are created."
    And no table or paging footer is shown

  Scenario: Failed load shows an error with a retry control  # ADM-AC-U-032 · ADM-FE-22 · ADM-FE-23 · state: error
    Given the comparison list cannot be loaded
    Then the panel title reads "Comparisons unavailable"
    And the panel text reads "The audit view could not load. Check your connection and retry."
    And a retry control is shown

  Scenario: Retry reloads the list and shows it when the load succeeds  # ADM-AC-U-033 · ADM-FE-23 · state: success
    Given the "All comparisons" list shows the error state
    When the administrator chooses the retry control
    And the connection is restored
    Then the list is loaded and shown in place of the error

Feature: Comparison detail dialog layout and content  # ADM-FE-10 · ADM-FE-11 · ADM-FE-14

  Scenario: Detail dialog shows the read-only label, the number and the title  # ADM-AC-U-040 · ADM-FE-10
    Given the administrator has opened comparison #42
    Then the dialog shows "Read-only record · #42" above the title "Comparison detail"
    And a close control labelled "Close comparison detail" is shown

  Scenario: Detail dialog lists the processing fields  # ADM-AC-U-041 · ADM-FE-11
    Given comparison #42 was processed by the account "processor@example.com" on 2 December 2026 at 10:15 and has progress step 4
    Then the dialog lists Owner, Input type, Provider, Status, Created, Processed by, Processed at and Progress step
    And Processed by shows the processing email
    And Progress step shows "4"

  Scenario: Missing processing fields show as not recorded  # ADM-AC-U-042 · ADM-FE-11
    Given comparison #43 has no provider and was never processed
    Then the dialog shows "Not recorded" for Provider
    And it shows "Not recorded" for Processed by
    And it shows "Not recorded" for Processed at

  Scenario: Summary and error sections appear only when recorded  # ADM-AC-U-043 · ADM-FE-11
    Given comparison #43 has no summary and a recorded execution error "Vendor website could not be read."
    Then the dialog does not show a Summary section
    And it shows an "Execution error" section with the text "Vendor website could not be read."

  Scenario: Competitors, Comparison and SWOT blocks show data or "No data recorded"  # ADM-AC-U-044 · ADM-FE-11
    Given comparison #42 has competitor and comparison data but no SWOT analysis
    Then the Competitors and Comparison blocks show their data
    And the SWOT block shows "No data recorded"

  Scenario: Dialog footer states that inspection is read-only  # ADM-AC-U-045 · ADM-FE-14
    Given the detail dialog is open
    Then the footer reads "Admin inspection is read-only. No controls can modify or delete comparison records."

  Scenario: Detail dialog closes from the close control  # ADM-AC-U-046 · ADM-FE-10
    Given the detail dialog is open
    When the administrator chooses "Close comparison detail"
    Then the dialog closes and the list is shown again

  Scenario: Clicking the dark area outside the dialog closes it  # ADM-AC-U-047 · ADM-FE-10
    Given the detail dialog is open
    When the administrator clicks the dark area outside the dialog
    Then the dialog closes

  Scenario: Clicking inside the dialog does not close it  # ADM-AC-U-048 · ADM-FE-10
    Given the detail dialog is open
    When the administrator clicks the dialog's heading area
    Then the dialog stays open

  Scenario: Detail shows a loading state while the record is fetched  # ADM-AC-U-049 · ADM-FE-22 · state: loading
    Given the administrator chooses "Inspect" on a row
    While the record is being fetched
    Then three placeholder rows are shown inside the dialog

  Scenario: Detail shows an error with a retry control when the record cannot be loaded  # ADM-AC-U-050 · ADM-FE-22 · ADM-FE-23 · state: error
    Given comparison #42 cannot be loaded
    Then the dialog shows the title "Detail unavailable"
    And the text "This record could not be loaded. Try again."
    And a retry control is shown

Feature: Report downloads in the detail dialog  # ADM-FE-12 · ADM-FE-13 · ADM-BR-02 (back-end report rule)

  Scenario: Download buttons appear for a completed comparison  # ADM-AC-U-060 · ADM-FE-12 · state: success
    Given comparison #42 has status "done"
    When the administrator opens its detail
    Then the buttons "PDF" and "CSV" are shown in the dialog header

  Scenario: Download buttons are hidden for a running comparison  # ADM-AC-U-061 · ADM-FE-12 · state: disabled
    Given comparison #44 has status "running"
    When the administrator opens its detail
    Then no "PDF" or "CSV" button is shown

  Scenario: Download buttons are hidden for a failed comparison  # ADM-AC-U-062 · ADM-FE-12
    Given comparison #45 has status "failed"
    When the administrator opens its detail
    Then no "PDF" or "CSV" button is shown

  Scenario: Both download buttons are disabled while a PDF is being prepared  # ADM-AC-U-063 · ADM-FE-12 · state: disabled
    Given comparison #42 has status "done"
    When the administrator chooses "PDF"
    Then the "PDF" button reads "Preparing…"
    And the "CSV" button is disabled
    And the "PDF" button is disabled

  Scenario: Successful PDF download saves a file named for the comparison  # ADM-AC-U-064 · ADM-FE-12 · state: success
    Given comparison #42 has status "done"
    When the administrator chooses "PDF" and the report is ready
    Then a file named "competitor-lens-comparison-42.pdf" is saved
    And no error message is shown

  Scenario: Successful CSV download saves a file named for the comparison  # ADM-AC-U-065 · ADM-FE-12 · state: success
    Given comparison #42 has status "done"
    When the administrator chooses "CSV" and the report is ready
    Then a file named "competitor-lens-comparison-42.csv" is saved

  Scenario: Failed download shows the server's message  # ADM-AC-U-066 · ADM-FE-13 · state: error
    Given comparison #42 has status "done"
    When the administrator chooses "CSV" and the server refuses the download with the message "Administrator access required."
    Then a message titled "Report download failed" appears with the text "Administrator access required."

  Scenario: Failed download with no readable message shows the general text  # ADM-AC-U-067 · ADM-FE-13 · state: error
    Given comparison #42 has status "done"
    When the administrator chooses "PDF" and the download fails without a readable message
    Then a message titled "Report download failed" appears with the text "The report could not be downloaded."

Feature: AI activity ledger layout and content  # ADM-FE-15 · ADM-FE-16 · ADM-FE-17

  Scenario: Ledger shows its heading, note and read-only marker  # ADM-AC-U-070 · ADM-FE-15
    Given the administrator opens the "AI activity" section
    Then they see the heading "AI activity ledger"
    And the note "Auditable records of automated work, attribution, and execution metadata."
    And the marker "Read-only · newest first"

  Scenario: Ledger columns are in the agreed order  # ADM-AC-U-071 · ADM-FE-16
    Given the "AI activity" section holds at least one record
    Then the columns read "Actor email", "User acted for", "Action", "Provider / model", "Tokens", "Pages read", "Duration", "Result" and "Time"

  Scenario: Record shows readable action name, token totals, page counts and duration  # ADM-AC-U-072 · ADM-FE-16
    Given an AI record for Ana with action "find competitors", 1,200 input tokens and 300 output tokens, 4 pages fetched and 1 failed, taking 2.5 seconds
    Then the action reads "find competitors"
    And the tokens read "1200 in / 300 out" with "1500 total" below
    And the pages read "4 fetched / 1 failed"
    And the duration reads "2.50s"

  Scenario: Record with missing details shows dashes and "Model not recorded"  # ADM-AC-U-073 · ADM-FE-16
    Given an AI record with no provider, no model and no token counts
    Then the provider shows "—"
    And the model line shows "Model not recorded"
    And the tokens show "— in / — out"

  Scenario: Successful record shows a green Success pill  # ADM-AC-U-074 · ADM-FE-17
    Given an AI record that succeeded
    Then its result shows the "Success" pill in green

  Scenario: Failed record shows a red Failed pill and the error text beneath  # ADM-AC-U-075 · ADM-FE-17
    Given an AI record that failed with the error "Provider request timed out after 90 seconds."
    Then its result shows the "Failed" pill in red
    And the error text appears beneath it
    And hovering over the error text shows the full message

  Scenario: Ledger pages 20 records at a time  # ADM-AC-U-076 · ADM-FE-09 · ADM-FE-15
    Given the ledger holds 21 records
    When the administrator opens the "AI activity" section
    Then the paging footer reads "1–20 of 21"
    And "Next" is enabled
    When the administrator chooses "Next"
    Then the paging footer reads "21–21 of 21"
    And "Next" is disabled

  Scenario: Ledger shows a loading state while records are fetched  # ADM-AC-U-077 · ADM-FE-22 · state: loading
    Given the administrator opens the "AI activity" section
    While the ledger is being fetched
    Then placeholder rows are shown in place of the table

  Scenario: Empty ledger explains that no activity is recorded  # ADM-AC-U-078 · ADM-FE-22 · state: empty
    Given the ledger holds no records
    Then the panel title reads "No AI activity recorded"
    And the panel text reads "Auditable AI work will appear here when workspace activity is recorded."

  Scenario: Failed ledger load shows an error with a retry control  # ADM-AC-U-079 · ADM-FE-22 · ADM-FE-23 · state: error
    Given the ledger cannot be loaded
    Then the panel title reads "AI activity unavailable"
    And the panel text reads "The audit ledger could not load. Check your connection and retry."
    And a retry control is shown

Feature: Vendor access section layout and content  # ADM-FE-18 · ADM-FE-20 · ADM-FE-21

  Scenario: Vendor access section shows its heading, note and period selector  # ADM-AC-U-090 · ADM-FE-18
    Given the administrator opens the "Vendor access" section
    Then they see the heading "Repeated vendor access failures"
    And the note "Vendor sites ranked by the number of comparisons where their pages could not be fully read."
    And a "Time period" selector labelled "Filter vendor failures by period" is shown

  Scenario: Period selector offers four periods and starts on All time  # ADM-AC-U-091 · ADM-FE-18
    Given the administrator opens the "Vendor access" section
    When they open the period selector
    Then the options read "All time", "Last 7 days", "Last 30 days" and "Last 90 days"
    And "All time" is selected

  Scenario: Choosing Last 30 days reloads the ranking and updates the summary line  # ADM-AC-U-092 · ADM-FE-18 · ADM-FE-21
    Given the vendor ranking shows 3 vendor sites for all time
    When the administrator chooses "Last 30 days"
    Then the ranking is reloaded for the last 30 days
    And the summary line ends with "last 30 days"

  Scenario: Elevated alert appears as an alert with the recent count  # ADM-AC-U-093 · ADM-FE-19 · ADM-FE-25 · state: elevated
    Given 5 vendor-failure records were recorded in the last 24 hours
    When the administrator opens the "Vendor access" section
    Then a banner titled "Vendor access failures are elevated" appears in the red tone
    And it reads "5 vendor-failure scrape audit records in the last 24 hours. Alert threshold: 5 or more."
    And the banner is announced as an alert

  Scenario: Below-threshold banner reads as a status  # ADM-AC-U-094 · ADM-FE-19 · ADM-FE-25
    Given 4 vendor-failure records were recorded in the last 24 hours
    When the administrator opens the "Vendor access" section
    Then a neutral banner titled "Vendor access failures are below the alert threshold" appears
    And the banner is announced as a status message, not an alert

  Scenario: Alert banner is hidden while the summary is loading  # ADM-AC-U-095 · ADM-FE-19 · ADM-FE-22 · state: loading
    Given the vendor summary is still being fetched
    Then no alert banner is shown
    And placeholder rows are shown in place of the table

  Scenario: Vendor table shows site, count, reason and time  # ADM-AC-U-096 · ADM-FE-20
    Given "Acme Parts" at "https://acme.example" affected 1 comparison, with the latest reason "page timed out" on 4 December 2026 at 09:30
    Then the table columns read "Vendor site", "Affected comparisons", "Latest failure reason" and "Latest failure"
    And the vendor name "Acme Parts" is shown in bold above the site address
    And the count reads "1 comparison"
    And the reason reads "page timed out"
    And the time reads "4 Dec 2026 · 09:30"

  Scenario: Count pill uses plural wording for more than one comparison  # ADM-AC-U-097 · ADM-FE-20
    Given "Acme Parts" affected 3 comparisons
    Then its count reads "3 comparisons"

  Scenario: Site address opens in a new tab  # ADM-AC-U-098 · ADM-FE-20
    Given "Acme Parts" at "https://acme.example" is listed
    When the administrator chooses the site address
    Then the site opens in a new browser tab

  Scenario: Summary line gives the total and the period  # ADM-AC-U-099 · ADM-FE-21
    Given 3 vendor sites have recorded read failures for all time
    Then the summary line reads "3 vendor sites with recorded read failures · all time"

  Scenario: Empty vendor summary explains that no failures are recorded  # ADM-AC-U-100 · ADM-FE-22 · state: empty
    Given no vendor read failures are recorded
    Then the panel title reads "No vendor read failures recorded"
    And the panel text reads "Sites with unavailable pages will appear here when scrape audit records capture a failure."

  Scenario: Failed vendor summary shows an error with a retry control  # ADM-AC-U-101 · ADM-FE-22 · ADM-FE-23 · state: error
    Given the vendor summary cannot be loaded
    Then the panel title reads "Vendor failure summary unavailable"
    And the panel text reads "The scrape audit summary could not load. Check your connection and retry."
    And a retry control is shown

Feature: Responsive layout  # ADM-FE-24

  Scenario: Phone width keeps all five section tabs reachable  # ADM-AC-U-110 · ADM-FE-24 · state: responsive
    Given the admin workspace is open at phone width (about 375 pixels)
    Then the section tabs scroll sideways
    And the "Vendor access" and "Settings" tabs can be reached by scrolling

  Scenario: Phone width stacks the search and member filter  # ADM-AC-U-111 · ADM-FE-24 · state: responsive
    Given the "All comparisons" section is open at phone width
    Then the search field and the member filter are stacked one above the other
    And both remain fully visible

  Scenario: Phone width scrolls a wide table inside its own area  # ADM-AC-U-112 · ADM-FE-24 · state: responsive
    Given the "AI activity" section is open at phone width with records
    Then the table scrolls sideways inside its own area
    And the rest of the page does not scroll sideways

  Scenario: Desktop width shows the comparison and vendor tables without sideways scrolling  # ADM-AC-U-113 · ADM-FE-24 · state: responsive
    Given the admin workspace is open at desktop width (about 1280 pixels)
    When the administrator opens "All comparisons" and then "Vendor access"
    Then each table fits the page width without a sideways scroll

  Scenario: Desktop width may scroll the AI activity table sideways  # ADM-AC-U-114 · ADM-FE-24 · state: responsive
    Given the admin workspace is open at desktop width (about 1280 pixels)
    When the administrator opens "AI activity"
    Then the table may need a sideways scroll inside its own area to show every column

  Scenario: Detail dialog fits a phone screen and scrolls its content  # ADM-AC-U-115 · ADM-FE-10 · state: responsive
    Given the detail dialog is open at phone width
    Then the dialog fills most of the screen
    And its content can be scrolled within the dialog

Feature: Keyboard and accessibility  # ADM-FE-25

  Scenario: Every section tab can be reached and chosen by keyboard  # ADM-AC-U-120 · ADM-FE-25
    Given the administrator is using only the keyboard on the admin workspace
    When they move through the section tabs and press the key to choose one
    Then the chosen section opens
    And the tab bar is labelled "Admin sections"

  Scenario: Search, member filter and period selector have accessible names  # ADM-AC-U-121 · ADM-FE-25
    Given the administrator is on the relevant sections
    Then the search field is announced as "Search comparisons"
    And the member filter is announced as "Filter comparisons by user"
    And the period selector is announced as "Filter vendor failures by period"

  Scenario: Inspect buttons can be reached and chosen by keyboard  # ADM-AC-U-122 · ADM-FE-25 · ADM-FE-08
    Given the "All comparisons" list has rows
    When the administrator moves through the rows by keyboard and chooses "Inspect"
    Then the detail dialog opens

  Scenario: Detail dialog is announced as a dialog with its title  # ADM-AC-U-123 · ADM-FE-25 · ADM-FE-10
    Given the detail dialog opens
    Then it is announced as a dialog titled "Comparison detail"
    And the close control is announced as "Close comparison detail"

  Scenario: Paging buttons say what they do and when they are unavailable  # ADM-AC-U-124 · ADM-FE-25 · ADM-FE-09
    Given the administrator is on the first page of a list
    Then "Previous" is announced as unavailable
    And "Next" is announced as available
```

## Traceability

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| ADM-BE-01 to ADM-BE-04 | Admin workspace | ADM-AC-F-001 to ADM-AC-F-005 | — (no UI scenario yet for refused access) |
| ADM-FE-01 | Admin workspace | — | ADM-AC-U-001, ADM-AC-U-002 |
| ADM-FE-02 | Admin workspace | — | ADM-AC-U-003 |
| ADM-FE-03 | All comparisons | ADM-AC-F-010 | ADM-AC-U-010 |
| ADM-FE-04 | All comparisons | — | ADM-AC-U-011 |
| ADM-FE-05 | All comparisons | ADM-AC-F-013, ADM-AC-F-014, ADM-AC-F-015, ADM-AC-F-016 | ADM-AC-U-012, ADM-AC-U-013, ADM-AC-U-014 |
| ADM-FE-06 | All comparisons | ADM-AC-F-012 | ADM-AC-U-015, ADM-AC-U-016 |
| ADM-FE-07 | All comparisons | ADM-AC-F-011 | ADM-AC-U-017 |
| ADM-FE-08 | All comparisons | — | ADM-AC-U-018, ADM-AC-U-122 |
| ADM-FE-09 | All comparisons, AI activity | ADM-AC-F-022, ADM-AC-F-044 | ADM-AC-U-020, ADM-AC-U-021, ADM-AC-U-022, ADM-AC-U-076, ADM-AC-U-124 |
| ADM-FE-10 | Comparison detail | ADM-AC-F-030, ADM-AC-F-033 | ADM-AC-U-040, ADM-AC-U-046, ADM-AC-U-047, ADM-AC-U-048, ADM-AC-U-115, ADM-AC-U-123 |
| ADM-FE-11 | Comparison detail | ADM-AC-F-030, ADM-AC-F-031, ADM-AC-F-032 | ADM-AC-U-041, ADM-AC-U-042, ADM-AC-U-043, ADM-AC-U-044 |
| ADM-FE-12 | Comparison detail | ADM-AC-F-080 | ADM-AC-U-060, ADM-AC-U-061, ADM-AC-U-062, ADM-AC-U-063, ADM-AC-U-064, ADM-AC-U-065 |
| ADM-FE-13 | Comparison detail | ADM-AC-F-081 | ADM-AC-U-066, ADM-AC-U-067 |
| ADM-FE-14 | Comparison detail | — | ADM-AC-U-045 |
| ADM-FE-15 | AI activity | ADM-AC-F-040, ADM-AC-F-044 | ADM-AC-U-070, ADM-AC-U-076 |
| ADM-FE-16 | AI activity | ADM-AC-F-041, ADM-AC-F-043 | ADM-AC-U-071, ADM-AC-U-072, ADM-AC-U-073 |
| ADM-FE-17 | AI activity | ADM-AC-F-042 | ADM-AC-U-074, ADM-AC-U-075 |
| ADM-FE-18 | Vendor access | ADM-AC-F-050, ADM-AC-F-051 | ADM-AC-U-090, ADM-AC-U-091, ADM-AC-U-092 |
| ADM-FE-19 | Vendor access | ADM-AC-F-070, ADM-AC-F-071, ADM-AC-F-072, ADM-AC-F-073 | ADM-AC-U-093, ADM-AC-U-094, ADM-AC-U-095 |
| ADM-FE-20 | Vendor access | ADM-AC-F-055, ADM-AC-F-056, ADM-AC-F-057, ADM-AC-F-058 | ADM-AC-U-096, ADM-AC-U-097, ADM-AC-U-098 |
| ADM-FE-21 | Vendor access | ADM-AC-F-060 | ADM-AC-U-092, ADM-AC-U-099 |
| ADM-FE-22 | All sections | — | ADM-AC-U-030, ADM-AC-U-031, ADM-AC-U-049, ADM-AC-U-077, ADM-AC-U-078, ADM-AC-U-095, ADM-AC-U-100 |
| ADM-FE-23 | All sections | — | ADM-AC-U-032, ADM-AC-U-033, ADM-AC-U-050, ADM-AC-U-079, ADM-AC-U-101 |
| ADM-FE-24 | All sections | — | ADM-AC-U-110, ADM-AC-U-111, ADM-AC-U-112, ADM-AC-U-113, ADM-AC-U-114 |
| ADM-FE-25 | All sections | — | ADM-AC-U-093, ADM-AC-U-094, ADM-AC-U-120, ADM-AC-U-121, ADM-AC-U-122, ADM-AC-U-123, ADM-AC-U-124 |

Gaps:
- ADM-FE-BR-02 (downloads only for completed comparisons) and ADM-FE-BR-03 (banner threshold) are covered by ADM-AC-U-060 to ADM-AC-U-062 and ADM-AC-U-093 to ADM-AC-U-094.
- Not covered as scenarios because the behaviour is not confirmed as intended: Escape key and focus handling (ADM-FE-25, Q-01), visible focus styling (Q-05), search debounce (Q-02). These are open questions in `requirements-frontend.md`.
- ADM-AC-U-066 and ADM-AC-U-067 describe error messages that come from the server or the fallback text; the server message wording is not specified in this package.
