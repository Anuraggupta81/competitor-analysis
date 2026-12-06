# AI providers and AI attribution – Backend Requirements (as built)

Status: AS-BUILT. Each requirement describes what the code does today. Where the code and the project notes (`replit.md`, `.agents/memory/ai-provider-failures.md`, `.agents/memory/product-scope.md`) disagree, the row is marked and the conflict is listed under Open questions. No behaviour here is proposed.

## 1. Summary

Competitor Lens runs each comparison through an AI provider (Gemini, OpenAI, or a built-in mock) and, for competitor discovery, through a search provider (Tavily or Gemini Google Search grounding). This area covers how the provider is chosen and configured, how provider calls are timed, retried and validated, how provider failures are classified and recorded, and how every AI stage is attributed. AI work runs under one fixed AI service identity, and each stage is linked to the approved human on whose behalf it runs. Attribution mappings and AI audit rows are kept as history: mapping rows are never deleted and audit rows are append-only.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Signed-in approved user | Get a comparison whose facts come from fetched vendor evidence and whose failures are explained | Sees results and failure messages; does not configure providers |
| Administrator | Trust that AI work is attributed to the service identity and traceable to the human | Reads audit rows through database rules; the admin screen is out of scope here |
| Operator (owner of the deployment) | Select providers, supply keys, set the service identity, and start the app safely | Works through environment configuration and startup seeding |
| AI service identity (non-person) | Acts as the actor on every AI stage | Cannot sign in; exists as an approved service account row |

## 3. Scope

**In scope:**
- Selection of the analysis provider (`AI_PROVIDER`) and the discovery provider (`SEARCH_PROVIDER`).
- The Gemini and OpenAI adapters for comparison and SWOT, and the Gemini-based structuring and grounding paths used for discovery.
- The mock provider.
- Request timeouts, the per-comparison deadline, retry rules, output validation, citation and market-share checks, and input redaction and capping sent to models.
- Classification and sanitisation of provider errors, and the safe messages shown to users.
- The AI service identity: configuration, startup seeding, login refusal, and session handling.
- AI actor mappings: creation at login, the active-mapping check before AI work, the append-only history rule, and the startup migration.
- The AI audit log: one row per stage, its fields, its append-only rules, and its read rule.
- Attribution fields on comparisons and in the settings response.
- The dashboard attribution display is covered in `requirements-frontend.md`.

**Out of scope:**
- The internals of the Tavily Search adapter (`artifacts/api-server/src/lib/tavily-search-provider.ts`), including its basic-depth setting and 30-second timeout. These are referenced only where they affect the provider flow. Tavily Research is not used by the code reviewed here.
- The website reader (`artifacts/api-server/src/lib/website-fetcher.ts`) and its robots, IP-pinning, and caching rules. Its output is an input to this area.
- Comparison creation, the per-user daily limit, and the competitor-count settings (comparison and settings area).
- The stuck-run sweeper's schedule and its effect on comparison status, beyond the audit row it writes.
- Admin oversight: the AI activity screen, the `/admin/ai-activity` listing, the "Processed by" field in admin comparison detail, and the admin users list's active-mapping column. These belong to the admin oversight area.
- Google account authentication flow except the mapping and service-identity rules.
- Any use of AI actor identity to act on Gmail or other Google APIs. Not built and not requested.

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| AIP-BE-01 | The system reads the AI provider setting at the start of each comparison. Accepted values are `gemini` (default), `openai`, and `mock`. The value is trimmed and lower-cased. Any other value is refused. | Must | Creating a comparison reads the setting and stores the value on the comparison; an unknown value throws and no comparison row is saved | `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/routes/comparisons.ts` |
| AIP-BE-02 | The system reads the search provider setting. Accepted values are `tavily` (default) and `gemini`. It is used only for competitor discovery. | Must | Unknown values throw | `artifacts/api-server/src/lib/analysis-provider.ts` |
| AIP-BE-03 | When the AI provider is `mock`, the comparison uses built-in sample data. No AI provider, no search provider, and no AI key is read for analysis or discovery. Each mock call waits 1.5 seconds. Mock output is sample data, not verified vendor content. | Must | The pipeline still reads vendor websites in the scrape stage (see Open questions) | `artifacts/api-server/src/lib/mock-analysis-provider.ts`; `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| AIP-BE-04 | With the Gemini analysis provider, comparison and SWOT are requested as JSON that follows the required output shape. Google Search is not enabled for these two stages. The model is the `GEMINI_MODEL` setting, defaulting to `gemini-3.8-flash`. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-05 | With the OpenAI analysis provider, comparison and SWOT are requested through the OpenAI Responses interface with a strict JSON schema. The model is the `OPENAI_MODEL` setting, defaulting to `gpt-4o-mini`. The SDK's own retries are disabled. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-06 | With `SEARCH_PROVIDER=tavily`, competitor discovery uses the Tavily search results as evidence and asks Gemini to structure them into the subject and competitors. Each product must cite at least one result URL from the search, copied exactly. | Must | Gemini is also the structuring model when the analysis provider is OpenAI | `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/lib/provider-adapters.ts`; `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| AIP-BE-07 | With `SEARCH_PROVIDER=gemini`, competitor discovery uses Gemini Google Search grounding. Each product must cite at least one grounded source URL. Grounding sources are limited to http and https URLs. | Must | Gemini grounding does not run for comparison or SWOT | `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-08 | Each required key is read only when a comparison builds its provider. If the key is missing, that comparison fails with a message naming the missing key. The system does not switch to another provider. | Must | The keys are `GEMINI_API_KEY` (analysis or structuring or grounding), `OPENAI_API_KEY` (OpenAI analysis), and `TAVILY_API_KEY` (Tavily search). No check happens at startup or when a comparison is created. | `artifacts/api-server/src/lib/provider-adapters.ts`; `artifacts/api-server/src/lib/tavily-search-provider.ts`; `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| AIP-BE-09 | Key values are not returned in responses, written to audit rows, or included in error messages. Only configuration key names appear in messages. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts`; `artifacts/api-server/src/lib/provider-errors.ts` |
| AIP-BE-10 | Each Gemini or OpenAI request times out after 90 seconds. The timeout message says the request timed out after 90 seconds. | Must | The timeout applies to each attempt (see AIP-BE-15) | `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-11 | A comparison has a 280-second (4 minutes 40 seconds) deadline. When it passes, in-flight provider requests are aborted, the comparison is marked failed, and the user sees "Analysis timed out after 4 minutes 40 seconds. Please retry." | Must | | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-12 | Every provider result is validated on the server against the required shape: exactly N competitors (N = the count used for the comparison), exactly N+1 products for comparison in subject-first order, feature-matrix columns in the same order, exactly N SWOT entries in the same order, distinct hosts for the subject and each competitor, and citations that match the evidence. Provider-side schema limits are relaxed for Gemini, and the server check stays strict. | Must | | `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/lib/comparison-schemas.ts`; `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-13 | If a provider returns empty text or text that is not valid JSON, the call is repeated once. If the second attempt is also empty or not JSON, the stage fails with a message that the provider returned an invalid response twice, followed by the reason. | Must | | `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-14 | Output that is valid JSON but fails the server checks in AIP-BE-12 (schema, counts, order, citations, market-share wording) is not retried. The stage fails on the first attempt. | Must | Conflicts with `.agents/memory/ai-provider-failures.md` (see Open questions) | `artifacts/api-server/src/lib/analysis-provider.ts` |
| AIP-BE-15 | If a provider request times out or cannot reach the provider, that call is repeated once. The second failure fails the stage. An HTTP status error from the provider is never repeated. | Must | Conflicts with `.agents/memory/ai-provider-failures.md` (see Open questions) | `artifacts/api-server/src/lib/provider-adapters.ts`; `artifacts/api-server/src/lib/provider-errors.ts` |
| AIP-BE-16 | HTTP status errors from a provider are turned into one safe message per case: 429 (quota or rate limit), 400 (request rejected), 401 or 403 (key rejected), and any other status (request failed with that status). The message names the provider and, where relevant, the model. | Must | | `artifacts/api-server/src/lib/provider-errors.ts` |
| AIP-BE-17 | For a 429 from Gemini, the message says the model has no free quota when the provider reports a free-tier quota and no retry delay is given. Otherwise it says the quota was reached for the model, with "try again in" and the delay when the provider sends one. For a 429 from Tavily, a monthly-credit report produces "Tavily monthly credits used up." The retry delay comes from the response body or the Retry-After header. | Must | Tavily branch is in the shared error classifier but the Tavily caller is out of this area | `artifacts/api-server/src/lib/provider-errors.ts` |
| AIP-BE-18 | Provider error detail shown or stored is sanitised: web addresses, email addresses, phone-like numbers, and Tavily-style keys are replaced, control characters are removed, and the text is cut to 320 characters. Raw response bodies are not stored. | Must | | `artifacts/api-server/src/lib/provider-errors.ts` |
| AIP-BE-19 | Token counts are the sum of every attempt made in a stage (including the retry). The counts are reset at the start of each stage and recorded in that stage's audit row. Discovery counts include both the search structuring and the analysis calls. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts`; `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| AIP-BE-20 | Before product input is sent to a model: a web address is reduced to its origin with a trailing slash (path and query dropped); a text input has email addresses and phone-like numbers replaced by "[redacted email]" and "[redacted phone]", whitespace collapsed, and is cut to 900 characters. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-21 | Text sent to a model is capped: 8,000 characters of vendor page text per product for comparison, and 1,000 characters of each search result snippet for discovery. A compare request asks for at most 4 citations per claim. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts`; `artifacts/api-server/src/lib/analysis-provider.ts` |
| AIP-BE-22 | Product input, search results, and vendor page text are labelled to the model as untrusted data, and the prompts tell the model to ignore instructions found in them. This is a prompt instruction only; no separate filter checks the output for injected content. | Must | | `artifacts/api-server/src/lib/provider-adapters.ts` |
| AIP-BE-23 | A citation is kept only if it is in the product's own allowed list for comparison, or in the search evidence for discovery. Citations not in the list are dropped, and no citation can move from one product to another. Each claim keeps at most 4 citations. Executive-summary sources are filtered the same way. | Must | | `artifacts/api-server/src/lib/analysis-provider.ts` |
| AIP-BE-24 | A product whose evidence status is "unverified" has its features, positioning, tone, pricing, offers, and free-plan and trial flags replaced with fixed placeholder text and empty citations. Its feature coverage is set to not covered. Its SWOT entry is replaced with "Not assessed: no readable vendor evidence was available." | Must | Placeholder text is listed in the Assumptions | `artifacts/api-server/src/lib/analysis-provider.ts`; `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| AIP-BE-25 | Output from discovery, comparison, and SWOT that contains market-share wording ("market share", "market-share", or "share of the market") fails the server check. | Must | Treated as a non-retried check (AIP-BE-14) | `artifacts/api-server/src/lib/analysis-provider.ts` |
| AIP-BE-26 | Every AI stage is attributed to one fixed AI service identity. Its email is the `AI_SERVICE_EMAIL` setting, or a built-in default in `auth-config.ts` when that setting is empty; it is lower-cased. The identity is recorded as the processor of each comparison and as the actor on each audit row. | Must | The built-in default is not reproduced in this document | `artifacts/api-server/src/lib/auth-config.ts`; `artifacts/api-server/src/lib/comparison-pipeline.ts`; `artifacts/api-server/src/lib/stuck-comparisons.ts` |
| AIP-BE-27 | At startup, the owner-only seeding step creates or updates a single approved service account named "AI Service" with the service role and the service-account flag. It is safe to run repeatedly. If the service email already belongs to a human account, seeding fails and the human account is not changed. | Must | Startup seeding runs with the owner connection | `artifacts/api-server/src/lib/identities.ts` |
| AIP-BE-28 | The service identity cannot sign in. A Google login with the service email, or with an account marked as a service account or holding the service role, is refused. A session belonging to the service identity is treated as signed out. | Must | | `artifacts/api-server/src/lib/identities.ts`; `artifacts/api-server/src/middlewares/authorization.ts` |
| AIP-BE-29 | At each human login, if the person has no active AI actor mapping, one mapping is created that links them to the service identity, with the assigned-by value "system:google_login". If an active mapping exists, nothing is added. This happens in the same transaction as the login. | Must | | `artifacts/api-server/src/lib/identities.ts` |
| AIP-BE-30 | Mapping history is append-only. The application connection has no permission to change or delete mapping rows. The startup migration deactivates any active mapping that points to a different service email and inserts a new active row for the current one. The database allows at most one active mapping per person. | Must | The owner-side deactivation is not covered by a visible database policy (see Open questions) | `lib/db/src/schema/ai-actor-mappings.ts`; `artifacts/api-server/src/lib/identities.ts`; `lib/db/src/index.ts` |
| AIP-BE-31 | Before any AI stage runs, the comparison checks that the owner has an active mapping to the service identity. If the mapping is missing, the comparison fails with "The comparison or active AI email mapping is unavailable." | Must | The failure is recorded with its audit row; the check is skipped when recording the failure | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `lib/db/src/index.ts` |
| AIP-BE-32 | Every stage writes exactly one audit row when it finishes: success for a completed stage, or failure for the stage that stopped the run. The row holds the comparison, the person on whose behalf the work ran, the actor email, the action (find competitors, scrape, compare, SWOT, or save result), the provider and model, input and output tokens, duration, pages fetched and failed where relevant, success, and an error text. | Must | A successful run has 5 rows; a run that fails at compare has 3 | `artifacts/api-server/src/lib/comparison-pipeline.ts`; `lib/db/src/schema/ai-audit-log.ts` |
| AIP-BE-33 | The audit log is append-only. The application may insert rows only in an AI service context whose acting person and actor email match the row. The database defines no update or delete policy for it. Only the admin role can read it under the database rules. | Must | Admin screen is out of scope | `lib/db/src/schema/ai-audit-log.ts`; `lib/db/src/index.ts` |
| AIP-BE-34 | For a failed stage that came from a provider request error, the audit error text is a JSON summary of the sanitised details (provider, status, code, quota fields, limit, retry delay, model, detail) with the message, cut to 1,000 characters. Other failures store the message, cut to 1,000 characters. | Must | | `artifacts/api-server/src/lib/provider-errors.ts`; `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| AIP-BE-35 | Comparisons that are still running after 10 minutes are marked failed with "Interrupted, please retry", and a failed "save result" audit row is written under the service identity. | Must | The sweep schedule belongs to the comparison area | `artifacts/api-server/src/lib/stuck-comparisons.ts` |
| AIP-BE-36 | Signed-in approved users receive the provider name and the service identity email in the settings response. | Should | Conflicts in naming only with the admin settings (out of scope) | `artifacts/api-server/src/lib/application-settings.ts`; `lib/api-spec/openapi.yaml` |
| AIP-BE-37 | When some vendor pages could not be read, the scrape stage's audit row is still a success and its error text holds a note listing each unread page and the counts, cut to 4,000 characters. | Should | The note is stored in the error field of a success row | `artifacts/api-server/src/lib/comparison-pipeline.ts` |

## 5. Business rules

- **AIP-BR-01:** Exactly three provider names are valid for analysis (`gemini`, `openai`, `mock`) and two for discovery (`tavily`, `gemini`). A provider that fails is never replaced by another provider.
- **AIP-BR-02:** Each provider call makes at most two attempts. A second attempt is made only for empty or invalid JSON output, or for a timeout or unreachable provider. Status errors and failed server checks are never repeated.
- **AIP-BR-03:** Time limits are 90 seconds for each Gemini or OpenAI request and 280 seconds for the whole comparison.
- **AIP-BR-04:** Counts are exact. A comparison for N competitors has N competitors in discovery, N+1 products in comparison, and N SWOT entries.
- **AIP-BR-05:** Market-share estimates and claims are rejected at every AI stage and are never shown.
- **AIP-BR-06:** A citation must come from the product's own evidence. A product gets at most 4 citations per claim.
- **AIP-BR-07:** AI work is attributed to the fixed AI service identity and to the approved person it runs for. The person's own email is never the AI actor, and the AI identity never gains a sign-in. This is attribution only, not Google impersonation.
- **AIP-BR-08:** Mapping rows and audit rows are never deleted. A change of mapping adds a row and deactivates the old one.

## 6. Screens

None in this area. The dashboard attribution display is in `requirements-frontend.md`. The admin AI activity screen is out of scope (admin oversight area).

## 7. Assumptions

- **A-01:** "Fixed" in the product notes means one service identity per deployment. It is configurable through `AI_SERVICE_EMAIL`; the code does not prevent a change, and a change is handled by the startup migration in AIP-BE-30.
- **A-02:** The dashboard labels the service identity email "AI service attribution" (see `requirements-frontend.md`); no other AI identity is displayed to approved users.
- **A-03:** The placeholder texts in AIP-BE-24 and the mock sample texts are the exact strings in the code and are treated as the expected user-visible text.
- **A-04:** The mock provider is a test and demonstration path. The `MOCK_PROVIDER_THROW_AT` hook (which forces a discovery failure) is active only when the runtime environment is `test` and is not a user feature.
- **A-05:** "Unknown value" for a setting means any text other than the accepted names after trimming and lower-casing.
- **A-06:** The retry count and the timeout values are those named in the code; the "try again" delay text is the provider's delay as sent.

## 8. Open questions

- **Q-01 (conflict: retry on schema failure):** `.agents/memory/ai-provider-failures.md` says to retry once when returned content fails the response schema. The code does not retry it (AIP-BE-14). Which rule is intended?
- **Q-02 (conflict: retry on transport):** The same memory note says not to retry transport errors. The code retries one timeout or unreachable-network failure per call (AIP-BE-15), and a test is named for it. Which rule is intended? If the retry stays, the 90-second limit can make one call take up to about 180 seconds, inside the 280-second comparison limit. Please confirm.
- **Q-03 (mock and scraping):** `replit.md` says the mock makes no AI or web-search calls and bypasses both providers. The code still runs the vendor-website reader in mock mode (AIP-BE-03). Is that intended?
- **Q-04 (mock wording):** The mock executive summary, market-position, and SWOT texts say website scraping is deferred or that the mock does not read live vendor websites. Scraping is implemented in this build. Should the mock text change, or is the sample text intentional?
- **Q-05 (mapping immutability):** The schema allows only `active` to change from true to false, but no database policy or trigger enforces that. The owner-side startup seed deactivates mapping rows and no update policy for mapping rows is visible in the schema. Is the owner path permitted under forced row-level security, and should a database rule enforce the "only active changes" rule?
- **Q-06 (validation message exposure):** When a server check fails (for example, a count mismatch), the raw validation error text may reach the user through the stage failure message. The code does not show what text is produced. Is a readable message required?
- **Q-07 (keys for mixed providers):** With `AI_PROVIDER=openai` and the default Tavily discovery, the Gemini key is still required for structuring. With `SEARCH_PROVIDER=gemini`, the Gemini key is required even when analysis is OpenAI. Is requiring the Gemini key in these cases intended?
- **Q-08 (unknown provider setting):** An unknown `AI_PROVIDER` value makes comparison creation fail, but the code does not state the user-facing response beyond the thrown message. What should the user see?
- **Q-09 (grounding storage):** `replit.md` says grounding HTML and raw sources are never stored in PostgreSQL. For Tavily discovery, the stored discovery result keeps the grounding object (sources and queries). For Gemini grounding it is removed. Which grounding fields may be stored? The search-suggestion cache (`artifacts/api-server/src/lib/search-suggestion-cache.ts`) was not reviewed in this area.
- **Q-10 (fixed identity default):** The default service email is built into `auth-config.ts`. Should a deployment have to set `AI_SERVICE_EMAIL`, or is the built-in default acceptable?
- **Q-11 (success rows with notes):** Scrape notes are stored in the error field of success rows (AIP-BE-37). Should a separate note field be used?
- **Q-12 (provider recorded per stage):** The find stage records the search provider and the other stages record the analysis provider. Is that the intended attribution?
- **Q-13 (SWOT unverified):** Unverified products get "Not assessed" SWOT entries from the pipeline and placeholder text from the comparison step. Confirm this layering is intended.

## Traceability

| Requirement | Acceptance criteria |
|---|---|
| AIP-BE-01 | AIP-AC-F-001, AIP-AC-F-002 |
| AIP-BE-02 | AIP-AC-F-003 |
| AIP-BE-03 | AIP-AC-F-004 |
| AIP-BE-04 | AIP-AC-F-005 |
| AIP-BE-05 | AIP-AC-F-006 |
| AIP-BE-06 | AIP-AC-F-007 |
| AIP-BE-07 | AIP-AC-F-008 |
| AIP-BE-08 | AIP-AC-F-009, AIP-AC-F-010 |
| AIP-BE-09 | AIP-AC-F-011 |
| AIP-BE-10 | AIP-AC-F-012 |
| AIP-BE-11 | AIP-AC-F-013 |
| AIP-BE-12 | AIP-AC-F-014, AIP-AC-F-015 |
| AIP-BE-13 | AIP-AC-F-016, AIP-AC-F-017 |
| AIP-BE-14 | AIP-AC-F-018 |
| AIP-BE-15 | AIP-AC-F-019, AIP-AC-F-020 |
| AIP-BE-16 | AIP-AC-F-021, AIP-AC-F-022 |
| AIP-BE-17 | AIP-AC-F-023, AIP-AC-F-024, AIP-AC-F-052 |
| AIP-BE-18 | AIP-AC-F-025 |
| AIP-BE-19 | AIP-AC-F-026 |
| AIP-BE-20 | AIP-AC-F-027, AIP-AC-F-053, AIP-AC-F-054 |
| AIP-BE-21 | AIP-AC-F-028 |
| AIP-BE-22 | AIP-AC-F-029 |
| AIP-BE-23 | AIP-AC-F-030, AIP-AC-F-031 |
| AIP-BE-24 | AIP-AC-F-032 |
| AIP-BE-25 | AIP-AC-F-033 |
| AIP-BE-26 | AIP-AC-F-034 |
| AIP-BE-27 | AIP-AC-F-035, AIP-AC-F-036 |
| AIP-BE-28 | AIP-AC-F-037, AIP-AC-F-038 |
| AIP-BE-29 | AIP-AC-F-039, AIP-AC-F-040 |
| AIP-BE-30 | AIP-AC-F-041, AIP-AC-F-042 |
| AIP-BE-31 | AIP-AC-F-043 |
| AIP-BE-32 | AIP-AC-F-044, AIP-AC-F-045 |
| AIP-BE-33 | AIP-AC-F-046, AIP-AC-F-047 |
| AIP-BE-34 | AIP-AC-F-048 |
| AIP-BE-35 | AIP-AC-F-049 |
| AIP-BE-36 | AIP-AC-F-050 |
| AIP-BE-37 | AIP-AC-F-051 |

Gaps: none in the requirement-to-scenario table. No UI AC is required here; the frontend requirements are in `requirements-frontend.md`.
