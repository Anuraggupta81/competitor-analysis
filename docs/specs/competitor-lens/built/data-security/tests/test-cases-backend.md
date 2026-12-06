# Competitor Lens – Data Security and Database Isolation (Backend) – Test Cases

Source: `acceptance-criteria-backend.md` (Section A, Functional AC) and `requirements-backend.md`. Machine-readable copy: `test-cases-backend.json`. Prefix: SEC.

## Test plan summary

- **Scope:** the 86 Functional AC scenarios (SEC-AC-F-001 to SEC-AC-F-086) of the built backend. This area has no screens, so there are no UI test cases.
- **Test types:** functional only. Infrastructure checks are written as observable outcomes: the process starts or does not start, a database query returns or does not return rows, a row is changed or unchanged, a script prints a line and exits with a status.
- **Priority:** High for the main path of each scenario. Medium for the extra boundary or negative case that the scenario or its business rule implies.
- **Test cases:** 114 in total (87 High, 27 Medium).
- **Environment:** a disposable PostgreSQL test database only. DATABASE_URL and APP_DATABASE_URL must point to it. Never run these cases against a production database.
- **Secrets:** values are never written in this file or the JSON. Secret values are named with the `env:` prefix and are read from the environment.
- **Baseline B1 (used in preconditions):** the disposable test database is provisioned with `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs`. Restricted login app_runtime has no superuser, BYPASSRLS, CREATEROLE or CREATEDB right, owns no application table and has no DELETE right. Row-level security is enabled and forced on users, comparisons, scrape_cache, ai_actor_mappings, ai_audit_log and app_settings. DATABASE_URL and APP_DATABASE_URL are both valid. The API server is stopped.
- **Restore rule:** a case that changes a role, a table, a grant or a setting starts from B1, applies only the change in its steps, and restores B1 before the next case.
- **Fixture people:** person A is person-a@example.invalid, person B is person-b@example.invalid, the administrator is admin@example.invalid. Fixture rows are created with the owner login (env:DATABASE_URL, role name env:TEST_OWNER_ROLE). Sign-in cases use Google test accounts supplied out of band.
- **Commands used in requests:** API server `pnpm --filter @workspace/api-server run dev`; provisioning `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs`; policy step `pnpm --filter @workspace/db exec node ./scripts/apply-rls-policies.mjs`; isolation test `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs`.
- **Database checks:** where a step says query or count, run a SQL statement on the disposable database, through a connection that uses APP_DATABASE_URL unless the step names the owner login. Where a step says the database rejects, the statement must return an error or change no rows, and the step records which.

## Test cases

### SEC-TC-F-001-01 – Startup refuses when the restricted login is a superuser

| Field | Value |
|---|---|
| AC | SEC-AC-F-001 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-03, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1. Restricted login app_runtime is given the SUPERUSER attribute in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| restricted_login | app_runtime |
| APP_DATABASE_URL | env:APP_DATABASE_URL |
| attribute_change | ALTER ROLE app_runtime SUPERUSER |

**Steps**

1. Using the owner login (env:DATABASE_URL), run the attribute change from test data on the disposable database.
2. Check the role catalog: app_runtime has superuser set to true.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must be a limited account.

### SEC-TC-F-002-01 – Startup refuses when the restricted login can bypass row-level security

| Field | Value |
|---|---|
| AC | SEC-AC-F-002 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-03, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1. Restricted login app_runtime is given the BYPASSRLS attribute in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| restricted_login | app_runtime |
| attribute_change | ALTER ROLE app_runtime BYPASSRLS |

**Steps**

1. Using the owner login, run the attribute change from test data on the disposable database.
2. Check the role catalog: app_runtime has bypass RLS set to true.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not bypass row-level security.

### SEC-TC-F-003-01 – Startup refuses when the restricted login can create roles

| Field | Value |
|---|---|
| AC | SEC-AC-F-003 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-04, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1. Restricted login app_runtime is given the CREATEROLE attribute in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| restricted_login | app_runtime |
| attribute_change | ALTER ROLE app_runtime CREATEROLE |

**Steps**

1. Using the owner login, run the attribute change from test data on the disposable database.
2. Check the role catalog: app_runtime has create role set to true.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not be able to create roles or databases.

### SEC-TC-F-003-02 – Startup refuses when the restricted login can create databases

| Field | Value |
|---|---|
| AC | SEC-AC-F-003 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-04, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1. Restricted login app_runtime is given the CREATEDB attribute and no CREATEROLE attribute in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| restricted_login | app_runtime |
| attribute_change | ALTER ROLE app_runtime CREATEDB |

**Steps**

1. Using the owner login, run the attribute change from test data on the disposable database.
2. Check the role catalog: app_runtime has create database set to true and create role set to false.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not be able to create roles or databases.

### SEC-TC-F-004-01 – Startup refuses when the configured login is not app_runtime

| Field | Value |
|---|---|
| AC | SEC-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-05, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1, plus a second login named sec_test_other_login with the same limited rights as app_runtime in the disposable test database. Its password is env:TEST_OTHER_LOGIN_PASSWORD. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL login | sec_test_other_login |
| expected_login_name | app_runtime |
| password | env:TEST_OTHER_LOGIN_PASSWORD |

**Steps**

1. Set APP_DATABASE_URL so that it logs in as sec_test_other_login on the disposable database.
2. Start the API server.
3. Read the startup output and check whether the HTTP port opens.
4. Restore baseline B1 and reset APP_DATABASE_URL.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted login is not the one expected.

### SEC-TC-F-005-01 – Startup refuses when app_runtime owns the app_settings table

| Field | Value |
|---|---|
| AC | SEC-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-05, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1. Ownership of the app_settings table is moved to app_runtime in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| table | app_settings |
| owner_change | ALTER TABLE app_settings OWNER TO app_runtime |

**Steps**

1. Using the owner login, run the owner change from test data on the disposable database.
2. Check the catalog: the owner of app_settings is app_runtime.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not own application tables.

### SEC-TC-F-005-02 – Startup refuses when app_runtime owns the sessions table

| Field | Value |
|---|---|
| AC | SEC-AC-F-005 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-05, SEC-BR-01 |
| Blocked by | None |
| Preconditions | Baseline B1. Ownership of the sessions table is moved to app_runtime in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| table | sessions |
| owner_change | ALTER TABLE sessions OWNER TO app_runtime |

**Steps**

1. Using the owner login, run the owner change from test data on the disposable database.
2. Check the catalog: the owner of sessions is app_runtime.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not own application tables.

### SEC-TC-F-006-01 – Startup refuses when the app_settings table is missing and does not create it

| Field | Value |
|---|---|
| AC | SEC-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-06, SEC-BE-34 |
| Blocked by | None |
| Preconditions | Baseline B1. The app_settings table is dropped in the disposable test database (the scenario calls it the app settings table). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| missing_table | app_settings |
| drop_statement | DROP TABLE app_settings |

**Steps**

1. Using the owner login, drop app_settings in the disposable database.
2. Record the list of tables in the public schema.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Query the public schema again and compare the table list with the recorded list.
6. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, the startup output names app_settings as the missing protected table, and app_settings still does not exist afterwards.

### SEC-TC-F-006-02 – Startup refuses when the ai_audit_log table is missing and does not create it

| Field | Value |
|---|---|
| AC | SEC-AC-F-006 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-06, SEC-BE-34 |
| Blocked by | None |
| Preconditions | Baseline B1. The ai_audit_log table is dropped in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| missing_table | ai_audit_log |
| drop_statement | DROP TABLE ai_audit_log |

**Steps**

1. Using the owner login, drop ai_audit_log in the disposable database.
2. Start the API server with APP_DATABASE_URL logging in as app_runtime.
3. Read the startup output and check whether the HTTP port opens.
4. Check the public schema: ai_audit_log still does not exist.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, the startup output names ai_audit_log as the missing protected table, and ai_audit_log still does not exist.

### SEC-TC-F-007-01 – Startup refuses when row-level security is enabled but not forced on comparisons

| Field | Value |
|---|---|
| AC | SEC-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-07, SEC-BE-10, SEC-BR-02 |
| Blocked by | None |
| Preconditions | Baseline B1. Row-level security on the comparisons table is enabled but not forced in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| table | comparisons |
| change | ALTER TABLE comparisons NO FORCE ROW LEVEL SECURITY |

**Steps**

1. Using the owner login, run the change from test data on the disposable database.
2. Check the catalog: row-level security is enabled and not forced on comparisons.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that row-level security must be enabled and forced on every protected table.

### SEC-TC-F-007-02 – Startup refuses when row-level security is disabled on scrape_cache

| Field | Value |
|---|---|
| AC | SEC-AC-F-007 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-07, SEC-BE-10, SEC-BR-02 |
| Blocked by | None |
| Preconditions | Baseline B1. Row-level security is disabled on the scrape_cache table in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| table | scrape_cache |
| change | ALTER TABLE scrape_cache DISABLE ROW LEVEL SECURITY |

**Steps**

1. Using the owner login, run the change from test data on the disposable database.
2. Check the catalog: row-level security is not enabled on scrape_cache.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1.

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that row-level security must be enabled and forced on every protected table.

### SEC-TC-F-008-01 – Startup refuses when app_runtime can delete rows from ai_audit_log

| Field | Value |
|---|---|
| AC | SEC-AC-F-008 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-08, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. The DELETE privilege on ai_audit_log is granted to app_runtime in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| table | ai_audit_log |
| grant | GRANT DELETE ON ai_audit_log TO app_runtime |

**Steps**

1. Using the owner login, run the grant from test data on the disposable database.
2. Check the privilege catalog: app_runtime has DELETE on ai_audit_log.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1 (revoke the grant).

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not have delete permission.

### SEC-TC-F-008-02 – Startup refuses when app_runtime can delete rows from sessions

| Field | Value |
|---|---|
| AC | SEC-AC-F-008 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-08, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. The DELETE privilege on sessions is granted to app_runtime in the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. Config key: APP_DATABASE_URL. |

**Test data**

| Field | Value |
|---|---|
| table | sessions |
| grant | GRANT DELETE ON sessions TO app_runtime |

**Steps**

1. Using the owner login, run the grant from test data on the disposable database.
2. Check the privilege catalog: app_runtime has DELETE on sessions.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Read the startup output and check whether the HTTP port opens.
5. Restore baseline B1 (revoke the grant).

**Expected result**

- The process exits before the HTTP port opens, and the startup output states that the restricted application login must not have delete permission.

### SEC-TC-F-009-01 – Startup completes when the restricted login is limited as designed

| Field | Value |
|---|---|
| AC | SEC-AC-F-009 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-01, SEC-BE-03, SEC-BE-04, SEC-BE-05, SEC-BE-06, SEC-BE-07, SEC-BE-08, SEC-BE-09 |
| Blocked by | Q-01 |
| Preconditions | Baseline B1 (correct configuration). Both DATABASE_URL and APP_DATABASE_URL are valid for the disposable test database. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |
| DATABASE_URL | env:DATABASE_URL (owner login) |

**Steps**

1. Start the API server with the baseline configuration.
2. Read the startup output and note the order of the database check and the startup seeds.
3. Send a request to the server's HTTP port and check that it is answered.
4. Stop the API server.

**Expected result**

- The server starts and accepts HTTP requests, and the startup output shows the database check passing before the startup seeds run.

### SEC-TC-F-010-01 – A refused startup does not create or change the service identity and opens no listener

| Field | Value |
|---|---|
| AC | SEC-AC-F-010 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-09, SEC-BE-23 |
| Blocked by | None |
| Preconditions | Baseline B1, with app_runtime given the SUPERUSER attribute (as in SEC-TC-F-001-01). No user row exists for the AI service email before the run, or its current values are recorded. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| AI_SERVICE_EMAIL | env:AI_SERVICE_EMAIL |
| attribute_change | ALTER ROLE app_runtime SUPERUSER |

**Steps**

1. Using the owner login, record the users rows whose email equals AI_SERVICE_EMAIL.
2. Run the attribute change from test data.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Check whether the HTTP port accepts a TCP connection.
5. Query the users rows whose email equals AI_SERVICE_EMAIL again and compare them with the recorded rows.
6. Restore baseline B1.

**Expected result**

- The process exits, the users rows for AI_SERVICE_EMAIL are identical before and after the run (none created, none changed), and no TCP connection is accepted on the HTTP port.

### SEC-TC-F-010-02 – A refused startup does not run the stuck-comparison sweep

| Field | Value |
|---|---|
| AC | SEC-AC-F-010 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-09, SEC-BE-25 |
| Blocked by | None |
| Preconditions | Baseline B1, with app_runtime given the SUPERUSER attribute. A comparison with status running and a creation time 11 minutes earlier exists for person A. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| comparison_status | running |
| created_minutes_ago | 11 |
| attribute_change | ALTER ROLE app_runtime SUPERUSER |

**Steps**

1. Using the owner login, create the running comparison for person A from test data, with its creation time set 11 minutes in the past.
2. Run the attribute change from test data.
3. Start the API server with APP_DATABASE_URL logging in as app_runtime.
4. Query the comparison and its audit entries.
5. Restore baseline B1.

**Expected result**

- The process exits, the comparison status is still running, and no audit entry with the message Interrupted, please retry exists for it.

### SEC-TC-F-011-01 – Startup refusal output names the wrong setting and shows no password or connection address

| Field | Value |
|---|---|
| AC | SEC-AC-F-011 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-09 |
| Blocked by | None |
| Preconditions | Baseline B1, with app_runtime given the SUPERUSER attribute. The APP_DATABASE_URL value contains the known test password and the test host. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL |
| test_password | env:TEST_ROLE_PASSWORD |
| test_host | env:TEST_DB_HOST |
| attribute_change | ALTER ROLE app_runtime SUPERUSER |

**Steps**

1. Run the attribute change from test data.
2. Start the API server and save the complete startup output to a file.
3. Search the saved output for the value of TEST_ROLE_PASSWORD.
4. Search the saved output for the value of TEST_DB_HOST and for the database connection address.
5. Restore baseline B1.

**Expected result**

- The output names APP_DATABASE_URL or the superuser rule as the problem, and the output contains neither the test password nor the test host, port or database name.

### SEC-TC-F-012-01 – Startup refuses when the owner login setting is empty

| Field | Value |
|---|---|
| AC | SEC-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-02 |
| Blocked by | None |
| Preconditions | Baseline B1, with the DATABASE_URL setting empty in the test environment only. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| DATABASE_URL | empty |
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |

**Steps**

1. Set DATABASE_URL to an empty value in the test environment.
2. Keep APP_DATABASE_URL at its valid baseline value.
3. Start the API server.
4. Read the startup output and check whether the HTTP port opens.
5. Restore the baseline environment.

**Expected result**

- The process does not start, and the startup output states that the owner login setting must be set.

### SEC-TC-F-013-01 – Startup refuses when the restricted application login setting is empty

| Field | Value |
|---|---|
| AC | SEC-AC-F-013 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-02 |
| Blocked by | None |
| Preconditions | Baseline B1, with the APP_DATABASE_URL setting empty in the test environment only. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | empty |
| DATABASE_URL | env:DATABASE_URL (owner login) |

**Steps**

1. Set APP_DATABASE_URL to an empty value in the test environment.
2. Keep DATABASE_URL at its valid baseline value.
3. Start the API server.
4. Read the startup output and check whether the HTTP port opens.
5. Restore the baseline environment.

**Expected result**

- The process does not start, and the startup output states that the restricted application login must be configured.

### SEC-TC-F-014-01 – Startup reports one generic message when the restricted login cannot connect

| Field | Value |
|---|---|
| AC | SEC-AC-F-014 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-09 |
| Blocked by | None |
| Preconditions | Baseline B1. The APP_DATABASE_URL value carries a wrong password for app_runtime (test environment only). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL with a wrong password for app_runtime |

**Steps**

1. Set APP_DATABASE_URL to use a wrong password for app_runtime in the test environment.
2. Start the API server.
3. Read the startup output and check whether the HTTP port opens.
4. Restore the baseline environment.

**Expected result**

- The process does not start, and the startup output reports that the runtime database check failed and suggests checking the restricted login and its grants.

### SEC-TC-F-014-02 – The generic connection message is the same when the database host cannot be reached

| Field | Value |
|---|---|
| AC | SEC-AC-F-014 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-09 |
| Blocked by | None |
| Preconditions | Baseline B1. APP_DATABASE_URL points at a local port where no database server listens (test environment only). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL with the port changed to a closed local port |
| test_host | env:TEST_DB_HOST |

**Steps**

1. Change the port in APP_DATABASE_URL to a closed local port in the test environment.
2. Start the API server and save the startup output.
3. Compare the message with the one shown for a wrong password in SEC-TC-F-014-01.
4. Search the output for the test host and port.
5. Restore the baseline environment.

**Expected result**

- The process does not start, the message is the same generic runtime database check failure message, and the output shows neither the host nor the port.

### SEC-TC-F-015-01 – Startup seeds use the owner login and a signed-in request uses only the restricted login

| Field | Value |
|---|---|
| AC | SEC-AC-F-015 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-01, SEC-BR-10 |
| Blocked by | Q-01 |
| Preconditions | Baseline B1. Statement logging for the disposable test database is switched on for the test run. Person A has an approved account and can sign in. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev, then make one signed-in request as person A through the application's sign-in route. |

**Test data**

| Field | Value |
|---|---|
| owner_login | env:TEST_OWNER_ROLE |
| restricted_login | app_runtime |
| person | person-a@example.invalid |

**Steps**

1. Switch on statement logging for the disposable database.
2. Start the API server and wait until the startup seeds have finished.
3. Sign in as person A and make one signed-in request.
4. Read the statement log and group the statements by login name, separating the startup part from the request part.

**Expected result**

- The startup seed statements run under the owner login, and the signed-in request statements run only under app_runtime, with no request statement under the owner login.

### SEC-TC-F-016-01 – A database request with no identity context sees no comparisons

| Field | Value |
|---|---|
| AC | SEC-AC-F-016 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-10, SEC-BE-11, SEC-BR-02 |
| Blocked by | None |
| Preconditions | Baseline B1. Comparisons exist for person A and person B (fixtures created by the owner login). |
| Request | Database query on a connection that uses env:APP_DATABASE_URL, with no identity context set. |

**Test data**

| Field | Value |
|---|---|
| login | env:APP_DATABASE_URL (app_runtime) |
| identity_context | none set |
| fixtures | one comparison each for person-a@example.invalid and person-b@example.invalid |

**Steps**

1. Open a transaction on the restricted connection.
2. Do not set any identity values.
3. Select all rows from comparisons.
4. Count the returned rows.
5. End the transaction.

**Expected result**

- The query returns zero comparison rows, including the fixture rows for person A and person B.

### SEC-TC-F-016-02 – A write with no identity context is rejected and changes nothing

| Field | Value |
|---|---|
| AC | SEC-AC-F-016 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-11, SEC-BR-02 |
| Blocked by | None |
| Preconditions | Baseline B1. Comparisons exist for person A and person B (fixtures). |
| Request | Database write on a connection that uses env:APP_DATABASE_URL, with no identity context set. |

**Test data**

| Field | Value |
|---|---|
| login | env:APP_DATABASE_URL (app_runtime) |
| identity_context | none set |
| new_comparison_owner | person-a@example.invalid |

**Steps**

1. Count the rows in comparisons and record the count.
2. Open a transaction on the restricted connection without setting identity values.
3. Insert one comparison owned by person A.
4. Record whether the database reports an error.
5. Count the rows in comparisons again.

**Expected result**

- The insert is rejected by the database, and the comparisons row count is the same as the recorded count.

### SEC-TC-F-017-01 – A signed-in person sees only their own comparisons

| Field | Value |
|---|---|
| AC | SEC-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15, SEC-BE-11 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A and person B each have one comparison (fixtures). |
| Request | Database query on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| login | env:APP_DATABASE_URL (app_runtime) |

**Steps**

1. Open a transaction on the restricted connection.
2. Set the identity context: acting user person A, role user.
3. Select all rows from comparisons.
4. End the transaction.

**Expected result**

- Exactly one row is returned: person A's comparison. Person B's comparison is not returned.

### SEC-TC-F-018-01 – An administrator sees every person's comparisons

| Field | Value |
|---|---|
| AC | SEC-AC-F-018 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A and person B each have one comparison (fixtures). The administrator account admin@example.invalid exists with role admin. |
| Request | Database query on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| login | env:APP_DATABASE_URL (app_runtime) |

**Steps**

1. Open a transaction on the restricted connection.
2. Set the identity context: acting user admin@example.invalid, role admin.
3. Select all rows from comparisons.
4. End the transaction.

**Expected result**

- Both comparisons are returned: person A's and person B's.

### SEC-TC-F-019-01 – An administrator cannot change another person's comparison

| Field | Value |
|---|---|
| AC | SEC-AC-F-019 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has a comparison with status done (fixture). The administrator exists with role admin. |
| Request | Database update on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| target | person A's comparison, status done |
| new_status | failed |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Update the status of person A's comparison to failed.
3. Record the number of rows changed, or the error reported.
4. End the transaction and read person A's comparison status.

**Expected result**

- The update changes no rows or is rejected, and the comparison still has the status done.

### SEC-TC-F-019-02 – An administrator can change their own comparison

| Field | Value |
|---|---|
| AC | SEC-AC-F-019 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. The administrator admin@example.invalid has a comparison with status done (fixture). |
| Request | Database update on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| new_status | failed |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Update the status of the administrator's own comparison to failed.
3. Commit the transaction.
4. Read the comparison status.

**Expected result**

- The update is accepted and the comparison status reads failed.

### SEC-TC-F-020-01 – A person cannot create a comparison in another person's name

| Field | Value |
|---|---|
| AC | SEC-AC-F-020 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is signed in (identity context set). |
| Request | Database insert on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| new_comparison_owner | person-b@example.invalid |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Insert a comparison whose owner is person B.
3. Record whether the database reports an error.
4. End the transaction and count comparisons owned by person B.

**Expected result**

- The insert is rejected, and no comparison owned by person B is created.

### SEC-TC-F-020-02 – A person can create a comparison in their own name

| Field | Value |
|---|---|
| AC | SEC-AC-F-020 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is signed in (identity context set). |
| Request | Database insert on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| new_comparison_owner | person-a@example.invalid |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Insert a comparison whose owner is person A.
3. Commit the transaction.
4. Read the comparisons owned by person A with the same identity context.

**Expected result**

- The insert is accepted, and a comparison owned by person A is returned to person A.

### SEC-TC-F-021-01 – A session for the AI service identity is refused as a signed-in account

| Field | Value |
|---|---|
| AC | SEC-AC-F-021 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-14, SEC-BR-06 |
| Blocked by | None |
| Preconditions | Baseline B1. The AI service identity has a user row (created by the startup seed). A session record is stored for that user. |
| Request | Send a request to the application that asks for the signed-in person's data, carrying the session for the AI service identity. |

**Test data**

| Field | Value |
|---|---|
| session_user | env:AI_SERVICE_EMAIL (AI service identity) |
| request | a signed-in request carrying that session cookie |

**Steps**

1. Store a session record for the AI service identity user.
2. Send the request that asks for the signed-in person's data, carrying that session cookie.
3. Read the response.

**Expected result**

- The request is refused with the message Signed-in account is unavailable., and no person data is returned.

### SEC-TC-F-021-02 – A session whose user row is missing is refused with the same message

| Field | Value |
|---|---|
| AC | SEC-AC-F-021 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-14 |
| Blocked by | None |
| Preconditions | Baseline B1. A session record is stored for a user identifier that has no row in users. |
| Request | Send a request to the application that asks for the signed-in person's data, carrying that session cookie. |

**Test data**

| Field | Value |
|---|---|
| session_user | missing user identifier (test value 999999) |

**Steps**

1. Store a session record whose user identifier has no matching users row.
2. Send the request that asks for the signed-in person's data, carrying that session cookie.
3. Read the response.

**Expected result**

- The request is refused with the message Signed-in account is unavailable., before any work for the request runs.

### SEC-TC-F-022-01 – A role change to administrator applies on the next request

| Field | Value |
|---|---|
| AC | SEC-AC-F-022 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-14 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is an ordinary user with an active session. Administrator admin@example.invalid exists. |
| Request | Database update by the administrator, then a request by person A on the same session. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| role_before | user |
| role_after | admin |

**Steps**

1. Confirm person A's session is active with role user.
2. As the administrator, change person A's role to admin in users.
3. Person A makes the next request on the same session.
4. Read the role used for that request and the result of the administrator-only read of all comparisons.

**Expected result**

- The next request is handled with administrator rights: the role read for the request is admin and the administrator-only read returns all comparisons.

### SEC-TC-F-022-02 – A role change to user applies on the next request

| Field | Value |
|---|---|
| AC | SEC-AC-F-022 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-14 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is an administrator with an active session. |
| Request | Database update by another administrator, then a request by person A on the same session. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| role_before | admin |
| role_after | user |

**Steps**

1. Confirm person A's session is active with role admin.
2. Change person A's role to user in users.
3. Person A makes the next request on the same session.
4. Read the role used for that request and the result of the administrator-only read of all comparisons.

**Expected result**

- The next request is handled with user rights: the role read for the request is user and the read returns only person A's comparisons.

### SEC-TC-F-023-01 – A person cannot read another person's user record

| Field | Value |
|---|---|
| AC | SEC-AC-F-023 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-12 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A and person B are approved users (fixtures). |
| Request | Database query on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| target_user | person-b@example.invalid |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Select the users row whose email is person B's address.
3. Count the returned rows.

**Expected result**

- Zero rows are returned: person B's record is not returned.

### SEC-TC-F-024-01 – An administrator can read every user record

| Field | Value |
|---|---|
| AC | SEC-AC-F-024 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-12 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A and person B are approved users (fixtures). |
| Request | Database query on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Select all rows from users.
3. Check the returned rows for person A's and person B's records.

**Expected result**

- Both person A's record and person B's record are returned.

### SEC-TC-F-025-01 – An ordinary user cannot change their own status through the restricted login

| Field | Value |
|---|---|
| AC | SEC-AC-F-025 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-12 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is an ordinary approved user (fixture). Record person A's current status. |
| Request | Database update on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| requested_status | blocked |

**Steps**

1. Record person A's status in users.
2. Open a transaction and set the identity context: acting user person A, role user.
3. Update person A's own status to blocked.
4. Record whether an error is reported or the number of rows changed.
5. End the transaction and read person A's status.

**Expected result**

- The status is unchanged from the recorded value (approved).

### SEC-TC-F-026-01 – An administrator cannot demote their own account

| Field | Value |
|---|---|
| AC | SEC-AC-F-026 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-13, SEC-BR-05 |
| Blocked by | None |
| Preconditions | Baseline B1. Administrator admin@example.invalid is signed in with role admin. |
| Request | Database update on the restricted connection, sent directly, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| requested_role | user |

**Steps**

1. Record the administrator's role in users.
2. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
3. Update the administrator's own role to user.
4. Record whether the database rejects the change.
5. End the transaction and read the role.

**Expected result**

- The change is refused by the database with an error, and the role is still admin.

### SEC-TC-F-027-01 – An administrator cannot block their own account

| Field | Value |
|---|---|
| AC | SEC-AC-F-027 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-13, SEC-BR-05 |
| Blocked by | None |
| Preconditions | Baseline B1. Administrator admin@example.invalid is signed in with role admin and status approved. |
| Request | Database update on the restricted connection, sent directly, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| requested_status | blocked |

**Steps**

1. Record the administrator's status in users.
2. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
3. Update the administrator's own status to blocked.
4. Record whether the database rejects the change.
5. End the transaction and read the status.

**Expected result**

- The change is refused by the database with an error, and the status is unchanged from the recorded value.

### SEC-TC-F-028-01 – An administrator cannot change the AI service identity's user record

| Field | Value |
|---|---|
| AC | SEC-AC-F-028 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-12, SEC-BR-06 |
| Blocked by | None |
| Preconditions | Baseline B1. The AI service identity has a user row with role service (startup seed). |
| Request | Database update on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| target | env:AI_SERVICE_EMAIL |
| requested_change | set role to user and status to blocked |

**Steps**

1. Record the role and status of the AI service user row.
2. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
3. Attempt the requested change to the AI service user row.
4. Record whether the database rejects the change or changes no rows.
5. End the transaction and read the role and status.

**Expected result**

- The record is unchanged: the role and status equal the recorded values.

### SEC-TC-F-029-01 – A signed-in person can read the shared website text cache

| Field | Value |
|---|---|
| AC | SEC-AC-F-029 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-16 |
| Blocked by | None |
| Preconditions | Baseline B1. A cached website text exists in scrape_cache for the test address https://example.invalid/page-a (fixture). |
| Request | Database query on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| cache_url | https://example.invalid/page-a |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Select the scrape_cache row for cache_url.
3. Read the returned text.

**Expected result**

- One row is returned for the address, and its cached text is the fixture text.

### SEC-TC-F-030-01 – A signed-in person cannot add a new website text cache entry

| Field | Value |
|---|---|
| AC | SEC-AC-F-030 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-16 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is signed in (identity context set). The address https://example.invalid/page-new has no cache entry. |
| Request | Database insert on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| new_cache_url | https://example.invalid/page-new |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Insert a scrape_cache entry for new_cache_url.
3. Record whether the database rejects the insert.
4. End the transaction and check for an entry for new_cache_url.

**Expected result**

- The insert is refused and no entry exists for the new address.

### SEC-TC-F-030-02 – A signed-in person cannot update an existing website text cache entry

| Field | Value |
|---|---|
| AC | SEC-AC-F-030 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-16 |
| Blocked by | None |
| Preconditions | Baseline B1. A cache entry exists for https://example.invalid/page-a (fixture) with its current text recorded. |
| Request | Database update on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| cache_url | https://example.invalid/page-a |
| new_text | changed by test |

**Steps**

1. Record the current cached text for cache_url.
2. Open a transaction and set the identity context: acting user person A, role user.
3. Update the cached text for cache_url to new_text.
4. Record whether the database rejects the update or changes no rows.
5. End the transaction and read the cached text.

**Expected result**

- The update changes no rows or is rejected, and the cached text equals the recorded text.

### SEC-TC-F-031-01 – A signed-in person can read both competitor count settings

| Field | Value |
|---|---|
| AC | SEC-AC-F-031 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-19 |
| Blocked by | None |
| Preconditions | Baseline B1. The two settings competitor_count and competitor_count_default exist in app_settings. |
| Request | Database query on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| settings_keys | competitor_count, competitor_count_default |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Select all rows from app_settings.
3. Check the keys returned.

**Expected result**

- Both settings are returned: competitor_count and competitor_count_default.

### SEC-TC-F-032-01 – An ordinary user cannot change the maximum competitor count

| Field | Value |
|---|---|
| AC | SEC-AC-F-032 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-19 |
| Blocked by | None |
| Preconditions | Baseline B1. Record the current value of competitor_count. |
| Request | Database update on the restricted connection, with the identity context set for an ordinary user. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| setting | competitor_count |
| new_value | 9 |

**Steps**

1. Record the current value of competitor_count.
2. Open a transaction and set the identity context: acting user person A, role user.
3. Update competitor_count to 9.
4. Record whether the database rejects the update or changes no rows.
5. End the transaction and read the value.

**Expected result**

- The maximum competitor count is unchanged from the recorded value.

### SEC-TC-F-033-01 – An administrator can change the maximum competitor count

| Field | Value |
|---|---|
| AC | SEC-AC-F-033 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-19 |
| Blocked by | None |
| Preconditions | Baseline B1. The administrator admin@example.invalid exists with role admin. |
| Request | Database update on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| setting | competitor_count |
| new_value | 9 |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Update competitor_count to 9.
3. Commit the transaction.
4. Read competitor_count with the same identity context.

**Expected result**

- The maximum competitor count reads 9.

### SEC-TC-F-034-01 – The restricted login cannot add a competitor count setting

| Field | Value |
|---|---|
| AC | SEC-AC-F-034 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-19, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. Both settings competitor_count and competitor_count_default exist. The administrator is signed in. |
| Request | Database insert on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| new_key | sec_test_extra_setting |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Insert a new app_settings row with key sec_test_extra_setting.
3. Record whether the database rejects the insert.
4. End the transaction and list the app_settings keys.

**Expected result**

- The insert is refused, and both existing settings remain.

### SEC-TC-F-034-02 – The restricted login cannot remove a competitor count setting

| Field | Value |
|---|---|
| AC | SEC-AC-F-034 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-19, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. Both settings competitor_count and competitor_count_default exist. The administrator is signed in. |
| Request | Database delete on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| key_to_remove | competitor_count_default |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Delete the app_settings row with key competitor_count_default.
3. Record whether the database rejects the delete.
4. End the transaction and list the app_settings keys.

**Expected result**

- The delete is refused, and both existing settings remain.

### SEC-TC-F-035-01 – A person can read only their own AI actor mapping

| Field | Value |
|---|---|
| AC | SEC-AC-F-035 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-17 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A and person B each have one active AI actor mapping (fixtures). |
| Request | Database query on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Select all rows from ai_actor_mappings.
3. Check the owner of each returned row.

**Expected result**

- Only person A's active mapping is returned.

### SEC-TC-F-036-01 – An administrator can read every AI actor mapping

| Field | Value |
|---|---|
| AC | SEC-AC-F-036 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-17 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A and person B each have one active AI actor mapping (fixtures). |
| Request | Database query on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Select all rows from ai_actor_mappings.
3. Check the owners of the returned rows.

**Expected result**

- Both mappings are returned: person A's and person B's.

### SEC-TC-F-037-01 – A person cannot deactivate their own AI actor mapping

| Field | Value |
|---|---|
| AC | SEC-AC-F-037 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-17, SEC-BR-04 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has one active AI actor mapping (fixture). |
| Request | Database update on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| requested_change | set active to false |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Deactivate person A's own mapping.
3. Record whether the database rejects the update or changes no rows.
4. End the transaction and read the mapping's active flag.

**Expected result**

- The mapping is still active.

### SEC-TC-F-038-01 – An administrator cannot change an AI actor mapping through the restricted login

| Field | Value |
|---|---|
| AC | SEC-AC-F-038 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-17, SEC-BR-04 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has one active AI actor mapping (fixture). The administrator is signed in. |
| Request | Database update on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| target | person-a@example.invalid mapping |
| requested_change | set active to false |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Deactivate person A's mapping.
3. Record whether the database rejects the update or changes no rows.
4. End the transaction and read the mapping's active flag.

**Expected result**

- The mapping is still active.

### SEC-TC-F-039-01 – An ordinary signed-in person cannot record a second AI actor mapping for themselves

| Field | Value |
|---|---|
| AC | SEC-AC-F-039 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-17 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is signed in with one active mapping (fixture). |
| Request | Database insert on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| new_mapping_for | person-a@example.invalid |

**Steps**

1. Count the mappings for person A.
2. Open a transaction and set the identity context: acting user person A, role user.
3. Insert a second AI actor mapping for person A.
4. Record whether the database rejects the insert.
5. End the transaction and count the mappings for person A again.

**Expected result**

- The insert is refused, and the mapping count for person A is unchanged.

### SEC-TC-F-040-01 – An ordinary user cannot read AI audit entries

| Field | Value |
|---|---|
| AC | SEC-AC-F-040 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-18 |
| Blocked by | None |
| Preconditions | Baseline B1. An AI audit entry exists for person A's comparison (fixture). |
| Request | Database query on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| comparison | person A's fixture comparison |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Select the ai_audit_log rows for person A's comparison.
3. Count the returned rows.

**Expected result**

- No entries are returned.

### SEC-TC-F-041-01 – An administrator can read AI audit entries for a comparison

| Field | Value |
|---|---|
| AC | SEC-AC-F-041 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-18 |
| Blocked by | None |
| Preconditions | Baseline B1. An AI audit entry exists for person A's comparison (fixture). |
| Request | Database query on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| comparison | person A's fixture comparison |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Select the ai_audit_log rows for person A's comparison.
3. Check the returned rows.

**Expected result**

- The entry is returned.

### SEC-TC-F-042-01 – The AI service identity cannot write an audit entry for a different person

| Field | Value |
|---|---|
| AC | SEC-AC-F-042 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-18, SEC-BE-21 |
| Blocked by | None |
| Preconditions | Baseline B1. The AI service context is set for processing a comparison of person A (identity context as in the steps). |
| Request | Database insert on the restricted connection, with the AI service identity context for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | AI service context: acting user person-a@example.invalid, AI actor email env:AI_SERVICE_EMAIL, comparison of person A |
| audit_action | save_result |
| audit_acting_person | person-b@example.invalid |

**Steps**

1. Open a transaction and set the AI service identity context for person A's comparison.
2. Insert an ai_audit_log entry on behalf of person B.
3. Record whether the database rejects the insert.
4. End the transaction and count ai_audit_log rows for person B.

**Expected result**

- The insert is refused, and no audit entry for person B is written.

### SEC-TC-F-042-02 – The AI service identity can write an audit entry for the person it is processing

| Field | Value |
|---|---|
| AC | SEC-AC-F-042 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-18 |
| Blocked by | None |
| Preconditions | Baseline B1. The AI service context is set for processing a comparison of person A. |
| Request | Database insert on the restricted connection, with the AI service identity context for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | AI service context: acting user person-a@example.invalid, AI actor email env:AI_SERVICE_EMAIL, comparison of person A |
| audit_action | save_result |

**Steps**

1. Open a transaction and set the AI service identity context for person A's comparison.
2. Insert an ai_audit_log entry on behalf of person A.
3. Commit the transaction.
4. Read the entry with the owner-side check, or with an administrator context.

**Expected result**

- The insert is accepted and the entry is stored for person A.

### SEC-TC-F-043-01 – The AI service identity sees only the comparison it is processing

| Field | Value |
|---|---|
| AC | SEC-AC-F-043 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has two comparisons: comparison X (being processed) and comparison Y (fixtures). |
| Request | Database query on the restricted connection, with the AI service identity context for comparison X. |

**Test data**

| Field | Value |
|---|---|
| identity_context | AI service context: acting user person-a@example.invalid, AI actor email env:AI_SERVICE_EMAIL, comparison X |
| other_comparison | Y |

**Steps**

1. Open a transaction and set the AI service identity context for person A and comparison X.
2. Select all rows from comparisons owned by person A.
3. Check the returned ids.

**Expected result**

- Only comparison X is returned.

### SEC-TC-F-044-01 – The AI service identity saves a progress step of 1 on its comparison

| Field | Value |
|---|---|
| AC | SEC-AC-F-044 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has comparison X being processed, with progress_step 0 (fixture). |
| Request | Database update on the restricted connection, with the AI service identity context for comparison X. |

**Test data**

| Field | Value |
|---|---|
| identity_context | AI service context: acting user person-a@example.invalid, AI actor email env:AI_SERVICE_EMAIL, comparison X |
| progress_step | 1 |

**Steps**

1. Open a transaction and set the AI service identity context for person A and comparison X.
2. Set progress_step of comparison X to 1.
3. Commit the transaction.
4. Read progress_step of comparison X.

**Expected result**

- The progress step is saved as 1.

### SEC-TC-F-045-01 – The AI service identity cannot start a new comparison

| Field | Value |
|---|---|
| AC | SEC-AC-F-045 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-15, SEC-BR-06 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has comparison X being processed (fixture). |
| Request | Database insert on the restricted connection, with the AI service identity context for comparison X. |

**Test data**

| Field | Value |
|---|---|
| identity_context | AI service context: acting user person-a@example.invalid, AI actor email env:AI_SERVICE_EMAIL, comparison X |
| new_comparison_owner | person-a@example.invalid |

**Steps**

1. Count comparisons owned by person A.
2. Open a transaction and set the AI service identity context for person A and comparison X.
3. Insert a new comparison owned by person A.
4. Record whether the database rejects the insert.
5. End the transaction and count comparisons owned by person A again.

**Expected result**

- The insert is refused, and the comparison count for person A is unchanged.

### SEC-TC-F-046-01 – AI processing is refused before any database work when the identity does not match

| Field | Value |
|---|---|
| AC | SEC-AC-F-046 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-21, SEC-BR-06 |
| Blocked by | None |
| Preconditions | Baseline B1. The configured AI service email is env:AI_SERVICE_EMAIL. |
| Request | Start an AI processing step for person A that names step_actor_email as its AI actor email. |

**Test data**

| Field | Value |
|---|---|
| configured_ai_service_email | env:AI_SERVICE_EMAIL |
| step_actor_email | person-a@example.invalid |
| acting_person | person-a@example.invalid |

**Steps**

1. Start the AI processing step with the AI actor email from test data.
2. Record whether any database statement is issued for the step (statement log of the disposable database).
3. Read the step's result.

**Expected result**

- The step is refused before any database work runs: no database statement is issued for the step.

### SEC-TC-F-046-02 – AI processing accepts the configured AI service email in a different letter case

| Field | Value |
|---|---|
| AC | SEC-AC-F-046 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-21 |
| Blocked by | None |
| Preconditions | Baseline B1. The configured AI service email is env:AI_SERVICE_EMAIL. Person A has an active mapping to the AI service identity and owns comparison X (fixtures). |
| Request | Start an AI processing step for person A and comparison X, naming the AI actor email in upper case. |

**Test data**

| Field | Value |
|---|---|
| step_actor_email | the configured AI service email with its letters changed to upper case |
| acting_person | person-a@example.invalid |
| comparison | X |

**Steps**

1. Start the AI processing step with the upper-case AI actor email from test data.
2. Read the step's result.
3. Check the statement log for the identity and mapping checks.

**Expected result**

- The identity check passes because the comparison is case-insensitive, and the step continues to the mapping and ownership checks.

### SEC-TC-F-047-01 – AI processing fails when the step names a comparison that belongs to another person

| Field | Value |
|---|---|
| AC | SEC-AC-F-047 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-21 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has an active AI actor mapping (fixture). Comparison Y belongs to person B (fixture). |
| Request | Start an AI processing step for person A that names comparison Y. |

**Test data**

| Field | Value |
|---|---|
| acting_person | person-a@example.invalid |
| comparison_named | Y (owned by person-b@example.invalid) |
| AI_actor_email | env:AI_SERVICE_EMAIL |

**Steps**

1. Start the AI processing step with the values in test data.
2. Read the step's result and its error message.

**Expected result**

- The step fails with the message: AI actor mapping or processing comparison is unavailable.

### SEC-TC-F-047-02 – AI processing fails when the person has no active AI actor mapping

| Field | Value |
|---|---|
| AC | SEC-AC-F-047 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-21 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A owns comparison X but has no active AI actor mapping (fixture: the mapping is inactive or absent). |
| Request | Start an AI processing step for person A that names comparison X. |

**Test data**

| Field | Value |
|---|---|
| acting_person | person-a@example.invalid |
| comparison_named | X (owned by person A) |
| AI_actor_email | env:AI_SERVICE_EMAIL |

**Steps**

1. Start the AI processing step with the values in test data.
2. Read the step's result and its error message.

**Expected result**

- The step fails with the message: AI actor mapping or processing comparison is unavailable.

### SEC-TC-F-048-01 – Google sign-in is refused for the AI service identity's email address

| Field | Value |
|---|---|
| AC | SEC-AC-F-048 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-22, SEC-BR-06 |
| Blocked by | None |
| Preconditions | Baseline B1. The configured AI service email is env:AI_SERVICE_EMAIL. A Google test account using that address is available out of band. |
| Request | Complete Google sign-in through the application's sign-in route with the test account above. |

**Test data**

| Field | Value |
|---|---|
| google_account_email | env:AI_SERVICE_EMAIL |
| test_account | env:TEST_GOOGLE_ACCOUNT_AI |

**Steps**

1. Start Google sign-in in a clean browser session.
2. Sign in with the Google account whose email is AI_SERVICE_EMAIL.
3. Read the result shown and check whether a session is created for the visitor.

**Expected result**

- The sign-in is refused, and the visitor is not signed in.

### SEC-TC-F-049-01 – Google sign-in is refused when the Google account and the email belong to two different accounts

| Field | Value |
|---|---|
| AC | SEC-AC-F-049 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-22 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is linked to Google test account G (fixture). Another account, person B, already uses the email address that G reports. |
| Request | Complete Google sign-in through the application's sign-in route with Google account G. |

**Test data**

| Field | Value |
|---|---|
| linked_person | person-a@example.invalid |
| google_account | env:TEST_GOOGLE_ACCOUNT_G |
| email_reported_by_google | person-b@example.invalid |

**Steps**

1. Start Google sign-in in a clean browser session.
2. Sign in with Google account G.
3. Read the result shown and check whether the visitor is signed in.

**Expected result**

- The sign-in is refused, and the visitor is not signed in.

### SEC-TC-F-050-01 – A first sign-in creates a default AI actor mapping to the AI service identity

| Field | Value |
|---|---|
| AC | SEC-AC-F-050 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-24 |
| Blocked by | None |
| Preconditions | Baseline B1. Person C is a new approved person with no AI actor mapping (fixture). Google test account for person C is available out of band. |
| Request | Complete Google sign-in through the application's sign-in route as person C. |

**Test data**

| Field | Value |
|---|---|
| person | person-c@example.invalid |
| google_account | env:TEST_GOOGLE_ACCOUNT_C |
| AI_SERVICE_EMAIL | env:AI_SERVICE_EMAIL |

**Steps**

1. Confirm person C has no ai_actor_mappings rows.
2. Complete Google sign-in as person C.
3. Query ai_actor_mappings for person C.

**Expected result**

- An active mapping row exists for person C that points at the AI service identity (AI_SERVICE_EMAIL).

### SEC-TC-F-051-01 – A later sign-in keeps the existing active AI actor mapping

| Field | Value |
|---|---|
| AC | SEC-AC-F-051 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-24, SEC-BR-04 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A already has one active AI actor mapping (fixture). Record its row values. |
| Request | Complete Google sign-in through the application's sign-in route as person A. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| google_account | env:TEST_GOOGLE_ACCOUNT_A |

**Steps**

1. Record the id and values of person A's active mapping row.
2. Complete Google sign-in as person A again.
3. Query the active mappings for person A.

**Expected result**

- The active mapping row is unchanged (same id and values), and exactly one active mapping exists for person A.

### SEC-TC-F-051-02 – A second active AI actor mapping for the same person is refused by the unique index

| Field | Value |
|---|---|
| AC | SEC-AC-F-051 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-17 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has one active AI actor mapping (fixture). Test-only superuser connection env:TEST_SUPERUSER_URL to the disposable database, used so that row-level security does not affect the check. This case is derived from SEC-BE-17 and has no scenario of its own in the acceptance criteria. |
| Request | Database insert on the test superuser connection (not on APP_DATABASE_URL). |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| connection | env:TEST_SUPERUSER_URL (disposable database only) |

**Steps**

1. Count the active mappings for person A.
2. Insert a second active ai_actor_mappings row for person A.
3. Record the error reported by the database.
4. Count the active mappings for person A again.

**Expected result**

- The insert is rejected by the unique index on active mappings per person, and person A still has exactly one active mapping.

### SEC-TC-F-052-01 – An AI audit entry cannot be changed through the restricted login

| Field | Value |
|---|---|
| AC | SEC-AC-F-052 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-18, SEC-BR-03 |
| Blocked by | None |
| Preconditions | Baseline B1. An AI audit entry exists (fixture). The administrator is signed in. |
| Request | Database update on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| requested_change | set outcome to a different value |

**Steps**

1. Record the outcome of the audit entry.
2. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
3. Update the outcome of the entry to a different value.
4. Record whether the database rejects the update or changes no rows.
5. End the transaction and read the outcome.

**Expected result**

- The entry is unchanged: the outcome equals the recorded value.

### SEC-TC-F-053-01 – An AI audit entry cannot be deleted through the restricted login

| Field | Value |
|---|---|
| AC | SEC-AC-F-053 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-18, SEC-BE-08, SEC-BR-03 |
| Blocked by | None |
| Preconditions | Baseline B1. An AI audit entry exists (fixture). The administrator is signed in. |
| Request | Database delete on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Delete the audit entry.
3. Record whether the database rejects the delete or deletes no rows.
4. End the transaction and check whether the entry exists.

**Expected result**

- The entry still exists.

### SEC-TC-F-054-01 – An administrator cannot delete a comparison

| Field | Value |
|---|---|
| AC | SEC-AC-F-054 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-08, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has a comparison (fixture). The administrator is signed in. |
| Request | Database delete on the restricted connection, with the identity context set for the administrator. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user admin@example.invalid, role admin |
| comparison | person A's fixture comparison |

**Steps**

1. Open a transaction and set the identity context: acting user admin@example.invalid, role admin.
2. Delete person A's comparison.
3. Record whether the database rejects the delete or deletes no rows.
4. End the transaction and check whether the comparison exists.

**Expected result**

- The comparison still exists.

### SEC-TC-F-055-01 – A signed-in person cannot delete a website text cache entry

| Field | Value |
|---|---|
| AC | SEC-AC-F-055 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-16, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. A cache entry exists for https://example.invalid/page-a (fixture). |
| Request | Database delete on the restricted connection, with the identity context set for person A. |

**Test data**

| Field | Value |
|---|---|
| identity_context | acting user person-a@example.invalid, role user |
| cache_url | https://example.invalid/page-a |

**Steps**

1. Open a transaction and set the identity context: acting user person A, role user.
2. Delete the scrape_cache entry for cache_url.
3. Record whether the database rejects the delete or deletes no rows.
4. End the transaction and check whether the entry exists.

**Expected result**

- The entry still exists.

### SEC-TC-F-056-01 – A legacy AI actor mapping is deactivated at startup, kept in history, and replaced by a mapping to the AI service identity

| Field | Value |
|---|---|
| AC | SEC-AC-F-056 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-23, SEC-BR-04 |
| Blocked by | Q-01 |
| Preconditions | Baseline B1. Person A has one active AI actor mapping to the legacy address env:TEST_LEGACY_AI_EMAIL (an example.invalid address, fixture). Record all mapping rows for person A. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| legacy_address | env:TEST_LEGACY_AI_EMAIL |
| AI_SERVICE_EMAIL | env:AI_SERVICE_EMAIL |

**Steps**

1. Using the owner login, record all ai_actor_mappings rows for person A, with their active flags.
2. Start the API server with the baseline configuration.
3. Query all ai_actor_mappings rows for person A, including inactive ones.
4. Compare the rows with the recorded rows.

**Expected result**

- The legacy row is no longer active but still exists, and exactly one new active row for person A points at AI_SERVICE_EMAIL; the total number of rows for person A has grown by one.

### SEC-TC-F-057-01 – The AI service identity is created at startup when it does not exist

| Field | Value |
|---|---|
| AC | SEC-AC-F-057 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-23, SEC-BR-06 |
| Blocked by | Q-01, Q-09 |
| Preconditions | Baseline B1. No users row exists for env:AI_SERVICE_EMAIL before the run (check with the owner login). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| AI_SERVICE_EMAIL | env:AI_SERVICE_EMAIL |
| expected_name | AI Service |
| expected_role | service |

**Steps**

1. Confirm with the owner login that no users row exists for AI_SERVICE_EMAIL.
2. Start the API server with the baseline configuration.
3. Query the users row for AI_SERVICE_EMAIL.
4. Check the name, role, status and Google account link of the row.

**Expected result**

- An approved user record named AI Service exists for AI_SERVICE_EMAIL with role service, and no Google account is linked to it.

### SEC-TC-F-057-02 – A second startup keeps one AI service identity record unchanged

| Field | Value |
|---|---|
| AC | SEC-AC-F-057 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-23 |
| Blocked by | Q-01, Q-09 |
| Preconditions | Baseline B1. The AI service user row exists from SEC-TC-F-057-01. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev, a second time. |

**Test data**

| Field | Value |
|---|---|
| AI_SERVICE_EMAIL | env:AI_SERVICE_EMAIL |

**Steps**

1. Record the users rows for AI_SERVICE_EMAIL.
2. Stop and start the API server with the baseline configuration.
3. Query the users rows for AI_SERVICE_EMAIL again.

**Expected result**

- Exactly one users row exists for AI_SERVICE_EMAIL, and its values are the same as before the second start.

### SEC-TC-F-058-01 – Startup refuses when the AI service email address belongs to a person

| Field | Value |
|---|---|
| AC | SEC-AC-F-058 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-23, SEC-BR-06 |
| Blocked by | Q-01, Q-09 |
| Preconditions | Baseline B1. A human user row (approved, not service) exists with the email env:AI_SERVICE_EMAIL (fixture, owner login). No AI service user row exists. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| AI_SERVICE_EMAIL | env:AI_SERVICE_EMAIL |
| human_fixture_role | user |

**Steps**

1. Using the owner login, insert the human fixture row for AI_SERVICE_EMAIL.
2. Start the API server with APP_DATABASE_URL logging in as app_runtime.
3. Read the startup output and check whether the HTTP port opens.
4. Query the users rows for AI_SERVICE_EMAIL and check that no service row was added.
5. Remove the fixture row.

**Expected result**

- The process does not start, the startup output states that the AI service email conflicts with a human account, and no service row was added.

### SEC-TC-F-059-01 – A comparison cannot store a negative progress step

| Field | Value |
|---|---|
| AC | SEC-AC-F-059 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-20 |
| Blocked by | None |
| Preconditions | Baseline B1. A comparison exists with progress_step 2 (fixture). The AI service identity context for it is set (as in SEC-TC-F-044-01). |
| Request | Database update on the restricted connection, with the AI service identity context for the comparison. |

**Test data**

| Field | Value |
|---|---|
| progress_step | -1 |
| current_progress_step | 2 |

**Steps**

1. Open a transaction and set the AI service identity context for the comparison.
2. Save progress_step -1 for the comparison.
3. Record whether the database rejects the save.
4. End the transaction and read progress_step.

**Expected result**

- The save is refused by the database, and progress_step still reads 2.

### SEC-TC-F-059-02 – A comparison accepts a progress step of 0

| Field | Value |
|---|---|
| AC | SEC-AC-F-059 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-20 |
| Blocked by | None |
| Preconditions | Baseline B1. A comparison exists with progress_step 2 (fixture). The AI service identity context for it is set. |
| Request | Database update on the restricted connection, with the AI service identity context for the comparison. |

**Test data**

| Field | Value |
|---|---|
| progress_step | 0 |

**Steps**

1. Open a transaction and set the AI service identity context for the comparison.
2. Save progress_step 0 for the comparison.
3. Commit the transaction and read progress_step.

**Expected result**

- The save is accepted, and progress_step reads 0.

### SEC-TC-F-060-01 – A comparison cannot record a competitor count of 11

| Field | Value |
|---|---|
| AC | SEC-AC-F-060 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-20, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. A comparison exists (fixture). Its competitor_count_used is empty. |
| Request | Database update on the restricted connection, with the identity context of the comparison owner (or the AI service context). |

**Test data**

| Field | Value |
|---|---|
| competitor_count_used | 11 |

**Steps**

1. Open a transaction with the identity context of the comparison owner.
2. Save competitor_count_used 11 for the comparison.
3. Record whether the database rejects the save.
4. End the transaction and read competitor_count_used.

**Expected result**

- The save is refused by the database, and competitor_count_used is still empty.

### SEC-TC-F-060-02 – A comparison cannot record a competitor count of 0

| Field | Value |
|---|---|
| AC | SEC-AC-F-060 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-20 |
| Blocked by | None |
| Preconditions | Baseline B1. A comparison exists (fixture). Its competitor_count_used is empty. |
| Request | Database update on the restricted connection, with the identity context of the comparison owner. |

**Test data**

| Field | Value |
|---|---|
| competitor_count_used | 0 |

**Steps**

1. Open a transaction with the identity context of the comparison owner.
2. Save competitor_count_used 0 for the comparison.
3. Record whether the database rejects the save.
4. End the transaction and read competitor_count_used.

**Expected result**

- The save is refused by the database, and competitor_count_used is still empty.

### SEC-TC-F-061-01 – A comparison accepts a competitor count of 10

| Field | Value |
|---|---|
| AC | SEC-AC-F-061 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-20 |
| Blocked by | None |
| Preconditions | Baseline B1. A comparison exists (fixture). Its competitor_count_used is empty. |
| Request | Database update on the restricted connection, with the identity context of the comparison owner. |

**Test data**

| Field | Value |
|---|---|
| competitor_count_used | 10 |

**Steps**

1. Open a transaction with the identity context of the comparison owner.
2. Save competitor_count_used 10 for the comparison.
3. Commit the transaction and read competitor_count_used.

**Expected result**

- The save is accepted, and competitor_count_used reads 10.

### SEC-TC-F-062-01 – An AI audit entry cannot record a negative duration

| Field | Value |
|---|---|
| AC | SEC-AC-F-062 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-20 |
| Blocked by | None |
| Preconditions | Baseline B1. An AI audit entry is being written by the AI service identity context for a comparison of person A. |
| Request | Database insert on the restricted connection, with the AI service identity context for person A. |

**Test data**

| Field | Value |
|---|---|
| duration_ms | -5 |
| audit_acting_person | person-a@example.invalid |

**Steps**

1. Open a transaction and set the AI service identity context for person A's comparison.
2. Insert an ai_audit_log entry with duration -5 milliseconds.
3. Record whether the database rejects the insert.
4. End the transaction and count the entries for the comparison.

**Expected result**

- The entry is refused by the database, and no audit row is stored for that insert.

### SEC-TC-F-062-02 – An AI audit entry accepts a duration of 0 milliseconds

| Field | Value |
|---|---|
| AC | SEC-AC-F-062 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-20 |
| Blocked by | None |
| Preconditions | Baseline B1. An AI audit entry is being written by the AI service identity context for a comparison of person A. |
| Request | Database insert on the restricted connection, with the AI service identity context for person A. |

**Test data**

| Field | Value |
|---|---|
| duration_ms | 0 |
| audit_acting_person | person-a@example.invalid |

**Steps**

1. Open a transaction and set the AI service identity context for person A's comparison.
2. Insert an ai_audit_log entry with duration 0 milliseconds.
3. Commit the transaction and read the entry.

**Expected result**

- The entry is accepted and stores duration 0 milliseconds.

### SEC-TC-F-063-01 – A comparison running for 11 minutes is marked failed with the interruption message at startup

| Field | Value |
|---|---|
| AC | SEC-AC-F-063 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-25, SEC-BR-07 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has a comparison with status running and a creation time 11 minutes in the past (fixture, owner login). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| comparison_status | running |
| created_minutes_ago | 11 |
| expected_error | Interrupted, please retry |

**Steps**

1. Create the running comparison with its creation time 11 minutes in the past.
2. Start the API server with the baseline configuration.
3. Read the comparison's status and error.
4. Query the ai_audit_log entries for the comparison.

**Expected result**

- The comparison status reads failed, its error reads Interrupted, please retry, and an AI audit entry records the failed save (action save_result, success false) with that message.

### SEC-TC-F-064-01 – A comparison running for 9 minutes is not marked failed

| Field | Value |
|---|---|
| AC | SEC-AC-F-064 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-25, SEC-BR-07 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has a comparison with status running and a creation time 9 minutes in the past (fixture). |
| Request | Run the stuck-comparison check: start the API server, or wait for its next pass. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| comparison_status | running |
| created_minutes_ago | 9 |

**Steps**

1. Create the running comparison with its creation time 9 minutes in the past.
2. Let the stuck-comparison check run (startup pass or next scheduled pass).
3. Read the comparison's status.

**Expected result**

- The comparison status is still running.

### SEC-TC-F-065-01 – The stuck-comparison check runs again 5 minutes after the previous pass

| Field | Value |
|---|---|
| AC | SEC-AC-F-065 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-25 |
| Blocked by | None |
| Preconditions | Baseline B1. The API server is running and its startup pass has finished. No stuck comparison exists yet. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev, then insert a fixture comparison and wait for the next pass. |

**Test data**

| Field | Value |
|---|---|
| interval_minutes | 5 |
| fixture_comparison_created_minutes_ago | 11 |

**Steps**

1. Start the API server and wait for the startup pass to finish.
2. Insert a running comparison whose creation time is 11 minutes in the past.
3. Wait for 5 minutes after the startup pass.
4. Read the comparison's status.

**Expected result**

- After 5 minutes the check runs again, and the inserted comparison is marked failed.

### SEC-TC-F-066-01 – One stuck-comparison pass marks at most 100 comparisons

| Field | Value |
|---|---|
| AC | SEC-AC-F-066 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-25 |
| Blocked by | None |
| Preconditions | Baseline B1. 150 comparisons with status running and a creation time more than 10 minutes in the past exist (fixture, owner login). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| stuck_comparisons | 150 |
| creation_minutes_ago | 11 |
| pass_limit | 100 |

**Steps**

1. Create the 150 running comparisons with creation times 11 minutes in the past.
2. Start the API server, which runs the first pass.
3. Count the comparisons with status failed and the comparisons with status running.

**Expected result**

- Exactly 100 of the 150 comparisons are marked failed with the message Interrupted, please retry, and 50 remain running.

### SEC-TC-F-066-02 – The next stuck-comparison pass marks the remaining 50 comparisons

| Field | Value |
|---|---|
| AC | SEC-AC-F-066 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-25 |
| Blocked by | None |
| Preconditions | Baseline B1. The state after SEC-TC-F-066-01: 100 comparisons failed and 50 running. |
| Request | Let the next scheduled stuck-comparison pass run (5 minutes after the first pass). |

**Test data**

| Field | Value |
|---|---|
| stuck_comparisons_remaining | 50 |
| pass_limit | 100 |

**Steps**

1. Wait for the next scheduled pass.
2. Count the comparisons with status failed and the comparisons with status running.

**Expected result**

- After the next pass, the remaining 50 comparisons are marked failed, and none of the 150 remains running.

### SEC-TC-F-067-01 – A signed-in session is stored in the database and the browser holds only an identifier

| Field | Value |
|---|---|
| AC | SEC-AC-F-067 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-26, SEC-BE-28 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A has a Google test account and can complete sign-in (out of band). |
| Request | Complete Google sign-in through the application's sign-in route as person A. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| google_account | env:TEST_GOOGLE_ACCOUNT_A |
| cookie_name | __Host- session cookie |

**Steps**

1. Complete Google sign-in as person A.
2. Query the sessions table for the session row created for person A.
3. Read the session cookie value the browser received and compare it with the session row's identifier.
4. Check the session data for the stored person identifier.

**Expected result**

- A session row exists in the sessions table for person A, the browser's cookie value is the opaque identifier of that row, and the session data holds person A's identifier.

### SEC-TC-F-068-01 – The session cookie has the required security attributes

| Field | Value |
|---|---|
| AC | SEC-AC-F-068 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-28 |
| Blocked by | None |
| Preconditions | Baseline B1. A person has just completed sign-in. |
| Request | Complete Google sign-in and inspect the Set-Cookie header for the session cookie in the browser developer tools or the test HTTP client. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |

**Steps**

1. Complete sign-in as person A.
2. Read the Set-Cookie header of the session cookie.
3. Check each attribute listed in expected result.

**Expected result**

- The session cookie is marked HttpOnly, Secure and SameSite=Lax, and it has no Domain attribute, so it is not sent to other host names.

### SEC-TC-F-068-02 – The session cookie name, path and lifetime follow the host-only rules

| Field | Value |
|---|---|
| AC | SEC-AC-F-068 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-28 |
| Blocked by | None |
| Preconditions | Baseline B1. A person has just completed sign-in. |
| Request | Complete Google sign-in and read the Set-Cookie header of the session cookie. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| expected_path | / |
| expected_max_age_seconds | 604800 |

**Steps**

1. Complete sign-in as person A.
2. Read the cookie name, Path and Max-Age from the Set-Cookie header.

**Expected result**

- The cookie name starts with __Host-, Path is /, and Max-Age is 604800 seconds (7 days).

### SEC-TC-F-069-01 – A session expires after seven days

| Field | Value |
|---|---|
| AC | SEC-AC-F-069 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-27, SEC-BR-08 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A signed in at a recorded time T0. The session record's creation is set so that the current time is T0 plus 6 days and 23 hours. |
| Request | Send a signed-in request with the session cookie at the time stated in the steps (fixture clock or a time-shifted session record). |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| signed_in_ago | 6 days 23 hours |
| request_later | 2 hours later (T0 plus 7 days 1 hour) |

**Steps**

1. Set the session record so that it was created 6 days and 23 hours before the request time.
2. Advance the request time by 2 hours, so the request is 7 days and 1 hour after sign-in.
3. Send a signed-in request with the session cookie.
4. Read the response.

**Expected result**

- The request is treated as signed out, and a sign-in is required again.

### SEC-TC-F-069-02 – A session is still valid 30 minutes before its seven days end

| Field | Value |
|---|---|
| AC | SEC-AC-F-069 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-27, SEC-BR-08 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A signed in at a recorded time T0. |
| Request | Send a signed-in request with the session cookie at the time stated in the steps. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| signed_in_ago | 6 days 23 hours |
| request_later | 30 minutes later (6 days 23.5 hours after sign-in) |

**Steps**

1. Set the session record so that it was created 6 days and 23 hours before the request time.
2. Advance the request time by 30 minutes.
3. Send a signed-in request with the session cookie.
4. Read the response.

**Expected result**

- The request is handled as signed in.

### SEC-TC-F-070-01 – An expired session is not accepted

| Field | Value |
|---|---|
| AC | SEC-AC-F-070 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-26, SEC-BR-08 |
| Blocked by | None |
| Preconditions | Baseline B1. A session row exists for person A with an expiry time in the past (fixture, owner login). |
| Request | Send a request carrying the cookie of that session row. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| session_expiry | one hour in the past |

**Steps**

1. Create the session row with an expiry time one hour in the past.
2. Send a signed-in request with the cookie of that session.
3. Read the response and the person's state.

**Expected result**

- The person is treated as signed out, and the expired session does not sign them in.

### SEC-TC-F-071-01 – Logging out marks the session expired, clears the cookie, and the old cookie no longer signs in

| Field | Value |
|---|---|
| AC | SEC-AC-F-071 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-27, SEC-BE-29, SEC-BR-08 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is signed in and the session cookie value is recorded. |
| Request | Use the application's log out control, then send a signed-in request with the old cookie value. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| expired_expiry_value | Unix epoch (1970-01-01T00:00:00Z) |

**Steps**

1. Sign in as person A and record the session cookie value.
2. Log out.
3. Query the sessions row for the recorded session id.
4. Read the Set-Cookie header of the logout response.
5. Send a signed-in request with the recorded old cookie value.

**Expected result**

- The session row still exists with its expiry set to the Unix epoch, the logout response clears the session cookie, and the old cookie value no longer signs person A in.

### SEC-TC-F-072-01 – A logout request from another site is refused

| Field | Value |
|---|---|
| AC | SEC-AC-F-072 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-29 |
| Blocked by | None |
| Preconditions | Baseline B1. Person A is signed in. |
| Request | Send a logout request to the application on behalf of person A from a page on another site. |

**Test data**

| Field | Value |
|---|---|
| person | person-a@example.invalid |
| request_origin | another site (cross-site origin and fetch metadata cross-site) |

**Steps**

1. Sign in as person A.
2. Send the logout request with a cross-site origin and cross-site fetch metadata.
3. Read the response status and message.
4. Send a signed-in request with the session cookie.

**Expected result**

- The request is refused with HTTP 403 and the message Cross-site request refused, and person A remains signed in.

### SEC-TC-F-073-01 – Starting Google sign-in gives the browser a new session identifier

| Field | Value |
|---|---|
| AC | SEC-AC-F-073 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-29 |
| Blocked by | None |
| Preconditions | Baseline B1. A visitor already has a session cookie C1 from an earlier visit. |
| Request | Start Google sign-in through the application's sign-in route with the existing cookie. |

**Test data**

| Field | Value |
|---|---|
| earlier_cookie | recorded value C1 |

**Steps**

1. Record the session cookie value C1 that the visitor holds.
2. Start Google sign-in.
3. Read the Set-Cookie header in the response.

**Expected result**

- The browser receives a new session cookie whose identifier differs from C1.

### SEC-TC-F-074-01 – Sign-in attempt details are removed from the session when the sign-in callback runs

| Field | Value |
|---|---|
| AC | SEC-AC-F-074 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-29 |
| Blocked by | None |
| Preconditions | Baseline B1. A visitor has started Google sign-in, so the session holds the state, verifier, nonce and redirect address. |
| Request | Complete the Google sign-in callback for the started attempt. |

**Test data**

| Field | Value |
|---|---|
| session_values_before | state, verifier, nonce, redirect address |

**Steps**

1. Start Google sign-in and query the session row: note that it holds the state, verifier, nonce and redirect address.
2. Complete the Google sign-in callback.
3. Query the session row again and check the sign-in attempt values.

**Expected result**

- Before the callback the session holds the sign-in attempt values, and after the callback none of the state, verifier, nonce or redirect address values remains in the session.

### SEC-TC-F-075-01 – The application starts without a session secret, and sign-in shows a not-configured notice

| Field | Value |
|---|---|
| AC | SEC-AC-F-075 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-30 |
| Blocked by | Q-05 |
| Preconditions | Baseline B1, with the SESSION_SECRET setting empty in the test environment only. |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev, then open the sign-in start route in a browser. |

**Test data**

| Field | Value |
|---|---|
| SESSION_SECRET | empty |
| start_route | the sign-in start route |

**Steps**

1. Set SESSION_SECRET to an empty value in the test environment.
2. Start the API server and read the startup output.
3. Open the Google sign-in start route.
4. Read the page or redirect that is shown.

**Expected result**

- The application starts and serves pages, and the sign-in start route sends the visitor to the login page with the message that sign-in is not configured.

### SEC-TC-F-076-01 – Provisioning refuses a restricted setting that does not name app_runtime

| Field | Value |
|---|---|
| AC | SEC-AC-F-076 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-31 |
| Blocked by | None |
| Preconditions | Test environment only. The APP_DATABASE_URL setting names the login sec_test_other_login, on the disposable database. |
| Request | pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL login | sec_test_other_login |
| DATABASE_URL | env:DATABASE_URL |

**Steps**

1. Set APP_DATABASE_URL to log in as sec_test_other_login in the test environment.
2. Run the provisioning script from the request field.
3. Read the script output and its exit status.

**Expected result**

- Provisioning stops and reports that the restricted setting must use the restricted application login.

### SEC-TC-F-077-01 – Provisioning refuses a restricted application password shorter than 24 characters

| Field | Value |
|---|---|
| AC | SEC-AC-F-077 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-31 |
| Blocked by | None |
| Preconditions | Test environment only. The restricted login app_runtime has a password of 20 characters, set in APP_DATABASE_URL (env:TEST_SHORT_PASSWORD_20). |
| Request | pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL with a 20-character password |
| password_length | 20 |

**Steps**

1. Set the 20-character password in APP_DATABASE_URL in the test environment.
2. Run the provisioning script from the request field.
3. Read the script output and its exit status.

**Expected result**

- Provisioning stops and reports that the password must be at least 24 characters.

### SEC-TC-F-077-02 – Provisioning refuses a password of 23 characters

| Field | Value |
|---|---|
| AC | SEC-AC-F-077 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-31 |
| Blocked by | None |
| Preconditions | Test environment only. The restricted login app_runtime has a password of 23 characters in APP_DATABASE_URL (env:TEST_PASSWORD_23). |
| Request | pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL with a 23-character password |
| password_length | 23 |

**Steps**

1. Set the 23-character password in APP_DATABASE_URL in the test environment.
2. Run the provisioning script from the request field.
3. Read the script output and its exit status.

**Expected result**

- Provisioning stops and reports that the password must be at least 24 characters.

### SEC-TC-F-077-03 – Provisioning accepts a password of exactly 24 characters

| Field | Value |
|---|---|
| AC | SEC-AC-F-077 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-31 |
| Blocked by | None |
| Preconditions | Test environment only. The restricted login app_runtime has a password of 24 characters in APP_DATABASE_URL (env:TEST_PASSWORD_24). |
| Request | pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL with a 24-character password |
| password_length | 24 |

**Steps**

1. Set the 24-character password in APP_DATABASE_URL in the test environment.
2. Run the provisioning script from the request field.
3. Read the script output and its exit status.

**Expected result**

- The length check does not stop provisioning: the script continues past the length check and reports its result without showing the password.

### SEC-TC-F-078-01 – Provisioning refuses settings that point at different databases

| Field | Value |
|---|---|
| AC | SEC-AC-F-078 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-31 |
| Blocked by | None |
| Preconditions | Test environment only. DATABASE_URL targets the disposable database, and APP_DATABASE_URL targets a different database name on the same host (test environment only). |
| Request | pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs |

**Test data**

| Field | Value |
|---|---|
| DATABASE_URL | env:DATABASE_URL (disposable database) |
| APP_DATABASE_URL | env:APP_DATABASE_URL with a different database name |

**Steps**

1. Change the database name in APP_DATABASE_URL to a different name in the test environment.
2. Run the provisioning script from the request field.
3. Read the script output and its exit status.

**Expected result**

- Provisioning stops and reports that both settings must target the same database.

### SEC-TC-F-079-01 – Provisioning creates the restricted login with only the allowed rights and reports without showing secrets

| Field | Value |
|---|---|
| AC | SEC-AC-F-079 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-31, SEC-BE-32 |
| Blocked by | None |
| Preconditions | Test environment only. DATABASE_URL and APP_DATABASE_URL are valid and point to the same disposable database. The app_runtime login may or may not exist before the run. |
| Request | pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |
| DATABASE_URL | env:DATABASE_URL |

**Steps**

1. Run the provisioning script from the request field.
2. Query the role attributes of app_runtime: superuser, bypass RLS, create role and create database.
3. Compare the table privileges of app_runtime with the allow-list in scripts/provision-runtime.mjs.
4. Search the script output for the value of the APP_DATABASE_URL password.

**Expected result**

- All of superuser, bypass RLS, create role and create database are false for app_runtime; its table privileges match the allow-list in the script; and the output shows no password.

### SEC-TC-F-080-01 – The policy step applies all row rules or none of them

| Field | Value |
|---|---|
| AC | SEC-AC-F-080 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-32 |
| Blocked by | None |
| Preconditions | Baseline B1 (row rules applied). In the disposable database only, one generated row rule is made impossible to apply (method chosen by the tester; this is a test-only change). Record the policy list before the run. |
| Request | pnpm --filter @workspace/db exec node ./scripts/apply-rls-policies.mjs |

**Test data**

| Field | Value |
|---|---|
| failing_rule | one generated row rule from the migration files (test-only change) |
| policy_list_before | recorded |

**Steps**

1. Record the policy list of the six protected tables.
2. Make one generated row rule impossible to apply, in the disposable database only.
3. Run the policy script from the request field.
4. Read the script output and its exit status.
5. Record the policy list again and compare it with the recorded list.
6. Undo the test-only change and restore baseline B1.

**Expected result**

- No row rule change is kept (the policy list equals the recorded list), and the script reports that the row-level security policies could not be applied.

### SEC-TC-F-081-01 – The policy step turns on forced row-level security for all six protected tables

| Field | Value |
|---|---|
| AC | SEC-AC-F-081 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-32, SEC-BE-10 |
| Blocked by | None |
| Preconditions | Test environment only. Row-level security has been switched off on the six protected tables in the disposable database before the run. |
| Request | pnpm --filter @workspace/db exec node ./scripts/apply-rls-policies.mjs |

**Test data**

| Field | Value |
|---|---|
| protected_tables | users, comparisons, scrape_cache, ai_actor_mappings, ai_audit_log, app_settings |

**Steps**

1. Run the policy script from the request field and check that it succeeds.
2. Query the catalog for each of the six protected tables: row-level security enabled and forced.
3. Record the result for each table.

**Expected result**

- Each of the six tables has row-level security enabled and forced.

### SEC-TC-F-082-01 – The isolation test shows a FAIL line and ends as a failure when a check fails

| Field | Value |
|---|---|
| AC | SEC-AC-F-082 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-33 |
| Blocked by | None |
| Preconditions | Baseline B1, plus one test-only change in the disposable database that makes one isolation check fail (for example a removed row rule; the tester chooses the method). |
| Request | pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |
| failing_check | one check chosen by the tester |

**Steps**

1. Make one check fail with the test-only change in the disposable database.
2. Run the isolation test from the request field.
3. Read the report and the exit status.
4. Undo the test-only change and restore baseline B1.

**Expected result**

- The report shows a FAIL line for the failing check, and the test run ends as a failure (non-zero exit status).

### SEC-TC-F-082-02 – The isolation test shows one PASS line per check and succeeds when every check passes

| Field | Value |
|---|---|
| AC | SEC-AC-F-082 |
| Type | Functional |
| Priority | Medium |
| Screen | none |
| Requirement | SEC-BE-33 |
| Blocked by | None |
| Preconditions | Baseline B1 (no test-only change). |
| Request | pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |

**Steps**

1. Run the isolation test from the request field.
2. Read the report: count the PASS lines and the FAIL lines.
3. Read the exit status.

**Expected result**

- The report has one PASS line per check, no FAIL line, and the run exits successfully.

### SEC-TC-F-083-01 – The isolation test removes all of its test data when it finishes

| Field | Value |
|---|---|
| AC | SEC-AC-F-083 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-33 |
| Blocked by | None |
| Preconditions | Baseline B1. Fixture people and comparisons use example.invalid addresses. |
| Request | pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |
| fixture_domain | example.invalid |

**Steps**

1. Count the rows in users, comparisons, ai_actor_mappings, ai_audit_log and scrape_cache whose address or key is an example.invalid fixture before the run.
2. Run the isolation test from the request field.
3. Count the same rows again after the run finishes.

**Expected result**

- No fixture rows remain after the run: the counts for the test people and comparisons are the same as before the run.

### SEC-TC-F-084-01 – Startup leaves the database structure unchanged

| Field | Value |
|---|---|
| AC | SEC-AC-F-084 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-34 |
| Blocked by | None |
| Preconditions | Baseline B1 (all protected tables and the required row rules exist). |
| Request | Start the API server with pnpm --filter @workspace/api-server run dev. |

**Test data**

| Field | Value |
|---|---|
| APP_DATABASE_URL | env:APP_DATABASE_URL (login app_runtime) |

**Steps**

1. Record the structure of the disposable database: tables, columns, row rules, roles and grants.
2. Start the API server with the baseline configuration and let the startup finish.
3. Record the structure again and compare the two records.

**Expected result**

- The two records are identical: no table, row rule or role is added, removed or changed.

### SEC-TC-F-085-01 – A cached website text younger than 24 hours is reused

| Field | Value |
|---|---|
| AC | SEC-AC-F-085 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-35 |
| Blocked by | None |
| Preconditions | Baseline B1. A cache entry exists for https://example.invalid/page-a, cached 20 hours ago (fixture). A fetch counter for that address is available to the test. |
| Request | Run a comparison through the normal comparison flow that needs that website. |

**Test data**

| Field | Value |
|---|---|
| cache_url | https://example.invalid/page-a |
| cached_hours_ago | 20 |

**Steps**

1. Set the cache entry's fetch time to 20 hours ago.
2. Reset the fetch counter for the address.
3. Run a comparison that needs https://example.invalid/page-a.
4. Read the fetch counter and the text used by the comparison.

**Expected result**

- The cached text is used, and the website is not fetched again (the fetch counter stays at zero).

### SEC-TC-F-086-01 – A cached website text older than 24 hours is refreshed in place

| Field | Value |
|---|---|
| AC | SEC-AC-F-086 |
| Type | Functional |
| Priority | High |
| Screen | none |
| Requirement | SEC-BE-35, SEC-BR-09 |
| Blocked by | None |
| Preconditions | Baseline B1. A cache entry exists for https://example.invalid/page-a, cached 25 hours ago (fixture), with its text recorded. A fetch counter for that address is available. |
| Request | Run a comparison through the normal comparison flow that needs that website. |

**Test data**

| Field | Value |
|---|---|
| cache_url | https://example.invalid/page-a |
| cached_hours_ago | 25 |

**Steps**

1. Record the cached text and the number of scrape_cache rows for the address.
2. Set the cache entry's fetch time to 25 hours ago, if not already set.
3. Reset the fetch counter for the address.
4. Run a comparison that needs https://example.invalid/page-a.
5. Read the fetch counter, the number of scrape_cache rows for the address, and the cached text.

**Expected result**

- The website is fetched again, the number of scrape_cache rows for the address is still 1, and that row now holds the new text.

## Open questions

### Blocking (from the requirements file)

- **Q-01** blocks SEC-TC-F-009-01, SEC-TC-F-015-01, SEC-TC-F-056-01, SEC-TC-F-057-01, SEC-TC-F-057-02, SEC-TC-F-058-01. The expected result depends on the answer.
- **Q-05** blocks SEC-TC-F-075-01. The expected result depends on the answer.
- **Q-09** blocks SEC-TC-F-057-01, SEC-TC-F-057-02, SEC-TC-F-058-01. The expected result depends on the answer.
- Q-03, Q-04 and Q-02 do not block any expected result. The append-only cases (SEC-TC-F-037-01, SEC-TC-F-038-01, SEC-TC-F-052-01, SEC-TC-F-053-01) rely on the provisioning grants; the cases run against a provisioned database.

### Raised by the test design (not blocking)

- SEC-TC-F-051-02 comes from SEC-BE-17 (unique index on active mappings). The acceptance criteria have no scenario for it. Confirm that a scenario should be added to the acceptance criteria.
- The exact boundary of the stuck-comparison check (exactly 10 minutes, SEC-BE-25) is not stated: the scenario says more than 10 minutes. No case tests exactly 10 minutes. Confirm the boundary.
- The exact boundary of the 24-hour cache reuse (SEC-BE-35) and the seven-day session limit (SEC-BE-27) at exactly 24 hours or 7 days are not stated. No case tests them.
- The startup refusal messages are given in the acceptance criteria as reasons (for example, must be a limited account). The expected results check the reason, not the exact wording. Confirm the exact message text if the team wants exact-match checks.
- The scenario "maximum competitor count" is mapped to the setting key competitor_count (SEC-BE-19 lists the two keys). Confirm this mapping.
- The expected grants in SEC-TC-F-079-01 are checked against the allow-list in scripts/provision-runtime.mjs, because the requirements do not list it.
- Test methods for the forced failures in SEC-TC-F-080-01 and SEC-TC-F-082-01 are left to the tester; the acceptance criteria do not specify them.
- Q-04 (sessions has no row rules) and the retention question Q-06 have no test case, because no acceptance criterion covers them. SEC-BE-12 (a service row inserted through a non-Google context) and SEC-BE-34 (migration tooling outside the running application) are only partly covered.

## Coverage

### Acceptance criteria to test cases

| AC | Test cases |
|---|---|
| SEC-AC-F-001 | SEC-TC-F-001-01 |
| SEC-AC-F-002 | SEC-TC-F-002-01 |
| SEC-AC-F-003 | SEC-TC-F-003-01, SEC-TC-F-003-02 |
| SEC-AC-F-004 | SEC-TC-F-004-01 |
| SEC-AC-F-005 | SEC-TC-F-005-01, SEC-TC-F-005-02 |
| SEC-AC-F-006 | SEC-TC-F-006-01, SEC-TC-F-006-02 |
| SEC-AC-F-007 | SEC-TC-F-007-01, SEC-TC-F-007-02 |
| SEC-AC-F-008 | SEC-TC-F-008-01, SEC-TC-F-008-02 |
| SEC-AC-F-009 | SEC-TC-F-009-01 |
| SEC-AC-F-010 | SEC-TC-F-010-01, SEC-TC-F-010-02 |
| SEC-AC-F-011 | SEC-TC-F-011-01 |
| SEC-AC-F-012 | SEC-TC-F-012-01 |
| SEC-AC-F-013 | SEC-TC-F-013-01 |
| SEC-AC-F-014 | SEC-TC-F-014-01, SEC-TC-F-014-02 |
| SEC-AC-F-015 | SEC-TC-F-015-01 |
| SEC-AC-F-016 | SEC-TC-F-016-01, SEC-TC-F-016-02 |
| SEC-AC-F-017 | SEC-TC-F-017-01 |
| SEC-AC-F-018 | SEC-TC-F-018-01 |
| SEC-AC-F-019 | SEC-TC-F-019-01, SEC-TC-F-019-02 |
| SEC-AC-F-020 | SEC-TC-F-020-01, SEC-TC-F-020-02 |
| SEC-AC-F-021 | SEC-TC-F-021-01, SEC-TC-F-021-02 |
| SEC-AC-F-022 | SEC-TC-F-022-01, SEC-TC-F-022-02 |
| SEC-AC-F-023 | SEC-TC-F-023-01 |
| SEC-AC-F-024 | SEC-TC-F-024-01 |
| SEC-AC-F-025 | SEC-TC-F-025-01 |
| SEC-AC-F-026 | SEC-TC-F-026-01 |
| SEC-AC-F-027 | SEC-TC-F-027-01 |
| SEC-AC-F-028 | SEC-TC-F-028-01 |
| SEC-AC-F-029 | SEC-TC-F-029-01 |
| SEC-AC-F-030 | SEC-TC-F-030-01, SEC-TC-F-030-02 |
| SEC-AC-F-031 | SEC-TC-F-031-01 |
| SEC-AC-F-032 | SEC-TC-F-032-01 |
| SEC-AC-F-033 | SEC-TC-F-033-01 |
| SEC-AC-F-034 | SEC-TC-F-034-01, SEC-TC-F-034-02 |
| SEC-AC-F-035 | SEC-TC-F-035-01 |
| SEC-AC-F-036 | SEC-TC-F-036-01 |
| SEC-AC-F-037 | SEC-TC-F-037-01 |
| SEC-AC-F-038 | SEC-TC-F-038-01 |
| SEC-AC-F-039 | SEC-TC-F-039-01 |
| SEC-AC-F-040 | SEC-TC-F-040-01 |
| SEC-AC-F-041 | SEC-TC-F-041-01 |
| SEC-AC-F-042 | SEC-TC-F-042-01, SEC-TC-F-042-02 |
| SEC-AC-F-043 | SEC-TC-F-043-01 |
| SEC-AC-F-044 | SEC-TC-F-044-01 |
| SEC-AC-F-045 | SEC-TC-F-045-01 |
| SEC-AC-F-046 | SEC-TC-F-046-01, SEC-TC-F-046-02 |
| SEC-AC-F-047 | SEC-TC-F-047-01, SEC-TC-F-047-02 |
| SEC-AC-F-048 | SEC-TC-F-048-01 |
| SEC-AC-F-049 | SEC-TC-F-049-01 |
| SEC-AC-F-050 | SEC-TC-F-050-01 |
| SEC-AC-F-051 | SEC-TC-F-051-01, SEC-TC-F-051-02 |
| SEC-AC-F-052 | SEC-TC-F-052-01 |
| SEC-AC-F-053 | SEC-TC-F-053-01 |
| SEC-AC-F-054 | SEC-TC-F-054-01 |
| SEC-AC-F-055 | SEC-TC-F-055-01 |
| SEC-AC-F-056 | SEC-TC-F-056-01 |
| SEC-AC-F-057 | SEC-TC-F-057-01, SEC-TC-F-057-02 |
| SEC-AC-F-058 | SEC-TC-F-058-01 |
| SEC-AC-F-059 | SEC-TC-F-059-01, SEC-TC-F-059-02 |
| SEC-AC-F-060 | SEC-TC-F-060-01, SEC-TC-F-060-02 |
| SEC-AC-F-061 | SEC-TC-F-061-01 |
| SEC-AC-F-062 | SEC-TC-F-062-01, SEC-TC-F-062-02 |
| SEC-AC-F-063 | SEC-TC-F-063-01 |
| SEC-AC-F-064 | SEC-TC-F-064-01 |
| SEC-AC-F-065 | SEC-TC-F-065-01 |
| SEC-AC-F-066 | SEC-TC-F-066-01, SEC-TC-F-066-02 |
| SEC-AC-F-067 | SEC-TC-F-067-01 |
| SEC-AC-F-068 | SEC-TC-F-068-01, SEC-TC-F-068-02 |
| SEC-AC-F-069 | SEC-TC-F-069-01, SEC-TC-F-069-02 |
| SEC-AC-F-070 | SEC-TC-F-070-01 |
| SEC-AC-F-071 | SEC-TC-F-071-01 |
| SEC-AC-F-072 | SEC-TC-F-072-01 |
| SEC-AC-F-073 | SEC-TC-F-073-01 |
| SEC-AC-F-074 | SEC-TC-F-074-01 |
| SEC-AC-F-075 | SEC-TC-F-075-01 |
| SEC-AC-F-076 | SEC-TC-F-076-01 |
| SEC-AC-F-077 | SEC-TC-F-077-01, SEC-TC-F-077-02, SEC-TC-F-077-03 |
| SEC-AC-F-078 | SEC-TC-F-078-01 |
| SEC-AC-F-079 | SEC-TC-F-079-01 |
| SEC-AC-F-080 | SEC-TC-F-080-01 |
| SEC-AC-F-081 | SEC-TC-F-081-01 |
| SEC-AC-F-082 | SEC-TC-F-082-01, SEC-TC-F-082-02 |
| SEC-AC-F-083 | SEC-TC-F-083-01 |
| SEC-AC-F-084 | SEC-TC-F-084-01 |
| SEC-AC-F-085 | SEC-TC-F-085-01 |
| SEC-AC-F-086 | SEC-TC-F-086-01 |

Acceptance criteria covered: 86 of 86.

### Requirements to test cases

| Requirement | Test cases |
|---|---|
| SEC-BE-01 | SEC-TC-F-009-01, SEC-TC-F-015-01 |
| SEC-BE-02 | SEC-TC-F-012-01, SEC-TC-F-013-01 |
| SEC-BE-03 | SEC-TC-F-001-01, SEC-TC-F-002-01, SEC-TC-F-009-01 |
| SEC-BE-04 | SEC-TC-F-003-01, SEC-TC-F-003-02, SEC-TC-F-009-01 |
| SEC-BE-05 | SEC-TC-F-004-01, SEC-TC-F-005-01, SEC-TC-F-005-02, SEC-TC-F-009-01 |
| SEC-BE-06 | SEC-TC-F-006-01, SEC-TC-F-006-02, SEC-TC-F-009-01 |
| SEC-BE-07 | SEC-TC-F-007-01, SEC-TC-F-007-02, SEC-TC-F-009-01 |
| SEC-BE-08 | SEC-TC-F-008-01, SEC-TC-F-008-02, SEC-TC-F-009-01, SEC-TC-F-053-01, SEC-TC-F-054-01 |
| SEC-BE-09 | SEC-TC-F-009-01, SEC-TC-F-010-01, SEC-TC-F-010-02, SEC-TC-F-011-01, SEC-TC-F-014-01, SEC-TC-F-014-02 |
| SEC-BE-10 | SEC-TC-F-007-01, SEC-TC-F-007-02, SEC-TC-F-016-01, SEC-TC-F-081-01 |
| SEC-BE-11 | SEC-TC-F-016-01, SEC-TC-F-016-02, SEC-TC-F-017-01 |
| SEC-BE-12 | SEC-TC-F-023-01, SEC-TC-F-024-01, SEC-TC-F-025-01, SEC-TC-F-028-01 |
| SEC-BE-13 | SEC-TC-F-026-01, SEC-TC-F-027-01 |
| SEC-BE-14 | SEC-TC-F-021-01, SEC-TC-F-021-02, SEC-TC-F-022-01, SEC-TC-F-022-02 |
| SEC-BE-15 | SEC-TC-F-017-01, SEC-TC-F-018-01, SEC-TC-F-019-01, SEC-TC-F-019-02, SEC-TC-F-020-01, SEC-TC-F-020-02, SEC-TC-F-043-01, SEC-TC-F-044-01, SEC-TC-F-045-01 |
| SEC-BE-16 | SEC-TC-F-029-01, SEC-TC-F-030-01, SEC-TC-F-030-02, SEC-TC-F-055-01 |
| SEC-BE-17 | SEC-TC-F-035-01, SEC-TC-F-036-01, SEC-TC-F-037-01, SEC-TC-F-038-01, SEC-TC-F-039-01, SEC-TC-F-051-02 |
| SEC-BE-18 | SEC-TC-F-040-01, SEC-TC-F-041-01, SEC-TC-F-042-01, SEC-TC-F-042-02, SEC-TC-F-052-01, SEC-TC-F-053-01 |
| SEC-BE-19 | SEC-TC-F-031-01, SEC-TC-F-032-01, SEC-TC-F-033-01, SEC-TC-F-034-01, SEC-TC-F-034-02 |
| SEC-BE-20 | SEC-TC-F-059-01, SEC-TC-F-059-02, SEC-TC-F-060-01, SEC-TC-F-060-02, SEC-TC-F-061-01, SEC-TC-F-062-01, SEC-TC-F-062-02 |
| SEC-BE-21 | SEC-TC-F-042-01, SEC-TC-F-046-01, SEC-TC-F-046-02, SEC-TC-F-047-01, SEC-TC-F-047-02 |
| SEC-BE-22 | SEC-TC-F-048-01, SEC-TC-F-049-01 |
| SEC-BE-23 | SEC-TC-F-010-01, SEC-TC-F-056-01, SEC-TC-F-057-01, SEC-TC-F-057-02, SEC-TC-F-058-01 |
| SEC-BE-24 | SEC-TC-F-050-01, SEC-TC-F-051-01 |
| SEC-BE-25 | SEC-TC-F-010-02, SEC-TC-F-063-01, SEC-TC-F-064-01, SEC-TC-F-065-01, SEC-TC-F-066-01, SEC-TC-F-066-02 |
| SEC-BE-26 | SEC-TC-F-067-01, SEC-TC-F-070-01 |
| SEC-BE-27 | SEC-TC-F-069-01, SEC-TC-F-069-02, SEC-TC-F-071-01 |
| SEC-BE-28 | SEC-TC-F-067-01, SEC-TC-F-068-01, SEC-TC-F-068-02 |
| SEC-BE-29 | SEC-TC-F-071-01, SEC-TC-F-072-01, SEC-TC-F-073-01, SEC-TC-F-074-01 |
| SEC-BE-30 | SEC-TC-F-075-01 |
| SEC-BE-31 | SEC-TC-F-076-01, SEC-TC-F-077-01, SEC-TC-F-077-02, SEC-TC-F-077-03, SEC-TC-F-078-01, SEC-TC-F-079-01 |
| SEC-BE-32 | SEC-TC-F-079-01, SEC-TC-F-080-01, SEC-TC-F-081-01 |
| SEC-BE-33 | SEC-TC-F-082-01, SEC-TC-F-082-02, SEC-TC-F-083-01 |
| SEC-BE-34 | SEC-TC-F-006-01, SEC-TC-F-006-02, SEC-TC-F-084-01 |
| SEC-BE-35 | SEC-TC-F-085-01, SEC-TC-F-086-01 |
| SEC-BR-01 | SEC-TC-F-001-01, SEC-TC-F-002-01, SEC-TC-F-003-01, SEC-TC-F-003-02, SEC-TC-F-004-01, SEC-TC-F-005-01, SEC-TC-F-005-02 |
| SEC-BR-02 | SEC-TC-F-007-01, SEC-TC-F-007-02, SEC-TC-F-016-01, SEC-TC-F-016-02 |
| SEC-BR-03 | SEC-TC-F-052-01, SEC-TC-F-053-01 |
| SEC-BR-04 | SEC-TC-F-037-01, SEC-TC-F-038-01, SEC-TC-F-051-01, SEC-TC-F-056-01 |
| SEC-BR-05 | SEC-TC-F-026-01, SEC-TC-F-027-01 |
| SEC-BR-06 | SEC-TC-F-021-01, SEC-TC-F-028-01, SEC-TC-F-045-01, SEC-TC-F-046-01, SEC-TC-F-048-01, SEC-TC-F-057-01, SEC-TC-F-058-01 |
| SEC-BR-07 | SEC-TC-F-063-01, SEC-TC-F-064-01 |
| SEC-BR-08 | SEC-TC-F-069-01, SEC-TC-F-069-02, SEC-TC-F-070-01, SEC-TC-F-071-01 |
| SEC-BR-09 | SEC-TC-F-008-01, SEC-TC-F-008-02, SEC-TC-F-034-01, SEC-TC-F-034-02, SEC-TC-F-054-01, SEC-TC-F-055-01, SEC-TC-F-060-01, SEC-TC-F-086-01 |
| SEC-BR-10 | SEC-TC-F-015-01 |

Requirements with no test case: none.

