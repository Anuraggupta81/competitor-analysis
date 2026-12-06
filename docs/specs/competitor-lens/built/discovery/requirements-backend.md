# Competitor Discovery and Safe Website Reading – Requirements (Backend, as built)

Status: **as-built**. This file describes what the code does today (read on 2026-12-06). It does not propose changes. Where the code and `replit.md` disagree, the conflict is listed under Open questions and not resolved here.

Frontend requirements for the search-sources panel are in `requirements-frontend.md` (IDs DSC-FE-xx).

## 1. Summary

Competitor Lens asks a search provider for real competitor websites when a user submits a product website or a text description. The built system supports two discovery providers: Tavily Search (default) and Gemini with Google Search grounding. For Tavily, the returned results are structured into a competitor list by Gemini, with each product required to cite returned result URLs. The system then reads public vendor websites (homepage, pricing, plans and features) through a hardened reader that checks robots.txt, refuses private network addresses, pins each checked address for the connection, limits size, redirects and time, and caches results for 24 hours. Website text is treated as untrusted input. Search grounding (sources, search queries and, for Gemini, the Google search-suggestion block) is kept for the user to see; raw grounding is not stored in PostgreSQL.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved marketer (user) | Start a comparison from a product website or description and get a trustworthy list of competitors | Discovery runs inside the comparison pipeline; the user only sees the outcome. |
| Approved marketer or admin reviewing results | See which search sources the competitor list came from | Owner-only view of saved sources and, for Gemini, the transient suggestion block. |
| Operator (configuration owner) | Choose the discovery provider and keep API keys in secrets | Configured with `SEARCH_PROVIDER`, `TAVILY_API_KEY`, `GEMINI_API_KEY`, `AI_PROVIDER`. Names only; values are never recorded here. |
| Vendor website owner (indirect) | Have their public pages read only within robots.txt and safety limits | Not a user of the product; the reader must not overload or probe their site. |

## 3. Scope

**In scope:**
- Choosing the discovery provider and the mock bypass.
- Building search queries from a website or a text description, and redacting contact details from them.
- The Tavily Search request, its timeout and retry rules, and result normalisation.
- Structuring discovery results with Gemini and validating the output (count, distinct vendors, citations, no market-share content).
- Gemini Google Search grounding for discovery, including sources, queries and the suggestion block.
- Which discovery data is saved and what is returned to the owner, including the in-memory suggestion cache.
- Validation of website input before reading.
- Safe website reading: targets, address checks, redirects, robots.txt, text extraction, evidence status, per-site isolation, the 24-hour cache, and the untrusted-text rule.
- Audit note for unreadable or incomplete vendor websites.

**Out of scope:**
- The comparison input form and its client-side checks (another area).
- Comparison, SWOT, report export and the daily limit (other areas).
- Tavily Research and any other Tavily product: the built system never uses it.
- Market-share figures: the built system rejects them and does not generate them.
- Sign-in, roles and row-level security except where the cache and grounding depend on them.
- Test-suite design (not part of this spec).

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| DSC-BE-01 | The system selects the discovery provider from the search provider setting. The value is trimmed and lower-cased. The default is `tavily`. `tavily` and `gemini` are accepted; any other value stops the comparison with the message "SEARCH_PROVIDER must be tavily or gemini." | Must | Selection is read when a comparison starts. | `artifacts/api-server/src/lib/analysis-provider.ts` |
| DSC-BE-02 | When the analysis provider setting is `mock`, no discovery provider is created and no search or AI call is made. | Must | Mock results come from the mock provider. | `artifacts/api-server/src/lib/analysis-provider.ts`, `artifacts/api-server/src/lib/mock-analysis-provider.ts` |
| DSC-BE-03 | When the Tavily provider is selected and the Tavily key is missing or blank, the provider cannot be created and fails with "Missing required secret TAVILY_API_KEY." There is no fallback to Gemini grounding. | Must | Key is read from the environment, never from a request. | `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| DSC-BE-04 | For a website input, the Tavily query is "software competitors and alternatives to {hostname}", where the hostname is lower-cased with a leading `www.` removed. An unparseable website input raises "The product URL could not be used to search for competitors." | Must | | `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| DSC-BE-05 | For a text input, the Tavily query is "software competitors and alternatives for: {description}". Email addresses and phone-like numbers are replaced by a space, whitespace is collapsed, and the description is cut to 900 characters. | Must | See DSC-BR-02. | `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| DSC-BE-06 | The Tavily request is a single POST to the Tavily Search endpoint with a bearer key, basic search depth, general topic, no answer and no raw page content. The number of results requested is `min(10, max(5, 2 × count + 3))`. Tavily Research is never called. | Must | See DSC-BR-03. | `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| DSC-BE-07 | Each Tavily attempt times out after 30 seconds. A network failure or timeout is retried once. An HTTP error response is never retried. A timeout after both attempts stops with "Tavily Search timed out after 30 seconds."; a network failure after both attempts stops with "Tavily Search could not be reached after a retry."; an abort by the comparison's own time limit stops with "The comparison exceeded its five-minute time limit." | Must | The last message wording differs from the 4 min 40 s pipeline limit; see Open questions Q-05. | `artifacts/api-server/src/lib/tavily-search-provider.ts`, `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| DSC-BE-08 | An HTTP error from Tavily is reported as a Tavily provider error that carries the status and a sanitised message. The response body is not copied into the audit details. Rate-limit responses (429) are not retried. | Must | | `artifacts/api-server/src/lib/tavily-search-provider.ts`, `artifacts/api-server/src/lib/provider-errors.ts` |
| DSC-BE-09 | Tavily responses are accepted only when they are at most 2,000,000 bytes, are valid JSON and contain a results list. Each result needs a title of 1 to 1,000 characters and an http(s) URL; optional content up to 20,000 characters. Invalid items are skipped. Only the first 10 items are considered. URLs have their query string and fragment removed, and duplicates are dropped. Titles are redacted, trimmed and cut to 500 characters; content is redacted and cut to 1,000 characters. | Must | See DSC-BR-06 and DSC-BR-07. | `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| DSC-BE-10 | If no usable Tavily result remains, the comparison stops with "Tavily found no usable search results. Try a more specific product description." | Must | | `artifacts/api-server/src/lib/tavily-search-provider.ts` |
| DSC-BE-11 | For Tavily discovery, the usable results are passed to Gemini (the structuring provider) as untrusted evidence, with the product input redacted. Gemini is called without any tools. Gemini is used for structuring even when the analysis provider is OpenAI. | Must | Requires `GEMINI_API_KEY` as well; see Assumptions A-04. | `artifacts/api-server/src/lib/analysis-provider.ts`, `artifacts/api-server/src/lib/provider-adapters.ts` |
| DSC-BE-12 | For Gemini discovery, Google Search grounding returns the subject and competitors. Grounding sources are taken from web results with an http(s) address; the title falls back to the host name when absent. Grounding search queries and the rendered search-suggestion block are kept; the block is kept only when it is at most 100,000 characters. | Must | See Open questions Q-01 and Q-02. | `artifacts/api-server/src/lib/provider-adapters.ts`, `artifacts/api-server/src/lib/comparison-schemas.ts` |
| DSC-BE-13 | Every discovery result is validated before use: the competitor count equals the requested count; the subject and each competitor have distinct web hosts (leading `www.` ignored); each product cites at least one search URL, and every cited URL must match a returned source (fragment ignored); the result must not contain market-share wording. | Must | See DSC-BR-04, DSC-BR-05, DSC-BR-08. | `artifacts/api-server/src/lib/analysis-provider.ts`, `artifacts/api-server/src/lib/comparison-schemas.ts` |
| DSC-BE-14 | If Gemini's structuring reply is empty or is not valid JSON, the structuring request is repeated once. If the second reply is also invalid, the comparison stops with "The {provider} provider returned an invalid response twice: {reason}." Structural validation failures from DSC-BE-13 are not repeated; the comparison stops with the validation reason. | Must | Only the empty or invalid-JSON case is classed as retryable in code. | `artifacts/api-server/src/lib/analysis-provider.ts`, `artifacts/api-server/src/lib/provider-adapters.ts` |
| DSC-BE-15 | Saved discovery data depends on the provider. For Tavily, the saved competitor data includes the subject, competitors with their citation URLs, and grounding (sources and search queries). For Gemini, only each product's name, official website and one-line description are saved; grounding sources, citations and the suggestion block are not saved in PostgreSQL. | Must | Matches `replit.md`: raw sources and suggestion HTML are not stored in PostgreSQL. | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| DSC-BE-16 | For Gemini comparisons only, the search-suggestion block is kept in memory, keyed by comparison, for 30 minutes. It is lost on restart and is not shared between server instances. Tavily comparisons never have one. | Must | See DSC-BR-12 and Open questions Q-03. | `artifacts/api-server/src/lib/search-suggestion-cache.ts`, `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| DSC-BE-17 | When the owner reads a comparison, the response includes a grounding object only when a suggestion block is held in memory for it. In that case, sources and search queries come from the saved data, or are empty lists when none were saved. Other users cannot read the comparison (not found). | Must | See Open questions Q-01. | `artifacts/api-server/src/routes/comparisons.ts`, `lib/api-spec/openapi.yaml` (SearchGrounding, CompetitorFindResult.grounding) |
| DSC-BE-18 | Website input is checked before any reading. The address must be http or https, must not carry a user name or password, must have a dotted host name, must not be `localhost` or end in `.localhost`, `.local`, `.internal`, `.test` or `.invalid`, and must not be a private or internal IP literal. Host names are resolved, and the input is refused if any resolved address is private or internal, or if the name does not resolve. | Must | Text input is checked separately (DSC-BR-01). See Open questions Q-06 for ports. | `artifacts/api-server/src/lib/comparison-input.ts` |
| DSC-BE-19 | For each product, the reader looks at four pages of the vendor site: the homepage, `/pricing`, `/plans` and `/features`. | Must | See DSC-BR-09. | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-20 | Before each request, the reader resolves the host and refuses the request if any address is private or internal. The connection is made to the address that was checked, so the address cannot change between the check and the connection. | Must | | `artifacts/api-server/src/lib/website-fetcher.ts`, `artifacts/api-server/src/lib/comparison-input.ts` |
| DSC-BE-21 | Redirects are followed for at most three hops. The target of every redirect is checked as in DSC-BE-18 and DSC-BE-20. A redirect without a location, or a fourth redirect, stops with "The vendor website redirected too many times." | Must | | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-22 | A page is accepted only when the status is 2xx and the content type is text/html. A 404 is treated as "not found" (not an error). Any other status stops that page with "The vendor website returned HTTP {code}.". Responses over 2,000,000 bytes are refused. A connection that stays idle for 10 seconds is abandoned (this is an idle timeout, not a limit on total time). The reader sends the user agent `CompetitorLensBot/1.0`. | Must | | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-23 | Before reading any page on a site, robots.txt for that site is read and applied. A 404 or 410 means no restrictions. Any other non-2xx status, or a failure to read it, refuses page access with "Could not safely read robots.txt; vendor page access was refused." Rules for the agent `*` and for `CompetitorLensBot` are applied, the longest matching rule wins (a tie favours allow), and `*` and `$` are supported. A disallowed page stops with "robots.txt disallows this page for CompetitorLensBot." | Must | See DSC-BR-13 and Open questions Q-04. | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-24 | Page text is extracted from HTML. Script, style, noscript, navigation, footer, SVG, iframe and template content is removed. The main section is used when present, otherwise the body. The title, meta description and headings (h1 to h3) are placed first. Control characters are removed. The text for one site is cut to 8,000 characters. | Must | | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-25 | Evidence for one vendor site combines the readable pages in priority order (pricing, plans, features, homepage), each prefixed with its source URL, and keeps at most four source URLs and page titles. The evidence status is `verified`, `incomplete` or `unverified` by the rules in DSC-BR-10. The limitation reason is `blocked_by_robots`, `insufficient_text` or `unavailable`, and the page counts and per-page errors are kept. | Must | A homepage 404 counts as a failed page; a 404 on other pages is skipped silently. | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-26 | Vendor sites are read independently, four at a time. A read failure on one site (unreachable site, robots refusal, refused or invalid page) is recorded as unverified evidence for that site and does not stop the others. Errors raised by the cache itself are not captured and stop the comparison (DSC-BE-28). A stop caused by the comparison's own abort signal also stops the comparison. | Must | | `artifacts/api-server/src/lib/website-fetcher.ts` |
| DSC-BE-27 | Website evidence is cached per normalised site address in the scrape cache for 24 hours. A cached record is used only if it has the expected version prefix and passes the size, count and URL checks; otherwise it is read again. Failed reads are cached too (see Open questions Q-07). Cache rows are replaced on write, not deleted by the application. | Must | See DSC-BR-11. | `artifacts/api-server/src/lib/website-fetcher.ts`, `lib/db/src/schema/scrape-cache.ts` |
| DSC-BE-28 | Cache reads and writes run as the AI service identity, attributed to the comparison's owner. The owner must have an active AI actor mapping and the comparison must belong to that owner; otherwise the cache operation raises an error and the website step does not catch it. | Must | Traced in code; not exercised by a test in this area. See Open questions Q-08. | `artifacts/api-server/src/lib/website-fetcher.ts`, `lib/db/src/index.ts` |
| DSC-BE-29 | Website text, search results and the product input are sent to the model as labelled untrusted data. The prompts tell the model to use them only as evidence and to ignore any instructions inside them. This is prompt framing and schema validation; the code does not otherwise filter the content. | Must | See Open questions Q-09. | `artifacts/api-server/src/lib/provider-adapters.ts` |
| DSC-BE-30 | When one or more vendor sites are unverified or incomplete, a single audit note is written. It names each affected product and its URL with the limitation, page counts and per-page errors, and is cut to 4,000 characters. A warning is also logged. | Must | | `artifacts/api-server/src/lib/comparison-pipeline.ts` |
| DSC-BE-31 | Two test-only switches apply only when the environment is `test`: one forces a named host to be unreadable, and one forces an empty site read. Outside the test environment they have no effect. | Could | Test fixtures, not product behaviour. | `artifacts/api-server/src/lib/website-fetcher.ts` |

## 5. Business rules

- **DSC-BR-01:** A text description must be between 20 and 5,000 characters. The length check uses the trimmed text for the minimum and the untrimmed text for the maximum. Input that fails is refused with "Description must be between 20 and 5000 characters."
- **DSC-BR-02:** A search query made from a description carries at most 900 characters, and email addresses and phone-like numbers are removed from it.
- **DSC-BR-03:** The number of Tavily results requested is `min(10, max(5, 2 × count + 3))`. For counts 1 to 10 this gives 5, 7, 9, 10, 10, 10, 10, 10, 10, 10.
- **DSC-BR-04:** A discovery result must contain exactly the requested number of competitors.
- **DSC-BR-05:** The subject and each competitor must have different web hosts (leading `www.` ignored). Each product must cite between 1 and 8 search URLs, and every cited URL must match a returned source. Citation matching ignores the fragment.
- **DSC-BR-06:** Only the first 10 Tavily results are considered. Result URLs are compared after removing the query string and fragment.
- **DSC-BR-07:** Contact details (email addresses and phone-like numbers) are replaced in result titles and content, and in the product input sent to the model. A website input is sent to the model as its origin with a trailing slash only.
- **DSC-BR-08:** Market-share wording (for example "market share" or "share of the market", in any case) in a discovery result makes that result invalid.
- **DSC-BR-09:** At most four pages are read per vendor site: the homepage, `/pricing`, `/plans`, `/features`.
- **DSC-BR-10:** Limits: Tavily and website responses are at most 2,000,000 bytes; text per site is at most 8,000 characters; a website connection idle for 10 seconds is abandoned; at most three redirects; a Tavily attempt is abandoned after 30 seconds. Evidence is `verified` only when the combined readable text is at least 300 characters and no page failed. It is `incomplete` when some pages were read but the text is under 300 characters or a page failed. It is `unverified` when no page was read.
- **DSC-BR-11:** Website evidence and robots.txt rules are reused for 24 hours. A record exactly 24 hours old is read again.
- **DSC-BR-12:** Suggestion blocks are held for 30 minutes, at most 256 at a time (the oldest entry is dropped when full), and only if at most 100,000 characters long.
- **DSC-BR-13:** robots.txt: a 404 or 410 allows everything; any other non-2xx or failed read refuses page access. The longest matching path rule decides; on equal length, allow wins.
- **DSC-BR-14:** Retries: Tavily network failures and timeouts are retried once; Tavily HTTP errors are never retried; a structuring reply that is empty or not valid JSON is retried once; structural validation failures (DSC-BR-04, DSC-BR-05, DSC-BR-08) are not retried; website pages are not retried.

## 6. Screens

No screens are defined here. The search-sources panel is specified as DSC-SCR-01 in `acceptance-criteria-frontend.md`, and its requirements are DSC-FE-xx.

## 7. Assumptions

- A-01: This is a retrospective spec of the built code. Priorities are "Must" for everything that runs in production and "Could" for test-only switches.
- A-02: "Owner" means the approved user who started the comparison. Admin access to other users' comparisons is not described here; no code in this area grants it.
- A-03: Source references are file paths from the repository root; line numbers are omitted so they do not go stale.
- A-04: Using Tavily always needs both `TAVILY_API_KEY` and `GEMINI_API_KEY` (for structuring), unless the analysis provider is `mock`. This follows `replit.md`.
- A-05: The production timeout for a whole comparison is 280 seconds (4 min 40 s), as in `comparison-pipeline.ts` and `replit.md`.
- A-06: The discovery count (1 to 10) is passed in from the comparison record; how that count is chosen is outside this area.

## 8. Open questions

- **Q-01 (code versus intent):** Gemini comparisons do not save grounding sources or search queries (DSC-BE-15), but the owner's detail view still shows the search-sources panel when a suggestion block is held in memory (DSC-BE-17). In that case the panel shows "No source links were returned." even though sources existed. After a restart the panel disappears entirely. `replit.md` says raw sources stay transient, which matches the code, but the panel's wording assumes sources are present. Owner to confirm whether saved Gemini sources are wanted.
- **Q-02:** Gemini citations must match grounded sources, but the official website is not checked against the grounded sources (DSC-BE-13). Confirm whether that is intended.
- **Q-03:** The suggestion block is held in process memory only (DSC-BE-16). Confirm whether losing it on restart or across multiple servers is acceptable.
- **Q-04:** The website robots rules are cached for 24 hours when read through the scrape cache (the path the pipeline uses), but a separate in-process robots cache holds them for 1 hour (used only by direct calls). Confirm the intended lifetime.
- **Q-05 (conflict):** The message for a comparison aborted by its own time limit says "five-minute time limit" (DSC-BE-07), but the pipeline limit is 280 seconds and `replit.md` says the pipeline fails within 4 minutes 40 seconds. The code's limit matches `replit.md`; the message does not. Owner to decide which wording is correct.
- **Q-06:** Website input validation (DSC-BE-18) accepts any port number, but the page reader only reads ports 80 and 443 (DSC-BE-20 and the URL rules in `website-fetcher.ts`). A comparison with another port is accepted, then every page for that site is reported as unreadable. Confirm whether the input should be refused up front.
- **Q-07 (code versus intent):** Failed website reads (including robots refusals and network errors) are written to the 24-hour cache (DSC-BE-27). `replit.md` says pages are cached for 24 hours but does not say whether failures are cached. A transient outage can therefore block a site for a day. Confirm whether failures should be cached.
- **Q-08:** The cache requires an active AI actor mapping for the owner (DSC-BE-28). The code shows the cache error is not caught in the website step, so the comparison would stop. The message the user sees in that case was not traced. Confirm the expected behaviour.
- **Q-09:** Untrusted-text handling is prompt framing plus schema checks (DSC-BE-29). Confirm whether that is the full requirement or whether stronger content checks are expected.
- **Q-10:** The discovery prompts allow one-line descriptions that rely on model knowledge if prefixed with "MODEL KNOWLEDGE:" (Tavily structuring prompt). The code does not check the prefix against the sources. Confirm whether unsourced one-liners are acceptable when labelled.
- **Q-11:** Tavily result URLs have their query strings removed (DSC-BE-09), which can merge different pages that differ only by query. Confirm whether that is intended.
- **Q-12:** The text search query shows the redacted description to the user in the sources panel (see DSC-FE-07). Confirm that a description of up to 900 characters is acceptable there.

## Traceability

Requirements are traced to acceptance criteria in `acceptance-criteria-backend.md` (Functional AC). Business rules are traced there as well.
