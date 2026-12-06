# Competitor Lens – Comparison (Backend) – Requirements (as built)

Status: **AS-BUILT.** This file describes what the code does today. It does not propose changes. Where code and `replit.md` disagree, or where behaviour looks unintended, the item is listed under Open questions.

Frontend requirements for the same area are in `requirements-frontend.md`. Acceptance criteria are in `acceptance-criteria-backend.md` and `acceptance-criteria-frontend.md`.

## 1. Summary

A signed-in, approved user submits one product for analysis, either as a public website address or as a pasted description of 20 to 5,000 characters. The backend checks the input, checks the user's daily allowance and the competitor count, records a comparison in the running state, and returns straight away. A background pipeline then runs five stages: find competitors, read vendor websites, compare, build a SWOT analysis, and save the result. Progress, results, provider attribution, audit entries and any failure message are stored on the comparison record. Each user can read only their five most recent comparisons. A sweeper marks comparisons that have been running for more than ten minutes as failed.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved user (role `user`) | Submit a product, follow the run, read the result, and see the last five analyses | Subject to the daily allowance |
| Administrator (role `admin`) | Same comparison workflow as a user | Exempt from the daily allowance. Still limited to their own comparisons on the routes in this area |
| Pending or blocked user | Cannot use the comparison workflow | Refused on every route in this area |
| Signed-out visitor | Cannot use the comparison workflow | Refused on every route in this area |
| Background pipeline and sweeper (system) | Run the five stages, record results, and close stuck runs | Acts as the configured AI service identity on behalf of the owner |

## 3. Scope

**In scope**
- `POST /comparisons`: create a comparison from a URL or a description.
- `GET /comparisons`: list the user's five most recent comparisons.
- `GET /comparisons/:comparisonId`: read one of those five comparisons in full.
- Input validation for URLs and descriptions.
- Competitor count selection and the admin-set maximum and default, as read at submission.
- The per-user daily allowance.
- The five-stage background pipeline, its progress, its audit entries, its failure handling, and its time limit.
- The stuck-run sweeper.
- The fields of the comparison record that these routes and the pipeline read or write.

**Out of scope**
- Report downloads (CSV and PDF, user and admin routes).
- Search grounding: the search-suggestion HTML and grounding sources. The pipeline stores them, but they belong to another area.
- Internal behaviour of the website reader: robots.txt, redirect handling, IP pinning and caching. This area only consumes its output.
- Prompt content, model settings, and output schemas of the AI providers.
- Admin settings screens and the admin comparison and AI activity views.
- Sign-in, sessions and user approval.

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| CMP-BE-01 | A signed-in, approved user can submit one product as a website address for analysis. The request is accepted and the user receives the new comparison number. | Must | Address rules in CMP-BR-04. Accepted requests return a 202 response. | `artifacts/api-server/src/routes/comparisons.ts` (POST `/comparisons`); `lib/api-spec/openapi.yaml` (`/comparisons` post) |
| CMP-BE-02 | A signed-in, approved user can submit one product as a pasted description for analysis. | Must | Length rules in CMP-BR-03. | `artifacts/api-server/src/routes/comparisons.ts`; `artifacts/api-server/src/lib/comparison-input.ts` |
| CMP-BE-03 | A website address is checked before anything is recorded: scheme, credentials, host form, and that every address the host resolves to is public. | Must | Rules in CMP-BR-04. Error texts are listed there. | `artifacts/api-server/src/lib/comparison-input.ts` |
| CMP-BE-04 | A description is trimmed and checked for length before anything is recorded. The trimmed text is stored. | Must | Rules in CMP-BR-03. | `artifacts/api-server/src/lib/comparison-input.ts` |
| CMP-BE-05 | The competitor count comes from the request. If the request does not give one, the configured default is used. The count must be between 1 and the configured maximum, as read at submission. | Must | Rules in CMP-BR-05. | `artifacts/api-server/src/routes/comparisons.ts`; `artifacts/api-server/src/lib/application-settings.ts` |
| CMP-BE-06 | The daily allowance is enforced for every non-admin user. A new analysis is refused when the user already has `DAILY_LIMIT` comparisons created in the last 24 hours. | Must | Rules in CMP-BR-01 and CMP-BR-02. | `artifacts/api-server/src/routes/comparisons.ts`; `artifacts/api-server/src/lib/application-settings.ts` |
| CMP-BE-07 | An accepted submission creates a comparison record in the running state at progress step 0. The record stores the input, the competitor count used, and the AI provider name. | Must | Provider rule in CMP-BR-13. | `artifacts/api-server/src/routes/comparisons.ts`; `lib/db/src/schema/comparisons.ts` |
| CMP-BE-08 | The pipeline starts in the background after the response is sent. The user does not wait for the run to finish. | Must | | `artifacts/api-server/src/routes/comparisons.ts` |
| CMP-BE-09 | Before the first stage, the pipeline confirms that the owner has an active AI actor mapping that matches the configured AI service identity. Otherwise the run fails. | Must | Failure handling in CMP-BE-17. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| CMP-BE-10 | Stage 1, find competitors: the pipeline identifies the subject product and the requested number of competitors, and stores them on the record. | Must | Result shape from `comparison-schemas.ts`. | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `artifacts/api-server/src/lib/comparison-schemas.ts` |
| CMP-BE-11 | Stage 2, read websites: the pipeline loads website evidence for the subject and each competitor and stores the count of pages read and pages failed. When any site was not fully read, a note listing those sites is written to the audit entry. | Must | Evidence handling in CMP-BR-10. The reader itself is out of scope. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| CMP-BE-12 | Stage 3, compare: the pipeline produces a comparison of the subject and the competitors and stores it, with an executive summary, on the record. | Must | Evidence handling in CMP-BR-10. | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `artifacts/api-server/src/lib/comparison-schemas.ts` |
| CMP-BE-13 | Stage 4, SWOT: the pipeline produces a SWOT analysis for each competitor relative to the subject, plus an overall block, and stores it on the record. | Must | Evidence handling in CMP-BR-10. | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `artifacts/api-server/src/lib/comparison-schemas.ts` |
| CMP-BE-14 | Stage 5, save result: the pipeline marks the record as done and sets its processed time. | Must | Rules in CMP-BR-11. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| CMP-BE-15 | Progress is written before each stage starts and as each stage completes, so the record shows the current step from 1 to 5. | Must | Rules in CMP-BR-11. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| CMP-BE-16 | Each stage writes an audit entry attributed to the AI service identity, acting for the comparison owner. The entry records the provider, the model where one applies, token counts, duration, page counts where relevant, and success or failure. | Must | Rules in CMP-BR-13. | `artifacts/api-server/src/lib/comparison-pipeline.ts` (audit writes in each stage helper) |
| CMP-BE-17 | When a stage fails, the record is marked failed, the readable error message is stored, the processed time is set, and a failure audit entry is written. Results saved by earlier stages stay on the record. | Must | Message limit in CMP-BR-12. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| CMP-BE-18 | A run that exceeds the pipeline time limit is stopped and marked failed with the timeout message. | Must | Limit in CMP-BR-09. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| CMP-BE-19 | With the `mock` AI provider, the pipeline makes no AI or web-search calls. It pauses about 1.5 seconds in the read-websites stage and again in the save stage. | Should | See Open questions Q-05. | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `artifacts/api-server/src/lib/analysis-provider.ts` |
| CMP-BE-20 | Stuck-run sweeper: when the server starts, and every five minutes after that, comparisons that are still running and were created more than ten minutes earlier are marked failed with the message "Interrupted, please retry". A failure audit entry is written for each. At most 100 are handled per sweep, oldest first. | Must | Rules in CMP-BR-08. See Q-03. | `artifacts/api-server/src/lib/stuck-comparisons.ts`; `artifacts/api-server/src/index.ts` |
| CMP-BE-21 | `GET /comparisons` returns the signed-in user's five most recent comparisons by creation time, in any status. Each item carries summary fields only: number, input type and value, status, progress step, competitor count used, creation time, and error. | Must | Window in CMP-BR-07. | `artifacts/api-server/src/routes/comparisons.ts` |
| CMP-BE-22 | `GET /comparisons/:comparisonId` returns the full record only when the comparison is one of the user's five most recent. Otherwise, or when the number is not a valid identifier, it returns "Comparison not found." | Must | Window in CMP-BR-07. | `artifacts/api-server/src/routes/comparisons.ts` |
| CMP-BE-23 | No route in this area returns another user's comparison. This applies to administrators as well. | Must | | `artifacts/api-server/src/routes/comparisons.ts`; `lib/db/src/schema/comparisons.ts` (row-level read policy) |
| CMP-BE-24 | Access: every route in this area requires a signed-in session, and creation and reads require approved status. A signed-out request gets "Sign in required." A pending or blocked user is refused and sees no comparisons. | Must | | `artifacts/api-server/src/middlewares/authorization.ts`; `artifacts/api-server/src/routes/comparisons.ts` |
| CMP-BE-25 | A refused submission (invalid input, competitor count out of range, or daily allowance reached) creates no comparison record and starts no pipeline. | Must | Check order in CMP-BR-06. | `artifacts/api-server/src/routes/comparisons.ts` |
| CMP-BE-26 | The daily allowance check and the creation of the record are serialized for each user, so simultaneous submissions cannot go past the allowance. | Must | Rule in CMP-BR-01. | `artifacts/api-server/src/routes/comparisons.ts` |

## 5. Business rules

- **CMP-BR-01 – Daily allowance.** The allowance is `DAILY_LIMIT`, a positive whole number. If it is unset, blank, not a whole number, zero or negative, the value is 10. The window is rolling: it runs from the moment of the new submission back 24 hours. The count includes every comparison the user owns that was created in the window, whatever its status (running, done or failed). A submission is accepted while fewer than the allowance of comparisons are in the window, so with nine already there the tenth is accepted. When the allowance is already used up (ten in the window, with the default), the submission is refused with "Daily analysis limit reached (10 per rolling 24 hours)." The number in the message is the configured allowance.
- **CMP-BR-02 – Administrator exemption.** Administrators are not subject to the allowance and are not refused on the daily count.
- **CMP-BR-03 – Description length.** The text is trimmed of surrounding spaces. After trimming it must have at least 20 characters. The untrimmed text must have no more than 5,000 characters. The stored text is the trimmed text. Refusal text: "Description must be between 20 and 5000 characters."
- **CMP-BR-04 – Website address.** An address is accepted only when all of these hold:
  - It parses as a URL after trimming, and its scheme is `http` or `https`.
  - It has no username and no password.
  - Its host contains a dot, and the host is not `localhost`.
  - The host does not end in `.localhost`, `.local`, `.internal`, `.test` or `.invalid`.
  - If the host is an IP address, it is not private or internal. Ranges refused include 0/8, 10/8, 100.64/10, 127/8, 169.254/16, 172.16/12, 192.168/16, 224 and above, and the IPv6 loopback, unspecified, unique-local, link-local and multicast forms, including IPv4-mapped forms of these.
  - If the host is a name, it resolves, and every address it resolves to is public.
  
  The stored address is the normalized URL text (for example `https://notion.so` is stored as `https://notion.so/`). Refusal texts: "Enter a valid public http(s) URL." (format, scheme or credentials); "Local and internal addresses are not allowed." (no dot, `localhost`, or reserved suffix); "Private and internal IP addresses are not allowed." (private IP or a name resolving to one); "The public website host could not be resolved." (name does not resolve). A value that is not text gets "Enter a URL or description.", and an input type other than URL or text gets "Choose URL or text input."
- **CMP-BR-05 – Competitor count.** The count is a whole number from 1 to the administrator's maximum. The maximum is stored as a number from 1 to 10, default 5. When the request gives no count, the default is used. The default is stored as a number from 1 to 10, default 2, and it is never higher than the maximum. Values outside the range are refused with "Choose between 1 and {maximum} competitors." The maximum and default are read at each submission, so a change applies to the next comparison without a restart.
- **CMP-BR-06 – Refusals and check order.** Checks run in this order: input validation (including the address lookup), then the daily allowance, then the competitor count, then creation. A refused submission creates no record and uses no allowance. Because the input is checked first, an invalid input never counts against the allowance. A user who has used up the allowance gets the allowance message even when the competitor count is also out of range.
- **CMP-BR-07 – History window.** The "recent" set is the owner's five most recent comparisons by creation time, in any status. Older comparisons stay stored but cannot be read through the routes in this area.
- **CMP-BR-08 – Stuck-run window.** A comparison is swept only when its status is running and its creation time is more than ten minutes before the sweep. A comparison exactly ten minutes old is not swept. The sweep does not use the time of the latest progress update.
- **CMP-BR-09 – Pipeline time limit.** A pipeline run is stopped 280 seconds (4 minutes 40 seconds) after it starts. A stopped run is recorded with: "Analysis timed out after 4 minutes 40 seconds. Please retry."
- **CMP-BR-10 – Evidence limitation.** A product whose evidence status is `unverified` (its website could not be read) gets two additions:
  - The executive summary ends with a line: "Evidence limitation: {names} could not be verified because their websites could not be read."
  - Each of its four SWOT categories in the competitor view is replaced with: "Not assessed: no readable vendor evidence was available."

  A product with status `incomplete` gets neither addition. Its evidence status and note are still stored.
- **CMP-BR-11 – Status, progress and processed time.** A new record is running at step 0. While running, the step is 1 to 5. The status becomes `done` only when stage 5 completes. The status becomes `failed` on any stage error or on the time limit. The processed time is set when the record becomes done, and also when it becomes failed. A failed record keeps the results written by earlier stages.
- **CMP-BR-12 – Stored error text.** A stored error message is cut to 1,000 characters.
- **CMP-BR-13 – AI attribution.** The record's AI provider is the configured `AI_PROVIDER` at submission (`gemini`, `openai` or `mock`). Every audit entry names the AI service identity as the actor and the owner as the user acted for. The find-competitors entry names the search provider when a separate search provider is used. The other entries name the analysis provider.
- **CMP-BR-14 – Resubmission.** Submitting the same input again after a failure creates a new comparison. It uses one allowance unit like any other submission. No separate retry route exists.

## 6. Assumptions

- **A-01:** The requirements describe the code in this worktree as read on 2026-12-06. `replit.md` was used as product context.
- **A-02:** Priorities follow the behaviour the code enforces. Behaviour that only the mock mode has is Should.
- **A-03:** "Approved" means the backend status is approved. "Admin" means the backend role is admin. Both are read from the user record on each request, as the authorization middleware does.
- **A-04:** Five files were not in the list but were read to confirm behaviour this area depends on: `artifacts/api-server/src/lib/application-settings.ts` (allowance and competitor settings), `artifacts/api-server/src/middlewares/authorization.ts` (access guards), `artifacts/api-server/src/lib/analysis-provider.ts` (provider names), `artifacts/api-server/src/index.ts` (sweeper start), and `artifacts/api-server/src/lib/website-fetcher.ts` (the evidence loader, described only as an input). Their internals are not specified here.
- **A-05:** Quoted messages are the exact strings in the code. They are shown in plain text and are not translated or reworded.
- **A-06:** Times are server times. "24 hours" and "ten minutes" are measured from the moment the server checks.
- **A-07:** "Competitor count" means the number of competitors, not including the subject product. The comparison covers the subject plus that many competitors.
- **A-08:** A request whose body fails the contract check is refused with "Provide a valid URL or text description." before any other check runs. See Q-02.

## 7. Open questions

- **Q-01 – Failed runs use the allowance.** The daily count includes failed and running comparisons (CMP-BR-01, CMP-BR-14). A failed run therefore uses one of the ten units, and a retry uses another. Is this intended? (Owner: product.)
- **Q-02 – Competitor count message.** The contract declares `competitorCount` as 1 to 10. If the request check enforces that range, a value such as 0 or 11 gets the generic message "Provide a valid URL or text description." instead of "Choose between 1 and {maximum} competitors." A value of 6 with a maximum of 5 gets the specific message. Which message is intended for out-of-range counts? (Owner: product and API.)
- **Q-03 – Sweeper can race with a live run.** The sweeper ages runs by creation time, not by last progress. The stage writes do not check that the record is still running. So if a run is still alive after the sweeper has marked it failed, a later progress write sets it back to running, and a later save sets it to done. The pipeline's own limit (4 minutes 40 seconds) normally ends a run well before the ten-minute sweep point, so this should be rare. Should the writes be guarded so that a swept run cannot change? (Owner: engineering.)
- **Q-04 – Scrape entry is recorded as a success.** When some vendor sites are not fully read, the read-websites audit entry is written with success set to true, and the limitation note is stored in its error field (CMP-BE-11). Is that the intended audit meaning? (Owner: engineering.)
- **Q-05 – Mock pauses are undocumented.** `replit.md` says the mock mode makes no AI or web-search calls. It does not mention the pauses of about 1.5 seconds in CMP-BE-19. Are the pauses intended for demonstrations? (Owner: product.)
- **Q-06 – Incomplete evidence is not labelled in the backend.** Only `unverified` products get the summary line and the "Not assessed" SWOT text (CMP-BR-10). `incomplete` products get neither, although the frontend marks them as limited data. Is that split intended? (Owner: product.)
- **Q-07 – Address check happens at submission only.** The name lookup in CMP-BR-04 runs once, when the request is made. How the reader fetches pages later is in the website reader area. Confirm that the reader repeats the public-address check at fetch time. (Owner: the website reader area.)
- **Q-08 – Provider recorded at submission, read again at run time.** The record's provider is taken when the request is made (CMP-BR-13). The pipeline reads the configured provider again when it starts. If the setting changes between the two, the record can show a provider other than the one that ran. Should the record keep the submission value only, or should the run store the provider it actually used? (Owner: engineering.)
- **Q-09 – Rolling window versus "daily" wording (code versus documentation).** `replit.md` and the code both use a rolling 24-hour window (CMP-BR-01). The frontend copy says the allowance "reset[s] with the daily allowance" and uses the word "daily" (see `requirements-frontend.md`, Q-FE-01). Both documents cannot be right. Which wording should the product use? (Owner: product.)

## 8. Traceability to acceptance criteria

Each requirement ID appears in at least one scenario in `acceptance-criteria-backend.md`. The full table is at the end of that file.
