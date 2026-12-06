# Auth (Google sign-in and sessions) - Backend – Test Cases

## Test plan summary

**Scope.** The backend API of the Auth area as built: the sign-in status endpoint, Google sign-in start and callback, identity checks, person creation and update at sign-in, administrator promotion, AI attribution at sign-in, startup seeding of the AI service identity, sessions, the current-user endpoint, sign-out, the three access guards, response headers, and the test-only sign-in route. Sign-in screen behaviour is in the frontend test cases, not here.

**Environment.** A local or staging API server with a PostgreSQL test database. Never run against production; the test-only route must never be enabled there.

**Test types.** All cases are functional (`type: functional`). Each case has a request line that gives the method and path from the requirements.

**Priority.** High for the main path of each scenario and for each security refusal. Medium for boundary values and extra negative cases.

**Test data.** Sample addresses are in the example.com or example.invalid domains. Secret values are written as `env:` names and are never written in this file.

## Test cases

Total: 89 test cases for 66 of 66 functional acceptance criteria.

### AUTH-TC-F-001-01 – Sign-in status reports configured when all settings are present

| Field | Value |
|---|---|
| AC | AUTH-AC-F-001 |
| Scenario | Sign-in reports that it is configured when all settings are present |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-01, AUTH-BE-02, AUTH-BR-10 |
| Blocked by | None |
| Request | GET /api/auth/status (no session cookie) |
| Preconditions | The Google client ID, the Google client secret and the session secret are all set and not blank. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| client_id | test-client-id |
| client_secret | env:TEST_GOOGLE_CLIENT_SECRET |
| session_secret | env:TEST_SESSION_SECRET |

**Steps**

1. Ask the sign-in status endpoint whether Google sign-in is available, without signing in.
2. Read the answer.
3. Search the whole answer for the client ID, the client secret and the session secret values from the test data.

**Expected result**

The answer says sign-in is configured. The message is "Sign in with your Google account." The answer includes the login start path /auth/google. None of the client ID, client secret or session secret values appear in the answer.

### AUTH-TC-F-002-01 – Sign-in status reports not configured when the client secret is blank spaces

| Field | Value |
|---|---|
| AC | AUTH-AC-F-002 |
| Scenario | Sign-in reports that it is not configured when one setting is blank |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-01, AUTH-BE-02, AUTH-BR-10 |
| Blocked by | None |
| Request | GET /api/auth/status |
| Preconditions | The Google client ID and the session secret are set and not blank. The Google client secret is set to spaces only. |

**Test data**

| Field | Value |
|---|---|
| client_id | test-client-id |
| client_secret |    (three spaces) |
| session_secret | env:TEST_SESSION_SECRET |

**Steps**

1. Ask the sign-in status endpoint whether Google sign-in is available.
2. Read the answer.

**Expected result**

The answer says sign-in is not configured. The message is "Google sign-in is not configured yet".

### AUTH-TC-F-002-02 – Sign-in status reports not configured when the client ID is blank spaces

| Field | Value |
|---|---|
| AC | AUTH-AC-F-002 |
| Scenario | Sign-in reports that it is not configured when one setting is blank |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-02, AUTH-BR-10 |
| Blocked by | None |
| Request | GET /api/auth/status |
| Preconditions | The Google client secret and the session secret are set and not blank. The Google client ID is set to spaces only. |

**Test data**

| Field | Value |
|---|---|
| client_id |    (three spaces) |
| client_secret | env:TEST_GOOGLE_CLIENT_SECRET |
| session_secret | env:TEST_SESSION_SECRET |

**Steps**

1. Ask the sign-in status endpoint whether Google sign-in is available.
2. Read the answer.

**Expected result**

The answer says sign-in is not configured. The message is "Google sign-in is not configured yet".

### AUTH-TC-F-003-01 – Sign-in status reports not configured when the session secret is missing

| Field | Value |
|---|---|
| AC | AUTH-AC-F-003 |
| Scenario | Sign-in reports not configured when the session secret is missing |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-02, AUTH-BE-24, AUTH-BR-10 |
| Blocked by | None |
| Request | GET /api/auth/status |
| Preconditions | The Google client ID and the Google client secret are set and not blank. The session secret is not set. |

**Test data**

| Field | Value |
|---|---|
| client_id | test-client-id |
| client_secret | env:TEST_GOOGLE_CLIENT_SECRET |
| session_secret | (not set) |

**Steps**

1. Ask the sign-in status endpoint whether Google sign-in is available.
2. Read the answer.
3. Search the answer for the client ID and client secret values.

**Expected result**

The answer says sign-in is not configured. No credential value appears in the answer.

### AUTH-TC-F-003-02 – Sign-in status reports not configured when the session secret is spaces only

| Field | Value |
|---|---|
| AC | AUTH-AC-F-003 |
| Scenario | Sign-in reports not configured when the session secret is missing |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-02, AUTH-BR-10 |
| Blocked by | None |
| Request | GET /api/auth/status |
| Preconditions | The Google client ID and the Google client secret are set and not blank. The session secret is set to spaces only. |

**Test data**

| Field | Value |
|---|---|
| client_id | test-client-id |
| client_secret | env:TEST_GOOGLE_CLIENT_SECRET |
| session_secret |    (three spaces) |

**Steps**

1. Ask the sign-in status endpoint whether Google sign-in is available.
2. Read the answer.

**Expected result**

The answer says sign-in is not configured.

### AUTH-TC-F-004-01 – Starting sign-in while not configured returns the visitor to the sign-in page

| Field | Value |
|---|---|
| AC | AUTH-AC-F-004 |
| Scenario | Starting sign-in while it is not configured returns the visitor to the sign-in page |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-03 |
| Blocked by | None |
| Request | GET /auth/google |
| Preconditions | Google sign-in is not configured: the Google client secret is not set. No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| client_id | test-client-id |
| client_secret | (not set) |
| session_secret | env:TEST_SESSION_SECRET |

**Steps**

1. Open the Google sign-in start address in a browser.
2. Note the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code not_configured. The sign-in page shows "Sign-in unavailable" (page text is checked against the frontend mockup). The browser is not sent to Google.

### AUTH-TC-F-004-02 – Callback while not configured returns the visitor to the sign-in page and the server keeps running

| Field | Value |
|---|---|
| AC | AUTH-AC-F-004 |
| Scenario | Starting sign-in while it is not configured returns the visitor to the sign-in page |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-03 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=test-state-001&code=test-code-001, then GET /api/auth/status |
| Preconditions | Google sign-in is not configured: the Google client ID is not set. The server is running. |

**Test data**

| Field | Value |
|---|---|
| client_id | (not set) |
| client_secret | env:TEST_GOOGLE_CLIENT_SECRET |
| session_secret | env:TEST_SESSION_SECRET |
| callback_state | test-state-001 |
| callback_code | test-code-001 |

**Steps**

1. Open the Google return address with the state and code from the test data.
2. Note the address the browser is sent to.
3. Ask the sign-in status endpoint whether Google sign-in is available.

**Expected result**

The browser is redirected to the sign-in page with the error code not_configured. The status endpoint still answers and says sign-in is not configured. The server did not stop.

### AUTH-TC-F-005-01 – Visitor is sent to Google with a fresh one-time sign-in attempt

| Field | Value |
|---|---|
| AC | AUTH-AC-F-005 |
| Scenario | Visitor is sent to Google with a fresh one-time sign-in attempt |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-04, AUTH-BE-05 |
| Blocked by | Q-10 |
| Request | GET /auth/google over HTTPS |
| Preconditions | Google sign-in is configured. The visitor opens the site over a secure connection (see open question Q-10 on how secure is detected behind a proxy). No one is signed in. |

**Test data**

| Field | Value |
|---|---|
| host | competitor-lens.example.com |
| scopes_expected | openid, email, profile |
| prompt_expected | select_account |
| pkce_method_expected | S256 |

**Steps**

1. Open the Google sign-in start address over a secure connection.
2. Note the address the browser is sent to.
3. Check the request to Google for the scopes, the account chooser setting and the PKCE method.
4. Check that the visitor's session now holds a one-time sign-in attempt.

**Expected result**

The browser is sent to Google's sign-in page. The request asks for the openid, email and profile scopes, so the basic profile and the email address. Google is asked to show the account chooser (prompt select_account). The request uses PKCE with method S256. A state value, a PKCE verifier and a nonce are stored for this visitor, and the session is regenerated at start.

### AUTH-TC-F-005-02 – Each sign-in start creates a new state and nonce

| Field | Value |
|---|---|
| AC | AUTH-AC-F-005 |
| Scenario | Visitor is sent to Google with a fresh one-time sign-in attempt |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-04 |
| Blocked by | Q-10 |
| Request | GET /auth/google (twice, in the same browser session, then in a new browser session) |
| Preconditions | Google sign-in is configured. The visitor opens the site over a secure connection. |

**Test data**

| Field | Value |
|---|---|
| host | competitor-lens.example.com |

**Steps**

1. Open the Google sign-in start address over a secure connection. Note the state and nonce sent to Google.
2. Open the Google sign-in start address again in the same browser. Note the state and nonce sent to Google.
3. Compare the two values.

**Expected result**

The state and the nonce are different on the second start from those of the first start. Each start sends a new random state.

### AUTH-TC-F-006-01 – Sign-in start is refused over an insecure connection

| Field | Value |
|---|---|
| AC | AUTH-AC-F-006 |
| Scenario | Sign-in start is refused over an insecure connection |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-05 |
| Blocked by | Q-10 |
| Request | GET /auth/google over plain HTTP |
| Preconditions | Google sign-in is configured. The visitor reaches the site without a secure connection (plain HTTP, as the server detects it, see Q-10). |

**Test data**

| Field | Value |
|---|---|
| scheme | http |
| host | competitor-lens.example.com |

**Steps**

1. Open the Google sign-in start address over plain HTTP.
2. Read the response.

**Expected result**

The browser is not sent to Google. The response is a plain-text 400 response with the message "Google sign-in requires HTTPS."

### AUTH-TC-F-007-01 – Return address is built from the site address the visitor used

| Field | Value |
|---|---|
| AC | AUTH-AC-F-007 |
| Scenario | Return address is built from the site address the visitor used |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-06 |
| Blocked by | None |
| Request | GET /auth/google with Host: competitor-lens.example.com |
| Preconditions | Google sign-in is configured. The visitor opens the site over a secure connection at the host below. |

**Test data**

| Field | Value |
|---|---|
| host | competitor-lens.example.com |
| expected_redirect_uri | https://competitor-lens.example.com/auth/google/callback |

**Steps**

1. Open the Google sign-in start address using the site address in the test data.
2. Check the return address (redirect URI) in the request sent to Google.

**Expected result**

The return address sent to Google is "https://competitor-lens.example.com/auth/google/callback".

### AUTH-TC-F-008-01 – Sign-in start is refused when the site address contains a character that is not allowed

| Field | Value |
|---|---|
| AC | AUTH-AC-F-008 |
| Scenario | Sign-in start is refused when the site address contains unexpected characters |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-06 |
| Blocked by | None |
| Request | GET /auth/google with Host: competitor_lens.example.com |
| Preconditions | Google sign-in is configured. The request carries a host name containing an underscore, which is not an allowed character. |

**Test data**

| Field | Value |
|---|---|
| host | competitor_lens.example.com |

**Steps**

1. Open the Google sign-in start address with the host from the test data.
2. Read the response.

**Expected result**

The sign-in does not start. The browser is not sent to Google. The response is an error. The requirements do not state the status code or body for this refusal (see the open questions in test-cases-backend.md).

### AUTH-TC-F-009-01 – Return within ten minutes of starting is accepted

| Field | Value |
|---|---|
| AC | AUTH-AC-F-009 |
| Scenario | Return within ten minutes of starting is accepted |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-07, AUTH-BE-08, AUTH-BR-08 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&code=test-code-valid-001 |
| Preconditions | A visitor started Google sign-in and the test clock has moved on so that 9 minutes and 59 seconds have passed since the start. The Google double returns a valid identity for the code. |

**Test data**

| Field | Value |
|---|---|
| elapsed_since_start | 9 minutes 59 seconds |
| callback_code | test-code-valid-001 |

**Steps**

1. Start Google sign-in in a browser and note the state value sent to Google.
2. Move the test clock forward to 9 minutes 59 seconds after the start.
3. Open the Google return address with the matching state and the valid code from the test data.
4. Check whether the code exchange with Google took place.

**Expected result**

The sign-in continues to identity checks: the code is exchanged with Google using the stored PKCE verifier and return address, and the visitor is not refused as invalid_state.

### AUTH-TC-F-010-01 – Return exactly ten minutes after starting is still accepted

| Field | Value |
|---|---|
| AC | AUTH-AC-F-010 |
| Scenario | Return exactly ten minutes after starting is still accepted |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-08, AUTH-BR-08 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&code=test-code-valid-001 |
| Preconditions | A visitor started Google sign-in and the test clock is exactly 10 minutes after the start. The Google double returns a valid identity for the code. |

**Test data**

| Field | Value |
|---|---|
| elapsed_since_start | 10 minutes 0 seconds |
| callback_code | test-code-valid-001 |

**Steps**

1. Start Google sign-in in a browser and note the state value sent to Google.
2. Move the test clock forward to exactly 10 minutes after the start.
3. Open the Google return address with the matching state and the valid code from the test data.

**Expected result**

The sign-in continues to identity checks: the code is exchanged with Google and the visitor is not refused as invalid_state.

### AUTH-TC-F-011-01 – Return after more than ten minutes is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-011 |
| Scenario | Return after more than ten minutes is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-07, AUTH-BE-08, AUTH-BR-08 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&code=test-code-valid-001 |
| Preconditions | A visitor started Google sign-in and the test clock is 10 minutes and 1 second after the start. The Google double is set up to return a valid identity, so that a call to it can be detected. |

**Test data**

| Field | Value |
|---|---|
| elapsed_since_start | 10 minutes 1 second |
| callback_code | test-code-valid-001 |

**Steps**

1. Start Google sign-in in a browser and note the state value sent to Google.
2. Move the test clock forward to 10 minutes and 1 second after the start.
3. Open the Google return address with the matching state and the valid code from the test data.
4. Read the address the browser is sent to.
5. Check whether a code exchange request was sent to Google.
6. Check the accounts table for any new or changed person.

**Expected result**

The browser is redirected to the sign-in page with the error code invalid_state. The page shows "Sign-in session expired". No code exchange request is sent to Google. No account is created or changed.

### AUTH-TC-F-012-01 – Return with a state that does not match the attempt is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-012 |
| Scenario | Return with a state that does not match the attempt is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-08 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=test-state-different-001&code=test-code-valid-001 |
| Preconditions | A visitor started Google sign-in in one browser tab and the state value from that start is known. |

**Test data**

| Field | Value |
|---|---|
| stored_state | <state from start> |
| returned_state | test-state-different-001 |
| callback_code | test-code-valid-001 |

**Steps**

1. Start Google sign-in in a browser tab.
2. Open the Google return address with a state value that differs from the stored one and the code from the test data.
3. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code invalid_state. The page shows "Sign-in session expired".

### AUTH-TC-F-013-01 – Return with no attempt in progress is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-013 |
| Scenario | Return with no attempt in progress is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-08 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=test-state-001&code=test-code-valid-001 with no prior start |
| Preconditions | The browser has no sign-in attempt stored: Google sign-in has not been started in this browser. |

**Test data**

| Field | Value |
|---|---|
| returned_state | test-state-001 |
| callback_code | test-code-valid-001 |

**Steps**

1. In a new browser with no earlier sign-in start, open the Google return address with the state and code from the test data.
2. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code invalid_state. The page shows "Sign-in session expired".

### AUTH-TC-F-014-01 – Reusing a return link a second time is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-014 |
| Scenario | Reusing a return link a second time is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-07, AUTH-BR-08 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&code=test-code-valid-001 (sent twice) |
| Preconditions | A visitor has started Google sign-in and completed a return from Google successfully in this browser. The Google double returns a valid identity for the code. |

**Test data**

| Field | Value |
|---|---|
| callback_code | test-code-valid-001 |

**Steps**

1. Complete a successful Google sign-in in a browser.
2. Open the same Google return address again in the same browser.
3. Read the address the browser is sent to.
4. Check whether a second code exchange request was sent to Google.

**Expected result**

The second return is redirected to the sign-in page with the error code invalid_state. The page shows "Sign-in session expired". No second code exchange request is sent to Google.

### AUTH-TC-F-015-01 – Google reports an error on return

| Field | Value |
|---|---|
| AC | AUTH-AC-F-015 |
| Scenario | Google reports an error or no code is returned |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-09 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&error=access_denied |
| Preconditions | A visitor started Google sign-in in this browser, so a valid state is stored. |

**Test data**

| Field | Value |
|---|---|
| returned_state | <state from start> |
| error_parameter | access_denied |

**Steps**

1. Start Google sign-in in a browser.
2. Open the Google return address with the matching state and the error value from the test data, and no code.
3. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code oauth_failed. The page shows "Google sign-in did not complete".

### AUTH-TC-F-015-02 – Return with no code is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-015 |
| Scenario | Google reports an error or no code is returned |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-09 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start> (no code, no error) |
| Preconditions | A visitor started Google sign-in in this browser, so a valid state is stored. |

**Test data**

| Field | Value |
|---|---|
| returned_state | <state from start> |
| code | (none) |

**Steps**

1. Start Google sign-in in a browser.
2. Open the Google return address with the matching state and no code.
3. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code oauth_failed. The page shows "Google sign-in did not complete".

### AUTH-TC-F-016-01 – Failed code exchange is reported as a failed sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-016 |
| Scenario | Failed code exchange is reported as a failed sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-10, AUTH-BE-20 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&code=test-code-no-id-token |
| Preconditions | A visitor started Google sign-in and returns with a valid state and a code. The Google double answers the code exchange with a response that has no identity token. |

**Test data**

| Field | Value |
|---|---|
| returned_state | <state from start> |
| callback_code | test-code-no-id-token |

**Steps**

1. Start Google sign-in in a browser.
2. Open the Google return address with the matching state and the code from the test data.
3. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code oauth_failed. The page shows "Google sign-in did not complete".

### AUTH-TC-F-017-01 – Google account with an unverified email is refused and no account is created

| Field | Value |
|---|---|
| AC | AUTH-AC-F-017 |
| Scenario | Google account with an unverified email is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-11, AUTH-BR-01 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A Google account exists whose email is not verified by Google. No person record exists for this email. The Google double returns this identity. |

**Test data**

| Field | Value |
|---|---|
| sub | google-sub-unverified-001 |
| email | unverified.person@example.com |
| email_verified | false |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the unverified account from the test data.
3. Read the address the browser is sent to.
4. Search the accounts table for the email from the test data.

**Expected result**

The browser is redirected to the sign-in page with the error code oauth_failed. The page shows "Google sign-in did not complete". No account is created for unverified.person@example.com.

### AUTH-TC-F-018-01 – Identity issued for a different sign-in attempt is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-018 |
| Scenario | Identity issued for a different sign-in attempt is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-11 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A visitor started Google sign-in and holds a stored nonce from that start. The Google double returns an identity whose nonce is different from the stored nonce. |

**Test data**

| Field | Value |
|---|---|
| returned_nonce | test-nonce-other-001 |

**Steps**

1. Start Google sign-in in a browser.
2. Complete the return with an identity whose nonce is the value from the test data.
3. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code oauth_failed. The page shows "Google sign-in did not complete".

### AUTH-TC-F-019-01 – Identity issued for another application is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-019 |
| Scenario | Identity issued for another application is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-11 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | Google sign-in is configured with the client ID in the test data. The Google double returns an identity token whose audience is a different application. |

**Test data**

| Field | Value |
|---|---|
| configured_client_id | test-client-id |
| token_audience | other-client-id.example.invalid |

**Steps**

1. Start Google sign-in in a browser.
2. Complete the return with an identity token whose audience is the value from the test data.
3. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code oauth_failed. The page shows "Google sign-in did not complete".

### AUTH-TC-F-020-01 – The AI service address cannot sign in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-020 |
| Scenario | The AI service address cannot sign in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-12, AUTH-BR-04 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | The AI service identity address is configured as ai-service@example.invalid. A person record count is taken before the test. |

**Test data**

| Field | Value |
|---|---|
| service_email | ai-service@example.invalid |
| sub | google-sub-service-001 |

**Steps**

1. Count the person records in the accounts table.
2. Start Google sign-in in a browser.
3. Complete Google sign-in with the Google account from the test data.
4. Read the address the browser is sent to.
5. Count the person records again.

**Expected result**

The browser is redirected to the sign-in page with the error code service_account. The page shows "Service accounts cannot sign in". The person record count is unchanged and no person record for the service address is created or changed.

### AUTH-TC-F-021-01 – Service address is matched regardless of capital letters

| Field | Value |
|---|---|
| AC | AUTH-AC-F-021 |
| Scenario | The service address is matched regardless of capital letters |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-12, AUTH-BR-05 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | The AI service identity address is configured in lower case as ai-service@example.invalid. |

**Test data**

| Field | Value |
|---|---|
| service_email_configured | ai-service@example.invalid |
| google_email | AI-Service@Example.invalid |
| sub | google-sub-service-002 |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the Google account whose email is the google_email value from the test data.
3. Read the address the browser is sent to.
4. Search the accounts table for the service address in any letter case.

**Expected result**

The browser is redirected to the sign-in page with the error code service_account. The page shows "Service accounts cannot sign in". No person record is created for this address.

### AUTH-TC-F-022-01 – A stored service identity cannot sign in through its Google account

| Field | Value |
|---|---|
| AC | AUTH-AC-F-022 |
| Scenario | A stored service identity cannot sign in through its Google account |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-13, AUTH-BR-04 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A stored service identity row (is_service_account true) is linked to the Google subject in the test data. |

**Test data**

| Field | Value |
|---|---|
| sub | google-sub-stored-svc-001 |
| stored_email | svc-linked@example.invalid |
| stored_is_service_account | true |
| stored_role | service |

**Steps**

1. Make sure the stored service identity row exists with the values in the test data.
2. Start Google sign-in in a browser.
3. Complete Google sign-in with the Google account whose subject is the sub value from the test data.
4. Read the address the browser is sent to.
5. Check the stored service identity row.

**Expected result**

The browser is redirected to the sign-in page with the error code service_account. The page shows "Service accounts cannot sign in". The stored service identity row is unchanged.

### AUTH-TC-F-022-02 – A stored row with the service role cannot sign in even without the service flag

| Field | Value |
|---|---|
| AC | AUTH-AC-F-022 |
| Scenario | A stored service identity cannot sign in through its Google account |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-13 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A stored row linked to the Google subject in the test data has the role service but the service flag is false. |

**Test data**

| Field | Value |
|---|---|
| sub | google-sub-stored-svc-002 |
| stored_email | svc-role-only@example.invalid |
| stored_is_service_account | false |
| stored_role | service |

**Steps**

1. Make sure the stored row exists with the values in the test data.
2. Start Google sign-in in a browser.
3. Complete Google sign-in with the Google account whose subject is the sub value from the test data.
4. Read the address the browser is sent to.

**Expected result**

The browser is redirected to the sign-in page with the error code service_account. The page shows "Service accounts cannot sign in".

### AUTH-TC-F-023-01 – Email that already belongs to another person blocks sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-023 |
| Scenario | Email that already belongs to another person blocks sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-14 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code for the subject of person B |
| Preconditions | Stored person A has the Google subject google-sub-a-001 and the email sam@example.com. Stored person B has the Google subject google-sub-b-001 and the email pat@example.com. |

**Test data**

| Field | Value |
|---|---|
| person_a_sub | google-sub-a-001 |
| person_a_email | sam@example.com |
| person_b_sub | google-sub-b-001 |
| person_b_email | pat@example.com |
| returned_email_for_b | sam@example.com |

**Steps**

1. Record the display name, email, role, status and last login time of persons A and B.
2. Start Google sign-in in a browser.
3. Complete Google sign-in with the Google account whose subject is person B's subject, now returning the email from the test data.
4. Read the address the browser is sent to.
5. Check the details of persons A and B.

**Expected result**

The browser is redirected to the sign-in page with the error code email_conflict. The page shows "Email already linked". The details of person A and person B are unchanged.

### AUTH-TC-F-024-01 – First-time sign-in creates a pending person

| Field | Value |
|---|---|
| AC | AUTH-AC-F-024 |
| Scenario | First-time sign-in creates a pending person |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-15, AUTH-BE-16, AUTH-BR-02 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code, then GET /api/auth/me |
| Preconditions | No person record exists for new.person@example.com. The Google double returns a verified identity for this account. |

**Test data**

| Field | Value |
|---|---|
| email | new.person@example.com |
| sub | google-sub-new-001 |
| email_verified | true |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Search the accounts table for the email from the test data.
4. Ask the current-user endpoint who is signed in.

**Expected result**

A person record is created with the email new.person@example.com, the role user and the status pending, and the Google subject is stored. The current-user answer says "Your account is awaiting administrator approval." and the person cannot use the workspace.

### AUTH-TC-F-025-01 – Email is stored in lower case

| Field | Value |
|---|---|
| AC | AUTH-AC-F-025 |
| Scenario | Email is stored in lower case |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-15, AUTH-BR-05 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | No person record exists for this email. The Google double returns a verified identity with the mixed-case email. |

**Test data**

| Field | Value |
|---|---|
| google_email | Sam.Lee@Example.com |
| sub | google-sub-case-001 |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored email address of the new person.

**Expected result**

The stored email address is "sam.lee@example.com".

### AUTH-TC-F-026-01 – Missing display name falls back to the email address

| Field | Value |
|---|---|
| AC | AUTH-AC-F-026 |
| Scenario | Missing display name falls back to the email address |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-15 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | No person record exists for this email. The Google double returns a verified identity with no display name. |

**Test data**

| Field | Value |
|---|---|
| google_email | casey@example.com |
| google_name | (none) |
| sub | google-sub-noname-001 |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored display name of the new person.

**Expected result**

The stored display name is "casey@example.com".

### AUTH-TC-F-027-01 – Returning person has name, picture and last sign-in time refreshed

| Field | Value |
|---|---|
| AC | AUTH-AC-F-027 |
| Scenario | Returning person has name, picture and last sign-in time refreshed |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-15 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | An approved person exists with the email sam.lee@example.com, the display name "Sam", no picture and an earlier last login time. The Google profile now shows the name and picture below. |

**Test data**

| Field | Value |
|---|---|
| email | sam.lee@example.com |
| stored_display_name | Sam |
| stored_picture | (none) |
| google_name | Sam Lee |
| google_picture | https://example.invalid/pictures/sam-lee.png |

**Steps**

1. Record the approved person's last login time.
2. Start Google sign-in in a browser.
3. Complete Google sign-in with the account from the test data.
4. Read the stored display name, picture, last login time and status of the person.

**Expected result**

The stored display name is "Sam Lee". The stored picture is https://example.invalid/pictures/sam-lee.png. The last login time is the time of this sign-in. The status is still "approved".

### AUTH-TC-F-028-01 – Pending person on the administrator list is promoted at sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-028 |
| Scenario | Pending person on the administrator list is promoted at sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-17, AUTH-BR-03 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code, then GET /api/auth/me |
| Preconditions | ADMIN_EMAILS contains Admin.User@Example.com. A pending person exists with the email admin.user@example.com. |

**Test data**

| Field | Value |
|---|---|
| ADMIN_EMAILS | Admin.User@Example.com |
| person_email | admin.user@example.com |
| person_status_before | pending |
| person_role_before | user |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored role and status of the person.
4. Ask the current-user endpoint who is signed in.

**Expected result**

The stored role is "admin" and the stored status is "approved". The current-user answer says "Your account is approved." and the person can use the workspace.

### AUTH-TC-F-029-01 – Similar but different address is not promoted

| Field | Value |
|---|---|
| AC | AUTH-AC-F-029 |
| Scenario | Similar but different address is not promoted |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-17, AUTH-BR-03 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | ADMIN_EMAILS contains admin@example.com. No person record exists for admin@example.com.au. |

**Test data**

| Field | Value |
|---|---|
| ADMIN_EMAILS | admin@example.com |
| person_email | admin@example.com.au |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored role and status of the person.

**Expected result**

The stored role is "user" and the stored status is "pending".

### AUTH-TC-F-029-02 – Exact address on the administrator list is promoted

| Field | Value |
|---|---|
| AC | AUTH-AC-F-029 |
| Scenario | Similar but different address is not promoted |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-17, AUTH-BR-03 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | ADMIN_EMAILS contains admin@example.com. No person record exists for admin@example.com. |

**Test data**

| Field | Value |
|---|---|
| ADMIN_EMAILS | admin@example.com |
| person_email | admin@example.com |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored role and status of the person.

**Expected result**

The stored role is "admin" and the stored status is "approved".

### AUTH-TC-F-030-01 – Approved non-admin keeps their role and status at sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-030 |
| Scenario | Approved non-admin keeps their role and status at sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-17 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | An approved person exists with the email approved.user@example.com and the role user. The email is not on ADMIN_EMAILS. |

**Test data**

| Field | Value |
|---|---|
| ADMIN_EMAILS | admin@example.com |
| person_email | approved.user@example.com |
| person_role_before | user |
| person_status_before | approved |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored role and status of the person.

**Expected result**

The stored role is still "user" and the stored status is still "approved".

### AUTH-TC-F-031-01 – Blocked person on the administrator list is approved at their next sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-031 |
| Scenario | Blocked person on the administrator list is approved at their next sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-17, AUTH-BR-03 |
| Blocked by | Q-03 |
| Request | GET /auth/google/callback with a valid state and code, then GET /api/auth/me |
| Preconditions | ADMIN_EMAILS contains blocked.admin@example.com. A blocked person exists with that email. |

**Test data**

| Field | Value |
|---|---|
| ADMIN_EMAILS | blocked.admin@example.com |
| person_email | blocked.admin@example.com |
| person_status_before | blocked |
| person_role_before | user |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored role and status of the person.
4. Ask the current-user endpoint who is signed in.

**Expected result**

The stored role is "admin" and the stored status is "approved". The current-user answer says "Your account is approved."

### AUTH-TC-F-031-02 – Blocked person who is not on the administrator list stays blocked at sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-031 |
| Scenario | Blocked person on the administrator list is approved at their next sign-in |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-17, AUTH-BR-06 |
| Blocked by | Q-08 |
| Request | GET /auth/google/callback with a valid state and code, then GET /api/auth/me |
| Preconditions | A blocked person exists with the email blocked.user@example.com. The email is not on ADMIN_EMAILS. |

**Test data**

| Field | Value |
|---|---|
| ADMIN_EMAILS | admin@example.com |
| person_email | blocked.user@example.com |
| person_status_before | blocked |
| person_role_before | user |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the stored role and status of the person.
4. Ask the current-user endpoint who is signed in.

**Expected result**

The stored role is still "user" and the stored status is still "blocked". The current-user answer says "Your account is blocked. Contact your administrator." and the person cannot use the workspace.

### AUTH-TC-F-032-01 – First sign-in gives the person an active attribution to the AI service identity

| Field | Value |
|---|---|
| AC | AUTH-AC-F-032 |
| Scenario | First sign-in gives the person an active attribution to the AI service identity |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-18, AUTH-BR-11 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A person exists with the email attribution.new@example.com and has no AI actor mapping. The AI service identity is configured as ai-service@example.invalid. |

**Test data**

| Field | Value |
|---|---|
| person_email | attribution.new@example.com |
| service_identity | ai-service@example.invalid |
| expected_assignment_source | system:google_login |

**Steps**

1. Count the AI actor mapping rows for the person.
2. Start Google sign-in in a browser.
3. Complete Google sign-in with the account from the test data.
4. List the AI actor mapping rows for the person.

**Expected result**

Exactly one active mapping row links the person to the AI service identity. Its assignment source is "system:google_login".

### AUTH-TC-F-033-01 – Later sign-ins do not add another attribution while one is active

| Field | Value |
|---|---|
| AC | AUTH-AC-F-033 |
| Scenario | Later sign-ins do not add another attribution while one is active |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-18, AUTH-BR-11 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A person exists with the email attribution.repeat@example.com and already has one active AI actor mapping to the AI service identity. |

**Test data**

| Field | Value |
|---|---|
| person_email | attribution.repeat@example.com |

**Steps**

1. Count the AI actor mapping rows for the person.
2. Complete Google sign-in again with the account from the test data.
3. Count the AI actor mapping rows for the person again.

**Expected result**

The number of AI actor mapping rows for the person is unchanged.

### AUTH-TC-F-033-02 – Sign-in adds an active attribution when the person has only inactive ones

| Field | Value |
|---|---|
| AC | AUTH-AC-F-033 |
| Scenario | Later sign-ins do not add another attribution while one is active |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-18, AUTH-BR-11 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A person exists with the email attribution.inactive@example.com. Their only AI actor mapping row is inactive and points to an older AI address. |

**Test data**

| Field | Value |
|---|---|
| person_email | attribution.inactive@example.com |
| service_identity | ai-service@example.invalid |

**Steps**

1. Complete Google sign-in with the account from the test data.
2. List the AI actor mapping rows for the person.

**Expected result**

A new active mapping row to the AI service identity is added with the assignment source "system:google_login". The earlier inactive row is kept.

### AUTH-TC-F-034-01 – Startup moves an old active attribution to the AI service identity without deleting it

| Field | Value |
|---|---|
| AC | AUTH-AC-F-034 |
| Scenario | Startup moves an old active attribution to the AI service identity without deleting it |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-34, AUTH-BR-11 |
| Blocked by | None |
| Request | Server start (startup step) |
| Preconditions | A human person exists with the email startup.person@example.com and has one active AI actor mapping to the older address old-ai@example.invalid. The AI service identity is configured as ai-service@example.invalid. |

**Test data**

| Field | Value |
|---|---|
| person_email | startup.person@example.com |
| old_ai_address | old-ai@example.invalid |
| service_identity | ai-service@example.invalid |

**Steps**

1. Count the AI actor mapping rows for the person.
2. Start the server.
3. List the AI actor mapping rows for the person.

**Expected result**

The mapping to old-ai@example.invalid is marked inactive. That row is still in the history. A new active mapping to ai-service@example.invalid is added for the same person. The number of rows is one more than before.

### AUTH-TC-F-034-02 – A second startup does not add another attribution

| Field | Value |
|---|---|
| AC | AUTH-AC-F-034 |
| Scenario | Startup moves an old active attribution to the AI service identity without deleting it |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-34 |
| Blocked by | None |
| Request | Server start (second time) |
| Preconditions | AUTH-TC-F-034-01 has been run. The person has one active mapping to ai-service@example.invalid. |

**Test data**

| Field | Value |
|---|---|
| person_email | startup.person@example.com |

**Steps**

1. Count the AI actor mapping rows for the person.
2. Restart the server.
3. Count the AI actor mapping rows for the person again.

**Expected result**

The number of AI actor mapping rows is unchanged, and exactly one of them is active.

### AUTH-TC-F-035-01 – Startup creates the AI service identity when it is missing

| Field | Value |
|---|---|
| AC | AUTH-AC-F-035 |
| Scenario | Startup creates the AI service identity when it is missing |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-33 |
| Blocked by | None |
| Request | Server start |
| Preconditions | No account exists for the AI service identity address ai-service@example.invalid. |

**Test data**

| Field | Value |
|---|---|
| service_identity | ai-service@example.invalid |

**Steps**

1. Confirm that no account exists for the service identity address.
2. Start the server.
3. Read the account for the service identity address.

**Expected result**

An account is created with the name "AI Service", the role "service", the status "approved", and the service flag set to true.

### AUTH-TC-F-036-01 – Repeated startups do not duplicate the AI service identity

| Field | Value |
|---|---|
| AC | AUTH-AC-F-036 |
| Scenario | Repeated startups do not duplicate the AI service identity |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-33 |
| Blocked by | None |
| Request | Server start (again) |
| Preconditions | The AI service identity account already exists for ai-service@example.invalid. |

**Test data**

| Field | Value |
|---|---|
| service_identity | ai-service@example.invalid |

**Steps**

1. Start the server again.
2. Count the accounts with the AI service identity address, in any letter case.

**Expected result**

There is still exactly one account for the AI service identity address.

### AUTH-TC-F-036-02 – Startup corrects an existing service identity account to the standard values

| Field | Value |
|---|---|
| AC | AUTH-AC-F-036 |
| Scenario | Repeated startups do not duplicate the AI service identity |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-33 |
| Blocked by | None |
| Request | Server start |
| Preconditions | An account exists for ai-service@example.invalid with the name "Old Name", the role user and the status pending. |

**Test data**

| Field | Value |
|---|---|
| service_identity | ai-service@example.invalid |
| stored_name | Old Name |
| stored_role | user |
| stored_status | pending |

**Steps**

1. Start the server.
2. Read the account for the service identity address.

**Expected result**

The account has the name "AI Service", the role "service", the status "approved" and the service flag set to true. There is still only one account for the address.

### AUTH-TC-F-037-01 – Startup refuses when the AI service address belongs to a human account

| Field | Value |
|---|---|
| AC | AUTH-AC-F-037 |
| Scenario | Startup refuses when the AI service address belongs to a person |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-33 |
| Blocked by | None |
| Request | Server start |
| Preconditions | A human account exists with the email ai-service@example.invalid, with the role user and the status approved. |

**Test data**

| Field | Value |
|---|---|
| service_identity | ai-service@example.invalid |
| human_role_before | user |
| human_status_before | approved |

**Steps**

1. Start the server.
2. Read the message the server reports and the reason it stopped.
3. Read the human account for the address.

**Expected result**

Startup stops with the message "AI service email conflicts with a human account. Configure a dedicated service email." The human account is not converted: its role is still "user", its status is still "approved" and it is not a service identity.

### AUTH-TC-F-038-01 – Successful sign-in starts a session and sends the person to the workspace address

| Field | Value |
|---|---|
| AC | AUTH-AC-F-038 |
| Scenario | Successful sign-in starts a session and sends the person to the workspace address |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-19, AUTH-BE-21, AUTH-BE-22 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A person with a verified identity completes Google sign-in. The person is approved so the workspace is reachable. |

**Test data**

| Field | Value |
|---|---|
| email | workspace.person@example.com |
| sub | google-sub-workspace-001 |
| expected_redirect | / |

**Steps**

1. Start Google sign-in in a browser.
2. Complete Google sign-in with the account from the test data.
3. Read the address the browser is sent to.
4. Check the session record in the database for this browser.

**Expected result**

The browser is redirected to "/" (the workspace address). The session belongs only to that person: its data holds the person's internal user ID and no other person's ID. The session is kept in the database.

### AUTH-TC-F-038-02 – Session cookie has the required attributes after sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-038 |
| Scenario | Successful sign-in starts a session and sends the person to the workspace address |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-22 |
| Blocked by | None |
| Request | GET /auth/google/callback with a valid state and code |
| Preconditions | A person completes Google sign-in successfully. |

**Test data**

| Field | Value |
|---|---|
| email | workspace.person@example.com |
| sub | google-sub-workspace-001 |

**Steps**

1. Complete Google sign-in in a browser.
2. Read the session cookie set in the response.

**Expected result**

The session cookie name starts with the __Host- prefix. It is HTTP-only, Secure, SameSite=Lax, path "/", and has no domain attribute.

### AUTH-TC-F-039-01 – Session is still valid six days and twenty-three hours after sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-039 |
| Scenario | Session is still valid six days and twenty-three hours after sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-23, AUTH-BR-09 |
| Blocked by | None |
| Request | POST /api/__test/auth/session (to start), then GET /api/auth/me |
| Preconditions | The server runs in the test environment. An approved test identity approved@example.invalid exists. A session was started for it at time T0 through the test sign-in route. The test clock can be moved. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |
| elapsed_since_sign_in | 6 days 23 hours |

**Steps**

1. Start a session for the approved test identity through the test sign-in route.
2. Move the test clock forward 6 days and 23 hours.
3. Ask the current-user endpoint who is signed in.

**Expected result**

The current-user answer shows the approved test identity as signed in (user is not null), and canAccess is true because the status is approved.

### AUTH-TC-F-040-01 – Session has ended seven days after sign-in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-040 |
| Scenario | Session has ended seven days after sign-in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-21, AUTH-BE-23, AUTH-BR-09 |
| Blocked by | None |
| Request | POST /api/__test/auth/session (to start), then GET /api/auth/me |
| Preconditions | The server runs in the test environment. An approved test identity approved@example.invalid exists. A session was started for it at time T0 through the test sign-in route. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |
| elapsed_since_sign_in | 7 days 0 seconds |

**Steps**

1. Start a session for the approved test identity through the test sign-in route.
2. Move the test clock forward exactly 7 days.
3. Ask the current-user endpoint who is signed in.

**Expected result**

The current-user answer shows no one as signed in (user is null).

### AUTH-TC-F-040-02 – Session is ended one second after seven days

| Field | Value |
|---|---|
| AC | AUTH-AC-F-040 |
| Scenario | Session has ended seven days after sign-in |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BR-09, AUTH-BE-23 |
| Blocked by | None |
| Request | POST /api/__test/auth/session (to start), then GET /api/auth/me |
| Preconditions | As AUTH-TC-F-040-01, with the approved test identity signed in at time T0. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |
| elapsed_since_sign_in | 7 days 1 second |

**Steps**

1. Start a session for the approved test identity through the test sign-in route.
2. Move the test clock forward 7 days and 1 second.
3. Ask the current-user endpoint who is signed in.

**Expected result**

The current-user answer shows no one as signed in (user is null).

### AUTH-TC-F-041-01 – Session with no person behind it is treated as not signed in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-041 |
| Scenario | Session with no person behind it is treated as not signed in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-21, AUTH-BE-26 |
| Blocked by | None |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | A session exists for a person record. That person record is then removed from the database. |

**Test data**

| Field | Value |
|---|---|
| test_email | removed.person@example.invalid |

**Steps**

1. Sign a person in so that a session refers to their record.
2. Remove the person record from the database.
3. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The current-user answer shows no one as signed in (user is null). The request does not fail with a server error.

### AUTH-TC-F-042-01 – Session that refers to the AI service identity is treated as not signed in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-042 |
| Scenario | Session that refers to the AI service identity is treated as not signed in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-26, AUTH-BR-05, AUTH-BR-04 |
| Blocked by | Q-04 |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | A session refers to the stored AI service identity account, whose service flag is true. |

**Test data**

| Field | Value |
|---|---|
| service_identity | ai-service@example.invalid |
| stored_is_service_account | true |

**Steps**

1. Create a session that refers to the AI service identity account.
2. Ask the current-user endpoint who is signed in, with that browser.

**Expected result**

The current-user answer shows no one as signed in (user is null).

### AUTH-TC-F-042-02 – Session is not signed in when the stored email matches the AI service address

| Field | Value |
|---|---|
| AC | AUTH-AC-F-042 |
| Scenario | Session that refers to the AI service identity is treated as not signed in |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-26, AUTH-BR-05 |
| Blocked by | Q-04 |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | A stored person row has the email ai-service@example.invalid, the service flag false and the role user. A session refers to that row. |

**Test data**

| Field | Value |
|---|---|
| service_identity | ai-service@example.invalid |
| stored_is_service_account | false |
| stored_role | user |

**Steps**

1. Create a session that refers to the stored row.
2. Ask the current-user endpoint who is signed in, with that browser.

**Expected result**

The current-user answer shows no one as signed in (user is null).

### AUTH-TC-F-043-01 – Without a session secret no session is remembered

| Field | Value |
|---|---|
| AC | AUTH-AC-F-043 |
| Scenario | Without a session secret no session is remembered |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-24 |
| Blocked by | None |
| Request | GET /api/auth/me with the existing session cookie |
| Preconditions | An approved person is signed in in a browser, so the browser holds a session cookie. The session secret is then removed from the configuration. |

**Test data**

| Field | Value |
|---|---|
| email | approved.user@example.com |
| session_secret | (removed) |

**Steps**

1. Sign in an approved person in a browser.
2. Remove the session secret and restart the server with the remaining settings.
3. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The current-user answer shows no one as signed in (user is null).

### AUTH-TC-F-044-01 – Anonymous visitor is told to sign in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-044 |
| Scenario | Anonymous visitor is told to sign in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-25, AUTH-BR-06 |
| Blocked by | None |
| Request | GET /api/auth/me (no session cookie) |
| Preconditions | No one is signed in: the browser sends no session cookie. |

**Test data**

None.

**Steps**

1. Ask the current-user endpoint who is signed in, without any session.

**Expected result**

No person is returned (user is null). canAccess is false. The message is "Sign in to continue."

### AUTH-TC-F-045-01 – Pending person cannot use the workspace

| Field | Value |
|---|---|
| AC | AUTH-AC-F-045 |
| Scenario | Pending person cannot use the workspace |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-25, AUTH-BR-06 |
| Blocked by | None |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | A pending person is signed in: email new.person@example.com, status pending. |

**Test data**

| Field | Value |
|---|---|
| email | new.person@example.com |
| status | pending |

**Steps**

1. Ask the current-user endpoint who is signed in, as the pending person.

**Expected result**

The profile of the pending person is returned. canAccess is false. The message is "Your account is awaiting administrator approval."

### AUTH-TC-F-046-01 – Blocked person cannot use the workspace

| Field | Value |
|---|---|
| AC | AUTH-AC-F-046 |
| Scenario | Blocked person cannot use the workspace |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-25, AUTH-BR-06 |
| Blocked by | None |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | A blocked person is signed in: email blocked.user@example.com, status blocked. |

**Test data**

| Field | Value |
|---|---|
| email | blocked.user@example.com |
| status | blocked |

**Steps**

1. Ask the current-user endpoint who is signed in, as the blocked person.

**Expected result**

The profile of the blocked person is returned. canAccess is false. The message is "Your account is blocked. Contact your administrator."

### AUTH-TC-F-047-01 – Approved person can use the workspace

| Field | Value |
|---|---|
| AC | AUTH-AC-F-047 |
| Scenario | Approved person can use the workspace |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-25, AUTH-BR-06 |
| Blocked by | None |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | An approved person is signed in: email approved.user@example.com, status approved. |

**Test data**

| Field | Value |
|---|---|
| email | approved.user@example.com |
| status | approved |

**Steps**

1. Ask the current-user endpoint who is signed in, as the approved person.

**Expected result**

The profile of the approved person is returned. canAccess is true. The message is "Your account is approved."

### AUTH-TC-F-048-01 – Administrator status change takes effect on the next request

| Field | Value |
|---|---|
| AC | AUTH-AC-F-048 |
| Scenario | Administrator status change takes effect on the next request |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-26, AUTH-BR-06 |
| Blocked by | None |
| Request | GET /api/auth/me with the session cookie, after the status change |
| Preconditions | An approved person is signed in. An administrator then changes that person's status to blocked in the database (the administrator action itself is outside this area). |

**Test data**

| Field | Value |
|---|---|
| email | approved.user@example.com |
| status_before | approved |
| status_after | blocked |

**Steps**

1. Sign in an approved person in a browser.
2. Change the person's status to blocked.
3. Ask the current-user endpoint who is signed in, with the same browser, as the person's next request.

**Expected result**

The request is judged with the status blocked: canAccess is false and the message is "Your account is blocked. Contact your administrator."

### AUTH-TC-F-048-02 – Blocked status takes effect at the next guarded request

| Field | Value |
|---|---|
| AC | AUTH-AC-F-048 |
| Scenario | Administrator status change takes effect on the next request |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-26, AUTH-BE-28 |
| Blocked by | None |
| Request | A protected route that uses the approved guard, with the session cookie |
| Preconditions | As AUTH-TC-F-048-01, after the status is changed to blocked. A protected route that uses the approved guard is available (see open question O-1). |

**Test data**

| Field | Value |
|---|---|
| status_after | blocked |

**Steps**

1. Sign in an approved person in a browser.
2. Change the person's status to blocked.
3. Make a request to a protected route with the same browser.

**Expected result**

The request is refused with status 403 and the body "blocked".

### AUTH-TC-F-049-01 – Request that needs sign-in is refused for a visitor who is not signed in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-049 |
| Scenario | Request that needs sign-in is refused for a visitor who is not signed in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-27 |
| Blocked by | None |
| Request | A protected route that uses the signed-in guard, with no session cookie |
| Preconditions | No one is signed in: the browser sends no session cookie. A protected route that uses the signed-in guard is available (see open question O-1). |

**Test data**

None.

**Steps**

1. Make a request to a protected route without signing in.

**Expected result**

The request is refused with status 401 and the response says "Sign in required."

### AUTH-TC-F-050-01 – Request that needs approval is refused for a pending person

| Field | Value |
|---|---|
| AC | AUTH-AC-F-050 |
| Scenario | Request that needs approval is refused for a pending person |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-28, AUTH-BR-06 |
| Blocked by | None |
| Request | A protected route that uses the approved guard, with the session cookie |
| Preconditions | A pending person is signed in: email new.person@example.com, status pending. A protected route that uses the approved guard is available (see open question O-1). |

**Test data**

| Field | Value |
|---|---|
| email | new.person@example.com |
| status | pending |

**Steps**

1. Make a request to a protected route as the pending person.

**Expected result**

The request is refused with status 403 and the response body is "pending".

### AUTH-TC-F-051-01 – Request that needs approval is refused for a blocked person

| Field | Value |
|---|---|
| AC | AUTH-AC-F-051 |
| Scenario | Request that needs approval is refused for a blocked person |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-28, AUTH-BR-06 |
| Blocked by | None |
| Request | A protected route that uses the approved guard, with the session cookie |
| Preconditions | A blocked person is signed in: email blocked.user@example.com, status blocked. A protected route that uses the approved guard is available (see open question O-1). |

**Test data**

| Field | Value |
|---|---|
| email | blocked.user@example.com |
| status | blocked |

**Steps**

1. Make a request to a protected route as the blocked person.

**Expected result**

The request is refused with status 403 and the response body is "blocked".

### AUTH-TC-F-052-01 – Approved person who is not an administrator is refused an administrator request

| Field | Value |
|---|---|
| AC | AUTH-AC-F-052 |
| Scenario | Approved person who is not an administrator is refused an administrator request |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-29, AUTH-BR-07 |
| Blocked by | None |
| Request | A protected route that uses the administrator guard, with the session cookie |
| Preconditions | An approved person with the role user is signed in. A protected route that uses the administrator guard is available (see open question O-1). |

**Test data**

| Field | Value |
|---|---|
| email | approved.user@example.com |
| role | user |
| status | approved |

**Steps**

1. Make a request to an administrator route as the approved non-admin person.

**Expected result**

The request is refused with status 403 and the response says "Administrator access required."

### AUTH-TC-F-052-02 – Approval is checked before administrator status

| Field | Value |
|---|---|
| AC | AUTH-AC-F-052 |
| Scenario | Approved person who is not an administrator is refused an administrator request |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-28, AUTH-BE-29 |
| Blocked by | None |
| Request | A protected route that uses the approved guard and then the administrator guard, with the session cookie |
| Preconditions | A signed-in person with the role admin and the status pending. A protected route that uses the approved guard and then the administrator guard is available (see open question O-1). |

**Test data**

| Field | Value |
|---|---|
| role | admin |
| status | pending |

**Steps**

1. Make a request to the administrator route as the pending administrator.

**Expected result**

The request is refused with status 403 and the response body is "pending". The response does not say "Administrator access required."

### AUTH-TC-F-053-01 – Approved administrator is allowed through an administrator request

| Field | Value |
|---|---|
| AC | AUTH-AC-F-053 |
| Scenario | Approved administrator is allowed through an administrator request |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-29, AUTH-BR-07 |
| Blocked by | None |
| Request | A protected route that uses the administrator guard, with the session cookie |
| Preconditions | An approved person with the role admin is signed in. A protected route that uses the administrator guard is available (see open question O-1). |

**Test data**

| Field | Value |
|---|---|
| role | admin |
| status | approved |

**Steps**

1. Make a request to an administrator route as the approved administrator.

**Expected result**

The guard lets the request through: the route's own response is returned, and the guard does not refuse it.

### AUTH-TC-F-054-01 – Signed-in person signs out

| Field | Value |
|---|---|
| AC | AUTH-AC-F-054 |
| Scenario | Signed-in person signs out |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-31, AUTH-BE-30 |
| Blocked by | None |
| Request | POST /api/auth/logout with Origin: https://competitor-lens.example.com and the session cookie |
| Preconditions | A person is signed in in a browser. The sign-out request comes from the same site as the browser's origin. |

**Test data**

| Field | Value |
|---|---|
| origin | https://competitor-lens.example.com |

**Steps**

1. Sign in a person in a browser.
2. Sign out from the same site.
3. Read the sign-out answer.
4. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The sign-out answer is { success: true }. The browser's session cookie is cleared with the same attributes as the sign-in cookie. The current-user answer shows no one as signed in (user is null).

### AUTH-TC-F-055-01 – Session record is kept and marked as expired on sign-out

| Field | Value |
|---|---|
| AC | AUTH-AC-F-055 |
| Scenario | Session record is kept and marked as expired on sign-out |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-31, AUTH-BE-21 |
| Blocked by | Q-01 |
| Request | POST /api/auth/logout with the session cookie |
| Preconditions | A person is signed in and the session row exists in the sessions table. |

**Test data**

| Field | Value |
|---|---|
| origin | https://competitor-lens.example.com |

**Steps**

1. Note the session row for the browser in the sessions table.
2. Sign out from the same site.
3. Read the session row again.

**Expected result**

The session row is still in the database. Its expiry time is set to the Unix epoch (1970-01-01 00:00:00 UTC), which marks it as expired.

### AUTH-TC-F-056-01 – Sign-out without an active session still reports success

| Field | Value |
|---|---|
| AC | AUTH-AC-F-056 |
| Scenario | Sign-out without an active session still reports success |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-31 |
| Blocked by | None |
| Request | POST /api/auth/logout with no session cookie |
| Preconditions | No one is signed in in this browser: no session cookie is sent. |

**Test data**

| Field | Value |
|---|---|
| origin | https://competitor-lens.example.com |

**Steps**

1. Sign out from the same site in a browser that is not signed in.
2. Read the sign-out answer.

**Expected result**

The sign-out answer is { success: true }.

### AUTH-TC-F-057-01 – Sign-out from another site is refused and the person stays signed in

| Field | Value |
|---|---|
| AC | AUTH-AC-F-057 |
| Scenario | Sign-out from another site is refused and the person stays signed in |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-30, AUTH-BR-12 |
| Blocked by | None |
| Request | POST /api/auth/logout with Origin: https://evil.example.invalid and the session cookie |
| Preconditions | A person is signed in in a browser. |

**Test data**

| Field | Value |
|---|---|
| origin | https://evil.example.invalid |
| site_origin | https://competitor-lens.example.com |

**Steps**

1. Sign in a person in a browser.
2. Send a sign-out request whose origin is the different site in the test data.
3. Read the answer.
4. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The request is refused with status 403 and the response says "Cross-site request refused". The current-user answer still shows the person as signed in.

### AUTH-TC-F-057-02 – Sign-out with a cross-site fetch marker and no origin is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-057 |
| Scenario | Sign-out from another site is refused and the person stays signed in |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-30, AUTH-BR-12 |
| Blocked by | None |
| Request | POST /api/auth/logout with Sec-Fetch-Site: cross-site and no Origin header, and the session cookie |
| Preconditions | A person is signed in in a browser. The request carries no Origin header. |

**Test data**

| Field | Value |
|---|---|
| fetch_site | cross-site |

**Steps**

1. Send a sign-out request with the cross-site fetch marker from the test data and no origin.
2. Read the answer.
3. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The request is refused with status 403 and the response says "Cross-site request refused". The person is still signed in.

### AUTH-TC-F-058-01 – Sign-out from the same site is accepted

| Field | Value |
|---|---|
| AC | AUTH-AC-F-058 |
| Scenario | Sign-out from the same site is accepted |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-30, AUTH-BR-12 |
| Blocked by | None |
| Request | POST /api/auth/logout with Origin: https://competitor-lens.example.com and the session cookie |
| Preconditions | A person is signed in in a browser. |

**Test data**

| Field | Value |
|---|---|
| origin | https://competitor-lens.example.com |
| site_origin | https://competitor-lens.example.com |

**Steps**

1. Sign in a person in a browser.
2. Send a sign-out request whose origin is the same as the site origin in the test data.
3. Read the answer.

**Expected result**

The sign-out answer is { success: true }.

### AUTH-TC-F-058-02 – Sign-out with neither origin nor fetch marker is accepted

| Field | Value |
|---|---|
| AC | AUTH-AC-F-058 |
| Scenario | Sign-out from the same site is accepted |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-30 |
| Blocked by | None |
| Request | POST /api/auth/logout with no Origin and no Sec-Fetch-Site header, and the session cookie |
| Preconditions | A person is signed in in a browser. The request carries neither an Origin header nor a fetch-site header. |

**Test data**

None.

**Steps**

1. Send a sign-out request with neither header.
2. Read the answer.

**Expected result**

The sign-out answer is { success: true }.

### AUTH-TC-F-059-01 – Failed sign-in is logged by stage without the Google code or tokens

| Field | Value |
|---|---|
| AC | AUTH-AC-F-059 |
| Scenario | Failed sign-in is logged by stage without the Google code or tokens |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-20 |
| Blocked by | None |
| Request | GET /auth/google/callback?state=<state from start>&code=test-code-secret-value-059 |
| Preconditions | A visitor's Google sign-in fails at the identity check: the Google double returns an identity that is refused. The server log is readable. |

**Test data**

| Field | Value |
|---|---|
| callback_code | test-code-secret-value-059 |
| query_text | state=<state from start>&code=test-code-secret-value-059 |

**Steps**

1. Note the current end of the server log.
2. Start Google sign-in in a browser.
3. Complete the return with the code from the test data, so that the identity check fails.
4. Read the new lines in the server log.

**Expected result**

The log entry says that sign-in was refused or failed and names the stage (the identity check). The log does not contain the Google code test-code-secret-value-059, any token value, or the query text of the return address.

### AUTH-TC-F-060-01 – Sign-in availability answer is marked as not to be stored

| Field | Value |
|---|---|
| AC | AUTH-AC-F-060 |
| Scenario | Sign-in answers are marked as not to be stored |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-32 |
| Blocked by | None |
| Request | GET /api/auth/status |
| Preconditions | No one is signed in. |

**Test data**

None.

**Steps**

1. Ask the sign-in status endpoint whether Google sign-in is available.
2. Read the response headers.

**Expected result**

The response carries the header Cache-Control: no-store.

### AUTH-TC-F-060-02 – Current-user answer is marked as not to be stored

| Field | Value |
|---|---|
| AC | AUTH-AC-F-060 |
| Scenario | Sign-in answers are marked as not to be stored |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-32 |
| Blocked by | None |
| Request | GET /api/auth/me with the session cookie |
| Preconditions | A person is signed in. |

**Test data**

None.

**Steps**

1. Ask the current-user endpoint who is signed in.
2. Read the response headers.

**Expected result**

The response carries the header Cache-Control: no-store.

### AUTH-TC-F-061-01 – Start page does not pass the address of the page the visitor came from

| Field | Value |
|---|---|
| AC | AUTH-AC-F-061 |
| Scenario | Start and return pages do not pass the address of the page they came from |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-32 |
| Blocked by | None |
| Request | GET /auth/google |
| Preconditions | Google sign-in is configured. The visitor opens the site over a secure connection. |

**Test data**

None.

**Steps**

1. Open the Google sign-in start address.
2. Read the response headers.

**Expected result**

The response carries the header Referrer-Policy: no-referrer.

### AUTH-TC-F-061-02 – Return page does not pass the address of the page the visitor came from

| Field | Value |
|---|---|
| AC | AUTH-AC-F-061 |
| Scenario | Start and return pages do not pass the address of the page they came from |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-32 |
| Blocked by | None |
| Request | GET /auth/google/callback with a state and code |
| Preconditions | A visitor has started Google sign-in in this browser. |

**Test data**

None.

**Steps**

1. Open the Google return address with a state and code.
2. Read the response headers.

**Expected result**

The response carries the header Referrer-Policy: no-referrer.

### AUTH-TC-F-062-01 – Test sign-in is not available outside the test environment

| Field | Value |
|---|---|
| AC | AUTH-AC-F-062 |
| Scenario | Test sign-in is not available outside the test environment |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the test secret header |
| Preconditions | The server is not running in the test environment (the environment is not test). A test secret value is set. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |

**Steps**

1. Send a test sign-in request for the approved test identity with the correct test secret.
2. Read the response.
3. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The test sign-in route is not mounted, so no test sign-in is offered and no session is created. The response is a not-found response (the route does not exist). The current-user answer shows no one as signed in.

### AUTH-TC-F-062-02 – Test sign-in is not available when the test secret is empty

| Field | Value |
|---|---|
| AC | AUTH-AC-F-062 |
| Scenario | Test sign-in is not available outside the test environment |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35 |
| Blocked by | None |
| Request | POST /api/__test/auth/session |
| Preconditions | The server runs in the test environment, but the test secret is empty. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| test_secret | (empty) |

**Steps**

1. Send a test sign-in request for the approved test identity.
2. Read the response.

**Expected result**

The test sign-in route is not mounted: no test sign-in is offered and no session is created. The response is a not-found response.

### AUTH-TC-F-063-01 – Test sign-in with the wrong test secret is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-063 |
| Scenario | Test sign-in with the wrong test secret is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the wrong test secret header |
| Preconditions | The server runs in the test environment with the test secret set. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| wrong_test_secret | test-wrong-secret-001 |

**Steps**

1. Send a test sign-in request for the approved test identity with the wrong secret from the test data.
2. Read the response.

**Expected result**

The request is refused and the response says "Test authorization failed." No session is created.

### AUTH-TC-F-064-01 – Test sign-in needs a test address on the example.invalid domain

| Field | Value |
|---|---|
| AC | AUTH-AC-F-064 |
| Scenario | Test sign-in needs a test address on the example.invalid domain |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the correct test secret and the test email |
| Preconditions | The server runs in the test environment with the correct test secret. |

**Test data**

| Field | Value |
|---|---|
| test_email | tester@example.com |
| test_secret | env:TEST_AUTH_SECRET |

**Steps**

1. Send a test sign-in request with the address from the test data and the correct secret.
2. Read the response.

**Expected result**

The request is refused and the response says "A seeded example.invalid test email is required." No session is created.

### AUTH-TC-F-065-01 – Test sign-in for a pending test identity is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-065 |
| Scenario | Test sign-in for a pending test identity is refused |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35, AUTH-BR-06 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the correct test secret and the test email |
| Preconditions | The server runs in the test environment. A pending test identity with the address pending@example.invalid exists. |

**Test data**

| Field | Value |
|---|---|
| test_email | pending@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |

**Steps**

1. Send a test sign-in request with the address from the test data and the correct secret.
2. Read the response.

**Expected result**

The request is refused and the response says "Approved test user not found." No session is created.

### AUTH-TC-F-065-02 – Test sign-in for a blocked test identity is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-065 |
| Scenario | Test sign-in for a pending test identity is refused |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the correct test secret and the test email |
| Preconditions | The server runs in the test environment. A blocked test identity with the address blocked@example.invalid exists. |

**Test data**

| Field | Value |
|---|---|
| test_email | blocked@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |

**Steps**

1. Send a test sign-in request with the address from the test data and the correct secret.
2. Read the response.

**Expected result**

The request is refused and the response says "Approved test user not found." No session is created.

### AUTH-TC-F-065-03 – Test sign-in for an approved service identity is refused

| Field | Value |
|---|---|
| AC | AUTH-AC-F-065 |
| Scenario | Test sign-in for a pending test identity is refused |
| Type | Functional |
| Priority | Medium |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35, AUTH-BE-26 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the correct test secret and the test email |
| Preconditions | The server runs in the test environment. An approved test row with the address service.test@example.invalid exists and has the service flag true. |

**Test data**

| Field | Value |
|---|---|
| test_email | service.test@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |

**Steps**

1. Send a test sign-in request with the address from the test data and the correct secret.
2. Read the response.

**Expected result**

The request is refused. No session is created. The requirements do not state the exact response text for this refusal (see open question O-5).

### AUTH-TC-F-066-01 – Test sign-in for an approved test identity starts a session

| Field | Value |
|---|---|
| AC | AUTH-AC-F-066 |
| Scenario | Test sign-in for an approved test identity starts a session |
| Type | Functional |
| Priority | High |
| Screen | N/A (backend) |
| Requirements | AUTH-BE-35, AUTH-BE-19 |
| Blocked by | None |
| Request | POST /api/__test/auth/session with the correct test secret and the test email, then GET /api/auth/me |
| Preconditions | The server runs in the test environment. An approved test identity with the address approved@example.invalid exists. |

**Test data**

| Field | Value |
|---|---|
| test_email | approved@example.invalid |
| test_secret | env:TEST_AUTH_SECRET |

**Steps**

1. Send a test sign-in request with the address from the test data and the correct secret.
2. Read the response.
3. Ask the current-user endpoint who is signed in, with the same browser.

**Expected result**

The sign-in is reported as created: the status is 201 and the body is { success: true }. The session belongs to the approved test identity, so the current-user answer shows that identity.

## Open questions

Open questions in this plan:

- **O-1 (route for guard cases):** AUTH-TC-F-048-02 and AUTH-TC-F-049-01 to AUTH-TC-F-053-01 need a protected API route for each guard (signed in, approved, administrator). This area does not name any route that uses the guards (assumption A-05). The test owner must name one route per guard before these cases run. This affects the request only, not the expected results.
- **O-2 (refusal for an invalid site address):** AUTH-BE-06 says the host is "rejected with an error". It does not give the status code or the body. AUTH-TC-F-008-01 checks only that the browser is not sent to Google and that an error response is returned. Confirm the status and body.
- **O-3 (not-mounted test route):** AUTH-BE-35 says the test route is "not mounted" outside the test environment. It does not give the status code. AUTH-TC-F-062-01 and AUTH-TC-F-062-02 expect a not-found response. Confirm the status code.
- **O-4 (sign-in page text):** Several expected results quote page text (for example "Sign-in session expired", "Google sign-in did not complete", "Email already linked", "Service accounts cannot sign in"). The backend sets the redirect error code. The page wording is shown by the sign-in page and is checked in the frontend test cases. The backend cases check the error code and quote the wording from the acceptance criteria.
- **O-5 (test route, approved service identity):** AUTH-TC-F-065-03 expects a refusal. The requirements do not give the response text for this refusal. Confirm the text, or keep the check to "refused, no session created".
- **Test environment (not an open question, a set-up rule):** Google's token exchange and identity check are replaced by a test double. A controllable clock is used for the 10-minute attempt limit and the 7-day session limit. The AI service identity address is set explicitly in each run (ai-service@example.invalid in these cases) so the built-in default (Q-02) does not affect any expected result. Secrets are read from environment variables named with the env: prefix. The variable names are placeholders for the team's own names.

Requirement open questions that make an expected result uncertain (from the requirements file):

- Q-01: AUTH-TC-F-055-01
- Q-03: AUTH-TC-F-031-01
- Q-04: AUTH-TC-F-042-01, AUTH-TC-F-042-02
- Q-08: AUTH-TC-F-031-02
- Q-10: AUTH-TC-F-005-01, AUTH-TC-F-005-02, AUTH-TC-F-006-01

## Coverage

Requirement IDs with no test case: None. Every requirement ID is covered by at least one test case.

Acceptance criteria covered: 66 of 66. Gherkin scenarios found in the Functional AC section: 66.

| AC ID | Scenario | Test case IDs | Requirement IDs |
|---|---|---|---|
| AUTH-AC-F-001 | Sign-in reports that it is configured when all settings are present | AUTH-TC-F-001-01 | AUTH-BE-01, AUTH-BE-02 |
| AUTH-AC-F-002 | Sign-in reports that it is not configured when one setting is blank | AUTH-TC-F-002-01, AUTH-TC-F-002-02 | AUTH-BE-02, AUTH-BR-10 |
| AUTH-AC-F-003 | Sign-in reports not configured when the session secret is missing | AUTH-TC-F-003-01, AUTH-TC-F-003-02 | AUTH-BE-02, AUTH-BE-24, AUTH-BR-10 |
| AUTH-AC-F-004 | Starting sign-in while it is not configured returns the visitor to the sign-in page | AUTH-TC-F-004-01, AUTH-TC-F-004-02 | AUTH-BE-03 |
| AUTH-AC-F-005 | Visitor is sent to Google with a fresh one-time sign-in attempt | AUTH-TC-F-005-01, AUTH-TC-F-005-02 | AUTH-BE-04 |
| AUTH-AC-F-006 | Sign-in start is refused over an insecure connection | AUTH-TC-F-006-01 | AUTH-BE-05 |
| AUTH-AC-F-007 | Return address is built from the site address the visitor used | AUTH-TC-F-007-01 | AUTH-BE-06 |
| AUTH-AC-F-008 | Sign-in start is refused when the site address contains unexpected characters | AUTH-TC-F-008-01 | AUTH-BE-06 |
| AUTH-AC-F-009 | Return within ten minutes of starting is accepted | AUTH-TC-F-009-01 | AUTH-BE-07, AUTH-BE-08, AUTH-BR-08 |
| AUTH-AC-F-010 | Return exactly ten minutes after starting is still accepted | AUTH-TC-F-010-01 | AUTH-BE-08, AUTH-BR-08 |
| AUTH-AC-F-011 | Return after more than ten minutes is refused | AUTH-TC-F-011-01 | AUTH-BE-08, AUTH-BR-08 |
| AUTH-AC-F-012 | Return with a state that does not match the attempt is refused | AUTH-TC-F-012-01 | AUTH-BE-08 |
| AUTH-AC-F-013 | Return with no attempt in progress is refused | AUTH-TC-F-013-01 | AUTH-BE-08 |
| AUTH-AC-F-014 | Reusing a return link a second time is refused | AUTH-TC-F-014-01 | AUTH-BE-07, AUTH-BR-08 |
| AUTH-AC-F-015 | Google reports an error or no code is returned | AUTH-TC-F-015-01, AUTH-TC-F-015-02 | AUTH-BE-09 |
| AUTH-AC-F-016 | Failed code exchange is reported as a failed sign-in | AUTH-TC-F-016-01 | AUTH-BE-10, AUTH-BE-20 |
| AUTH-AC-F-017 | Google account with an unverified email is refused | AUTH-TC-F-017-01 | AUTH-BE-11, AUTH-BR-01 |
| AUTH-AC-F-018 | Identity issued for a different sign-in attempt is refused | AUTH-TC-F-018-01 | AUTH-BE-11 |
| AUTH-AC-F-019 | Identity issued for another application is refused | AUTH-TC-F-019-01 | AUTH-BE-11 |
| AUTH-AC-F-020 | The AI service address cannot sign in | AUTH-TC-F-020-01 | AUTH-BE-12, AUTH-BR-04 |
| AUTH-AC-F-021 | The service address is matched regardless of capital letters | AUTH-TC-F-021-01 | AUTH-BE-12, AUTH-BR-05 |
| AUTH-AC-F-022 | A stored service identity cannot sign in through its Google account | AUTH-TC-F-022-01, AUTH-TC-F-022-02 | AUTH-BE-13, AUTH-BR-04 |
| AUTH-AC-F-023 | Email that already belongs to another person blocks sign-in | AUTH-TC-F-023-01 | AUTH-BE-14 |
| AUTH-AC-F-024 | First-time sign-in creates a pending person | AUTH-TC-F-024-01 | AUTH-BE-15, AUTH-BE-16, AUTH-BR-02 |
| AUTH-AC-F-025 | Email is stored in lower case | AUTH-TC-F-025-01 | AUTH-BE-15, AUTH-BR-05 |
| AUTH-AC-F-026 | Missing display name falls back to the email address | AUTH-TC-F-026-01 | AUTH-BE-15 |
| AUTH-AC-F-027 | Returning person has name, picture and last sign-in time refreshed | AUTH-TC-F-027-01 | AUTH-BE-15 |
| AUTH-AC-F-028 | Pending person on the administrator list is promoted at sign-in | AUTH-TC-F-028-01 | AUTH-BE-17, AUTH-BR-03 |
| AUTH-AC-F-029 | Similar but different address is not promoted | AUTH-TC-F-029-01, AUTH-TC-F-029-02 | AUTH-BE-17, AUTH-BR-03 |
| AUTH-AC-F-030 | Approved non-admin keeps their role and status at sign-in | AUTH-TC-F-030-01 | AUTH-BE-17 |
| AUTH-AC-F-031 | Blocked person on the administrator list is approved at their next sign-in | AUTH-TC-F-031-01, AUTH-TC-F-031-02 | AUTH-BE-17, AUTH-BR-03 |
| AUTH-AC-F-032 | First sign-in gives the person an active attribution to the AI service identity | AUTH-TC-F-032-01 | AUTH-BE-18, AUTH-BR-11 |
| AUTH-AC-F-033 | Later sign-ins do not add another attribution while one is active | AUTH-TC-F-033-01, AUTH-TC-F-033-02 | AUTH-BE-18, AUTH-BR-11 |
| AUTH-AC-F-034 | Startup moves an old active attribution to the AI service identity without deleting it | AUTH-TC-F-034-01, AUTH-TC-F-034-02 | AUTH-BE-34, AUTH-BR-11 |
| AUTH-AC-F-035 | Startup creates the AI service identity when it is missing | AUTH-TC-F-035-01 | AUTH-BE-33 |
| AUTH-AC-F-036 | Repeated startups do not duplicate the AI service identity | AUTH-TC-F-036-01, AUTH-TC-F-036-02 | AUTH-BE-33 |
| AUTH-AC-F-037 | Startup refuses when the AI service address belongs to a person | AUTH-TC-F-037-01 | AUTH-BE-33 |
| AUTH-AC-F-038 | Successful sign-in starts a session and sends the person to the workspace address | AUTH-TC-F-038-01, AUTH-TC-F-038-02 | AUTH-BE-19, AUTH-BE-21, AUTH-BE-22 |
| AUTH-AC-F-039 | Session is still valid six days and twenty-three hours after sign-in | AUTH-TC-F-039-01 | AUTH-BE-23, AUTH-BR-09 |
| AUTH-AC-F-040 | Session has ended seven days after sign-in | AUTH-TC-F-040-01, AUTH-TC-F-040-02 | AUTH-BE-21, AUTH-BE-23, AUTH-BR-09 |
| AUTH-AC-F-041 | Session with no person behind it is treated as not signed in | AUTH-TC-F-041-01 | AUTH-BE-26 |
| AUTH-AC-F-042 | Session that refers to the AI service identity is treated as not signed in | AUTH-TC-F-042-01, AUTH-TC-F-042-02 | AUTH-BE-26, AUTH-BR-05 |
| AUTH-AC-F-043 | Without a session secret no session is remembered | AUTH-TC-F-043-01 | AUTH-BE-24 |
| AUTH-AC-F-044 | Anonymous visitor is told to sign in | AUTH-TC-F-044-01 | AUTH-BE-25, AUTH-BR-06 |
| AUTH-AC-F-045 | Pending person cannot use the workspace | AUTH-TC-F-045-01 | AUTH-BE-25, AUTH-BR-06 |
| AUTH-AC-F-046 | Blocked person cannot use the workspace | AUTH-TC-F-046-01 | AUTH-BE-25, AUTH-BR-06 |
| AUTH-AC-F-047 | Approved person can use the workspace | AUTH-TC-F-047-01 | AUTH-BE-25, AUTH-BR-06 |
| AUTH-AC-F-048 | Administrator status change takes effect on the next request | AUTH-TC-F-048-01, AUTH-TC-F-048-02 | AUTH-BE-26, AUTH-BR-06 |
| AUTH-AC-F-049 | Request that needs sign-in is refused for a visitor who is not signed in | AUTH-TC-F-049-01 | AUTH-BE-27 |
| AUTH-AC-F-050 | Request that needs approval is refused for a pending person | AUTH-TC-F-050-01 | AUTH-BE-28, AUTH-BR-06 |
| AUTH-AC-F-051 | Request that needs approval is refused for a blocked person | AUTH-TC-F-051-01 | AUTH-BE-28, AUTH-BR-06 |
| AUTH-AC-F-052 | Approved person who is not an administrator is refused an administrator request | AUTH-TC-F-052-01, AUTH-TC-F-052-02 | AUTH-BE-29, AUTH-BR-07 |
| AUTH-AC-F-053 | Approved administrator is allowed through an administrator request | AUTH-TC-F-053-01 | AUTH-BE-29, AUTH-BR-07 |
| AUTH-AC-F-054 | Signed-in person signs out | AUTH-TC-F-054-01 | AUTH-BE-31 |
| AUTH-AC-F-055 | Session record is kept and marked as expired on sign-out | AUTH-TC-F-055-01 | AUTH-BE-31 |
| AUTH-AC-F-056 | Sign-out without an active session still reports success | AUTH-TC-F-056-01 | AUTH-BE-31 |
| AUTH-AC-F-057 | Sign-out from another site is refused and the person stays signed in | AUTH-TC-F-057-01, AUTH-TC-F-057-02 | AUTH-BE-30, AUTH-BR-12 |
| AUTH-AC-F-058 | Sign-out from the same site is accepted | AUTH-TC-F-058-01, AUTH-TC-F-058-02 | AUTH-BE-30, AUTH-BR-12 |
| AUTH-AC-F-059 | Failed sign-in is logged by stage without the Google code or tokens | AUTH-TC-F-059-01 | AUTH-BE-20 |
| AUTH-AC-F-060 | Sign-in answers are marked as not to be stored | AUTH-TC-F-060-01, AUTH-TC-F-060-02 | AUTH-BE-32 |
| AUTH-AC-F-061 | Start and return pages do not pass the address of the page they came from | AUTH-TC-F-061-01, AUTH-TC-F-061-02 | AUTH-BE-32 |
| AUTH-AC-F-062 | Test sign-in is not available outside the test environment | AUTH-TC-F-062-01, AUTH-TC-F-062-02 | AUTH-BE-35 |
| AUTH-AC-F-063 | Test sign-in with the wrong test secret is refused | AUTH-TC-F-063-01 | AUTH-BE-35 |
| AUTH-AC-F-064 | Test sign-in needs a test address on the example.invalid domain | AUTH-TC-F-064-01 | AUTH-BE-35 |
| AUTH-AC-F-065 | Test sign-in for a pending test identity is refused | AUTH-TC-F-065-01, AUTH-TC-F-065-02, AUTH-TC-F-065-03 | AUTH-BE-35, AUTH-BR-06 |
| AUTH-AC-F-066 | Test sign-in for an approved test identity starts a session | AUTH-TC-F-066-01 | AUTH-BE-35 |
