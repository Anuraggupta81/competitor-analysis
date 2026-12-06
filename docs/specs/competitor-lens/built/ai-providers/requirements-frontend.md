# AI providers and AI attribution – Frontend Requirements (as built)

Status: AS-BUILT. Describes what the dashboard shows about AI attribution today. The admin AI activity screen and the admin comparison detail are out of scope (admin oversight area).

## 1. Summary

The approved-user dashboard shows who the AI work is attributed to and which provider produced a comparison. The attribution is a fixed label and an email address for the AI service identity, plus a provider label on each result. The dashboard offers no control to change either.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Signed-in approved user | Know which AI provider produced a result and which AI identity is attributed | Read-only information |

## 3. Scope

**In scope:**
- The "AI service attribution" value in the workspace settings panel.
- The provider label in the comparison result header and in the result footer.
- The "updated" date in the result footer.

**Out of scope:**
- The admin AI activity table, the admin comparison "Processed by" field, and the admin settings "AI service email" field (admin oversight area).
- The sign-in and access-state pages.
- Any control to change provider, search provider, or AI identity (none exist).

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| AIP-FE-01 | The workspace settings panel shows the label "AI service attribution" and the AI service identity email from the settings response. | Must | Shown to approved users only, because the dashboard requires approved access | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| AIP-FE-02 | The result header shows, in order: "Analysed" with the processed date (or the created date when no processed date exists), the competitor count, and the provider label, separated by " · ". | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| AIP-FE-03 | The result footer shows "Generated with" followed by the provider label, then " · updated" and the processed date when one exists, then the sentence "Validate material decisions against primary sources." | Must | The footer appears under the result content | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| AIP-FE-04 | The provider label is chosen from the stored provider: "openai" shows "Live · OpenAI"; "gemini" shows "Demo · Gemini"; "tavily" shows "Live · Tavily"; any other value, including "mock" and no value, shows "Demo · Mock". | Must | "Demo · Gemini" conflicts with the live Gemini provider (see Open questions) | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| AIP-FE-05 | The dashboard has no control that changes the AI provider, the search provider, or the AI service identity. Attribution is read-only. | Should | Absence of controls, checked on the dashboard page | `artifacts/competitor-lens/src/pages/dashboard.tsx` |

## 5. Business rules

- **AIP-FE-BR-01:** Attribution labels are display text only. They do not change what the backend records.

## 6. Screens

- **Dashboard (existing page), workspace settings panel:** AIP-FE-01, AIP-FE-05.
- **Dashboard (existing page), comparison result view:** AIP-FE-02, AIP-FE-03, AIP-FE-04.

## 7. Assumptions

- **A-01:** The settings panel and the result view are part of the existing dashboard page; no new screen is added.
- **A-02:** The date format is the one the dashboard already uses; the spec does not fix it.

## 8. Open questions

- **Q-01 (label for Gemini):** The provider label for "gemini" is "Demo · Gemini", while the backend uses Gemini for live analysis. Is "Demo" the intended wording?
- **Q-02 (label for mock):** Mock results show "Demo · Mock". Is "Demo" for both the mock and Gemini the intended grouping?
- **Q-03 (Tavily label):** The "tavily" label exists, but a comparison's stored provider is always the analysis provider, so the Tavily label is not reached from the result view. Confirm whether it is needed.
- **Q-04 (missing processed date):** When no processed date exists, the header uses the created date and the footer omits "updated". Confirm this is intended.

## Traceability

| Requirement | Screen | UI AC |
|---|---|---|
| AIP-FE-01 | Dashboard settings panel | AIP-AC-U-001 |
| AIP-FE-02 | Dashboard result view | AIP-AC-U-002, AIP-AC-U-003 |
| AIP-FE-03 | Dashboard result view | AIP-AC-U-004, AIP-AC-U-005 |
| AIP-FE-04 | Dashboard result view | AIP-AC-U-002, AIP-AC-U-003, AIP-AC-U-006 |
| AIP-FE-05 | Dashboard settings panel | AIP-AC-U-007 |

Gaps: none.
