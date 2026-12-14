# Admin oversight (ADM) – Backend Requirements (as built)

Status: as-built. Describes what the code does today. No behaviour here is proposed or changed.

## 1. Summary

The admin oversight backend serves four read-only views to approved administrators: a paged list of comparisons across all members, a detail view for one comparison, a paged AI activity audit ledger, and a derived ranking of vendor sites whose pages could not be fully read, with a 24-hour alert indicator. Every route sits behind the signed-in, approved and admin guards, which re-read the user's account on each request. The views never write data.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved administrator | See every member's comparisons and outcomes, inspect one record, review AI work and who it was done for, and spot repeated vendor read failures | The only role allowed through the guards |
| Approved member (role `user`) | None in this area | Refused on every oversight route |
| Pending or blocked user | None in this area | Refused on every oversight route |
| AI service identity | Its actions appear in the AI activity ledger as the actor | Not a sign-in user; cannot reach these routes |

## 3. Scope

**In scope:**
- `GET /admin/comparisons` (paged list, owner filter, search)
- `GET /admin/comparisons/{comparisonId}` (detail)
- `GET /admin/ai-activity` (paged audit ledger)
- `GET /admin/vendor-failures` (vendor ranking and spike indicator, with period filter)
- The administrator guard applied to all `/admin` routes
- The two administrator report download routes under `/admin/comparisons/{comparisonId}/report.csv` and `report.pdf`, listed for traceability only (see ADM-BE-22 and Q-05)

**Out of scope:**
- User list and user update routes (`/admin/users`), and administrator settings (`/api/admin/settings`). These belong to other areas.
- Member-facing comparison routes (`/api/comparisons`, and the member report routes).
- The content and layout of CSV and PDF reports.
- Creating, changing, or deleting comparisons, audit rows, or vendor data.
- How AI providers and the website reader behave when they run. Only what they recorded is read here.
- Front-end behaviour (see `requirements-frontend.md`).

**Source files for this area:**
- `artifacts/api-server/src/routes/admin.ts`
- `artifacts/api-server/src/routes/comparisons.ts` (admin report routes only)
- `artifacts/api-server/src/middlewares/authorization.ts`
- `lib/db/src/schema/comparisons.ts` (read policy)
- `lib/db/src/schema/ai-audit-log.ts` (read policy)
- `lib/api-spec/openapi.yaml` (paths `/admin/comparisons`, `/admin/comparisons/{comparisonId}`, `/admin/ai-activity`, `/admin/vendor-failures`)
- `replit.md` (admin rules)

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| ADM-BE-01 | Every oversight route requires a signed-in session. A request without one is refused with "Sign in required." | Must | Runs before any data is read | `artifacts/api-server/src/routes/admin.ts:22`; `artifacts/api-server/src/middlewares/authorization.ts:21-26` |
| ADM-BE-02 | Every oversight route requires an approved account. A pending or blocked account is refused with the access state `pending` or `blocked`. | Must | | `artifacts/api-server/src/routes/admin.ts:22`; `artifacts/api-server/src/middlewares/authorization.ts:28-36` |
| ADM-BE-03 | Every oversight route requires the `admin` role. Any other approved user is refused with "Administrator access required." | Must | | `artifacts/api-server/src/routes/admin.ts:22`; `artifacts/api-server/src/middlewares/authorization.ts:38-43` |
| ADM-BE-04 | The guards re-read the user's role and status from the database on each request, so a change of role or status applies to the next request. | Must | Session holds only the user ID | `artifacts/api-server/src/middlewares/authorization.ts:7-26` |
| ADM-BE-05 | `GET /admin/comparisons` returns one page of comparisons across all owners, newest first, with `items`, `total`, `limit` and `offset`. | Must | | `artifacts/api-server/src/routes/admin.ts:122-147`; `lib/api-spec/openapi.yaml` `/admin/comparisons` |
| ADM-BE-06 | The list accepts an optional owner filter (a positive whole number, matched to one owner) and an optional search text of at most 200 characters. Search is a case-insensitive partial match on the input value or the owner's email. | Must | `%` and `_` in the search act as wildcards (Q-02) | `artifacts/api-server/src/routes/admin.ts:127-131` |
| ADM-BE-07 | Paging: `limit` is 1 to 100 with a default of 25; `offset` is 0 or more with a default of 0. Any invalid filter is refused with "Invalid comparison filters." | Must | | `artifacts/api-server/src/routes/admin.ts:124-126`; `lib/api-spec/openapi.yaml` |
| ADM-BE-08 | Each list item carries `id`, `ownerEmail`, `inputType` (`url` or `text`), `inputValue`, `provider` (nullable), `status` (`running`, `done` or `failed`) and `createdAt`. | Must | | `artifacts/api-server/src/routes/admin.ts:135-144` |
| ADM-BE-09 | `GET /admin/comparisons/{comparisonId}` returns one comparison with `progressStep`, `competitors`, `comparison`, `swot`, `summary`, `error`, `processedByEmail` and `processedAt`. Fields with no recorded value are returned as null. | Must | | `artifacts/api-server/src/routes/admin.ts:149-167` |
| ADM-BE-10 | Detail lookup: an id that matches no comparison is refused with "Comparison not found." (404). An id that is not a positive whole number is refused with "Invalid comparison id." (400). | Must | | `artifacts/api-server/src/routes/admin.ts:151-163` |
| ADM-BE-11 | Administrator reads of comparisons are not limited to the administrator's own records. The database read policy for the admin role covers all comparisons. | Must | Depends on the row-level security policy | `lib/db/src/schema/comparisons.ts:29-33` |
| ADM-BE-12 | `GET /admin/ai-activity` returns one page of AI audit records, newest first, with `items`, `total`, `limit` and `offset`. Paging rules are as ADM-BE-07. Invalid paging is refused with "Invalid AI activity page." | Must | | `artifacts/api-server/src/routes/admin.ts:169-192`; `lib/api-spec/openapi.yaml` `/admin/ai-activity` |
| ADM-BE-13 | Each AI activity item carries `id`, `comparisonId`, `actorEmail` (the AI service identity), `userEmail` (the member the action was done for), `action`, `provider`, `model`, `inputTokens`, `outputTokens`, `durationMs`, `pagesFetched`, `pagesFailed`, `success`, `error` and `createdAt`. Unrecorded values are null. | Must | Every audit row has a member, so none is dropped by the join | `artifacts/api-server/src/routes/admin.ts:176-190`; `lib/db/src/schema/ai-audit-log.ts:12-13` |
| ADM-BE-14 | The AI activity list reads the audit log only. The admin read policy covers all audit rows. No route in this area writes, changes or deletes audit rows. | Must | Audit rows are append-only by policy in `replit.md` | `lib/db/src/schema/ai-audit-log.ts:28-31`; `artifacts/api-server/src/routes/admin.ts:169-192` |
| ADM-BE-15 | `GET /admin/vendor-failures` accepts `period` with the values `all` (default), `7d`, `30d` or `90d`. Any other value is refused with "Invalid vendor failure period." | Must | | `artifacts/api-server/src/routes/admin.ts:194-203`; `lib/api-spec/openapi.yaml` |
| ADM-BE-16 | Vendor failures are derived from scrape audit records that carry an error. The period keeps only records created within the last 7, 30 or 90 days. `all` applies no time limit. | Must | | `artifacts/api-server/src/routes/admin.ts:201-216` |
| ADM-BE-17 | A record's error text is read as vendor failures only when it begins with "Vendor website evidence unavailable or incomplete: ". Each entry separated by " \| " and shaped as "Name (https://site) — reason" becomes one vendor failure. Entries that do not match are ignored. | Must | | `artifacts/api-server/src/routes/admin.ts:31-51` |
| ADM-BE-18 | Each vendor is keyed by its site: `https://` plus the lowercased host with any leading `www.` removed. If an entry gives no reason, the reason is "No page-level failure reason was recorded." | Must | | `artifacts/api-server/src/routes/admin.ts:39-46` |
| ADM-BE-19 | Vendor failures are grouped by site. `affectedComparisonCount` is the number of distinct comparisons in the period. The vendor name, latest reason and latest failure time come from the most recent record for that site, with ties broken by the higher audit id. | Must | | `artifacts/api-server/src/routes/admin.ts:218-253` |
| ADM-BE-20 | Vendors are ranked by affected comparison count (highest first), then by latest failure time (most recent first), then by site (A to Z). The response holds at most 100 vendors; `total` gives the full number of vendors. | Must | | `artifacts/api-server/src/routes/admin.ts:255-267` |
| ADM-BE-21 | The spike indicator counts scrape audit records that yield at least one vendor failure and were created in the last 24 hours. It ignores the period filter. It returns `recentFailureCount`, `threshold` (5), `windowHours` (24) and `triggered` (true when the count is 5 or more). | Must | Counts records, not vendors | `artifacts/api-server/src/routes/admin.ts:24-25`, `204`, `226-230`, `268-273` |
| ADM-BE-22 | The administrator report download routes under `/admin/comparisons/{comparisonId}/report.csv` and `report.pdf` sit behind the same signed-in, approved and admin guards. Their content and their conflict behaviour (409 when the comparison is not complete) are not specified in this document. | Must | Listed for traceability; implemented outside `admin.ts` (Q-05) | `artifacts/api-server/src/routes/comparisons.ts:235-245`; `lib/api-spec/openapi.yaml` |

## 5. Business rules

- **ADM-BR-01:** Only an approved administrator may read any oversight data. Members, pending users and blocked users are refused.
- **ADM-BR-02:** Oversight views are read-only. Nothing viewed through them is created, changed or deleted, and viewing does not alter the record.
- **ADM-BR-03:** Page size is 1 to 100 items. The default is 25 when no limit is sent. The offset is 0 or more. (The admin lists request 25 items per page, matching the default; Q-21, decided.)
- **ADM-BR-04:** Search text is limited to 200 characters. An empty search text applies no filter.
- **ADM-BR-05:** The vendor alert triggers when 5 or more qualifying records fall in the last 24 hours. 4 records do not trigger it. The window is rolling from the time of the request and does not change with the period filter.
- **ADM-BR-06:** The period filters look back a fixed number of days from the time of the request: 7 days, 30 days or 90 days. `all` has no lower bound.
- **ADM-BR-07:** The vendor ranking shows at most 100 vendor sites. The total still counts every vendor.
- **ADM-BR-08:** Only scrape audit records whose error begins with the vendor prefix count as vendor failures. A comparison that fails the same vendor more than once counts once for that vendor.
- **ADM-BR-09:** Two site addresses that differ only in scheme, letter case or a leading `www.` count as the same vendor. The site is shown as `https://` plus the host.

## 6. Assumptions

- **A-01:** The approved and admin states are the `status` and `role` values in the `users` table, as stated in `replit.md`.
- **A-02:** Dates are returned as ISO 8601 text. Null means "not recorded".
- **A-03:** These views read current data on every request. No caching of oversight responses is described in the code.
- **A-04:** This document was written from reading the code and the contract. Behaviour was not confirmed by running the routes.

## 7. Open questions

- **Q-01 (conflict with replit.md):** `replit.md` lists the admin workspace as Users, All comparisons, AI activity and Settings. The code and `openapi.yaml` also provide a vendor failures view, labelled "Vendor access" in the front end. This document includes it. Confirm which description is correct and update the other.
- **Q-02:** Search text is passed to a partial-match search without escaping, so `%` and `_` act as wildcards. Should these characters match literally?
- **Q-03:** The vendor alert ignores the period filter and always uses the last 24 hours. Is that intended, or should the alert follow the selected period?
- **Q-04 (contract gap):** `openapi.yaml` documents no 400 responses for `/admin/comparisons`, `/admin/ai-activity` or `/admin/vendor-failures`, but the code returns 400 for invalid input on each. Update the contract?
- **Q-05 (ownership):** The admin report download routes are implemented in `comparisons.ts`, not `admin.ts`. Confirm whether they belong to this area or to the comparison export area. Their content and the 409 rule were not verified here.
- **Q-06:** The vendor failure query loads every matching scrape audit record on each request, with no limit or paging. Is there an expected data volume or retention limit?
- **Q-07:** The period filter is a rolling number of 24-hour days, not calendar days. Confirm this is the intended meaning of "Last 7 days".
- **Q-08:** The back end defaults to 25 items per page, while the front end requests 20. Confirm which page size is intended.
