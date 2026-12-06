# Competitor Discovery – Search Sources Panel – Requirements (Frontend, as built)

Status: **as-built**. This file describes the search-grounding panel shown in the dashboard comparison result, as the code stands on 2026-12-06. It does not propose changes.

Backend requirements (discovery, website reading, grounding data) are in `requirements-backend.md`.

## 1. Summary

When a comparison has search grounding, the comparison result shows a panel titled "Competitor search sources". It lists the web sources the competitor search used as links, shows the search queries, and, for Gemini discovery, shows Google's search-suggestion block in a restricted preview box. The panel is read-only. Source titles and queries are shown as plain text. The suggestion block is untrusted markup from a search provider; it is shown only inside a preview box that cannot run scripts and cannot reach the page.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved marketer (owner of the comparison) | See which web sources the competitor list came from, and open them to check | Panel appears inside the comparison result on the dashboard. |
| Approved marketer viewing a running analysis | See sources as soon as discovery has finished | Panel appears while the other steps are still running. |

## 3. Scope

**In scope:** the search-sources panel and its contents, its visibility rules, its placement in the comparison result, its text, its links, the suggestion preview, its accessibility and its layout at narrow widths.

**Out of scope:**
- The comparison input form, daily limit and workspace settings (other areas).
- The progress steps, product tables, feature matrix, SWOT, summary and report exports on the same result (other areas).
- Any editing, saving or sharing of sources (not built).
- Search-suggestion creation and storage (backend, DSC-BE-12 to DSC-BE-17).

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| DSC-FE-01 | When the comparison detail includes grounding, the panel is shown inside the comparison result. | Must | Screen: DSC-SCR-01. | `artifacts/competitor-lens/src/pages/dashboard.tsx`, `artifacts/competitor-lens/src/components/search-grounding.tsx`, `lib/api-spec/openapi.yaml` (SearchGrounding schema, source of the frontend type) |
| DSC-FE-02 | When the comparison detail has no grounding, no panel and no placeholder for it is shown. | Must | No empty-state message for the panel itself. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| DSC-FE-03 | The panel is shown whatever the comparison status is (running, done or failed), provided grounding is present. It sits after the running notice and before the failed notice and the completed-result tabs. | Must | Order is set in the result component. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| DSC-FE-04 | The panel is a labelled region named "Competitor search sources", with a heading of the same text. | Must | | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-05 | Each source is shown as a link. The link text is the source title, followed by an external-link arrow. The link opens in a new tab and sends no referrer. The link address is the source URL. Sources are listed in the order received. | Must | Source addresses are http or https only (validated upstream). | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-06 | When there are no sources, the panel shows "No source links were returned." in place of the list. | Must | See Open questions Q-01. | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-07 | When search queries exist, a line reads "Search queries: " followed by the queries joined with " · ". The line is hidden when there are no queries. | Must | Text-input queries can be long (up to 900 characters). | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-08 | When a suggestion block exists, a sub-heading "Google Search Suggestions" is shown above a preview box of full width and fixed height (144 pixels) that renders the block. The preview box has the title "Google Search Suggestions", cannot run scripts, has no permissions, sends no referrer and loads lazily. The block's markup is never inserted into the page itself. | Must | Untrusted search-provider markup. | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-09 | Source titles, queries and any other grounding text are displayed as plain text; no markup in them is rendered as elements. | Must | | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-10 | Decorative icons in the panel are hidden from assistive technology. The preview box has a title that screen readers can announce. | Must | | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-11 | At narrow widths, source links wrap onto further lines instead of running off the edge, and the preview box keeps the full width of the panel. | Should | Based on the layout classes; not checked on a device in this review. | `artifacts/competitor-lens/src/components/search-grounding.tsx` |
| DSC-FE-12 | While the comparison details are loading, the panel is not shown and the loading skeleton is shown instead. If the details fail to load, the panel is not shown and the error message for the comparison is shown instead. | Must | Behaviour of the parent result. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |

## 5. Business rules

- **DSC-FE-BR-01:** The panel shows only what the backend returns in the comparison detail. It does not fetch sources itself and does not change them.
- **DSC-FE-BR-02:** The panel is informational. Nothing in it changes the comparison, and it does not show a claim about market share.

(Business rules for discovery are in `requirements-backend.md`, section 5.)

## 6. Screens

- **DSC-SCR-01 – Comparison result: search sources panel.** Part of the dashboard comparison result (the same page as the analysis form). Purpose: show the web sources behind the competitor list. Requirements covered: DSC-FE-01 to DSC-FE-12. The panel has no separate page or states of its own; its visible states are described in `acceptance-criteria-frontend.md`.

## 7. Assumptions

- A-01: The panel is not a separate screen; it is identified as DSC-SCR-01 so the acceptance criteria can refer to it.
- A-02: "Disabled" does not apply: the panel has no controls that can be disabled.
- A-03: The suggestion preview has a fixed height of 144 pixels; content taller than that is scrolled inside the preview box. Its scrolling behaviour is the browser's default.
- A-04: Layout statements in DSC-FE-11 come from the layout classes in the code. They have not been checked in a browser for this spec.

## 8. Open questions

- **Q-01 (code versus intent):** For Gemini comparisons after a page reload, the panel can appear with the message "No source links were returned." while the sources existed but were not saved (see `requirements-backend.md` Q-01). Owner to decide whether this message should change, or whether sources should be saved.
- **Q-02:** Source links have no focus style of their own in the panel. Keyboard users see whatever the browser draws by default unless a global style applies. Owner to decide whether an explicit visible focus style is required here.
- **Q-03:** The preview box has a fixed height of 144 pixels. Confirm that cutting off longer suggestion blocks (with scrolling inside the box) is acceptable.
- **Q-04:** The panel is shown whether the comparison is running, done or failed. Confirm that sources from a failed comparison should be shown.

## Traceability

Requirements are traced to acceptance criteria in `acceptance-criteria-frontend.md` (UI AC).
