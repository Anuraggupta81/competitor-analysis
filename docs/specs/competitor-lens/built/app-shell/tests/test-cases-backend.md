# App Shell (Backend) – Health Route and Request Logging – Test Cases

Source: `acceptance-criteria-backend.md` (section Functional AC), `requirements-backend.md`. Prefix: APP. Status of the spec: as-built.

## Test plan summary

- **Scope:** the API server's health route (`/api/healthz`), the request log, the start-up check configuration, and the generic failed-request response and its log entry. Business endpoints are out of scope.
- **Environment assumptions:** a local or staging API server that the tester can start with chosen environment settings (`LOG_LEVEL`, environment), and whose request log output the tester can read. Never run against production.
- **Test data approach:** test values are written in the test data tables. Secret values are never written in this file; they are held in environment variables and referenced with the `env:` prefix.
- **Test types:** all cases are functional (`functional`). Some cases check the log output and some check configuration; these are still functional cases because they verify acceptance criteria. No UI cases are in this file. APP-AC-F-015 is cross-tier and is noted in its case.
- **Priority:** High for Must requirements and business rules; Medium for Should requirements.
- **Markers:** text such as TEST-CODE-123 is a test marker chosen by the tester. It is not a real credential.

## Test cases

### APP-TC-F-001-01 – Health check reports that the server is running

| Field | Value |
|---|---|
| AC | APP-AC-F-001 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-01, APP-BR-04 |
| Blocked by | None |
| Preconditions | The API server is running. No sign-in is needed. |
| Request | GET /api/healthz with no credentials |

**Test data**

| Field | Value |
|---|---|
| address | /api/healthz |

**Steps**
1. Confirm the API server is running.
2. Send a request to the health address with no cookie and no authorization header.
3. Read the HTTP status code of the reply.
4. Read the status field in the JSON body of the reply.

**Expected result**

- The reply has HTTP status 200 and a JSON body whose status field is "ok".

### APP-TC-F-002-01 – Health check gives the same reply to a visitor who is not signed in

| Field | Value |
|---|---|
| AC | APP-AC-F-002 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-02 |
| Blocked by | None |
| Preconditions | The API server is running. A session for the test user exists and its cookie value is held in the environment. |
| Request | GET /api/healthz once with no cookie, and once with the Cookie header carrying session_cookie |

**Test data**

| Field | Value |
|---|---|
| address | /api/healthz |
| session_cookie | env:TEST_SESSION_COOKIE |

**Steps**
1. Send a request to the health address with no cookie and no authorization header. Record the status code and the body.
2. Send the same request to the health address with the Cookie header set to the session_cookie value from the test data. Record the status code and the body.
3. Compare the two recorded replies.

**Expected result**

- Both requests get HTTP status 200 and the same JSON body, whose status field is "ok".

### APP-TC-F-003-01 – Health check reports a failure when its reply does not match the expected shape

| Field | Value |
|---|---|
| AC | APP-AC-F-003 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-03, APP-BE-10, APP-BR-04 |
| Blocked by | None |
| Preconditions | The health reply does not match the shared health response schema. The test setup that causes this is listed in the open questions of the test plan. |
| Request | GET /api/healthz with no credentials |

**Test data**

| Field | Value |
|---|---|
| address | /api/healthz |

**Steps**
1. Put the server in the state where the health reply does not match the shared schema (see open questions).
2. Send a request to the health address.
3. Read the HTTP status code of the reply.
4. Read the JSON body of the reply and check whether its status field is "ok".

**Expected result**

- The reply has HTTP status 500 and the JSON body {"error": "Something went wrong. Please try again."}. The reply does not report status "ok".

### APP-TC-F-004-01 – Start-up check is configured to use the health address

| Field | Value |
|---|---|
| AC | APP-AC-F-004 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-04 |
| Blocked by | None |
| Preconditions | The deployment configuration file for the API server is in the repository. |
| Request | n/a (configuration check, no API call) |

**Test data**

| Field | Value |
|---|---|
| file | artifacts/api-server/.replit-artifact/artifact.toml |
| expected_path | /api/healthz |

**Steps**
1. Open the deployment configuration file named in the test data.
2. Find the setting for the start-up health check.
3. Read the path that the start-up health check is set to.

**Expected result**

- The start-up health check path is /api/healthz, the health address.

### APP-TC-F-005-01 – A successful request is written to the request log with its outcome

| Field | Value |
|---|---|
| AC | APP-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-05 |
| Blocked by | None |
| Preconditions | The API server is running. The request log output can be read (see open questions). |
| Request | GET /api/healthz |

**Test data**

| Field | Value |
|---|---|
| address | /api/healthz |
| method | GET |

**Steps**
1. Note the position of the end of the request log.
2. Send a GET request to the health address.
3. Read the log entries written after the position noted in step 1.

**Expected result**

- Exactly one new log entry is written for the request. The entry shows a request identifier, the method GET, the path /api/healthz, and the status code 200.

### APP-TC-F-005-02 – A request to an address with no route is written to the request log with the status it received

| Field | Value |
|---|---|
| AC | APP-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-05 |
| Blocked by | Q-B07 |
| Preconditions | The API server is running. The request log output can be read (see open questions). |
| Request | GET /api/does-not-exist |

**Test data**

| Field | Value |
|---|---|
| address | /api/does-not-exist |
| method | GET |

**Steps**
1. Note the position of the end of the request log.
2. Send a GET request to the address in the test data. Record the HTTP status code of the reply.
3. Read the log entries written after the position noted in step 1.

**Expected result**

- The visitor receives a reply. Exactly one new log entry is written for the request, showing a request identifier, the method GET, the path /api/does-not-exist, and the same status code as the reply recorded in step 2.

### APP-TC-F-005-03 – A failed request is written to the request log with status 500

| Field | Value |
|---|---|
| AC | APP-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-05, APP-BE-10 |
| Blocked by | None |
| Preconditions | The API server is running. A request that fails on the server is available (see open questions). The request log output can be read. |
| Request | The failure trigger request (see open questions) |

**Test data**

| Field | Value |
|---|---|
| request_source | failure trigger (see open questions) |

**Steps**
1. Note the position of the end of the request log.
2. Send the failure trigger request.
3. Read the HTTP status code of the reply.
4. Read the log entries written after the position noted in step 1.

**Expected result**

- The reply has HTTP status 500. Exactly one new request entry is written for the request, showing a request identifier, the request method, the address path, and the status code 500.

### APP-TC-F-006-01 – Query string is left out of the logged address and the sign-in code does not appear in the log

| Field | Value |
|---|---|
| AC | APP-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-06, APP-BR-02 |
| Blocked by | None |
| Preconditions | The API server is running. The request log output can be read. |
| Request | GET /api/healthz?code=TEST-CODE-123 |

**Test data**

| Field | Value |
|---|---|
| address | /api/healthz?code=TEST-CODE-123 |
| code_value | TEST-CODE-123 |

**Steps**
1. Note the position of the end of the request log.
2. Send a GET request to the address in the test data.
3. Read the log entry written for the request.
4. Search the log for the code_value from the test data.

**Expected result**

- The logged address is /api/healthz with no query string. The text TEST-CODE-123 does not appear in the log.

### APP-TC-F-006-02 – Several query parameters are all left out of the logged address

| Field | Value |
|---|---|
| AC | APP-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-06, APP-BR-02 |
| Blocked by | None |
| Preconditions | The API server is running. The request log output can be read. |
| Request | GET /api/healthz?code=TEST-CODE-456&extra=TEST-EXTRA-789 |

**Test data**

| Field | Value |
|---|---|
| address | /api/healthz?code=TEST-CODE-456&extra=TEST-EXTRA-789 |
| values | TEST-CODE-456, TEST-EXTRA-789 |

**Steps**
1. Note the position of the end of the request log.
2. Send a GET request to the address in the test data.
3. Read the log entry written for the request.
4. Search the log for each value listed in the test data.

**Expected result**

- The logged address is /api/healthz with no query string. Neither TEST-CODE-456 nor TEST-EXTRA-789 appears in the log.

### APP-TC-F-007-01 – Cookie and authorization header values are kept out of the log

| Field | Value |
|---|---|
| AC | APP-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-07, APP-BR-01 |
| Blocked by | None |
| Preconditions | The API server is running. A signed-in session exists. The cookie and authorization values are held in the environment. The request log output can be read. |
| Request | GET /api/healthz with a Cookie header carrying cookie_value and an Authorization header carrying authorization_value |

**Test data**

| Field | Value |
|---|---|
| cookie_value | env:TEST_SESSION_COOKIE |
| authorization_value | env:TEST_AUTH_TOKEN |

**Steps**
1. Note the position of the end of the request log.
2. Send a GET request to the health address with the Cookie header and the Authorization header set from the test data.
3. Read the log entry written for the request.
4. Search the log for the cookie_value from the test data.
5. Search the log for the authorization_value from the test data.

**Expected result**

- The log entry for the request is written. The cookie value does not appear in the log, and the authorization value does not appear in the log.

### APP-TC-F-007-02 – The cookie-setting value in the reply is kept out of the log

| Field | Value |
|---|---|
| AC | APP-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-07, APP-BR-01 |
| Blocked by | None |
| Preconditions | The API server is running. A request whose reply sets a cookie is available (see open questions). The request log output can be read. |
| Request | The cookie-setting request (see open questions) |

**Test data**

| Field | Value |
|---|---|
| set_cookie_value | recorded from the reply at run time |

**Steps**
1. Note the position of the end of the request log.
2. Send the cookie-setting request.
3. Record the value that the reply sets in its cookie-setting header.
4. Read the log entry written for the request.
5. Search the log for the recorded value.

**Expected result**

- The value set in the reply's cookie-setting header does not appear in the log.

### APP-TC-F-008-01 – Log shows informational entries and above when no level is set

| Field | Value |
|---|---|
| AC | APP-AC-F-008 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-08 |
| Blocked by | None |
| Preconditions | The LOG_LEVEL setting is not provided. A way to write a debug-level and an informational message through the server logger is available (see open questions). |
| Request | n/a (logger check) |

**Test data**

| Field | Value |
|---|---|
| LOG_LEVEL | (not set) |
| debug_message | TEST-DEBUG-001 |
| info_message | TEST-INFO-001 |

**Steps**
1. Make sure the LOG_LEVEL setting is not set.
2. Start the API server.
3. Write a debug-level message with the text debug_message from the test data.
4. Write an informational message with the text info_message from the test data.
5. Read the log output.

**Expected result**

- The informational message TEST-INFO-001 is in the log. The debug-level message TEST-DEBUG-001 is not in the log.

### APP-TC-F-009-01 – Log level set to error does not write informational messages

| Field | Value |
|---|---|
| AC | APP-AC-F-009 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-08 |
| Blocked by | None |
| Preconditions | The LOG_LEVEL setting is set to error. A way to write an informational message through the server logger is available (see open questions). |
| Request | n/a (logger check) |

**Test data**

| Field | Value |
|---|---|
| LOG_LEVEL | error |
| info_message | TEST-INFO-002 |

**Steps**
1. Set the LOG_LEVEL setting to error.
2. Start the API server.
3. Write an informational message with the text info_message from the test data.
4. Read the log output.

**Expected result**

- The informational message TEST-INFO-002 is not in the log.

### APP-TC-F-009-02 – Log level set to info writes informational messages and not debug messages

| Field | Value |
|---|---|
| AC | APP-AC-F-009 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-08 |
| Blocked by | None |
| Preconditions | The LOG_LEVEL setting is set to info. A way to write debug-level and informational messages through the server logger is available (see open questions). |
| Request | n/a (logger check) |

**Test data**

| Field | Value |
|---|---|
| LOG_LEVEL | info |
| debug_message | TEST-DEBUG-003 |
| info_message | TEST-INFO-003 |

**Steps**
1. Set the LOG_LEVEL setting to info.
2. Start the API server.
3. Write a debug-level message with the text debug_message from the test data.
4. Write an informational message with the text info_message from the test data.
5. Read the log output.

**Expected result**

- The informational message TEST-INFO-003 is in the log. The debug-level message TEST-DEBUG-003 is not in the log.

### APP-TC-F-010-01 – Production log writes each request entry as one JSON record per line

| Field | Value |
|---|---|
| AC | APP-AC-F-010 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-09 |
| Blocked by | None |
| Preconditions | The environment setting is set to production. The request log output can be read. |
| Request | GET /api/healthz |

**Test data**

| Field | Value |
|---|---|
| environment | production |
| address | /api/healthz |

**Steps**
1. Set the environment setting to production.
2. Start the API server.
3. Send a GET request to the health address.
4. Read the log entry written for the request.
5. Check that the entry is on a single line and that the line parses as one JSON record.

**Expected result**

- The request entry is a single line of text that parses as one JSON record.

### APP-TC-F-011-01 – Non-production log writes each request entry in a readable coloured format

| Field | Value |
|---|---|
| AC | APP-AC-F-011 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-09 |
| Blocked by | None |
| Preconditions | The environment setting is set to development. The request log output can be read in a colour-capable terminal. |
| Request | GET /api/healthz |

**Test data**

| Field | Value |
|---|---|
| environment | development |
| address | /api/healthz |

**Steps**
1. Set the environment setting to development.
2. Start the API server.
3. Send a GET request to the health address.
4. Read the log entry written for the request in the terminal.

**Expected result**

- The request entry is human-readable text and is not a JSON record. It is shown in colour.

### APP-TC-F-011-02 – Log written with no environment setting is in the readable coloured format

| Field | Value |
|---|---|
| AC | APP-AC-F-011 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-09 |
| Blocked by | None |
| Preconditions | The environment setting is not provided. The request log output can be read in a colour-capable terminal. |
| Request | GET /api/healthz |

**Test data**

| Field | Value |
|---|---|
| environment | (not set) |
| address | /api/healthz |

**Steps**
1. Make sure the environment setting is not provided.
2. Start the API server.
3. Send a GET request to the health address.
4. Read the log entry written for the request in the terminal.

**Expected result**

- The request entry is human-readable text and is not a JSON record. It is shown in colour.

### APP-TC-F-012-01 – A failed request gets the generic message and no technical detail

| Field | Value |
|---|---|
| AC | APP-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-10, APP-BR-03 |
| Blocked by | None |
| Preconditions | The API server is running. A request that fails on the server is available (see open questions). |
| Request | The failure trigger request (see open questions) |

**Test data**

| Field | Value |
|---|---|
| message | Something went wrong. Please try again. |

**Steps**
1. Send the failure trigger request.
2. Read the HTTP status code of the reply.
3. Read the JSON body of the reply.
4. Check the body for any stack trace, error text, or internal detail.

**Expected result**

- The reply has HTTP status 500. The JSON body is exactly {"error": "Something went wrong. Please try again."} and contains no stack trace or internal detail.

### APP-TC-F-012-02 – A failure whose underlying error has its own status still gets the generic message with status 500

| Field | Value |
|---|---|
| AC | APP-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-10, APP-BR-03 |
| Blocked by | Q-B02 |
| Preconditions | The API server is running. A request whose underlying error carries its own client-error status (for example 404) is available (see open questions). |
| Request | The failure trigger request with an underlying client-error status (see open questions) |

**Test data**

| Field | Value |
|---|---|
| message | Something went wrong. Please try again. |
| underlying_status | 404 |

**Steps**
1. Send the failure trigger request.
2. Read the HTTP status code of the reply.
3. Read the JSON body of the reply.

**Expected result**

- The reply has HTTP status 500, not the underlying status. The JSON body is exactly {"error": "Something went wrong. Please try again."}.

### APP-TC-F-013-01 – A request body that is not valid JSON gets the same generic failure

| Field | Value |
|---|---|
| AC | APP-AC-F-013 |
| Type | Functional |
| Priority | High |
| Screen | n/a (backend) |
| Requirement | APP-BE-10, APP-BR-03 |
| Blocked by | Q-B02 |
| Preconditions | The API server is running. |
| Request | POST /api/healthz with Content-Type application/json and the body in test_data (not valid JSON) |

**Test data**

| Field | Value |
|---|---|
| method | POST |
| address | /api/healthz |
| content_type | application/json |
| body | {"name":  |
| message | Something went wrong. Please try again. |

**Steps**
1. Send a POST request to the address in the test data with the Content-Type and the body from the test data.
2. Read the HTTP status code of the reply.
3. Read the JSON body of the reply.

**Expected result**

- The reply has HTTP status 500. The JSON body is exactly {"error": "Something went wrong. Please try again."}.

### APP-TC-F-014-01 – A failed request is recorded as an error without its details

| Field | Value |
|---|---|
| AC | APP-AC-F-014 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (backend) |
| Requirement | APP-BE-11 |
| Blocked by | Q-B03 |
| Preconditions | The API server is running. A request that fails on the server is available (see open questions) and its error carries the marker text in test_data. The request log output can be read. |
| Request | The failure trigger request (see open questions) |

**Test data**

| Field | Value |
|---|---|
| error_marker | TEST-MARKER-ERR-014 |
| message | Request failed |

**Steps**
1. Note the position of the end of the request log.
2. Send the failure trigger request.
3. Read the log entries written after the position noted in step 1.
4. Find the entry at error level with the message from the test data.
5. Check that the entry does not contain the error_marker text or any stack trace lines.

**Expected result**

- The log has an error-level entry with the message "Request failed". The entry does not contain TEST-MARKER-ERR-014 and does not contain any stack trace text.

### APP-TC-F-015-01 – The frontend shows the error text from a failed reply in its notification

| Field | Value |
|---|---|
| AC | APP-AC-F-015 |
| Type | Functional |
| Priority | Medium |
| Screen | SCR-APP-03 |
| Requirement | APP-BE-12 |
| Blocked by | None |
| Preconditions | The API server and the frontend are running. A failing action in the frontend is available (see open questions). |
| Request | The failing frontend action (see open questions), which sends an API request that fails |

**Test data**

| Field | Value |
|---|---|
| error_text | Something went wrong. Please try again. |

**Steps**
1. Open the frontend and trigger the failing action (see open questions).
2. Record the JSON body of the failed reply, using the browser network record.
3. Read the notification shown to the user.

**Expected result**

- The failed reply's error field is "Something went wrong. Please try again." and the notification description shows that same text.

## Open questions

These are questions for the test setup, not for the behaviour. They do not change any expected result above, but a tester needs each answer before running the case that depends on it. Questions from `requirements-backend.md` that affect a case are listed in that case's Blocked by field.

- **OQ-T01:** Which request makes the server fail on purpose (an unexpected error, and a failure whose error has its own client-error status)? The spec names no such route or input. It is needed for TC-F-005-03, TC-F-012-01, TC-F-012-02, TC-F-014-01, and TC-F-015-01. The test error must carry the marker text TEST-MARKER-ERR-014 for TC-F-014-01.
- **OQ-T02:** How does the tester read the request log (captured console output, a log file, or a test hook), and how is the "new" entry identified? Needed for the log cases.
- **OQ-T03:** Which setup makes the health reply fail the shared schema (TC-F-003-01)? Which request makes the server set a cookie in its reply (TC-F-007-02)? The spec names neither.
- **OQ-T04:** How does the tester write debug-level and informational messages through the server logger without a business request (TC-F-008-01, TC-F-009-01, TC-F-009-02)? The spec names no test hook.
- **OQ-T05:** The spec does not name the environment variable that holds the environment setting (A-01 gives only its value). The test data uses the words "environment setting" until the name is confirmed. `LOG_LEVEL` is named in APP-BE-08.
- **OQ-T06:** The invalid-JSON case (TC-F-013-01) posts to `/api/healthz`. The spec does not say whether the body is read before routing for every address. If it is not, the tester should use a business endpoint that reads a JSON body, which is out of scope here.
- **OQ-T07:** The environment variable names `TEST_SESSION_COOKIE` and `TEST_AUTH_TOKEN` are proposed by the test designer. The spec does not name them. Their values must be supplied by the tester and never written into the repository.
- **OQ-T08:** APP-TC-F-015-01 checks the backend part (the `error` field) and the notification text. The notification wording is specified in `requirements-frontend.md` section 4.1 and tested by the frontend test cases (AC-U-043 to AC-U-055). The notification step needs a failing frontend action, which the spec does not name.
- **OQ-T09:** APP-TC-F-004-01 checks the configuration file only. The start-up request made by the hosting platform cannot be run from this test plan.
- **OQ-T10:** Q-B01, Q-B04, Q-B05, Q-B06, and Q-B08 in `requirements-backend.md` do not change any expected result in this plan. Q-B05 (no automated test) means this plan is not yet backed by an automated check.

## Coverage

### AC to test case coverage

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| APP-AC-F-001 | APP-TC-F-001-01 | APP-BE-01, APP-BR-04 | n/a (backend) |
| APP-AC-F-002 | APP-TC-F-002-01 | APP-BE-02 | n/a (backend) |
| APP-AC-F-003 | APP-TC-F-003-01 | APP-BE-03, APP-BE-10, APP-BR-04 | n/a (backend) |
| APP-AC-F-004 | APP-TC-F-004-01 | APP-BE-04 | n/a (backend) |
| APP-AC-F-005 | APP-TC-F-005-01, APP-TC-F-005-02, APP-TC-F-005-03 | APP-BE-05, APP-BE-10 | n/a (backend) |
| APP-AC-F-006 | APP-TC-F-006-01, APP-TC-F-006-02 | APP-BE-06, APP-BR-02 | n/a (backend) |
| APP-AC-F-007 | APP-TC-F-007-01, APP-TC-F-007-02 | APP-BE-07, APP-BR-01 | n/a (backend) |
| APP-AC-F-008 | APP-TC-F-008-01 | APP-BE-08 | n/a (backend) |
| APP-AC-F-009 | APP-TC-F-009-01, APP-TC-F-009-02 | APP-BE-08 | n/a (backend) |
| APP-AC-F-010 | APP-TC-F-010-01 | APP-BE-09 | n/a (backend) |
| APP-AC-F-011 | APP-TC-F-011-01, APP-TC-F-011-02 | APP-BE-09 | n/a (backend) |
| APP-AC-F-012 | APP-TC-F-012-01, APP-TC-F-012-02 | APP-BE-10, APP-BR-03 | n/a (backend) |
| APP-AC-F-013 | APP-TC-F-013-01 | APP-BE-10, APP-BR-03 | n/a (backend) |
| APP-AC-F-014 | APP-TC-F-014-01 | APP-BE-11 | n/a (backend) |
| APP-AC-F-015 | APP-TC-F-015-01 | APP-BE-12 | SCR-APP-03 |

### Requirements with no test case

None. Every APP-BE requirement (APP-BE-01 to APP-BE-12) and every APP-BR business rule (APP-BR-01 to APP-BR-04) has at least one test case.

### Requirement to test case coverage

| Requirement | Test cases |
|---|---|
| APP-BE-01 | APP-TC-F-001-01 |
| APP-BE-02 | APP-TC-F-002-01 |
| APP-BE-03 | APP-TC-F-003-01 |
| APP-BE-04 | APP-TC-F-004-01 |
| APP-BE-05 | APP-TC-F-005-01, APP-TC-F-005-02, APP-TC-F-005-03 |
| APP-BE-06 | APP-TC-F-006-01, APP-TC-F-006-02 |
| APP-BE-07 | APP-TC-F-007-01, APP-TC-F-007-02 |
| APP-BE-08 | APP-TC-F-008-01, APP-TC-F-009-01, APP-TC-F-009-02 |
| APP-BE-09 | APP-TC-F-010-01, APP-TC-F-011-01, APP-TC-F-011-02 |
| APP-BE-10 | APP-TC-F-003-01, APP-TC-F-005-03, APP-TC-F-012-01, APP-TC-F-012-02, APP-TC-F-013-01 |
| APP-BE-11 | APP-TC-F-014-01 |
| APP-BE-12 | APP-TC-F-015-01 |
| APP-BR-01 | APP-TC-F-007-01, APP-TC-F-007-02 |
| APP-BR-02 | APP-TC-F-006-01, APP-TC-F-006-02 |
| APP-BR-03 | APP-TC-F-012-01, APP-TC-F-012-02, APP-TC-F-013-01 |
| APP-BR-04 | APP-TC-F-001-01, APP-TC-F-003-01 |
