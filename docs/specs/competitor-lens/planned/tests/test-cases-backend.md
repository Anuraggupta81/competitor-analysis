# Competitor Lens – Planned Backend Test Cases

## Test plan summary

**Scope.** The six planned backend and operations items PLN-BE-01 to PLN-BE-06 in `requirements-backend.md`, tested through the twelve Functional AC scenarios in `acceptance-criteria-backend.md` (PLN-AC-F-001 to PLN-AC-F-012). There are no UI AC and no screens, so every test case is type functional.

**Status.** Every item is "Planned – to confirm" (Q-01). Every test case carries that status in its title line. Priority is not set for any case, because Q-01 has not been answered.

**Environment.** Use a disposable test environment only. Never run these cases against a production database. The ACs refer to production. Where an AC names production, the case runs against a disposable database or deployment set up to match the state the AC describes, so the result shows the procedure works but does not touch production. Any check that needs the real production database is outside these cases and needs an owner decision.

**Test data approach.** Connection strings, API keys, and client secrets are never written in this file. Each one is named with the `env:` prefix (for example `env:TEST_DATABASE_URL`) and is set in the environment of the test run. The owner database URL is used only for provisioning and schema steps. The restricted login is used for the data-isolation suite.

**Commands and keys.** The commands and configuration keys come from `replit.md` (Run & operate and Configuration sections) and from `.agents/memory/rls-policy-provisioning.md`. Where a command is not documented, the case says so.

**Blocked cases.** A case lists an open question in `blocked_by` when that question changes the expected result. Q-01 does not change any expected result, so it is not listed in `blocked_by`. A blocked case may be run, but its result is recorded as "Blocked – see open question" until the question is answered.

**Recording results.** For each step, record what was observed. For each expected check, record pass or fail. Record the actual result for every case, including passing ones.

## Test cases

### PLN-TC-F-001-01 – Setup reports restricted login and permissions in place (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-001 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-01 |
| Blocked by | Q-02 |
| Preconditions | A disposable PostgreSQL database stands in for a production database. It has no app_runtime role. The owner connection string is set in the environment. |

**Test data**

| Field | Value |
|---|---|
| Owner database URL | env:TEST_DATABASE_URL |
| Restricted role name | app_runtime |
| Database state | No app_runtime role |

**Request:** `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs` (owner URL from env:TEST_DATABASE_URL; production procedure to be confirmed, see Q-02)

**Steps**
1. Connect to the disposable database as the owner and confirm that the app_runtime role does not exist. Record the result.
2. Run the request command with the owner database URL set in the environment. Do not print the credential output.
3. Read the command output and record the message it prints.

**Expected result:** The setup reports that the restricted login (app_runtime) and its permissions are in place, showing the message 'Restricted app_runtime role provisioned', and no credential value is displayed.

### PLN-TC-F-001-02 – Published API starts only after setup completes (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-001 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-01 |
| Blocked by | Q-02 |
| Preconditions | PLN-TC-F-001-01 has passed. The app_runtime role exists in the disposable database. |

**Test data**

| Field | Value |
|---|---|
| Restricted database URL | env:TEST_APP_DATABASE_URL |

**Request:** Start the published API in the test deployment (platform start action; no command)

**Steps**
1. Record the time at which the setup in PLN-TC-F-001-01 reported completion.
2. Start the published API in the test deployment.
3. Record the time at which the published API started.

**Expected result:** The published API starts, and the start time recorded in step 3 is later than the setup completion time recorded in step 1.

### PLN-TC-F-002-01 – Published API does not start before restricted login is set up (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-002 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-01 |
| Blocked by | Q-02 |
| Preconditions | A disposable database with no app_runtime role exists. The published API is deployed to the test deployment. |

**Test data**

| Field | Value |
|---|---|
| Database state | No app_runtime role |
| Restricted database URL | env:TEST_APP_DATABASE_URL |

**Request:** Start the published API in the test deployment (platform start action; no command)

**Steps**
1. Confirm in the disposable database that the app_runtime role does not exist.
2. Attempt to start the published API in the test deployment.
3. Observe whether the published API starts.
4. Record the text or status the release owner sees that refers to database setup.

**Expected result:** The published API does not start, and the release owner sees that the database setup is still needed. The AC does not give the wording, so the text recorded in step 4 is the actual result.

### PLN-TC-F-002-02 – Published API starts after setup is run on the same database (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-002 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-01 |
| Blocked by | Q-02 |
| Preconditions | PLN-TC-F-002-01 has been run and the published API did not start. The disposable database still has no app_runtime role. |

**Test data**

| Field | Value |
|---|---|
| Owner database URL | env:TEST_DATABASE_URL |
| Restricted database URL | env:TEST_APP_DATABASE_URL |

**Request:** `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs`, then start the published API in the test deployment

**Steps**
1. Run the request command with the owner database URL set in the environment.
2. Confirm the command reports that the restricted login is provisioned.
3. Start the published API in the test deployment.
4. Observe whether the published API starts.

**Expected result:** After the setup reports the restricted login in place, the published API starts.

### PLN-TC-F-003-01 – Publish shows schema differences for review before applying (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-003 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-02 |
| Blocked by | None |
| Preconditions | A schema change is ready for production in the test deployment. The change adds one nullable column to a table used only by this test in the disposable database. |

**Test data**

| Field | Value |
|---|---|
| Change | Add one nullable test column to a test-only table |
| Database URL | env:TEST_DATABASE_URL |

**Request:** Managed Publish schema-diff process in the platform (no shell command)

**Steps**
1. Record the current table and column list of the disposable database.
2. Start the publish of the test app from the platform.
3. Observe the publish process before confirming the schema change.
4. Record whether the schema differences are shown for review.

**Expected result:** The publish process shows the schema differences (the added test column) for review. The database structure is unchanged at the moment the differences are shown.

### PLN-TC-F-003-02 – Schema change not applied when review is not completed (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-003 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-02 |
| Blocked by | None |
| Preconditions | PLN-TC-F-003-01 is run up to the point where the schema differences are shown. The table and column list recorded in that case is available for comparison. |

**Test data**

| Field | Value |
|---|---|
| Database URL | env:TEST_DATABASE_URL |

**Request:** Managed Publish schema-diff process in the platform (no shell command)

**Steps**
1. Start the publish of the test app from the platform as in PLN-TC-F-003-01.
2. When the schema differences are shown, leave the review without approving it.
3. Record the table and column list of the disposable database.
4. Compare the list with the list recorded in PLN-TC-F-003-01.

**Expected result:** The schema change is not applied: the table and column list matches the list recorded before the publish.

### PLN-TC-F-004-01 – Restart leaves database structure unchanged (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-004 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-02 |
| Blocked by | None |
| Preconditions | The disposable database structure matches the deployed code. No schema change is pending. |

**Test data**

| Field | Value |
|---|---|
| Owner database URL | env:TEST_DATABASE_URL |
| Snapshot names | snapshot-before, snapshot-after |

**Request:** `pg_dump --schema-only` against the disposable database (owner URL from env:TEST_DATABASE_URL); restart with the platform restart action for the published API

**Steps**
1. Take a schema-only snapshot of the disposable database and save it as snapshot-before.
2. Restart the published API in the test deployment.
3. Wait until the published API reports that it has started.
4. Take a second schema-only snapshot and save it as snapshot-after.
5. Compare snapshot-after with snapshot-before.

**Expected result:** snapshot-after is identical to snapshot-before, so the structure of the database is unchanged by the restart.

### PLN-TC-F-004-02 – Restart with a pending schema change leaves structure unchanged (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-004 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-02 |
| Blocked by | None |
| Preconditions | The test deployment holds a schema change in its code that has not been applied to the disposable database. |

**Test data**

| Field | Value |
|---|---|
| Owner database URL | env:TEST_DATABASE_URL |
| Snapshot names | snapshot-before, snapshot-after |

**Request:** `pg_dump --schema-only` against the disposable database (owner URL from env:TEST_DATABASE_URL); restart with the platform restart action for the published API

**Steps**
1. Take a schema-only snapshot of the disposable database and save it as snapshot-before.
2. Restart the published API in the test deployment.
3. Wait until the published API reports that it has started.
4. Take a second schema-only snapshot and save it as snapshot-after.
5. Compare snapshot-after with snapshot-before.

**Expected result:** snapshot-after is identical to snapshot-before, so the pending schema change is not applied when the published API starts.

### PLN-TC-F-005-01 – Access-rule change is migrated, applied to development, re-provisioned and tested (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-005 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-03 |
| Blocked by | None |
| Preconditions | The development database exists and the app_runtime role is provisioned in it. The developer has changed one row-level access rule for one of the six protected user-data tables in a disposable development workspace. |

**Test data**

| Field | Value |
|---|---|
| Development database URL | env:TEST_DATABASE_URL |
| Restricted database URL | env:TEST_APP_DATABASE_URL |
| Changed table | One of the six protected user-data tables |

**Request:** Generate migration SQL (command not documented, see open questions); `pnpm --filter @workspace/db run push`; `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs`; `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` (APP_DATABASE_URL set to env:TEST_APP_DATABASE_URL)

**Steps**
1. Generate the migration SQL for the access-rule change and confirm that a migration file is written.
2. Run `pnpm --filter @workspace/db run push` to apply the schema to the development database. Record the result.
3. Run `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs` to set up the restricted login again. Record the message it prints.
4. Run `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` with APP_DATABASE_URL set to the restricted login. Record each check result.
5. Confirm that every data-isolation check passes before the change is marked for release.

**Expected result:** The change is captured in a migration file, the development database has the change applied, the provisioning step reports the restricted app_runtime role as provisioned, and the data-isolation suite runs and all checks pass before the change is released.

### PLN-TC-F-006-01 – Change not released when one data-isolation check fails (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-006 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-03 |
| Blocked by | None |
| Preconditions | A developer has changed a row-level access rule in the disposable development database so that exactly one data-isolation check fails. |

**Test data**

| Field | Value |
|---|---|
| Restricted database URL | env:TEST_APP_DATABASE_URL |
| Expected failing checks | 1 |

**Request:** `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` (APP_DATABASE_URL set to env:TEST_APP_DATABASE_URL)

**Steps**
1. Run the migration, push and provisioning steps from PLN-TC-F-005-01 for the changed rule.
2. Run `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` with APP_DATABASE_URL set to the restricted login.
3. Read the suite output and record which check failed.
4. Do not release the change.

**Expected result:** The data-isolation suite reports one failing check, the developer sees which check failed, and the change is not released.

### PLN-TC-F-006-02 – Change may be released when every data-isolation check passes (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-006 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-03 |
| Blocked by | None |
| Preconditions | A developer has changed a row-level access rule in the disposable development database and every data-isolation check passes. |

**Test data**

| Field | Value |
|---|---|
| Restricted database URL | env:TEST_APP_DATABASE_URL |
| Expected failing checks | 0 |

**Request:** `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` (APP_DATABASE_URL set to env:TEST_APP_DATABASE_URL)

**Steps**
1. Run the migration, push and provisioning steps from PLN-TC-F-005-01 for the changed rule.
2. Run `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` with APP_DATABASE_URL set to the restricted login.
3. Confirm that no check is reported as failing.
4. Record whether the change can proceed to release.

**Expected result:** All data-isolation checks pass, and the change proceeds to release.

### PLN-TC-F-007-01 – Running app uses a new secret after restart (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-007 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-04 |
| Blocked by | None |
| Preconditions | The running app in the test workspace uses an older value of GEMINI_API_KEY. The owner has saved a new value for GEMINI_API_KEY in the app's Secrets settings. |

**Test data**

| Field | Value |
|---|---|
| Secret key | GEMINI_API_KEY |
| New value | env:TEST_NEW_GEMINI_API_KEY |

**Request:** Save the secret in the Secrets settings; restart the running app with the platform restart action

**Steps**
1. Confirm the new value for GEMINI_API_KEY is saved in the app's Secrets settings. Do not display the value.
2. Restart the running app.
3. Wait until the running app is running again.
4. Make a request that uses GEMINI_API_KEY and record the result.

**Expected result:** The running app uses the new value of GEMINI_API_KEY after the restart, and no change to the code was needed.

### PLN-TC-F-007-02 – New secret takes effect with no code change (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-007 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-04 |
| Blocked by | None |
| Preconditions | The running app is in the test workspace. The owner is about to save a new value for GEMINI_API_KEY. |

**Test data**

| Field | Value |
|---|---|
| Secret key | GEMINI_API_KEY |
| New value | env:TEST_NEW_GEMINI_API_KEY |

**Request:** `git rev-parse HEAD` and `git status --porcelain`, before and after; Secrets save and platform restart

**Steps**
1. Run `git rev-parse HEAD` and `git status --porcelain` and record the output.
2. Save the new value for GEMINI_API_KEY and restart the running app.
3. Run `git rev-parse HEAD` and `git status --porcelain` again and record the output.
4. Compare the two results.

**Expected result:** The commit and working tree state are identical before and after the secret change, so no code change was made.

### PLN-TC-F-008-01 – Published app uses updated secrets after republish (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-008 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-04 |
| Blocked by | None |
| Preconditions | The published app is running in the test deployment with an older deployment secret value for GEMINI_API_KEY. The owner has updated that deployment secret. |

**Test data**

| Field | Value |
|---|---|
| Secret key | GEMINI_API_KEY |
| New value | env:TEST_NEW_GEMINI_API_KEY |

**Request:** Update the deployment secret; republish the published app with the platform publish action

**Steps**
1. Republish the published app in the test deployment.
2. Wait until the republish completes.
3. Make a request to the published app that uses GEMINI_API_KEY and record the result.

**Expected result:** The published app uses the updated value of GEMINI_API_KEY after it is republished.

### PLN-TC-F-008-02 – Published app keeps prior secret values before republish (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-008 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-04 |
| Blocked by | None |
| Preconditions | The published app is running in the test deployment with an older deployment secret value for GEMINI_API_KEY. The owner has updated that deployment secret but has not republished. |

**Test data**

| Field | Value |
|---|---|
| Secret key | GEMINI_API_KEY |
| New value | env:TEST_NEW_GEMINI_API_KEY |

**Request:** Update the deployment secret only (no republish); request to the published app

**Steps**
1. Confirm the deployment secret holds the new value and that no republish has been run.
2. Make a request to the published app that uses GEMINI_API_KEY and record the result.
3. Record whether the published app reflects the new value.

**Expected result:** Before the republish, the published app still uses the previous value of GEMINI_API_KEY.

### PLN-TC-F-009-01 – Google sign-in completes with exact development return address (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-009 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-05 |
| Blocked by | None |
| Preconditions | The test Google OAuth client (Web application) has the authorized redirect URI equal to the development origin plus /auth/google/callback. GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set in the test workspace. |

**Test data**

| Field | Value |
|---|---|
| Development origin | env:TEST_DEV_ORIGIN |
| Callback path | /auth/google/callback |
| Google client ID | env:GOOGLE_CLIENT_ID |
| Google client secret | env:GOOGLE_CLIENT_SECRET |

**Request:** n/a (browser sign-in; Google returns the visitor to GET /auth/google/callback)

**Steps**
1. Open the app at the development origin in a top-level browser tab.
2. Select the Google sign-in action on the login page.
3. Complete Google sign-in with a test Google account.
4. Observe whether Google returns the browser to the app.
5. Confirm that the visitor is signed in to the app.

**Expected result:** Google returns the visitor to the app at the development origin's /auth/google/callback, and sign-in completes with the visitor signed in.

### PLN-TC-F-010-01 – Sign-in does not complete when registered return address has a trailing slash (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-010 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-05 |
| Blocked by | None |
| Preconditions | The test Google OAuth client has the authorized redirect URI set to the development origin plus /auth/google/callback/ (one extra trailing slash). The app's address is the development origin plus /auth/google/callback. |

**Test data**

| Field | Value |
|---|---|
| Development origin | env:TEST_DEV_ORIGIN |
| Registered redirect URI | Development origin plus /auth/google/callback/ |
| Difference | One trailing slash |

**Request:** n/a (browser sign-in; Google returns the visitor to GET /auth/google/callback)

**Steps**
1. Open the app at the development origin in a top-level browser tab.
2. Select the Google sign-in action on the login page.
3. Complete Google sign-in with a test Google account.
4. Observe whether sign-in completes.

**Expected result:** Sign-in does not complete, and the visitor is not signed in to the app.

### PLN-TC-F-010-02 – Sign-in does not complete when registered return address uses http (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-010 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-05 |
| Blocked by | None |
| Preconditions | The test Google OAuth client has the authorized redirect URI set to the development callback with http in place of https (one character difference). The app's address uses https. |

**Test data**

| Field | Value |
|---|---|
| Development origin | env:TEST_DEV_ORIGIN |
| Registered redirect URI | The same callback URI with http in place of https |
| Difference | One character (the letter s) |

**Request:** n/a (browser sign-in; Google returns the visitor to GET /auth/google/callback)

**Steps**
1. Open the app at the development origin in a top-level browser tab.
2. Select the Google sign-in action on the login page.
3. Complete Google sign-in with a test Google account.
4. Observe whether sign-in completes.

**Expected result:** Sign-in does not complete, and the visitor is not signed in to the app.

### PLN-TC-F-011-01 – Sign-in completes on published address when it is registered (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-011 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-05 |
| Blocked by | None |
| Preconditions | The test Google OAuth client has both the development and the published callback URIs registered. The app is published in the test deployment at env:TEST_PUBLISHED_ORIGIN. |

**Test data**

| Field | Value |
|---|---|
| Published origin | env:TEST_PUBLISHED_ORIGIN |
| Callback path | /auth/google/callback |

**Request:** n/a (browser sign-in; Google returns the visitor to GET /auth/google/callback)

**Steps**
1. Open the published app at the published origin in a top-level browser tab.
2. Select the Google sign-in action on the login page.
3. Complete Google sign-in with a test Google account.
4. Observe whether Google returns the browser to the published app and whether the visitor is signed in.

**Expected result:** Google returns the visitor to the published origin's /auth/google/callback, and sign-in completes on the published address.

### PLN-TC-F-011-02 – Published sign-in works without development address registered (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-011 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-05 |
| Blocked by | None |
| Preconditions | The test Google OAuth client has only the published callback URI registered. The development callback URI has been removed from the test client. The app is published at env:TEST_PUBLISHED_ORIGIN. |

**Test data**

| Field | Value |
|---|---|
| Published origin | env:TEST_PUBLISHED_ORIGIN |
| Callback path | /auth/google/callback |
| Development redirect URI | Not registered |

**Request:** n/a (browser sign-in; Google returns the visitor to GET /auth/google/callback)

**Steps**
1. Confirm in the Google OAuth client settings that the development callback URI is not registered.
2. Open the published app at the published origin in a top-level browser tab.
3. Select the Google sign-in action on the login page.
4. Complete Google sign-in with a test Google account.
5. Observe whether sign-in completes.

**Expected result:** Sign-in completes on the published address although the development address is not registered.

### PLN-TC-F-012-01 – API path not shown in platform preview (Planned – to confirm)

| Field | Value |
|---|---|
| AC | PLN-AC-F-012 |
| Type | Functional |
| Priority | Not set |
| Screen | n/a |
| Requirement | PLN-BE-06 |
| Blocked by | Q-04 |
| Preconditions | The app is running in the platform preview in the test workspace. The preview path /api is set in artifacts/api-server/.replit-artifact/artifact.toml. |

**Test data**

| Field | Value |
|---|---|
| Preview path | /api |
| Config file | artifacts/api-server/.replit-artifact/artifact.toml |

**Request:** n/a (browser request to the platform preview address with /api appended)

**Steps**
1. Open the app in the platform preview.
2. Open the part of the preview address reserved for the API by adding /api to the preview address.
3. Observe what the preview shows.

**Expected result:** The API part of the address is not shown in the preview.

## Open questions

Questions from `requirements-backend.md` that block an expected result are listed in each case's "Blocked by" field:
- Q-02 blocks PLN-TC-F-001-01, PLN-TC-F-001-02, PLN-TC-F-002-01, PLN-TC-F-002-02. It asks whether production uses the existing provisioning script or a separate procedure.
- Q-04 blocks PLN-TC-F-012-01. It asks whether the API path is fully excluded from the preview or shown as a placeholder.

Questions that are not in the requirements file. They do not change a stated expected result, so they are not in `blocked_by`, but the tester needs an answer to run the step:
- The AC for PLN-AC-F-002 does not give the wording of the message that shows database setup is still needed. PLN-TC-F-002-01 records the text seen.
- `replit.md` does not document the command that generates migration SQL. PLN-TC-F-005-01 step 1 cannot be run exactly as written until it is named.
- `replit.md` does not document the output format of `test-rls.mjs`, so it is not known how the failing check is named. PLN-TC-F-006-01 step 3 depends on it.
- The ACs for PLN-AC-F-007 and PLN-AC-F-008 do not say how the running or published app's use of a secret is observed. The tester must choose a request that uses the secret and record the result.
- The ACs do not say how the publish review is approved in the platform. PLN-TC-F-003-02 assumes it can be left without approval.
- Q-01 is open: whether the six items are real plans and their priority. All cases are "Planned – to confirm" and have priority "Not set" until it is answered.
- Q-03 (the default AI service identity) is not covered by any AC, so no case tests it.

## Coverage

### AC to test case

| AC | Test cases | Requirement |
|---|---|---|
| PLN-AC-F-001 | PLN-TC-F-001-01, PLN-TC-F-001-02 | PLN-BE-01 |
| PLN-AC-F-002 | PLN-TC-F-002-01, PLN-TC-F-002-02 | PLN-BE-01 |
| PLN-AC-F-003 | PLN-TC-F-003-01, PLN-TC-F-003-02 | PLN-BE-02 |
| PLN-AC-F-004 | PLN-TC-F-004-01, PLN-TC-F-004-02 | PLN-BE-02 |
| PLN-AC-F-005 | PLN-TC-F-005-01 | PLN-BE-03 |
| PLN-AC-F-006 | PLN-TC-F-006-01, PLN-TC-F-006-02 | PLN-BE-03 |
| PLN-AC-F-007 | PLN-TC-F-007-01, PLN-TC-F-007-02 | PLN-BE-04 |
| PLN-AC-F-008 | PLN-TC-F-008-01, PLN-TC-F-008-02 | PLN-BE-04 |
| PLN-AC-F-009 | PLN-TC-F-009-01 | PLN-BE-05 |
| PLN-AC-F-010 | PLN-TC-F-010-01, PLN-TC-F-010-02 | PLN-BE-05 |
| PLN-AC-F-011 | PLN-TC-F-011-01, PLN-TC-F-011-02 | PLN-BE-05 |
| PLN-AC-F-012 | PLN-TC-F-012-01 | PLN-BE-06 |

ACs covered: 12 of 12. Test cases: 21 (all functional, no UI cases).

### Requirements with no test case

None. PLN-BE-01 to PLN-BE-06 each have at least one test case covering the main path.
