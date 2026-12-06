# Settings (backend) – Requirements (as built)

Status: describes the system as it is built, reviewed 2026-12-06. No behaviour here is proposed. Where the code and the contract or product notes disagree, the item is listed under Open questions.

## 1. Summary

The backend keeps two application-wide competitor counts in the database: the maximum number of competitors a comparison may use, and the default that is pre-selected for new analyses. Administrators can read and change both through the settings endpoints. Approved users can read them, together with the daily analysis allowance and the AI provider and service identity shown in the same response. Every new comparison reads the current values in the same transaction that creates it, so a saved change applies to the next comparison without a restart. Each comparison records the count it was created with.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Approved user (role `user`) | Read the current maximum, default, and daily usage; start a comparison with a valid competitor count | Read-only access to settings |
| Administrator (role `admin`) | Read and change the maximum and default; see who last changed them | The only persona that can write settings. Exempt from the daily allowance. |
| Pending or blocked user | None in this area | Refused with an access-state response |
| Anonymous visitor | None in this area | Refused with "Sign in required." |

## 3. Scope

**In scope:**
- Storage of the two competitor-count values, with description, last updater email, and last update time.
- Seeding of the two values at API startup when they are absent.
- Reading the values when a comparison is created, including default selection and range checks.
- The approved-user settings response (maximum, default, daily allowance usage, AI provider name, AI service email).
- The administrator read and update responses.
- Read-only runtime values reported in the settings response: the daily allowance (from configuration), the AI provider name, and the AI service email.
- Access rules for reading and writing settings.

**Out of scope (not built):**
- Any setting other than the two competitor counts. The daily allowance, AI provider, and AI service email are reported but cannot be changed through these endpoints.
- Per-user or per-team settings.
- A history of previous setting values or an audit trail of changes (only the latest value and updater are kept).
- Notifications when settings change.

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| SET-BE-01 | The system stores the maximum competitor count and the default competitor count as two keyed records in the application settings table. Each record holds its value, a description, the email of the administrator who last changed it, and the time of the change. | Must | Keys are `competitor_count` (maximum) and `competitor_count_default` (default). | `lib/db/src/schema/app-settings.ts`; `artifacts/api-server/src/lib/application-settings.ts` |
| SET-BE-02 | When the API starts, the system creates both records with a maximum of 5 and a default of 2 if they do not already exist. Existing records are not overwritten. | Must | Startup seed uses insert-if-absent. | `artifacts/api-server/src/lib/application-settings.ts` (`seedApplicationSettings`); `artifacts/api-server/src/index.ts` |
| SET-BE-03 | When a comparison is created, the system reads the current maximum and default in the same transaction that creates the comparison. A saved change therefore applies to the next comparison without a restart or rebuild. | Must | Comment in code states this intent. | `artifacts/api-server/src/routes/comparisons.ts` (create handler); `artifacts/api-server/src/lib/application-settings.ts` (`readRequestedCompetitorCount`) |
| SET-BE-04 | If a request to create a comparison omits the competitor count, the system uses the stored default. | Must | | `artifacts/api-server/src/lib/application-settings.ts` (`readRequestedCompetitorCount`) |
| SET-BE-05 | If a request to create a comparison gives a competitor count, the system accepts it only when it is a whole number from 1 up to the stored maximum. Otherwise it refuses the request with "Choose between 1 and N competitors." (N is the stored maximum) and creates no comparison. | Must | The request schema allows 1 to 10; the stored maximum is the effective limit. | `artifacts/api-server/src/routes/comparisons.ts`; `artifacts/api-server/src/lib/application-settings.ts` |
| SET-BE-06 | Each comparison records the competitor count it was created with. Later changes to the settings do not change that recorded count. | Must | | `artifacts/api-server/src/routes/comparisons.ts` (`competitorCountUsed`); `artifacts/api-server/src/lib/comparison-pipeline.ts` (reads the recorded count) |
| SET-BE-07 | The settings endpoint (`GET /api/settings`) returns to approved users: the maximum, the default, the daily allowance, comparisons used in the last 24 hours, comparisons remaining, the AI provider name, and the AI service email. | Must | | `artifacts/api-server/src/routes/settings.ts`; `artifacts/api-server/src/lib/application-settings.ts` (`publicSettingsSnapshot`); `lib/api-spec/openapi.yaml` (`/settings`) |
| SET-BE-08 | The admin read endpoint (`GET /api/admin/settings`) returns the same values as SET-BE-07, plus the description, the last updater's email, and the last update time. Administrators only. | Must | | `artifacts/api-server/src/routes/settings.ts`; `lib/api-spec/openapi.yaml` (`/admin/settings`) |
| SET-BE-09 | The admin update endpoint (`PATCH /api/admin/settings`) accepts a maximum and a default, validates them (SET-BR-01 to SET-BR-03), saves both in one transaction, records the saving administrator's email and the save time, and returns the updated settings in the same shape as SET-BE-08. Administrators only. | Must | Both values are saved together or not at all. | `artifacts/api-server/src/routes/settings.ts`; `lib/api-spec/openapi.yaml` (`UpdateAppSettingsInput`) |
| SET-BE-10 | Settings are readable only by approved users and writable only by administrators. An anonymous request is refused with "Sign in required." A signed-in user who is not approved is refused with an access state of "pending" or "blocked". An approved user who is not an administrator is refused on the admin endpoints with "Administrator access required." | Must | | `artifacts/api-server/src/middlewares/authorization.ts`; `artifacts/api-server/src/routes/settings.ts` |
| SET-BE-11 | The database enforces the write restriction as well: the policy on the settings table allows an update only when the session is an administrator's. The table defines no insert or delete policy for application sessions. | Must | Reads are allowed to user, admin, and service roles when the request context is set. | `lib/db/src/schema/app-settings.ts` (policies and row-level security) |
| SET-BE-12 | The daily allowance is read from the `DAILY_LIMIT` configuration value. If it is not set, or is not a positive whole number, the allowance is 10 comparisons in a rolling 24 hours. The allowance is reported in the settings response and cannot be changed through the settings endpoints. | Must | | `artifacts/api-server/src/lib/application-settings.ts` (`dailyLimit`); `artifacts/api-server/src/lib/phase3.test.ts` |
| SET-BE-13 | The "remaining today" value in the settings response is the daily allowance minus the number of comparisons that user created in the last 24 hours, and is never below zero. | Must | | `artifacts/api-server/src/lib/application-settings.ts` (`publicSettingsSnapshot`) |
| SET-BE-14 | The AI provider name and AI service email in the settings response are read-only values taken from runtime configuration. | Must | | `artifacts/api-server/src/lib/application-settings.ts` (`getProviderName`, `serviceEmail`); `lib/api-spec/openapi.yaml` |

## 5. Business rules

- **SET-BR-01 – Maximum competitor count.** The maximum is a whole number from 1 to 10 inclusive. When a stored value is read, it is normalised as follows:
  - A value that is not a whole number (for example `"1.5"`), not numeric, or not a safe integer reads as **5**.
  - A whole number below 1 reads as **1** (for example `"0"`).
  - A whole number above 10 reads as **10** (for example `"12"`).
  - Otherwise the stored value is used.
- **SET-BR-02 – Default competitor count.** The default is a whole number from 1 to 10 and must not exceed the maximum.
  - When a stored default is missing or not a valid number, it reads as **2**, or as the maximum if the maximum is below 2.
  - A stored default below 1 reads as 1.
  - A stored default above the maximum reads as the maximum.
- **SET-BR-03 – Saving requires both values, valid.** A save is refused if either value is missing, not a whole number, or outside 1 to 10, with the message "Maximum and default competitors must be whole numbers from 1 to 10." A save is refused if the default is greater than the maximum, with the message "Default competitors cannot exceed the maximum." A default equal to the maximum is accepted. The first check (range and type) is applied before the second (default against maximum).
- **SET-BR-04 – Requested count for a new comparison.** A requested count must be a whole number from 1 to the current stored maximum, inclusive. A request outside that range is refused with "Choose between 1 and N competitors." (N is the current maximum). A request with no count uses the stored default (SET-BE-04).
- **SET-BR-05 – Changes apply to later comparisons only.** A saved change applies to comparisons created after the save. Comparisons already created keep the count they recorded (SET-BE-06).
- **SET-BR-06 – Only the latest value is kept.** Each save overwrites both values and the updater record. Earlier values and earlier updaters are not retained.
- **SET-BR-07 – Daily allowance.** The allowance counts the comparisons a user created in the last 24 hours (rolling window). The allowance is 10 unless `DAILY_LIMIT` says otherwise (SET-BE-12). When a non-administrator has reached the allowance, creating a comparison is refused with "Daily analysis limit reached (N per rolling 24 hours)." Administrators are exempt from this check. The refusal is enforced by comparison creation; this area reports the figures.
- **SET-BR-08 – Settings are one set.** The maximum and default are a single pair. They are saved together, and the pair shown to a reader is always the stored pair after normalisation under SET-BR-01 and SET-BR-02.

## 6. Assumptions

- **SET-A-01:** The area covers the two competitor-count settings. The daily allowance, AI provider, and AI service email are included only as read-only values in the same response, because the product notes list them with the Settings area.
- **SET-A-02:** Priority is "Must" for every requirement because each one describes behaviour that is already built.
- **SET-A-03:** The `SET-` prefix is used for all IDs in this area, including screens in `requirements-frontend.md`.
- **SET-A-04:** The contract (`lib/api-spec/openapi.yaml`) and the product notes (`replit.md`) were read as secondary sources. Where they agree with the code, the code is the basis. Where they differ, the difference is listed under Open questions.
- **SET-A-05:** The unit test file `artifacts/api-server/src/lib/phase3.test.ts` and the integration test `artifacts/api-server/src/integration/phase3-api.test.ts` were read as evidence of intended behaviour. They were not run for this document.
- **SET-A-06:** Error message texts are quoted as they appear in the code.

## 7. Open questions

- **SET-Q-01 (contract conflict).** `lib/api-spec/openapi.yaml` documents the 400 response for the admin update as "Competitor count must be between 1 and 10". The code also refuses a default above the maximum (SET-BR-03) with a different message, and uses a different message for the range check. Which rule and which message are the contract? Owner: to confirm.
- **SET-Q-02 (contract gap).** The contract documents `competitorCount` on comparison creation as 1 to 10. The code enforces the stored maximum (SET-BR-04), which an administrator can set to any value from 1 to 10. Should the contract describe the stored-maximum rule and its message?
- **SET-Q-03 (contract gap).** `GET /admin/settings` in the contract lists only the 200 response. `GET /settings` also lists 401 and 403. Should the admin read list the same access responses?
- **SET-Q-04 (behaviour to confirm).** If the two settings records are missing, the approved-user settings response silently uses the defaults (5 and 2), while the admin read and update fail with the generic server error text "Something went wrong. Please try again." Is this difference intended? Under the current startup seed the records should always exist.
- **SET-Q-05 (behaviour to confirm).** Invalid stored values are replaced by normalised values when read (SET-BR-01, SET-BR-02), and nothing tells the administrator that a stored value was replaced. Should the administrator see that?
- **SET-Q-06 (behaviour to confirm).** Two administrators saving at the same time: the last save wins, and there is no version check. Is that acceptable?
- **SET-Q-07 (not built).** No history of setting changes is kept (SET-BR-06). Is a change history required? It is not a requirement of the built system.
- **SET-Q-08 (not built).** The daily allowance is set only through configuration and cannot be edited on the Settings screen. Should it be editable there? It is not a requirement of the built system.
