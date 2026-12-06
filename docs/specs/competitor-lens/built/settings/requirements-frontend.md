# Settings (frontend) – Requirements (as built)

Status: describes the screens as they are built, reviewed 2026-12-06. No behaviour here is proposed. Backend rules are in `requirements-backend.md` and are referenced by ID, not repeated.

## 1. Summary

Two screens present the competitor-count settings. The admin workspace has a Settings tab where an administrator views and changes the maximum and default competitor counts, sees who last changed them, and reads the daily limit, AI provider, and AI service email. The analysis page (the dashboard) shows an approved user a competitor-count picker, starting at the stored default and bounded by the stored maximum, together with the current maximum, the daily allowance, and the AI service email.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Administrator | Change the competitor maximum and default; confirm the change saved | Uses the Settings tab in the admin workspace |
| Approved user | Choose how many competitors to include in a new analysis; see how many analyses remain today | Uses the picker on the analysis page |
| Pending, blocked, or anonymous visitor | Not applicable | Other pages handle these access states |

## 3. Scope

**In scope:**
- The Settings tab in the admin workspace: inputs, validation, save, feedback, loading and error states, read-only values.
- The competitor-count picker on the analysis page, and its bounds.
- The workspace settings panel on the analysis page, the daily research panel, and the headline that states the maximum.
- The analysis page's settings-unavailable state.
- Display of the recorded competitor count on past analyses.
- Accessibility and responsive behaviour of the above.

**Out of scope (not built):**
- Editing the daily limit, AI provider, or AI service email from the UI.
- Saving the picker's choice between visits. Each visit starts from the stored default.
- Showing the stored default on the analysis page (only the maximum is shown there).

## 4. Screens

| Screen ID | Name | Purpose | Requirements covered |
|---|---|---|---|
| SET-SCR-01 | Admin – Settings tab | Lets an administrator view and save the maximum and default competitor counts, and read the runtime limits | SET-FE-01 to SET-FE-09, SET-FE-20, SET-FE-21, SET-FE-22 |
| SET-SCR-02 | Analysis page – competitor picker and workspace settings | Lets an approved user choose the competitor count for a new analysis and see the current limits | SET-FE-10 to SET-FE-19, SET-FE-21, SET-FE-22 |

### States per screen

| Screen | State | When it appears |
|---|---|---|
| SET-SCR-01 | Loading | While the settings are being fetched; a placeholder replaces the form |
| SET-SCR-01 | Error | The settings could not be fetched; an error card with a retry control |
| SET-SCR-01 | Loaded (default) | Settings fetched; inputs show the saved values; Save is disabled because nothing has changed |
| SET-SCR-01 | Edited | An input differs from the saved values; Save is enabled if the values are valid |
| SET-SCR-01 | Invalid | A value is not a whole number from 1 to 10, or the default is above the maximum; an alert is shown and Save is disabled |
| SET-SCR-01 | Saving | A save is in progress; inputs are disabled, and Save shows a progress indicator |
| SET-SCR-01 | Saved (success) | The save succeeded; a success notice is shown; the inputs show the saved values |
| SET-SCR-01 | Save failed | The save did not succeed; an error notice is shown; typed values are kept |
| SET-SCR-02 | Loading | Settings or session are being fetched; a page skeleton is shown in place of the page |
| SET-SCR-02 | Settings unavailable | Settings could not be fetched; the page shows "Workspace unavailable" with a retry control |
| SET-SCR-02 | Ready | Form, picker, and panels are shown |
| SET-SCR-02 | Picker at minimum or maximum | The decrease control (at 1) or the increase control (at the maximum) is disabled |
| SET-SCR-02 | Submitting | A new analysis is being started; the picker and input are disabled, and the button reads "Starting analysis…" |
| SET-SCR-02 | Daily limit reached | An approved non-administrator has no allowance left; the analysis button is disabled and a notice is shown |

## 5. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| SET-FE-01 | The Settings tab shows the heading "Comparison settings" with the description "Control how many alternatives are included in each new market comparison." Below it is a "Competitor count" card with two labelled number inputs, "Maximum competitors" and "Default competitors", each with help text ("Choose a value from 1 to 10." and "Must not exceed the maximum."), a "Save settings" button, and a line showing the last updater and the update time. | Must | The line reads "Last updated by <email> · <date>", or "No update attribution recorded" when there is no updater. | `artifacts/competitor-lens/src/pages/admin.tsx` (Settings section) |
| SET-FE-02 | The Settings tab shows a read-only panel titled "Read-only limits" with "Daily limit", "AI provider", and "AI service email", and the note "Daily limits and service attribution are managed by the workspace configuration and cannot be changed here." | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (Settings section; `SettingsValue`) |
| SET-FE-03 | The two inputs are filled with the saved values the first time the settings load. Later background refreshes do not overwrite what the administrator has typed. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (initialisation with a one-time flag) |
| SET-FE-04 | A pair of values is invalid if either value is not a whole number from 1 to 10, or the default is greater than the maximum. When invalid, the Settings tab shows the alert "Use whole numbers from 1 to 10, and keep the default at or below the maximum.", marks the default input as invalid, and links the alert to that input. | Must | Checks run in the browser before any request is sent. They apply the rules in SET-BR-03. | `artifacts/competitor-lens/src/pages/admin.tsx` |
| SET-FE-05 | "Save settings" is disabled while the pair is invalid, while a save is in progress, and while both values equal the saved values. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` |
| SET-FE-06 | When a save succeeds, the inputs show the values the server returns, the settings data on both the admin and analysis pages is refreshed, and a notice appears with the title "Settings saved" and the description "The competitor maximum and default have been updated." | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` (save handler) |
| SET-FE-07 | When a save fails, a notice appears with the title "Settings were not saved" and the description "Check your connection and try again." The typed values are kept. The server's specific message is not shown. | Must | See SET-Q-09 for the server message. | `artifacts/competitor-lens/src/pages/admin.tsx` (save error handler) |
| SET-FE-08 | While the admin settings are loading, a placeholder is shown in place of the form. If they cannot be loaded, the card shows the title "Settings unavailable", the detail "Workspace settings could not be loaded. Your current configuration has not changed.", and a retry control that fetches again. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx`; shared query-error component |
| SET-FE-09 | While a save is in progress, both inputs are disabled. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx` |
| SET-FE-10 | The competitor picker shows the label "Competitors", a decrease control, a numeric input, an increase control, and help text "Choose from 1 to N." where N is the current maximum. The picker's group is labelled "Choose competitor count". | Must | | `artifacts/competitor-lens/src/components/competitor-count-picker.tsx`; `artifacts/competitor-lens/src/pages/dashboard.tsx` (picker placement) |
| SET-FE-11 | The numeric input and the two controls change the count by one step. The input is bounded to 1 through the maximum. A typed value that is a whole number within those bounds is applied. Any other typed value is not applied, and the displayed count stays at the last applied value. | Must | | `artifacts/competitor-lens/src/components/competitor-count-picker.tsx` |
| SET-FE-12 | If the count passed to the picker is above the maximum or below 1, the picker displays the nearest bound. It does not report the change to the page. The safe maximum is the stored maximum limited to the range 1 to 10. | Must | | `artifacts/competitor-lens/src/components/competitor-count-picker.tsx` |
| SET-FE-13 | The picker starts at the stored default. The count sent with a new analysis is the picker's count clamped to the current maximum, or the stored default when the user has not changed it. The user's choice is kept on the page until it is reloaded. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` (count calculation and submit) |
| SET-FE-14 | The analysis page headline line reads "We'll find up to N similar tools…", where N is the stored maximum. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| SET-FE-15 | The workspace settings panel on the analysis page shows "Maximum competitors" with the stored maximum, "Available today" with the remaining count (or "Unlimited" for an administrator), "AI service attribution" with the AI service email, and a research note. The stored default is not shown on this panel. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` (aside) |
| SET-FE-16 | The daily research panel shows "<used> of <limit> analyses used today", a progress bar for used over limit, and "<remaining> comparison(s) remaining today". For an administrator the line reads "Administrator accounts are exempt from the daily limit." | Must | Singular "comparison" when remaining is 1. | `artifacts/competitor-lens/src/pages/dashboard.tsx` (daily research panel) |
| SET-FE-17 | When an approved non-administrator has no allowance left, the analysis button is disabled and the text "Daily comparison limit reached." appears. If the submit action runs anyway, the page shows a notice with the title "Daily limit reached". | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| SET-FE-18 | When the settings cannot be loaded on the analysis page, the page shows the title "Workspace unavailable", the text "We could not load your workspace settings. Try again shortly.", and a "Retry" button that fetches the session and settings again. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| SET-FE-19 | Each past analysis in the recent list shows "<N> competitors" using the count recorded on that comparison. When no count was recorded, it shows a dash. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` (history list; detail header) |
| SET-FE-20 | The Settings tab is part of the admin workspace, which is restricted to administrators. An approved non-administrator does not see the Settings tab. | Must | Access enforced by the page gate and by SET-BE-10. | `artifacts/competitor-lens/src/pages/admin.tsx` (tab list; page gate) |
| SET-FE-21 | Each input and control on both screens has a visible label or accessible name. Help text is linked to its input. The picker's decrease and increase controls are named "Decrease competitors" and "Increase competitors". Focus is shown by a visible ring on every control. | Must | | `artifacts/competitor-lens/src/components/competitor-count-picker.tsx`; `artifacts/competitor-lens/src/pages/admin.tsx` |
| SET-FE-22 | The controls are usable at phone width. The picker's controls are at least 44 pixels square. On wide screens the admin form and read-only panel sit side by side; on narrow screens they stack. On the analysis page the workspace panel sits beside the form on wide screens and below it on narrow screens. | Must | | `artifacts/competitor-lens/src/pages/admin.tsx`; `artifacts/competitor-lens/src/pages/dashboard.tsx`; `artifacts/competitor-lens/src/components/competitor-count-picker.tsx` |

## 6. Business rules (frontend)

Frontend rules restate backend rules only where the screen applies them:

- **Validity on the admin screen** matches SET-BR-01 to SET-BR-03 for the browser check. The server remains the authority; a save that passes the browser check can still be refused.
- **Picker bounds** match SET-BR-04: the picker never offers a count below 1 or above the stored maximum.
- **Daily allowance display** matches SET-BR-07: administrators see "Unlimited" and the exemption line; other users see the remaining count.

## 7. Assumptions

- **SET-A-07:** The admin Settings tab and the analysis-page picker are the only screens in this area. The rest of the analysis page is out of scope.
- **SET-A-08:** Sample copy in the acceptance criteria is taken verbatim from the code. Where the code uses a typographic apostrophe or an ellipsis, the criteria use the same characters.
- **SET-A-09:** "Daily limit reached" and the other notices are shown as toast notices, as built.
- **SET-A-10:** Responsive behaviour is described at a phone width of about 375 pixels and a desktop width of about 1280 pixels, the widths used for the project's mockups.

## 8. Open questions

- **SET-Q-09 (behaviour to confirm).** When a save fails, the admin sees a generic message, and the server's specific message (for example "Default competitors cannot exceed the maximum.") is not shown. On the analysis page, the server's message is shown. Is the generic message on the admin screen intended?
- **SET-Q-10 (behaviour to confirm).** A refused analysis request with a count outside the range is shown as an inline message below the URL or text field, not beside the picker. Is that placement intended?
- **SET-Q-11 (behaviour to confirm).** The picker's choice is held only in the page until it is reloaded, so a user who picks a non-default count sees the stored default again after a reload. Is that intended?
