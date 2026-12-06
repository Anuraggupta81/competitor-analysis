# Report export (as built) – Frontend Requirements

Status: AS-BUILT. This file describes what the existing interface does now. It does not propose changes.

## 1. Summary

Report export is offered in two places. On the user's dashboard, the comparison result header has "Export PDF" and "Export CSV" buttons. In the administrator's "All comparisons" view, the comparison detail dialog has "PDF" and "CSV" buttons. Each button asks the server for the report, and the browser saves the file. While a download is being prepared the button says so and both export buttons are disabled. A failed download shows a notice titled "Report download failed". The frontend does not build the report itself; it only requests and saves it.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved user | Export a finished comparison from the dashboard | Sees the buttons on their own result |
| Administrator | Export a finished comparison from the All comparisons detail dialog | Read-only record view |

## 3. Scope

**In scope (as built):**
- The dashboard export buttons and their states, labels and notices.
- The administrator detail dialog export buttons, their states and notices.
- Saving the downloaded file and the name it is given.
- Keyboard and accessibility basics for these controls and for closing the administrator dialog.

**Out of scope (as built):**
- Any preview of the report in the interface.
- Export options, such as choosing sections or formats other than CSV and PDF.
- Success messages after a download. None exist.
- Explanatory text for why an export is unavailable. None exists.
- Exporting from the history list without opening a comparison.

## 4. Functional requirements

Priority is "As built" for every row because this is an as-built spec. No priorities were assigned. Source paths are repository files.

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| RPT-FE-01 | The dashboard comparison result header shows two buttons, "Export PDF" and "Export CSV", next to the comparison heading. Each button has a download symbol before its label. | As built | Shown for every comparison result panel, whatever its status | `artifacts/competitor-lens/src/pages/dashboard.tsx` (result header, buttons `button-export-pdf` and `button-export-csv`) |
| RPT-FE-02 | On the dashboard, both export buttons are enabled only when the comparison status is "done" and no download is in progress. Otherwise they are shown disabled. | As built | | `artifacts/competitor-lens/src/pages/dashboard.tsx` (`disabled={detail.status !== "done" \|\| downloading !== null}`) |
| RPT-FE-03 | While a dashboard download runs, the button that was clicked changes its label to "Preparing PDF…" or "Preparing CSV…", and both export buttons are disabled until the download finishes or fails. | As built | | `artifacts/competitor-lens/src/pages/dashboard.tsx` (`downloadReport`, `downloading` state) |
| RPT-FE-04 | When a dashboard or administrator download succeeds, the browser saves the file as `competitor-lens-comparison-<comparison ID>.pdf` or `.csv`. No message is shown in the interface. | As built | The file name is set by the page, not taken from the server | `artifacts/competitor-lens/src/pages/dashboard.tsx`; `artifacts/competitor-lens/src/pages/admin.tsx` (`downloadReport`) |
| RPT-FE-05 | When a dashboard download fails, a notice titled "Report download failed" appears. Its text is the message the server returned, or "The report could not be downloaded." when the reply is not readable. If the request itself fails, the text is the error text reported by the browser. | As built | Open question Q-03 on the browser-error text | `artifacts/competitor-lens/src/pages/dashboard.tsx` (`downloadReport`, `toast`) |
| RPT-FE-06 | The administrator comparison detail dialog shows "PDF" and "CSV" buttons in its header only when the loaded comparison status is "done". While a download runs, the clicked button shows "Preparing…" and both buttons are disabled. | As built | Unlike the dashboard, the buttons are hidden, not shown disabled, when the status is not "done" or while the detail is loading | `artifacts/competitor-lens/src/pages/admin.tsx` (`ComparisonDialog`, `button-admin-export-pdf`, `button-admin-export-csv`) |
| RPT-FE-07 | When an administrator download fails, the same "Report download failed" notice as RPT-FE-05 appears, with the same text rules. | As built | | `artifacts/competitor-lens/src/pages/admin.tsx` (`downloadReport`) |
| RPT-FE-08 | The administrator detail dialog is a read-only record. Its header reads "Read-only record · #<comparison ID>" above the title "Comparison detail". It is announced as a dialog named "Comparison detail". Its close control is labelled "Close comparison detail". Clicking the dark area outside the dialog also closes it. | As built | | `artifacts/competitor-lens/src/pages/admin.tsx` (`ComparisonDialog`, `button-close-comparison`) |
| RPT-FE-09 | On a phone-width screen, the dashboard export buttons appear below the comparison heading rather than beside it. On wider screens they sit to the right of the heading. | As built | | `artifacts/competitor-lens/src/pages/dashboard.tsx` (header flex container, `sm:flex-row`) |
| RPT-FE-10 | Both export controls are native buttons, so keyboard users can reach them in tab order and activate them with Enter or Space. The close control of the administrator dialog is also a native button. | As built | Relies on native button behaviour; no custom key handling was found | `artifacts/competitor-lens/src/pages/dashboard.tsx`; `artifacts/competitor-lens/src/pages/admin.tsx` |

## 5. Business rules

No frontend-specific business rules. The rules that decide whether a report exists, who can download it, and what the file contains are in `requirements-backend.md` (RPT-BR-01 to RPT-BR-11). The frontend follows the server's answer.

## 6. Assumptions

- **A-01:** Priority is "As built" for every row because no priorities were set for this as-built spec.
- **A-02:** The dashboard export buttons are described for the comparison result panel the user sees after opening one of their own comparisons. The page's other states are not described here.
- **A-03:** No screen IDs (SCR-) are assigned because this package has no mockups. The acceptance criteria tag each scenario with the page and the requirement IDs instead.
- **A-04:** The download request is sent with the signed-in browser session, so the interface does not handle any token itself. This is not a separate requirement.
- **A-05:** The exact label text, notice titles and messages come from the source files and are quoted as written, including the Unicode ellipsis "…" in the dashboard labels.
- **A-06:** `replit.md` does not describe report export, and no conflict with the code was found there.

## 7. Open questions

- **Q-01 (keyboard dismissal):** The administrator dialog has no keyboard "Escape" handler in the source, and no code was found that returns focus to the button that opened it. Confirm whether either is required.
- **Q-02 (visible focus):** The export buttons and the close control do not set their own focus style in the source, so they rely on the browser's default focus outline. Confirm whether a specific focus style is required.
- **Q-03 (browser error text):** When the request itself fails (for example, no connection), the notice shows the browser's own error text. Confirm whether a plain message such as "The report could not be downloaded." should be shown instead.
- **Q-04 (busy announcements):** The "Preparing" label change is not announced to screen readers in the source, and the notice's live-region behaviour is not set in the page code. Confirm the expected announcement behaviour.
- **Q-05 (disabled explanation):** A disabled dashboard export button gives no reason. Confirm whether a reason is needed. This is a question, not a requirement.
- **Q-06 (admin button states):** The dashboard shows export buttons disabled when a comparison is not done, but the administrator dialog hides them. Confirm whether the two should match.
- **Q-07 (refusal text in the notice):** The notice shows the server's error text as written. For a blocked or pending user it would show the words "blocked" or "pending". Those users should not reach these pages, so confirm whether this path needs its own wording.
- **Q-08 (success feedback):** There is no confirmation after a successful download beyond the browser's own download behaviour. Confirm whether that is intended.
