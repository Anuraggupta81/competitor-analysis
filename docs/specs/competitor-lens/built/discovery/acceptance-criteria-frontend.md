# Competitor Discovery – Search Sources Panel – Acceptance Criteria (Frontend, as built)

Scope: `requirements-frontend.md` (DSC-FE-xx) and screen DSC-SCR-01, the search-sources panel inside the dashboard comparison result. Criteria describe what a person sees today. Wording is the wording in the code. Scenario IDs run from DSC-AC-U-001 to DSC-AC-U-026 without gaps.

## UI AC

```gherkin
Feature: Search sources panel – layout and content  # DSC-SCR-01 · DSC-FE-01 · DSC-FE-04

  Scenario: The panel appears in a comparison result that has search sources  # DSC-AC-U-001 · DSC-SCR-01 · DSC-FE-01 · state: success
    Given an approved user opens a finished comparison that has search sources
    Then they see a panel titled "Competitor search sources" inside the comparison result

  Scenario: The panel is labelled and its heading matches its label  # DSC-AC-U-002 · DSC-SCR-01 · DSC-FE-04
    Given an approved user sees the search sources panel
    Then the panel is announced as a region named "Competitor search sources"
    And the heading inside it reads "Competitor search sources"

  Scenario: Each source appears as a link showing the page title with an arrow  # DSC-AC-U-003 · DSC-SCR-01 · DSC-FE-05
    Given a comparison whose search sources include "Pricing page" at "https://vendor.example/pricing"
    Then the panel shows a link with the text "Pricing page"
    And the link is marked with an outgoing-link arrow
    And the link leads to "https://vendor.example/pricing"

  Scenario: Source links open in a new tab without passing on the page address  # DSC-AC-U-004 · DSC-SCR-01 · DSC-FE-05
    Given the search sources panel shows a source link
    When the user selects the source link
    Then the page opens in a new browser tab
    And the new tab does not receive the address of the comparison page

  Scenario: Sources appear in the order the search returned them  # DSC-AC-U-005 · DSC-SCR-01 · DSC-FE-05
    Given a comparison whose search sources are "First result", then "Second result", then "Third result"
    Then the panel lists the links in the order "First result", "Second result", "Third result"

  Scenario: The panel shows a message when the comparison has no source links  # DSC-AC-U-006 · DSC-SCR-01 · DSC-FE-06 · state: empty
    Given a comparison has search grounding with no source links
    Then the panel shows the message "No source links were returned."
    And no source links are shown in the panel

  Scenario: The search queries line lists each query separated by a middle dot  # DSC-AC-U-007 · DSC-SCR-01 · DSC-FE-07
    Given a comparison whose search queries are "vendor alternatives" and "vendor pricing"
    Then the panel shows the line "Search queries: vendor alternatives · vendor pricing"

  Scenario: The search queries line is hidden when there are no queries  # DSC-AC-U-008 · DSC-SCR-01 · DSC-FE-07 · state: empty
    Given a comparison has search sources but no search queries
    Then the panel shows no "Search queries" line

  Scenario: The panel content appears in a fixed order  # DSC-AC-U-009 · DSC-SCR-01 · DSC-FE-04 · DSC-FE-05 · DSC-FE-07 · DSC-FE-08
    Given a Gemini comparison with sources, search queries and a suggestion block
    Then the panel shows, from top to bottom, the heading, the source links, the search queries line, and then the "Google Search Suggestions" block

  Scenario: The suggestion block appears in a preview box under a heading  # DSC-AC-U-010 · DSC-SCR-01 · DSC-FE-08
    Given a Gemini comparison with a search suggestion block
    Then the panel shows a sub-heading "Google Search Suggestions"
    And a preview box below it shows the suggestion block
    And the preview box is the full width of the panel and about 144 pixels tall

Feature: Search sources panel – safety of the suggestion preview  # DSC-SCR-01 · DSC-FE-08 · DSC-FE-09

  Scenario: The suggestion preview cannot run scripts or reach the page  # DSC-AC-U-011 · DSC-SCR-01 · DSC-FE-08 · state: disabled
    Given a Gemini comparison whose suggestion block contains a script
    Then the script does not run
    And the preview box does not get the address of the comparison page
    And the preview box cannot open pop-ups, submit forms or use device features

  Scenario: Suggestion markup never becomes part of the page  # DSC-AC-U-012 · DSC-SCR-01 · DSC-FE-08 · DSC-FE-09
    Given a Gemini comparison whose suggestion block contains an image with an error handler that shows "alert"
    Then no image from the suggestion block appears in the comparison page
    And no alert is shown
    And the text of the suggestion block is not shown as page text outside the preview box

  Scenario: Source titles that contain markup are shown as plain text  # DSC-AC-U-013 · DSC-SCR-01 · DSC-FE-09
    Given a source whose title is "<b>Bold</b> pricing"
    Then the panel shows the link text "<b>Bold</b> pricing" exactly as written
    And no part of the title is shown in bold

Feature: Search sources panel – when it is shown  # DSC-SCR-01 · DSC-FE-02 · DSC-FE-03

  Scenario: No panel and no placeholder appear when the comparison has no search grounding  # DSC-AC-U-014 · DSC-SCR-01 · DSC-FE-02 · state: empty
    Given an approved user opens a finished comparison with no search grounding
    Then the comparison result shows no search sources panel
    And no placeholder for the panel is shown

  Scenario: The panel appears while the analysis is still running, below the progress steps  # DSC-AC-U-015 · DSC-SCR-01 · DSC-FE-03 · state: loading
    Given an approved user opens a comparison that is running and has found its competitors
    Then the progress steps are shown first
    And the search sources panel is shown below them

  Scenario: The panel stays visible when the analysis failed after discovery  # DSC-AC-U-016 · DSC-SCR-01 · DSC-FE-03 · state: error
    Given an approved user opens a failed comparison that has search sources
    Then the search sources panel is shown
    And the failure notice is shown below the panel

Feature: Search sources panel – loading and error states of the result  # DSC-SCR-01 · DSC-FE-12

  Scenario: The loading view is shown instead of the panel while details load  # DSC-AC-U-017 · DSC-SCR-01 · DSC-FE-12 · state: loading
    Given an approved user opens a comparison whose details are still loading
    Then the comparison result shows the loading view "Loading comparison details"
    And the search sources panel is not shown

  Scenario: The error message is shown instead of the panel when details fail to load  # DSC-AC-U-018 · DSC-SCR-01 · DSC-FE-12 · state: error
    Given an approved user opens a comparison whose details cannot be loaded
    Then the comparison result shows "This comparison could not load."
    And the search sources panel is not shown

Feature: Search sources panel – controls  # DSC-SCR-01 · DSC-FE-10

  Scenario: The panel offers no buttons or form fields that could be disabled  # DSC-AC-U-019 · DSC-SCR-01 · DSC-FE-10 · state: disabled
    Given an approved user sees the search sources panel
    Then the panel contains no buttons
    And the panel contains no text fields
    And the only links in the panel are the source links

Feature: Search sources panel – narrow screens  # DSC-SCR-01 · DSC-FE-11

  Scenario: At phone width the source links wrap onto further lines  # DSC-AC-U-020 · DSC-SCR-01 · DSC-FE-11
    Given an approved user opens a comparison with five long source titles on a phone-width screen
    Then each source link stays fully readable
    And the links wrap onto new lines inside the panel
    And the panel does not scroll sideways

  Scenario: At phone width the suggestion preview keeps the panel's width  # DSC-AC-U-021 · DSC-SCR-01 · DSC-FE-11
    Given an approved user opens a Gemini comparison with a suggestion block on a phone-width screen
    Then the preview box fills the width of the panel
    And the preview box does not extend past the panel edge

Feature: Search sources panel – keyboard and screen reader basics  # DSC-SCR-01 · DSC-FE-05 · DSC-FE-10

  Scenario: A keyboard user can reach every source link in order  # DSC-AC-U-022 · DSC-SCR-01 · DSC-FE-05 · DSC-FE-10
    Given a comparison with three source links
    When the user moves through the page with the Tab key
    Then each source link receives focus in the order the links appear
    And pressing Enter on a focused source link opens it in a new tab

  Scenario: Each source link shows a focus outline when it has keyboard focus  # DSC-AC-U-023 · DSC-SCR-01 · DSC-FE-05 · Open question Q-02
    Given a keyboard user has moved focus to a source link in the panel
    Then a focus outline is visible around that link
    And the outline is the browser's default focus outline, because the panel does not set its own

  Scenario: Screen readers announce the suggestion preview by its title  # DSC-AC-U-024 · DSC-SCR-01 · DSC-FE-10
    Given a Gemini comparison with a suggestion block
    Then the preview box is announced by the title "Google Search Suggestions"

  Scenario: Decorative icons are not read out by screen readers  # DSC-AC-U-025 · DSC-SCR-01 · DSC-FE-10
    Given an approved user sees the search sources panel with icons
    Then the search icon and the outgoing-link arrows are not read out

  Scenario: An automated accessibility check of the panel finds no violations  # DSC-AC-U-026 · DSC-SCR-01 · DSC-FE-10
    Given the search sources panel is shown with sources and a suggestion block
    When an automated accessibility check runs on the panel, leaving out the preview box contents
    Then the check reports no violations against the WCAG 2.2 AA rules
```

## Traceability

| Requirement | Screen | UI AC |
|---|---|---|
| DSC-FE-01 | DSC-SCR-01 | DSC-AC-U-001 |
| DSC-FE-02 | DSC-SCR-01 | DSC-AC-U-014 |
| DSC-FE-03 | DSC-SCR-01 | DSC-AC-U-001, DSC-AC-U-015, DSC-AC-U-016 |
| DSC-FE-04 | DSC-SCR-01 | DSC-AC-U-002, DSC-AC-U-009 |
| DSC-FE-05 | DSC-SCR-01 | DSC-AC-U-003, DSC-AC-U-004, DSC-AC-U-005, DSC-AC-U-009, DSC-AC-U-022, DSC-AC-U-023 |
| DSC-FE-06 | DSC-SCR-01 | DSC-AC-U-006 |
| DSC-FE-07 | DSC-SCR-01 | DSC-AC-U-007, DSC-AC-U-008, DSC-AC-U-009 |
| DSC-FE-08 | DSC-SCR-01 | DSC-AC-U-009, DSC-AC-U-010, DSC-AC-U-011, DSC-AC-U-012 |
| DSC-FE-09 | DSC-SCR-01 | DSC-AC-U-012, DSC-AC-U-013 |
| DSC-FE-10 | DSC-SCR-01 | DSC-AC-U-019, DSC-AC-U-022, DSC-AC-U-024, DSC-AC-U-025, DSC-AC-U-026 |
| DSC-FE-11 | DSC-SCR-01 | DSC-AC-U-020, DSC-AC-U-021 |
| DSC-FE-12 | DSC-SCR-01 | DSC-AC-U-017, DSC-AC-U-018 |

Gaps: none for DSC-FE-01 to DSC-FE-12. Open question Q-02 (focus outline) is covered by DSC-AC-U-023, which records the browser's default outline rather than a panel-specific style.
