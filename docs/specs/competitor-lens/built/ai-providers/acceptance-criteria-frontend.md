# AI providers and AI attribution – Acceptance Criteria (frontend, as built)

These scenarios describe the dashboard attribution as it is built today. Requirement IDs are in each trailing comment. The Gemini label question is listed in `requirements-frontend.md` and is not decided here.

## Section B – UI AC

```gherkin
Feature: Dashboard attribution in the settings panel  # screen: dashboard · AIP-FE-01 · AIP-FE-05

  Scenario: The settings panel shows the AI service attribution  # AIP-AC-U-001 · AIP-FE-01 · screen: dashboard
    Given an approved user opens the dashboard
    Then the settings panel shows the label "AI service attribution"
    And beneath it shows the AI service email address

  Scenario: The settings panel offers no control to change the AI provider or identity  # AIP-AC-U-007 · AIP-FE-05 · screen: dashboard
    Given an approved user opens the dashboard
    When they look at the settings panel
    Then they see no button, field, or menu for changing the AI provider
    And they see no button, field, or menu for changing the AI service identity

Feature: Provider label on a comparison result  # screen: dashboard · AIP-FE-02 · AIP-FE-04

  Scenario: An OpenAI result is labelled as live in the header  # AIP-AC-U-002 · AIP-FE-02 · AIP-FE-04 · state: success
    Given an approved user opens a comparison of 3 competitors that was produced by OpenAI
    Then the result header reads "Analysed" with the date, then "3 competitors", then "Live · OpenAI"

  Scenario: A mock result is labelled as demo in the header  # AIP-AC-U-003 · AIP-FE-02 · AIP-FE-04 · state: success
    Given an approved user opens a comparison of 3 competitors that was produced by the mock provider
    Then the result header ends with "Demo · Mock"

Feature: Attribution footer on a comparison result  # screen: dashboard · AIP-FE-03

  Scenario: The footer names the provider, the update date, and the source reminder  # AIP-AC-U-004 · AIP-FE-03 · state: success
    Given an approved user opens a comparison that was processed on 3 December 2026
    Then the footer reads "Generated with" followed by the provider label
    And then "· updated" followed by 3 December 2026
    And then the sentence "Validate material decisions against primary sources."

  Scenario: The footer omits the update date when no processing date is recorded  # AIP-AC-U-005 · AIP-FE-03 · state: no processed date
    Given an approved user opens a comparison with no processing date recorded
    Then the footer reads "Generated with" followed by the provider label
    And it does not show "updated"

Feature: Provider label mapping  # screen: dashboard · AIP-FE-04

  Scenario: A Gemini result is labelled "Demo · Gemini"  # AIP-AC-U-006 · AIP-FE-04 · state: success
    Given an approved user opens a comparison that was produced by Gemini
    Then the result header and footer both show "Demo · Gemini"
```

## Traceability

| Requirement | Screen | UI AC |
|---|---|---|
| AIP-FE-01 | Dashboard settings panel | AIP-AC-U-001 |
| AIP-FE-02 | Dashboard result view | AIP-AC-U-002, AIP-AC-U-003 |
| AIP-FE-03 | Dashboard result view | AIP-AC-U-004, AIP-AC-U-005 |
| AIP-FE-04 | Dashboard result view | AIP-AC-U-002, AIP-AC-U-003, AIP-AC-U-006 |
| AIP-FE-05 | Dashboard settings panel | AIP-AC-U-007 |

Gaps: none.
