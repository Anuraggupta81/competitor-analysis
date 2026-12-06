# Report export (as built) – Backend Requirements

Status: AS-BUILT. This file describes what the existing code does now. It does not propose changes.

## 1. Summary

A signed-in, approved user can download a CSV or a PDF report of a completed comparison. The user can do this only for their own comparisons, and only for their five most recent ones. An administrator can download the same two reports for any user's comparison. Each download is generated on request from the stored comparison data (summary, comparison table, feature matrix, SWOT analysis and evidence sources). Nothing is saved as a file. The report gives a marketer a portable record of a competitor comparison and its evidence.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved user (role `user`) | Download a CSV or PDF of one of their own recent comparisons | Limited to their five most recent comparisons, by creation date |
| Administrator (role `admin`) | Download a CSV or PDF of any user's comparison | No ownership or five-comparison limit |
| Pending or blocked user | None in this area | Refused with a reason (see RPT-BE-05) |
| Signed-out visitor | None in this area | Refused (see RPT-BE-05) |

## 3. Scope

**In scope (as built):**
- Two owner download routes (CSV and PDF) for a comparison in the signed-in user's five most recent.
- Two administrator download routes (CSV and PDF) for any comparison.
- Access refusals, not-found, not-ready and missing-data refusals, each with the message the server returns.
- The content rules for each file format: sections, evidence citations, evidence status labels, competitor count, spreadsheet safety, and PDF text rules.

**Out of scope (as built):**
- Saving, caching or emailing report files. Reports are generated per request.
- Reports for comparisons that are still running or that failed. These are refused.
- Search grounding queries and sources, AI provider and model attribution, AI audit entries, and the typical price range. None of these appear in either report.
- Scheduled, shared or branded reports. None exist.
- Download audit records and download rate limits. None exist.
- Report export in other formats.

## 4. Functional requirements

Priority is "As built" for every row because this is an as-built spec. No priorities were assigned.

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| RPT-BE-01 | A signed-in, approved user can download a CSV report of one of their own comparisons that is among their five most recent (by creation date). The file is returned as a download. | As built | Subject to RPT-BR-01, RPT-BR-02 | `artifacts/api-server/src/routes/comparisons.ts` (route `GET /comparisons/:comparisonId/report.csv`, `sendComparisonReport`) |
| RPT-BE-02 | A signed-in, approved user can download a PDF report of one of their own comparisons that is among their five most recent. | As built | Subject to RPT-BR-01, RPT-BR-02 | `artifacts/api-server/src/routes/comparisons.ts` (route `GET /comparisons/:comparisonId/report.pdf`) |
| RPT-BE-03 | An administrator can download a CSV report of any user's comparison, with no ownership or five-comparison limit. | As built | Subject to RPT-BR-01, RPT-BR-04 | `artifacts/api-server/src/routes/comparisons.ts` (route `GET /admin/comparisons/:comparisonId/report.csv`) |
| RPT-BE-04 | An administrator can download a PDF report of any user's comparison. | As built | Subject to RPT-BR-01, RPT-BR-04 | `artifacts/api-server/src/routes/comparisons.ts` (route `GET /admin/comparisons/:comparisonId/report.pdf`) |
| RPT-BE-05 | Access guards refuse requests before any report is built: a signed-out request gets "Sign in required."; a pending or blocked user gets the reason "pending" or "blocked"; a non-administrator on an admin route gets "Administrator access required.". | As built | Guards run in the order sign-in, approval, admin | `artifacts/api-server/src/middlewares/authorization.ts`; `artifacts/api-server/src/routes/comparisons.ts` |
| RPT-BE-06 | When the comparison is not available to the requester, the server refuses with "Comparison not found.". This covers: a comparison owned by someone else, a comparison outside the owner's five most recent, a comparison that does not exist, and an identifier that is not a valid number. | As built | Same message in every case (RPT-BR-03) | `artifacts/api-server/src/routes/comparisons.ts` (`sendComparisonReport`, `GetMyComparisonParams`, `GetAdminComparisonParams`) |
| RPT-BE-07 | When the comparison status is not "done", the server refuses with "The report is available after the comparison is complete.". This applies to running and failed comparisons. | As built | See RPT-BR-01 and open question Q-05 | `artifacts/api-server/src/routes/comparisons.ts` (`sendComparisonReport`) |
| RPT-BE-08 | When the comparison is "done" but its comparison data or SWOT data is missing, the server refuses with "The completed comparison is missing report data.". | As built | See RPT-BR-01 | `artifacts/api-server/src/routes/comparisons.ts` (`sendComparisonReport`) |
| RPT-BE-09 | A successful download is sent as an attachment with the file type `text/csv` or `application/pdf`, and the file name `competitor-lens-comparison-<id>.csv` or `.pdf`. The same name rule applies to owner and administrator downloads. | As built | See RPT-BR-09 | `artifacts/api-server/src/routes/comparisons.ts` (`sendComparisonReport`) |
| RPT-BE-10 | The CSV report contains, in order: a report header block (report name, comparison ID, competitor count, products reviewed, created and processed times); the executive summary; the "Comparison table" with one row per product; the "Feature matrix"; the "SWOT" section with one block per competitor; and the "Overall comparison" block. | As built | Rows are CRLF-terminated | `artifacts/api-server/src/lib/comparison-report.ts` (`buildCsvReport`) |
| RPT-BE-11 | The PDF report contains, in order: the title "COMPETITOR LENS - COMPARISON REPORT", the header lines, "EXECUTIVE SUMMARY", "COMPARISON TABLE", "FEATURE MATRIX", "SWOT ANALYSIS" (one block per competitor), and "OVERALL COMPARISON". The text sections are plain text, not charts. | As built | The "No SWOT findings are available." line is in the builder but routes refuse reports without SWOT data, so it does not reach a user | `artifacts/api-server/src/lib/comparison-report.ts` (`reportLines`, `buildPdfReport`) |
| RPT-BE-12 | Every evidence source URL is shown next to the vendor, pricing tier, feature, or claim it supports. In the PDF, each vendor's evidence lines stay inside that vendor's section. | As built | See RPT-BR-08 for the citation display rules in the summary | `artifacts/api-server/src/lib/comparison-report.ts` (`claimWithSources`, `csvCell`, `reportLines`, `summaryCsvRows`) |
| RPT-BE-13 | Each vendor shows its evidence status as one of four labels: "Complete: verified", "Partial: incomplete", "No readable evidence: unverified", or "Not recorded" when no status was saved. | As built | See RPT-BR-07 | `artifacts/api-server/src/lib/comparison-report.ts` (`evidenceStatusText`) |
| RPT-BE-14 | The executive summary is shown as claims. When the comparison has claim data, the CSV uses a table with the columns "Claim", "Supporting vendor", "Source page title" and "Source URL", and the PDF lists each claim with "Source:" lines. A claim with no sources is shown without a source. When there is no claim data, the summary text is shown, or "No executive summary is available." if there is none. | As built | | `artifacts/api-server/src/lib/comparison-report.ts` (`summaryCsvRows`, `summaryFor`, `reportLines`) |
| RPT-BE-15 | The competitor count in both reports is the number of competitors the comparison actually used. | As built | See RPT-BR-06 | `artifacts/api-server/src/lib/comparison-report.ts` (`reportCompetitorCount`) |
| RPT-BE-16 | In the CSV, any cell whose text begins with `=`, `+`, `-` or `@` (after optional spaces) is written with a leading apostrophe so spreadsheets show it as text. Every cell is wrapped in double quotes, and inner double quotes are doubled. | As built | See RPT-BR-07 | `artifacts/api-server/src/lib/comparison-report.ts` (`csvCell`) |
| RPT-BE-17 | The PDF is a single-font text document: US Letter pages, 50 lines per page, lines wrapped at 92 characters, and text limited to plain ASCII characters. Typographic dashes, bullets and quotes are replaced with ASCII equivalents, and other characters become "?". | As built | See RPT-BR-10 | `artifacts/api-server/src/lib/comparison-report.ts` (`toPdfAscii`, `wrapLine`, `buildPdfReport`) |
| RPT-BE-18 | Each download is built from the comparison as stored at the time of the request. The server does not keep a copy. | As built | See RPT-BR-05 | `artifacts/api-server/src/routes/comparisons.ts` (`sendComparisonReport`) |

## 5. Business rules

- **RPT-BR-01 – Ready only when complete.** A report is produced only when the comparison status is "done" and both the comparison data and the SWOT data are present. Otherwise the download is refused (RPT-BE-07 or RPT-BE-08). *Source:* `artifacts/api-server/src/routes/comparisons.ts`.
- **RPT-BR-02 – Owner window of five.** A signed-in user can download reports only for their five most recent comparisons, ordered by creation date, newest first. The window is the same one used for comparison history. *Source:* `artifacts/api-server/src/routes/comparisons.ts` (`HISTORY_LIMIT = 5`).
- **RPT-BR-03 – One refusal for all unavailable cases.** A comparison that belongs to someone else, is outside the owner's window, or does not exist gets the same "Comparison not found." message. The message does not say which case applies. *Source:* `artifacts/api-server/src/routes/comparisons.ts`.
- **RPT-BR-04 – Administrator scope.** An administrator can download a report for any comparison. The owner window and the ownership check do not apply. *Source:* `artifacts/api-server/src/routes/comparisons.ts`.
- **RPT-BR-05 – No stored copy.** Reports are built per request and are not saved, cached or shared. *Source:* `artifacts/api-server/src/routes/comparisons.ts`.
- **RPT-BR-06 – Competitor count precedence.** The competitor count shown is the stored count the comparison used. If none is stored, the count is the number of competitors in the saved competitor list. If that is also missing, the count is the number of products in the feature matrix minus one, and never below zero. *Source:* `artifacts/api-server/src/lib/comparison-report.ts` (`reportCompetitorCount`).
- **RPT-BR-07 – Evidence status labels and spreadsheet safety.** The four evidence labels in RPT-BE-13 are fixed text. In the CSV, text that starts with a formula character is prefixed with an apostrophe (RPT-BE-16). *Source:* `artifacts/api-server/src/lib/comparison-report.ts`.
- **RPT-BR-08 – Citations sit with their findings.** A claim or finding shows its own source URLs in square brackets after the text ("[Sources: ...]"). In the executive summary, each claim's source is labelled with the vendor name and, when known, the source page title. Vendor names come from the comparison's product list, falling back to the URL. Claims with no source are not given one. *Source:* `artifacts/api-server/src/lib/comparison-report.ts`.
- **RPT-BR-09 – File name.** The file name is `competitor-lens-comparison-<comparison ID>.<csv or pdf>`, for owners and administrators alike. *Source:* `artifacts/api-server/src/routes/comparisons.ts`.
- **RPT-BR-10 – PDF text rule.** PDF text is converted to plain ASCII after compatibility normalisation: bullets and middle dots become "-", en and em dashes become "-", curly quotes become straight quotes, and any other non-ASCII character becomes "?". The compatibility step splits accented letters into a base letter and a separate accent mark, so an accented letter such as "é" appears as "e?". *Source:* `artifacts/api-server/src/lib/comparison-report.ts` (`toPdfAscii`).
- **RPT-BR-11 – Downloads do not use the daily allowance.** Downloading a report does not count toward the daily comparison limit. Only creating a comparison is counted. *Source:* `artifacts/api-server/src/routes/comparisons.ts` (the usage count runs only in the create route).

## 6. Assumptions

- **A-01:** Priority is "As built" for every row because no priorities were set for this as-built spec.
- **A-02:** The administrator download routes are defined in `artifacts/api-server/src/routes/comparisons.ts`. The file `artifacts/api-server/src/routes/admin.ts` contains no report routes, although the brief named it. `admin.ts` is mounted before `comparisons.ts` and applies sign-in, approval and admin guards to every `/admin` path. The admin report routes in `comparisons.ts` repeat the same three guards.
- **A-03:** "Most recent" means ordered by the comparison's creation time, newest first, as the code does.
- **A-04:** `replit.md` does not describe report export. No conflict with the code was found in that file.
- **A-05:** The example values in the acceptance criteria are illustrative. They are not product data.
- **A-06:** Frontend behaviour (buttons, labels, notices) is specified in `requirements-frontend.md`. The download mechanics on the browser side are not repeated here.

## 7. Open questions

- **Q-01 (conflict – OpenAPI):** `lib/api-spec/openapi.yaml` lists a "409" response for the CSV download paths (owner and admin) but not for the PDF download paths (owner and admin). The code returns "409" for both formats. This spec follows the code. Confirm which should be documented.
- **Q-02 (failed comparisons):** A failed comparison is refused with "The report is available after the comparison is complete.", the same text as for a running comparison. Confirm whether a failed comparison should get different wording, or any report at all.
- **Q-03 (five-comparison window):** Owners lose download access to a comparison once six newer comparisons exist, because the window is the five most recent. Confirm that this is intended for downloads, not only for history.
- **Q-04 (indistinguishable refusals):** A user cannot tell whether a comparison exists or belongs to someone else (RPT-BR-03). Confirm this is intended.
- **Q-05 (download audit):** No record is kept of report downloads, including administrator downloads of other users' comparisons. `replit.md` requires append-only audit rows only for AI actions. Confirm whether report downloads should be audited. This is a question, not a requirement.
- **Q-06 (download limits):** There is no limit on how often a report can be downloaded. Confirm this is acceptable, since each download is built on request.
- **Q-07 (spreadsheet safety):** The CSV rule (RPT-BE-16) also changes legitimate values that begin with "-" or "+", for example "-5%". Confirm this is acceptable.
- **Q-08 (CSV encoding):** The CSV has no byte-order mark, and the code does not state the file's character encoding. Confirm the encoding that spreadsheet users need.
- **Q-09 (PDF characters):** Non-ASCII characters in vendor names or text appear as "?" in the PDF, and accented letters appear as the base letter followed by "?" (for example "é" becomes "e?"). The CSV keeps them. Confirm this is acceptable.
- **Q-10 (excluded data):** The reports leave out search grounding queries and sources, AI provider and model, the typical price range, and AI audit data. Confirm these exclusions are intended.
- **Q-11 (server errors):** The report code has no specific response for an unexpected failure while building a report. Confirm what the user should see in that case.
- **Q-12 (PDF pagination):** Pages after the first carry no page number, header or footer. Confirm this is acceptable.
