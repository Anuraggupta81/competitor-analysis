# Admin oversight (ADM) – Frontend Requirements (as built)

Status: as-built. Describes what the screens do today. No behaviour here is proposed or changed.

## 1. Summary

The admin workspace page at `/admin` presents three of its sections to approved administrators: **All comparisons** (a searchable, paged, read-only list with a detail dialog and report downloads), **AI activity** (a paged, read-only audit ledger) and **Vendor access** (a ranked list of repeated vendor read failures with a period filter and a 24-hour alert banner). The page is read-only throughout. The Users and Settings sections are documented in other areas.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved administrator | Find a member's comparison, inspect it, download its report, review AI work and attribution, and see which vendor sites repeatedly block reading | Opens `/admin`; the workspace opens on the Users tab, so these sections load when selected |
| Approved member or pending/blocked user | Not applicable | Access to `/admin` is refused per `replit.md`; not verified in this area's code |

## 3. Scope

**In scope:**
- The "All comparisons" tab: list, search, member filter, paging, detail dialog, report downloads.
- The "AI activity" tab: ledger table and paging.
- The "Vendor access" tab: period filter, alert banner, vendor table, summary line.
- The shared states for these three sections: loading, empty, error, retry.
- Responsive layout and keyboard and accessibility basics for these sections.
- Page title and the section tab bar, as far as they name these three sections.

**Out of scope:**
- The Users tab and the Settings tab, and the member list that feeds the member filter (other areas).
- The header, the sign-in state, and the member-facing analysis workspace.
- Report file content.
- Any editing, saving, deleting or approving from these sections. None exists.

**Source files for this area:**
- `artifacts/competitor-lens/src/pages/admin.tsx` (All comparisons, AI activity and Vendor access sections; shared helpers `PanelState`, `LoadingRows`, `ComparisonRow`, `ActivityRow`, `Pager`, `ComparisonDialog`, `DetailField`, `JsonValue`)
- `artifacts/api-server/src/routes/admin.ts` (data behind the sections; see `requirements-backend.md`)
- `lib/api-spec/openapi.yaml` (paths `/admin/comparisons`, `/admin/ai-activity`, `/admin/vendor-failures`)
- `replit.md`

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| ADM-FE-01 | The admin workspace is titled "Workspace oversight" and shows a tab bar of six sections in this order: Users, All comparisons, AI activity, Vendor access, Settings, Legal documents (Q-04, decided). This area covers the All comparisons, AI activity and Vendor access sections. | Must | Users and Settings out of scope | `artifacts/competitor-lens/src/pages/admin.tsx:150-156`, `180`, `189-197` |
| ADM-FE-02 | Choosing a tab shows that section and goes back to the first page. Data for a section is requested only while that section is selected. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:126-134`, `149` |
| ADM-FE-03 | The All comparisons section has the heading "All comparisons" and the note "Read-only records across every approved workspace member." Its table has the columns Input, Owner, Type, Provider, Status, Created, and an unlabelled action column. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:228-241` |
| ADM-FE-04 | In each row the input value is shown on one line, cut short with the full value available as a tooltip. Below it is the record number, shown as `#` followed by the id. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:416` |
| ADM-FE-05 | The search field is labelled "Search comparisons", with the placeholder "Filter by company or input…". Typing updates the list and returns to the first page. Spaces alone are trimmed away and apply no filter. | Must | Applied on every keystroke (Q-02) | `artifacts/competitor-lens/src/pages/admin.tsx:122`, `232` |
| ADM-FE-06 | The member filter is labelled "Filter comparisons by user". Its first option is "All members", followed by each member loaded in the Users section. Choosing a member shows only that member's comparisons and returns to the first page. | Must | Depends on the member list (Q-04) | `artifacts/competitor-lens/src/pages/admin.tsx:121`, `233` |
| ADM-FE-07 | Status is shown as a pill: `done` in the green "good" tone, `failed` in the red "bad" tone, and any other status (`running`) in the amber "warning" tone. The pill text is the raw status, shown capitalised by styling. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:414`, `420` |
| ADM-FE-08 | Each comparison row has an "Inspect" button that opens the comparison detail dialog for that row. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:422`, `243` |
| ADM-FE-09 | The paging footer shows "first–last of total", "No records" when there are none, and "Page n / pages". "Previous" is disabled on the first page. "Next" is disabled when the last record is shown. The page holds 20 records. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:441-447`, `119`, `247` |
| ADM-FE-10 | The detail dialog shows the line "Read-only record · #id" above the title "Comparison detail". It closes from the close control or by clicking the dark area outside the dialog. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:449-490` |
| ADM-FE-11 | The detail dialog lists Owner, Input type, Provider, Status, Created, Processed by, Processed at and Progress step. Missing provider and processed-by values show "Not recorded". It then shows the input value, the summary (only if present), the execution error (only if present), and three blocks titled Competitors, Comparison and SWOT, each showing formatted data or "No data recorded". | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:495-500`, `514-516` |
| ADM-FE-12 | The dialog has PDF and CSV download buttons only when the comparison status is `done`. While one file is being prepared, both buttons are disabled and the active button reads "Preparing…". The file is saved as `competitor-lens-comparison-{id}.pdf` or `.csv`. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:454-484`, `488-489` |
| ADM-FE-13 | A failed download shows the toast "Report download failed" with the server's message, or "The report could not be downloaded." when no message can be read. A successful download shows no message. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:457-480` |
| ADM-FE-14 | The dialog footer reads "Admin inspection is read-only. No controls can modify or delete comparison records." | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:501` |
| ADM-FE-15 | The AI activity section has the heading "AI activity ledger", the note "Auditable records of automated work, attribution, and execution metadata.", and the marker "Read-only · newest first". It has no filters and pages 20 records at a time. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:254-257`, `124` |
| ADM-FE-16 | The AI activity table has the columns Actor email, User acted for, Action, Provider / model, Tokens, Pages read, Duration, Result and Time. Action names replace underscores with spaces. Tokens show "in / out" and a total. Pages show "N fetched / M failed". Duration shows seconds to two decimals. Missing values show "—" or "Model not recorded". | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:262`, `426-439` |
| ADM-FE-17 | The Result cell shows "Success" in the green tone or "Failed" in the red tone. A recorded error appears under the pill, cut short, with the full text as a tooltip. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:436` |
| ADM-FE-18 | The Vendor access section has the heading "Repeated vendor access failures" and the note "Vendor sites ranked by the number of comparisons where their pages could not be fully read." A "Time period" selector labelled "Filter vendor failures by period" offers All time, Last 7 days, Last 30 days and Last 90 days. It starts on All time. Changing it reloads the ranking. | Must | Tab says "Vendor access" (Q-03) | `artifacts/competitor-lens/src/pages/admin.tsx:275-287` |
| ADM-FE-19 | An alert banner sits above the vendor table. When the spike is triggered it reads "Vendor access failures are elevated" in the destructive tone. Otherwise it reads "Vendor access failures are below the alert threshold" in the neutral tone. Both show the recent count, the window in hours and the threshold. The banner is hidden while the summary loads or fails. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:291-311` |
| ADM-FE-20 | The vendor table has the columns Vendor site, Affected comparisons, Latest failure reason and Latest failure. The vendor name is bold, with the site address below it as a link that opens in a new tab. The affected count is a pill reading "1 comparison" or "N comparisons". | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:318-325` |
| ADM-FE-21 | Under the vendor table a summary line reads "N vendor sites with recorded read failures · all time" or "· last N days", matching the selected period. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:332` |
| ADM-FE-22 | Each of the three sections shows a loading state, an empty state with its own title and detail text, and an error state, as set out in the UI AC file. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:60-72`, `237`, `258`, `313-315` |
| ADM-FE-23 | Error states offer a "Try again" style retry control that reloads that section's data only. | Must | Retry label comes from the shared error component (Q-08 of the front-end open questions) | `artifacts/competitor-lens/src/pages/admin.tsx:237`, `258`, `314` |
| ADM-FE-24 | Layout: the tab bar scrolls sideways on narrow screens. The filters stack vertically on narrow screens. Each table sits in its own horizontal scroll area with a minimum width of 780 px (comparisons), 1260 px (AI activity) and 850 px (vendor). | Must | | `artifacts/competitor-lens/src/pages/admin.tsx:190`, `231`, `240`, `261`, `318` |
| ADM-FE-25 | Accessibility: the tab bar is a navigation labelled "Admin sections", and the active tab is marked as the current page. Search, member filter and period selector have accessible names. The detail dialog is a modal dialog labelled by its title. The vendor banner uses the alert role when elevated and the status role otherwise. | Must | Focus handling not specified (Q-01) | `artifacts/competitor-lens/src/pages/admin.tsx:190-192`, `232-233`, `281`, `293`, `486` |

## 5. Business rules

- **ADM-FE-BR-01:** The sections are read-only. Nothing on these tabs saves, edits, deletes or approves a record.
- **ADM-FE-BR-02:** Report downloads are offered only for completed comparisons (status `done`).
- **ADM-FE-BR-03:** The alert banner is elevated at 5 or more recent vendor-failure records, the same threshold the back end applies (ADM-BR-05 in the backend file).

## 6. Assumptions

- **A-01:** The approved-administrator gate for `/admin` is enforced by the page route and by the back end. This document covers only what these three sections do once shown.
- **A-02:** Dates are formatted as day, short month, year, then 24-hour time (for example "6 Dec 2026 · 14:05"). Missing dates read "Not recorded".
- **A-03:** The page size of 20 applies to the comparison and AI activity lists. The vendor table is not paged; it shows up to the first 100 vendors returned.
- **A-04:** Shared components (error panel, buttons, focus ring defaults) are taken as they are in the project; their exact styling is not restated here.

## 7. Open questions

- **Q-01:** The detail dialog does not respond to the Escape key, and no code in this area moves focus into the dialog or returns it to the "Inspect" button on close. Confirm whether this is acceptable or should be added to the spec.
- **Q-02:** The search sends a request on every keystroke, with no debounce. Confirm this is intended for a list that can hold many records.
- **Q-03 (naming):** The tab is labelled "Vendor access", the section heading is "Repeated vendor access failures", the back end and contract call the data "vendor failures", and `replit.md` does not list this section at all (see backend Q-01). Choose one name.
- **Q-04:** The member filter lists members from the Users section's data. If that list is still loading or fails, the filter offers only "All members". Confirm this is acceptable.
- **Q-05:** Focus styling for the buttons in these sections relies on the shared button defaults. No explicit focus style was found in this area's code. Confirm the expected visible focus style.
- **Q-06:** The dialog shows competitors, comparison and SWOT data as formatted raw data. Confirm this is the intended admin display, or whether a structured view is expected.
- **Q-07:** Report download buttons are hidden for `running` and `failed` comparisons. Confirm no message is expected to explain why they are missing.
- **Q-08:** The retry label and error wording come from the shared error component, which was not read in full for this spec. Confirm the wording used there.
- **Q-09:** The vendor table shows up to 100 vendors with no paging control, but the summary line gives the full total. Confirm whether a paging control is expected.
