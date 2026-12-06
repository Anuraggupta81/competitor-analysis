# Competitor Lens – Comparison (Frontend) – Requirements (as built)

Status: **AS-BUILT.** This file describes what the interface does today. It does not propose changes. Where the wording or behaviour looks unintended, or conflicts with `replit.md` or the backend, the item is listed under Open questions.

Backend requirements, business rules (CMP-BR-xx) and their open questions are in `requirements-backend.md`. This file refers to them by ID and does not repeat them.

## 1. Summary

The comparison workspace is the signed-in home page. It has three parts: an analysis form where the user chooses a website address or a pasted description and a competitor count, a list of the user's five most recent analyses, and a result area. The result area shows the running progress of the selected analysis, a failure notice with a retry, or the full result in four tabs. The page refreshes every two seconds while an analysis is running. This file covers the analysis input and the results display. The report export buttons and the search grounding panel are described by other areas and are not specified here.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved user | Start an analysis from a website address or a description, follow it, and read the findings | The page is shown only to approved users (see the access area) |
| Administrator | Same as the approved user | Sees "Unlimited" for the daily allowance and an "Admin" link in the navigation. The link and admin pages are out of scope |
| Returning user | Reopen one of the last five analyses and read it | Selection is kept in the page address |

## 3. Scope

**In scope**
- The workspace layout on the home page: header badge, navigation links, sidebar, analysis form, workspace settings panel, and result area.
- The analysis form: input type choice, website address field, description field, example addresses, competitor count picker, submit button, and inline messages.
- The daily allowance display and the limit message.
- The recent analyses list and its states.
- The running view, including progress steps and the two-second refresh.
- The completed result: heading, metrics, summary, products reviewed, comparison table, feature matrix, and SWOT tabs.
- The failed view and its retry action.
- The notices (toasts) for submission, completion and failure.
- Loading, empty and error states of the workspace.
- Responsive behaviour and keyboard and screen reader basics for these parts.

**Out of scope**
- The report export buttons (PDF and CSV) and the report download messages.
- The search grounding panel (search queries and sources, and the search suggestion HTML).
- The account menu and sign-out, and the navigation to the admin pages.
- The pending, blocked and sign-in pages.
- The admin pages and their settings.
- Page layout outside the home page.

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| CMP-FE-01 | The home page shows a header with the product wordmark, a Dashboard link, an Admin link for administrators only, and a badge that shows the AI provider in use. The page title is "Dashboard — Competitor Lens". | Must | Badge labels in Q-FE-05. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-02 | The sidebar shows a "New analysis" button, the "Recent (last 5)" list with a count such as "3/5", and the "Daily research" panel. | Must | List states in CMP-FE-12. Allowance in CMP-FE-09. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-03 | The analysis form offers two input types as tabs: "Website URL" and "Paste context". Switching tabs keeps the value already typed. | Must | Q-FE-07. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-04 | The website address field is labelled "Product website URL", has the placeholder "https://yourproduct.com", and sits with four example chips: notion.so, hubspot.com, mailchimp.com and figma.com. A chip fills the field with that address using the https scheme. | Must | Browser validation in Q-FE-02. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-05 | The description field is labelled "Product description", accepts up to 5,000 characters, shows a counter such as "120 / 5,000", and shows a hint: "At least 20 characters" while the trimmed text is shorter than 20 characters, and "20–5,000 characters" otherwise. | Must | Rules in CMP-BR-03. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-06 | The competitor count picker is labelled "Competitors". It has a decrease button, a number field, and an increase button, and shows "Choose from 1 to {maximum}." The value starts at the configured default (clamped to the maximum). The buttons stop at 1 and at the maximum. The number field ignores entries that are not whole numbers in range. The picker is disabled while an analysis is starting. | Must | Rules in CMP-BR-05. | `artifacts/competitor-lens/src/components/competitor-count-picker.tsx`; `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-07 | The submit button is labelled "Analyze market". It is disabled while the input is empty, while a description is outside 20 to 5,000 characters, while the daily allowance is used up for a non-admin user, and while a submission is in progress. While a submission is in progress it reads "Starting analysis…" with a spinner. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-08 | Input messages: a server refusal with the input rules (status 400) is shown under the input, with the text that the server sent. Its field is marked invalid for assistive technology. The message clears when the user edits the input. | Must | Texts in CMP-BR-03 and CMP-BR-04. Q-FE-03 and Q-FE-04. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-09 | The daily allowance is shown in three places: the sidebar panel ("{used} of {limit} analyses used today" with a bar and "{n} comparisons remaining today"), the workspace settings panel ("Available today"), and under the submit button when it is used up ("Daily comparison limit reached."). Administrators see "Unlimited" and the note "Administrator accounts are exempt from the daily limit." | Must | Rules in CMP-BR-01 and CMP-BR-02. Q-FE-01. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-10 | A successful submission opens the new analysis in the result area, clears the input, and shows the notice "Analysis started". | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-11 | A submission refused for another reason shows a notice: "Daily limit reached" with the server text when the allowance is used up, or "Analysis could not start" with the server text otherwise. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-12 | The recent analyses list shows a loading placeholder, an error message "History unavailable." with a Retry button, the empty text "No comparisons yet", or up to five items. Each item shows the host name (or the start of a description), a status pill, the competitor count used, and the time since it was created. The selected item is marked as the current item. | Must | Window in CMP-BR-07. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-13 | Selecting an analysis: the page opens the one named in the address (the `comparison` value), or the most recent one when no value is given. The result area shows a loading placeholder, the error "This comparison could not load." with a Retry button, or the result. When the page is opened with "new" set, the form is shown with no analysis selected. | Must | Q-FE-08 for the state after a page reload. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-14 | While an analysis is running, the result area shows the analysed input, a live status line ("Step {n} of 5: …"), five step markers with the active and completed steps marked, and the list of competitors found once stage 1 has saved them. | Must | Step texts in the frontend spec ACs. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-15 | While any analysis in the list is running, the list refreshes every two seconds. While the selected analysis is running, it refreshes every two seconds. Refresh stops when there is nothing running. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-16 | A completed analysis shows a heading "{subject}, in context.", a line with the number, the analysis time, the competitor count and the provider label, and three metric tiles: Competitors, Typical price range (or "Not available"), and Free plans. Four tabs follow: Summary, Comparison, Feature matrix, and SWOT. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-17 | The Summary tab shows the executive summary (as claims with source links where claims exist, otherwise as plain text) and the "Products reviewed" section, with the subject card marked "Subject" and a card for each competitor. | Must | Source links are shown per claim. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-18 | The Comparison tab shows a table with one row per product and the columns Product, Pricing, Key features, Market position, Tone, Current offers, and Evidence pages. The subject row is highlighted and carries a "Subject" tag. Each claim shows its source links under it. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-19 | The Feature matrix tab shows a table of features against products with a check mark (labelled "Available") or a cross (labelled "Not identified") and the source links for each cell. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-20 | The SWOT tab shows an overall comparison block and, for each competitor, a card with four categories: Strengths, Weaknesses, Opportunities, Threats. When no SWOT was saved, it shows "No SWOT findings were saved for this comparison." | Must | Evidence text from CMP-BR-10. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-21 | When a completed analysis includes a product with incomplete or unverified evidence, a notice appears above the tabs: "Limited data for {names}." followed by an explanation. Those products are labelled "Limited data" in the Comparison tab. | Must | Q-FE-09. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-22 | A failed analysis shows the heading "Analysis stopped before completion", the saved error text (or "The source could not be processed. You can retry the original input." when there is none), and a "Retry original input" button. The retry sends the same input and competitor count as a new analysis. The button shows a spinner and is disabled while the retry is sent. | Must | Q-FE-11. Rules in CMP-BR-14. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-23 | The first time the page sees an analysis as complete or failed, it shows a notice: "Analysis complete" with "Your comparison results are ready.", or "Analysis failed" with the saved error text (or "The comparison could not be completed."). Each analysis and status pair shows its notice once while the page stays open. | Must | Q-FE-06. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-24 | The workspace shows a placeholder while the user and settings load. If they cannot load, it shows "Workspace unavailable", the text "We could not load your workspace settings. Try again shortly.", and a Retry button. | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-25 | Responsive behaviour: at phone width the navigation moves into the page body under the New analysis button, the sidebar sits above the main content, the daily research panel is hidden, and the workspace settings panel appears below the form. The comparison table and the feature matrix scroll sideways inside their own boxes. The step names under the progress markers are hidden on the smallest widths. | Must | Q-FE-10. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |
| CMP-FE-26 | Keyboard and assistive technology: every control is reachable with the keyboard and shows a visible focus ring; the input type tabs and the result tabs expose their selected state; the input fields are linked to their labels, and to their messages when there is one; the running status is announced politely; each link states its destination (for example, "Open … source …"). | Must | | `artifacts/competitor-lens/src/pages/dashboard.tsx`; `artifacts/competitor-lens/src/components/competitor-count-picker.tsx` |
| CMP-FE-27 | Each result shows the attribution line: "Generated with {provider label} · updated {time}. Validate material decisions against primary sources." The time appears only when the analysis has a processed time. | Must | Provider labels in Q-FE-05. | `artifacts/competitor-lens/src/pages/dashboard.tsx` |

## 5. Business rules

The business rules that the interface relies on are owned by the backend. They are listed in `requirements-backend.md` under CMP-BR-01 to CMP-BR-14. The frontend mirrors these rules for display: CMP-BR-03 (description length), CMP-BR-04 (address format), CMP-BR-05 (competitor count range), and CMP-BR-01 and CMP-BR-02 (allowance). The server remains the authority on every rule.

## 6. Assumptions

- **A-FE-01:** There is one screen in this area: the dashboard workspace at the home page. No screen ID is assigned, because this package uses the `CMP` prefix for every item. Acceptance criteria tag each scenario with the CMP-FE item it covers and with the state it describes.
- **A-FE-02:** The competitor count picker is a component in its own file, used only on this page. Its behaviour is included here because it is part of the analysis form. It was read from `artifacts/competitor-lens/src/components/competitor-count-picker.tsx`, which was not in the original list.
- **A-FE-03:** Sample values in the acceptance criteria (for example, "notion.so", "Notion" and "Acme Forms") are illustrative. The interface shows whatever the data holds.
- **A-FE-04:** Quoted text is the exact text in the code. Characters such as the en dash in "20–5,000" and the ellipsis in "Starting analysis…" are kept as they are written.
- **A-FE-05:** "Recent" means the five most recent analyses, as the list is loaded from the backend.
- **A-FE-06:** The search grounding panel and the export buttons are excluded (see Scope). Where they appear in the result area, they are not described here.

## 7. Open questions

- **Q-FE-01 – "Reset" wording conflicts with the rolling window (code versus documentation).** The limit notice says "Your available comparisons reset with the daily allowance." and the panel says "Daily research". The backend and `replit.md` use a rolling 24-hour window with no fixed reset time (CMP-BR-01). Which wording should the product use? (Owner: product.)
- **Q-FE-02 – Browser validation on the address field.** The address field uses the URL input type without disabling browser checks. An address without a scheme, such as "notion.so", is stopped by the browser's own message before the app's message can appear. Is the browser message acceptable, or should the app's message ("Enter a valid public http(s) URL.") be shown instead? (Owner: product.)
- **Q-FE-03 – Empty-input message is unreachable.** The submit button is disabled while the input is empty, so the message "Enter a website to compare." cannot normally appear. Should the button stay enabled so that the message can show? (Owner: product.)
- **Q-FE-04 – Two wordings for the description rule.** The form says "Text must contain 20–5,000 characters." while the server says "Description must be between 20 and 5000 characters." Users see whichever check fails first. Which wording should be used? (Owner: product.)
- **Q-FE-05 – Provider labels.** The badge says "Demo · Gemini" for the Gemini provider and "Demo · Mock" for mock, and "Live · OpenAI" for OpenAI. The "Live · Tavily" label cannot appear on a stored analysis, because stored providers are only `gemini`, `openai` or `mock` (CMP-BR-13). Are these labels intended, and does "Demo" describe Gemini correctly? (Owner: product.)
- **Q-FE-06 – Notice on first view of an old analysis.** The completion notice is shown the first time the page sees an analysis as complete. So opening an older completed analysis after a page load also shows "Analysis complete". Is that intended? (Owner: product.)
- **Q-FE-07 – Shared value across input types.** Switching between the website and description tabs keeps the same text in the field. A web address can therefore become a description, and a description can become an address. Is that intended? (Owner: product.)
- **Q-FE-08 – Selection after reload.** The selected analysis is kept in the address (`comparison` value). The competitor count chosen in the picker is kept only until the page is reloaded. Is that the intended persistence? (Owner: product.)
- **Q-FE-09 – "Limited data" wording.** The notice and the table label treat incomplete and unverified products alike. The backend treats only unverified products specially (Q-06 in `requirements-backend.md`). Confirm that the same label is wanted for both. (Owner: product.)
- **Q-FE-10 – Daily usage bar hidden on phones.** The daily research panel with its usage bar is hidden below the medium breakpoint. On phones the remaining allowance is still shown in the workspace settings panel and under the submit button. Is that enough? (Owner: product.)
- **Q-FE-11 – Retry uses the allowance.** "Retry original input" sends a new analysis that uses an allowance unit (CMP-BR-14). Is that intended, and should the user be told? (Owner: product.)
- **Q-FE-12 – Header copy shows the maximum.** The amber line says "We'll find up to {maximum} similar tools…", using the maximum rather than the count selected in the picker. Should the line show the selected count? (Owner: product.)

## 8. Traceability

Each CMP-FE item has at least one UI acceptance criterion in `acceptance-criteria-frontend.md`. The traceability table is at the end of that file.
