# Competitor Lens – Comparison (Backend) – Test Cases

## Test plan summary

Scope: the backend routes and background pipeline of the comparison area, as built. Source criteria: `acceptance-criteria-backend.md` (Section A, Functional AC). Source requirements: `requirements-backend.md`. Test case IDs are `CMP-TC-F-nnn-nn`, derived from the AC ID.

Environment: a local or staging API server with a clean test database. The mock AI provider is used for every run (`AI_PROVIDER=mock`), as the ACs allow, so no AI or web-search service is called. Test types: functional only (no UI test cases in this file; the frontend criteria are in `acceptance-criteria-frontend.md`).

Test data approach: named users are seeded in the test database (Sam, approved user; Priya, administrator; Lee, pending or blocked; Maya, approved with no history). Sessions come from environment variables named in the test data; no password or cookie value is written in this file. Time-based cases (the 24-hour window, the 4 minute 40 second limit, the ten-minute sweep) need seeded creation times or a test clock (see TDQ-03). Fixtures that force a stage error, an unreadable site, or a name lookup result are described in TDQ-04.

Counts: 81 test cases (81 functional, 0 UI). ACs covered: 58 of 58.

## Test cases

### CMP-TC-F-001-01 – Approved user submits a website address and the analysis starts

| Field | Value |
|---|---|
| AC | CMP-AC-F-001 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-01, CMP-BE-05, CMP-BE-07, CMP-BE-08, CMP-BR-04, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use (no AI or web-search calls). Sam is approved (role user) with no comparisons in the last 24 hours. Default competitor count is 2 and maximum is 5 (set in administrator settings). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | url |
| input_value | https://notion.so |
| competitor_count | not sent |

**Steps**
1. Sign in as Sam, or send the session cookie from the test data.
2. Send the request in the request field, without a competitor count.
3. Note the new comparison number in the response.
4. Read the comparison with GET /comparisons/{comparisonId} as soon as the response arrives.

**Expected result**

- Sam receives a new comparison number and the response returns before the background run completes. The comparison is running at progress step 0, its stored address is https://notion.so/, and its competitor count used is 2.

### CMP-TC-F-002-01 – Approved user submits a description and the analysis starts

| Field | Value |
|---|---|
| AC | CMP-AC-F-002 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-02, CMP-BE-04, CMP-BE-07, CMP-BR-03 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved (role user) and has an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"text","inputValue":"<120-character text from test data>"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | text |
| input_value | one space, then 118 letters a, then one space (120 characters in total) |

**Steps**
1. Sign in as Sam.
2. Send the request with the 120-character text from the test data.
3. Note the new comparison number in the response.
4. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- Sam receives a new comparison number. The stored description is the 118 letters with no leading or trailing space. The comparison is running at progress step 0.

### CMP-TC-F-003-01 – Pending user is refused and nothing is recorded

| Field | Value |
|---|---|
| AC | CMP-AC-F-003 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-24, CMP-BE-25 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Lee's access status is pending. Lee has no comparisons. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Lee |
| session | env:TEST_LEE_SESSION_COOKIE |
| access_state | pending |
| input_value | https://notion.so |

**Steps**
1. Sign in as Lee.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Lee.
4. Check that no background run has started for Lee.

**Expected result**

- The submission is refused with the message "pending". No comparison is recorded for Lee. No analysis starts.

### CMP-TC-F-003-02 – Blocked user is refused and nothing is recorded

| Field | Value |
|---|---|
| AC | CMP-AC-F-003 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-24, CMP-BE-25 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Lee's access status is blocked. Lee has no comparisons. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Lee |
| session | env:TEST_LEE_SESSION_COOKIE |
| access_state | blocked |
| input_value | https://notion.so |

**Steps**
1. Sign in as Lee.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Lee.
4. Check that no background run has started for Lee.

**Expected result**

- The submission is refused with the message "blocked". No comparison is recorded for Lee. No analysis starts.

### CMP-TC-F-004-01 – Visitor who is not signed in is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-24, CMP-BE-25 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The visitor has no session. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, sent without a session cookie |

**Test data**

| Field | Value |
|---|---|
| user | visitor (not signed in) |
| input_value | https://notion.so |

**Steps**
1. Send the request without signing in.
2. Check the data store for any new comparison.

**Expected result**

- The submission is refused with the message "Sign in required.". No comparison is recorded.

### CMP-TC-F-005-01 – Address with an unsupported scheme is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"ftp://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | url |
| input_value | ftp://notion.so |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Enter a valid public http(s) URL.". No comparison is recorded.

### CMP-TC-F-005-02 – Text without a web address form is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-005 |
| Type | Functional |
| Priority | Medium |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"notion"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | url |
| input_value | notion |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Enter a valid public http(s) URL.". No comparison is recorded.

### CMP-TC-F-005-03 – Address containing a username and password is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-005 |
| Type | Functional |
| Priority | Medium |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. The credentials are dummy values taken from the AC example. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://sam:secret@notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | url |
| input_value | https://sam:secret@notion.so |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Enter a valid public http(s) URL.". No comparison is recorded.

### CMP-TC-F-006-01 – Host name without a dot is refused as local

| Field | Value |
|---|---|
| AC | CMP-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://intranet"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://intranet |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Local and internal addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-006-02 – localhost with a port is refused as local

| Field | Value |
|---|---|
| AC | CMP-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://localhost:3000"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://localhost:3000 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Local and internal addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-006-03 – Host name ending in .internal is refused as local

| Field | Value |
|---|---|
| AC | CMP-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://billing.corp.internal"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://billing.corp.internal |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Local and internal addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-006-04 – Host name ending in .local is refused as local

| Field | Value |
|---|---|
| AC | CMP-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://printer.local"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://printer.local |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Local and internal addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-007-01 – Private IP address 10.0.0.5 over http is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"http://10.0.0.5"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | http://10.0.0.5 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Private and internal IP addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-007-02 – Loopback address 127.0.0.1 is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://127.0.0.1"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://127.0.0.1 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Private and internal IP addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-007-03 – Private IP address 192.168.1.20 is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://192.168.1.20"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://192.168.1.20 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Private and internal IP addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-007-04 – Link-local address 169.254.10.10 is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://169.254.10.10"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://169.254.10.10 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Private and internal IP addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-008-01 – Public IP address is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-008 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://8.8.8.8"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://8.8.8.8 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- Sam receives a new comparison number. The stored address is https://8.8.8.8/.

### CMP-TC-F-009-01 – Name that resolves to a private address is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-009 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. In the test environment, the name vendor.example.com resolves to 192.168.1.20 (name lookup stubbed). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://vendor.example.com"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://vendor.example.com |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Private and internal IP addresses are not allowed.". No comparison is recorded.

### CMP-TC-F-010-01 – Name that cannot be resolved is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-010 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. In the test environment, the name no-such-site.example.com fails to resolve (lookup stubbed). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://no-such-site.example.com"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://no-such-site.example.com |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "The public website host could not be resolved.". No comparison is recorded.

### CMP-TC-F-011-01 – Description of 19 characters is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-011 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-04, CMP-BE-25, CMP-BR-03 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"text","inputValue":"<19 characters from test data>"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | text |
| input_value | 19 letter a characters |

**Steps**
1. Sign in as Sam.
2. Send the request with the 19-character text from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Description must be between 20 and 5000 characters.". No comparison is recorded.

### CMP-TC-F-012-01 – Description of exactly 20 characters is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-04, CMP-BR-03 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"text","inputValue":"<20 characters from test data>"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | text |
| input_value | 20 letter a characters |

**Steps**
1. Sign in as Sam.
2. Send the request with the 20-character text from the test data.
3. Note the new comparison number in the response.

**Expected result**

- Sam receives a new comparison number.

### CMP-TC-F-013-01 – Surrounding spaces do not count toward the minimum

| Field | Value |
|---|---|
| AC | CMP-AC-F-013 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-04, CMP-BE-25, CMP-BR-03 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"text","inputValue":"<24-character text from test data>"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | text |
| input_value | 3 spaces, then 19 letter a characters, then 2 spaces (24 characters in total) |

**Steps**
1. Sign in as Sam.
2. Send the request with the text from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Description must be between 20 and 5000 characters.". No comparison is recorded.

### CMP-TC-F-014-01 – Description of exactly 5000 characters is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-014 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-04, CMP-BR-03 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"text","inputValue":"<5000 characters from test data>"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | text |
| input_value | 5000 letter a characters |

**Steps**
1. Sign in as Sam.
2. Send the request with the 5000-character text from the test data.
3. Note the new comparison number in the response.

**Expected result**

- Sam receives a new comparison number.

### CMP-TC-F-014-02 – Description of 5001 characters is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-014 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-04, CMP-BE-25, CMP-BR-03 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"text","inputValue":"<5001 characters from test data>"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_type | text |
| input_value | 5001 letter a characters |

**Steps**
1. Sign in as Sam.
2. Send the request with the 5001-character text from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Description must be between 20 and 5000 characters.". No comparison is recorded.

### CMP-TC-F-015-01 – Default competitor count is used when the request gives none

| Field | Value |
|---|---|
| AC | CMP-AC-F-015 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Administrator maximum is 5 and default is 2. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | not sent |

**Steps**
1. Sign in as Sam.
2. Send the request without a competitor count.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison records a competitor count used of 2.

### CMP-TC-F-016-01 – Lowest count of 1 competitor is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-016 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Administrator maximum is 5. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":1} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 1 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison records a competitor count of 1.

### CMP-TC-F-016-02 – Count equal to the maximum of 5 is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-016 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Administrator maximum is 5. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":5} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 5 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison records a competitor count of 5.

### CMP-TC-F-017-01 – Count of 0 competitors is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BE-25, CMP-BR-05 |
| Blocked by | Q-02 |
| Preconditions | Mock AI provider in use. Administrator maximum is 5. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":0} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 0 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Choose between 1 and 5 competitors.". No comparison is recorded.

### CMP-TC-F-017-02 – Count of 6 competitors is refused when the maximum is 5

| Field | Value |
|---|---|
| AC | CMP-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BE-25, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Administrator maximum is 5. Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":6} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 6 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Choose between 1 and 5 competitors.". No comparison is recorded.

### CMP-TC-F-017-03 – Count of 11 competitors, above the contract maximum, is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-017 |
| Type | Functional |
| Priority | Medium |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BE-25, CMP-BR-05 |
| Blocked by | Q-02 |
| Preconditions | Mock AI provider in use. Administrator maximum is 5. Sam is approved with an unused daily allowance. Added as a boundary above the range in CMP-BR-05. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":11} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 11 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Check the data store for comparisons owned by Sam.

**Expected result**

- The submission is refused with the message "Choose between 1 and 5 competitors.". No comparison is recorded.

### CMP-TC-F-018-01 – Count above a lowered maximum is refused and the existing comparison is unchanged

| Field | Value |
|---|---|
| AC | CMP-AC-F-018 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BE-25, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has an existing comparison that recorded 5 competitors, created while the maximum was 5. The administrator then changes the maximum to 3 (administrator settings, outside this area). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":4} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 4 |
| maximum | 3 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Read Sam's existing comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The submission is refused with the message "Choose between 1 and 3 competitors.". Sam's existing comparison still records 5 competitors.

### CMP-TC-F-018-02 – Count equal to the lowered maximum of 3 is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-018 |
| Type | Functional |
| Priority | Medium |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The administrator maximum is 3 (changed as in CMP-TC-F-018-01). Sam is approved with an unused daily allowance. Added as a boundary for CMP-BR-05. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":3} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 3 |
| maximum | 3 |

**Steps**
1. Sign in as Sam.
2. Send the request with the competitor count from the test data.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison records a competitor count of 3.

### CMP-TC-F-019-01 – Changed default is used when no count is given

| Field | Value |
|---|---|
| AC | CMP-AC-F-019 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-05, CMP-BR-05 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Administrator maximum is 5 and the administrator has changed the default to 4 (administrator settings, outside this area). Sam is approved with an unused daily allowance. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | not sent |

**Steps**
1. Sign in as Sam.
2. Send the request without a competitor count.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison records a competitor count of 4.

### CMP-TC-F-020-01 – Tenth analysis in the last 24 hours is accepted

| Field | Value |
|---|---|
| AC | CMP-AC-F-020 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BR-01 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Daily allowance is 10 (default). Sam has 9 comparisons created within the last 24 hours, all in the data store. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| seeded_comparisons_in_window | 9 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Note the new comparison number in the response.
4. Count Sam's comparisons created in the last 24 hours in the data store (the history view shows only five).

**Expected result**

- Sam receives a new comparison number. Sam now has 10 comparisons created within the last 24 hours.

### CMP-TC-F-021-01 – Eleventh analysis in the last 24 hours is refused

| Field | Value |
|---|---|
| AC | CMP-AC-F-021 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BE-25, CMP-BR-01, CMP-BR-06 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Daily allowance is 10 (default). Sam has 10 comparisons created within the last 24 hours. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for Sam's comparisons.

**Expected result**

- The submission is refused with the message "Daily analysis limit reached (10 per rolling 24 hours).". No comparison is recorded for Sam.

### CMP-TC-F-022-01 – Comparison older than 24 hours no longer counts toward the allowance

| Field | Value |
|---|---|
| AC | CMP-AC-F-022 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BR-01 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Daily allowance is 10. Sam has 10 comparisons, one of which was created 25 hours ago (so 9 are in the window). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| age_of_old_comparison | 25 hours |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Note the new comparison number in the response.

**Expected result**

- Sam receives a new comparison number.

### CMP-TC-F-022-02 – Comparison 23 hours old still counts toward the allowance

| Field | Value |
|---|---|
| AC | CMP-AC-F-022 |
| Type | Functional |
| Priority | Medium |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BE-25, CMP-BR-01 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Daily allowance is 10. Sam has 10 comparisons, one of which was created 23 hours ago (so all 10 are in the window). Added as the inside edge of the rolling window. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| age_of_old_comparison | 23 hours |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for Sam's comparisons.

**Expected result**

- The submission is refused with the message "Daily analysis limit reached (10 per rolling 24 hours).". No comparison is recorded for Sam.

### CMP-TC-F-023-01 – Failed analyses still use the allowance

| Field | Value |
|---|---|
| AC | CMP-AC-F-023 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BE-25, CMP-BR-01 |
| Blocked by | Q-01 |
| Preconditions | Mock AI provider in use. Daily allowance is 10. Sam has 10 comparisons created within the last 24 hours, 3 of them with status failed. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| failed_in_window | 3 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Check the data store for Sam's comparisons.

**Expected result**

- The submission is refused with the message "Daily analysis limit reached (10 per rolling 24 hours).". No comparison is recorded for Sam.

### CMP-TC-F-024-01 – Configured allowance of three is applied

| Field | Value |
|---|---|
| AC | CMP-AC-F-024 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BE-25, CMP-BR-01 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The daily allowance is configured as 3 (DAILY_LIMIT). Sam has 3 comparisons created within the last 24 hours. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| configured_allowance | 3 |
| seeded_comparisons_in_window | 3 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.

**Expected result**

- The submission is refused with the message "Daily analysis limit reached (3 per rolling 24 hours).". No comparison is recorded for Sam.

### CMP-TC-F-024-02 – Second of three allowed analyses is accepted with the allowance of three

| Field | Value |
|---|---|
| AC | CMP-AC-F-024 |
| Type | Functional |
| Priority | Medium |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BR-01 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The daily allowance is configured as 3. Sam has 2 comparisons created within the last 24 hours. Added as the boundary below the configured limit. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| configured_allowance | 3 |
| seeded_comparisons_in_window | 2 |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Note the new comparison number in the response.

**Expected result**

- Sam receives a new comparison number.

### CMP-TC-F-025-01 – Administrator is not limited by the allowance

| Field | Value |
|---|---|
| AC | CMP-AC-F-025 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BR-02 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Priya is an administrator (role admin) with 10 comparisons created within the last 24 hours. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Priya |
| session | env:TEST_PRIYA_SESSION_COOKIE |
| input_value | https://notion.so |
| seeded_comparisons_in_window | 10 |

**Steps**
1. Sign in as Priya.
2. Send the request with the input value from the test data.
3. Note the new comparison number in the response.

**Expected result**

- Priya receives a new comparison number.

### CMP-TC-F-026-01 – Invalid address does not use up the last place in the allowance

| Field | Value |
|---|---|
| AC | CMP-AC-F-026 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-25, CMP-BR-01, CMP-BR-06 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Daily allowance is 10. Sam has 9 comparisons created within the last 24 hours. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"ftp://notion.so"}, then body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| invalid_input_value | ftp://notion.so |
| valid_input_value | https://notion.so |
| seeded_comparisons_in_window | 9 |

**Steps**
1. Sign in as Sam.
2. Send the request with the invalid input value from the test data.
3. Check that Sam still has 9 comparisons created within the last 24 hours.
4. Send the request with the valid input value from the test data.
5. Note the new comparison number in the response.

**Expected result**

- The first submission is refused with the message "Enter a valid public http(s) URL.", and Sam still has 9 comparisons in the window. The second submission receives a new comparison number.

### CMP-TC-F-027-01 – Simultaneous submissions cannot go past the allowance

| Field | Value |
|---|---|
| AC | CMP-AC-F-027 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BE-26, CMP-BR-01 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Daily allowance is 10. Sam has 9 comparisons created within the last 24 hours. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} sent twice at the same moment |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| simultaneous_requests | 2 |
| seeded_comparisons_in_window | 9 |

**Steps**
1. Sign in as Sam.
2. Send the request twice at the same moment, using two parallel requests.
3. Note the response of each request.
4. Check the data store for Sam's comparisons created in the last 24 hours.

**Expected result**

- Exactly one submission receives a new comparison number, and the other is refused with the message "Daily analysis limit reached (10 per rolling 24 hours).". Sam has 10 comparisons in the window.

### CMP-TC-F-028-01 – Re-submitting a failed analysis creates a new comparison

| Field | Value |
|---|---|
| AC | CMP-AC-F-028 |
| Type | Functional |
| Priority | High |
| Screen | API: POST /comparisons |
| Requirement | CMP-BE-06, CMP-BR-14 |
| Blocked by | Q-01 |
| Preconditions | Mock AI provider in use. Daily allowance is 10. Sam has a failed comparison of https://notion.so that recorded 2 competitors, and Sam has no other comparisons in the window (the failed record counts as one). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| failed_comparison_competitors | 2 |
| comparisons_in_window_before | 1 |

**Steps**
1. Note the number of Sam's comparisons created in the last 24 hours (expected 1).
2. Sign in as Sam.
3. Send the request with the input value from the test data.
4. Note the new comparison number and compare it with the failed comparison's number.
5. Count Sam's comparisons created in the last 24 hours.

**Expected result**

- Sam receives a new comparison number. The new comparison is a separate record from the failed one. Sam's count in the last 24 hours rises by one, from 1 to 2.

### CMP-TC-F-029-01 – Analysis runs all five stages and completes

| Field | Value |
|---|---|
| AC | CMP-AC-F-029 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (after POST /comparisons) |
| Requirement | CMP-BE-07, CMP-BE-10, CMP-BE-12, CMP-BE-13, CMP-BE-14, CMP-BR-11, CMP-BR-13 |
| Blocked by | Q-08 |
| Preconditions | Mock AI provider in use (AI_PROVIDER=mock), so no AI or web-search service is called. Sam has started an analysis of https://notion.so with a competitor count of 2. The Gemini line of the AC is not run here, because it would call a real provider (see open question TDQ-02). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":2}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 2 |

**Steps**
1. Sign in as Sam.
2. Send the request with the test data.
3. Wait until the background run ends.
4. Read the comparison with GET /comparisons/{comparisonId}.
5. Check the competitor list, the comparison, the SWOT and the record's AI provider.

**Expected result**

- The comparison status is done and the progress is step 5. The processed time is set. The competitor list holds the subject and 2 competitors. The comparison holds 3 products, one per subject and competitor. The SWOT holds 2 competitor blocks and an overall block. The record's AI provider is the value configured at submission (mock in this run).

### CMP-TC-F-030-01 – Progress reads step 2 while websites are being read

| Field | Value |
|---|---|
| AC | CMP-AC-F-030 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline |
| Requirement | CMP-BE-15, CMP-BR-11 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has started an analysis. The mock provider pauses about 1.5 seconds in the read-websites stage, which gives a window to read progress. |
| Request | GET /comparisons/{comparisonId} during the read-websites pause |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam and start an analysis.
2. While the read-websites stage is paused, read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The progress is step 2 while the analysis is reading websites.

### CMP-TC-F-030-02 – Progress reads step 4 while the SWOT analysis is being built

| Field | Value |
|---|---|
| AC | CMP-AC-F-030 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline |
| Requirement | CMP-BE-15, CMP-BR-11 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has started an analysis. The SWOT stage is held open by the test harness (stage pause hook, see TDQ-03), because the mock provider has no pause in this stage. |
| Request | GET /comparisons/{comparisonId} while the SWOT stage is held |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam and start an analysis.
2. While the SWOT stage is held open, read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The progress is step 4 while the analysis is building the SWOT analysis.

### CMP-TC-F-031-01 – Competitors are saved before the comparison is written

| Field | Value |
|---|---|
| AC | CMP-AC-F-031 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline |
| Requirement | CMP-BE-10, CMP-BE-15 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has started an analysis that asked for 3 competitors. The run is held after the find-competitors stage completes (stage pause hook, see TDQ-03). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so","competitorCount":3}, then GET /comparisons/{comparisonId} while held |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitor_count | 3 |

**Steps**
1. Sign in as Sam and start an analysis with 3 competitors.
2. When the find-competitors stage completes and the run is held, read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The record already holds the subject and 3 competitors, and the record is still running at progress step 1.

### CMP-TC-F-032-01 – Read-websites stage records page counts and a note for an incomplete site

| Field | Value |
|---|---|
| AC | CMP-AC-F-032 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (audit trail) |
| Requirement | CMP-BE-11, CMP-BE-16 |
| Blocked by | Q-04 |
| Preconditions | Mock AI provider in use. Sam has started an analysis. One competitor's website can be read only partly (the test fixture fails some pages for that site). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then read the audit trail for the comparison from the data store |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| partly_read_competitor | named by the fixture |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait for the read-websites stage to complete.
3. Read the audit trail entries for the comparison from the data store.
4. Find the read-websites entry.

**Expected result**

- The read-websites audit entry records the number of pages read and the number of pages that failed. Its note lists the partly read competitor's address and says it has limited data.

### CMP-TC-F-033-01 – Every stage is audited under the AI service identity for the owner

| Field | Value |
|---|---|
| AC | CMP-AC-F-033 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (audit trail) |
| Requirement | CMP-BE-16, CMP-BR-13 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam owns an analysis that completes normally. |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then read the audit trail from the data store |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the analysis finishes.
3. Read the audit trail entries for the comparison from the data store.

**Expected result**

- The audit trail has one successful entry for each of the five stages: find competitors, read websites, compare, SWOT, and save result. Each entry names the configured AI service account as the actor and Sam as the user acted for.

### CMP-TC-F-034-01 – Product with unverified evidence gets a limitation line in the summary

| Field | Value |
|---|---|
| AC | CMP-AC-F-034 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (comparison stage) |
| Requirement | CMP-BE-12, CMP-BR-10 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The run includes a competitor named Acme Forms whose website cannot be read at all (test fixture, see TDQ-04). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| unreadable_competitor | Acme Forms |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the analysis finishes.
3. Read the comparison with GET /comparisons/{comparisonId}.
4. Read the executive summary.

**Expected result**

- The executive summary ends with the line "Evidence limitation: Acme Forms could not be verified because their websites could not be read.".

### CMP-TC-F-035-01 – Product with unverified evidence gets Not assessed in every SWOT category

| Field | Value |
|---|---|
| AC | CMP-AC-F-035 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (SWOT stage) |
| Requirement | CMP-BE-13, CMP-BR-10 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The run includes a competitor named Acme Forms whose website cannot be read at all (test fixture, see TDQ-04). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| unreadable_competitor | Acme Forms |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the analysis finishes.
3. Read the comparison with GET /comparisons/{comparisonId}.
4. Read the four SWOT categories (strengths, weaknesses, opportunities, threats) for Acme Forms.

**Expected result**

- Each of the four categories for Acme Forms reads "Not assessed: no readable vendor evidence was available.".

### CMP-TC-F-036-01 – Product with incomplete evidence keeps its SWOT and gets no summary line

| Field | Value |
|---|---|
| AC | CMP-AC-F-036 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (comparison and SWOT stages) |
| Requirement | CMP-BE-12, CMP-BR-10 |
| Blocked by | Q-06 |
| Preconditions | Mock AI provider in use. The run includes a competitor named Lumen Notes whose website was read only partly (test fixture, see TDQ-04). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| partly_read_competitor | Lumen Notes |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the analysis finishes.
3. Read the comparison with GET /comparisons/{comparisonId}.
4. Read the executive summary and the SWOT for Lumen Notes.

**Expected result**

- The executive summary does not contain a limitation line for Lumen Notes. The SWOT for Lumen Notes contains its generated findings, not the "Not assessed" text.

### CMP-TC-F-037-01 – A stage error marks the analysis as failed

| Field | Value |
|---|---|
| AC | CMP-AC-F-037 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (compare stage) |
| Requirement | CMP-BE-17, CMP-BR-11 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The compare stage is set to fail with the error "The comparison output could not be read." (test fixture). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| stage_error | The comparison output could not be read. |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the run ends.
3. Read the comparison with GET /comparisons/{comparisonId}.
4. Read the audit trail for a successful save-result entry.

**Expected result**

- The comparison status is failed. The error shown on the record is "The comparison output could not be read.". The processed time is set. No save-result entry is recorded as successful.

### CMP-TC-F-038-01 – A failed run keeps the competitors saved by an earlier stage

| Field | Value |
|---|---|
| AC | CMP-AC-F-038 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (compare stage) |
| Requirement | CMP-BE-17 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. The find-competitors stage saves 2 competitors. The compare stage then fails (test fixture). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| competitors_saved | 2 |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the run ends.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The record still holds the 2 competitors. The record has no comparison result.

### CMP-TC-F-039-01 – Missing active AI email mapping stops the analysis

| Field | Value |
|---|---|
| AC | CMP-AC-F-039 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (start) |
| Requirement | CMP-BE-09, CMP-BE-17 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has no active AI email mapping (test fixture removes or deactivates it). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam.
2. Send the request with the input value from the test data.
3. Read the comparison with GET /comparisons/{comparisonId} after the run would have started.
4. Check the audit trail for any stage entries.

**Expected result**

- The comparison status is failed. The error on the record is "The comparison or active AI email mapping is unavailable.". No stage runs, so the audit trail has no stage entries for the comparison.

### CMP-TC-F-040-01 – Long error text is shortened to 1,000 characters

| Field | Value |
|---|---|
| AC | CMP-AC-F-040 |
| Type | Functional |
| Priority | Medium |
| Screen | Background pipeline (failure recording) |
| Requirement | CMP-BE-17, CMP-BR-12 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. A stage is set to fail with an error message of 1,500 characters (test fixture). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| stage_error_length | 1500 |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the run ends.
3. Read the error stored on the comparison with GET /comparisons/{comparisonId}.
4. Count the characters of the stored error.

**Expected result**

- The error stored on the record has 1,000 characters or fewer.

### CMP-TC-F-041-01 – A failure is written to the audit trail

| Field | Value |
|---|---|
| AC | CMP-AC-F-041 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (audit trail) |
| Requirement | CMP-BE-16, CMP-BE-17 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. A stage is set to fail for Sam's analysis (test fixture). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then read the audit trail from the data store |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |

**Steps**
1. Sign in as Sam and start an analysis.
2. Wait until the run ends.
3. Read the audit trail entries for the comparison from the data store.

**Expected result**

- The audit trail has an unsuccessful entry for the failed stage. The entry names the configured AI service account as the actor and Sam as the user acted for.

### CMP-TC-F-042-01 – Analysis that runs longer than 4 minutes 40 seconds is stopped

| Field | Value |
|---|---|
| AC | CMP-AC-F-042 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (time limit) |
| Requirement | CMP-BE-18, CMP-BR-09 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam's analysis started 4 minutes 40 seconds ago and has not finished. The test harness controls time or sets the start time (see TDQ-03). |
| Request | none (server-side run); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| elapsed_since_start | 4 minutes 40 seconds |

**Steps**
1. Start an analysis as Sam and hold it unfinished.
2. Advance the test clock, or set the start time, to 4 minutes 40 seconds after the start.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison status is failed. The error on the record is "Analysis timed out after 4 minutes 40 seconds. Please retry.".

### CMP-TC-F-043-01 – Analysis still running at 4 minutes 39 seconds is not stopped by the limit

| Field | Value |
|---|---|
| AC | CMP-AC-F-043 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (time limit) |
| Requirement | CMP-BE-18, CMP-BR-09 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam's analysis started 4 minutes 39 seconds ago and is still running (test harness controls time, see TDQ-03). |
| Request | none (server-side run); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| elapsed_since_start | 4 minutes 39 seconds |

**Steps**
1. Start an analysis as Sam and hold it unfinished.
2. Advance the test clock, or set the start time, to 4 minutes 39 seconds after the start.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison status is running.

### CMP-TC-F-044-01 – Mock provider makes no outside calls and pauses at two stages

| Field | Value |
|---|---|
| AC | CMP-AC-F-044 |
| Type | Functional |
| Priority | High |
| Screen | Background pipeline (mock provider) |
| Requirement | CMP-BE-19 |
| Blocked by | Q-05 |
| Preconditions | The AI provider is set to mock. A network observer (or a stub) records every call to an AI or web-search service (test fixture). |
| Request | POST /comparisons, body {"inputType":"url","inputValue":"https://notion.so"}, then GET /comparisons/{comparisonId} after the run |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| input_value | https://notion.so |
| ai_provider | mock |

**Steps**
1. Sign in as Sam and start an analysis.
2. Record outside calls during the run.
3. Measure the pause in the read-websites stage and in the save stage.
4. Wait until the run ends and read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- No AI or web-search service is called. The read-websites stage pauses about 1.5 seconds, and the save stage pauses about 1.5 seconds. The comparison status is done.

### CMP-TC-F-045-01 – Stuck analysis is marked failed when the server starts

| Field | Value |
|---|---|
| AC | CMP-AC-F-045 |
| Type | Functional |
| Priority | High |
| Screen | Sweeper (server start) |
| Requirement | CMP-BE-20, CMP-BR-08 |
| Blocked by | None |
| Preconditions | A comparison of Sam's is in the running state and was created 11 minutes ago (data seeded). The test harness can restart the server. |
| Request | server restart, then GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| seeded_age | 11 minutes |
| seeded_status | running |

**Steps**
1. Seed a running comparison of Sam's created 11 minutes ago.
2. Restart the server.
3. Read the comparison with GET /comparisons/{comparisonId}.
4. Read the audit trail for the comparison.

**Expected result**

- The comparison status is failed. The error on the record is "Interrupted, please retry". The audit trail has an unsuccessful save-result entry for the comparison.

### CMP-TC-F-046-01 – Comparison running for 9 minutes 59 seconds is not marked failed by the sweep

| Field | Value |
|---|---|
| AC | CMP-AC-F-046 |
| Type | Functional |
| Priority | High |
| Screen | Sweeper |
| Requirement | CMP-BE-20, CMP-BR-08 |
| Blocked by | None |
| Preconditions | A comparison is in the running state and was created 9 minutes 59 seconds before the sweep runs (data seeded, time controlled). |
| Request | none (sweep); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| seeded_age | 9 minutes 59 seconds |
| seeded_status | running |

**Steps**
1. Seed a running comparison of Sam's with the age from the test data.
2. Run the sweep.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison status is running.

### CMP-TC-F-046-02 – Comparison running for exactly 10 minutes is not marked failed by the sweep

| Field | Value |
|---|---|
| AC | CMP-AC-F-046 |
| Type | Functional |
| Priority | High |
| Screen | Sweeper |
| Requirement | CMP-BE-20, CMP-BR-08 |
| Blocked by | None |
| Preconditions | A comparison is in the running state and was created exactly 10 minutes before the sweep runs (data seeded, time controlled). |
| Request | none (sweep); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| seeded_age | exactly 10 minutes |
| seeded_status | running |

**Steps**
1. Seed a running comparison of Sam's with the age from the test data.
2. Run the sweep.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison status is running.

### CMP-TC-F-046-03 – Comparison running for 10 minutes 1 second is marked failed by the sweep

| Field | Value |
|---|---|
| AC | CMP-AC-F-046 |
| Type | Functional |
| Priority | High |
| Screen | Sweeper |
| Requirement | CMP-BE-20, CMP-BR-08 |
| Blocked by | None |
| Preconditions | A comparison is in the running state and was created 10 minutes 1 second before the sweep runs (data seeded, time controlled). |
| Request | none (sweep); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| seeded_age | 10 minutes 1 second |
| seeded_status | running |

**Steps**
1. Seed a running comparison of Sam's with the age from the test data.
2. Run the sweep.
3. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison status is failed.

### CMP-TC-F-047-01 – Sweep runs every five minutes and marks a comparison that became stuck

| Field | Value |
|---|---|
| AC | CMP-AC-F-047 |
| Type | Functional |
| Priority | Medium |
| Screen | Sweeper (schedule) |
| Requirement | CMP-BE-20 |
| Blocked by | None |
| Preconditions | The server has been running. A comparison is running and, during the test, becomes older than ten minutes (time controlled, see TDQ-03). |
| Request | none (scheduled sweep); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| sweep_interval | 5 minutes |
| seeded_status | running |

**Steps**
1. Start a running comparison of Sam's.
2. Advance the test clock until the comparison is older than 10 minutes.
3. Advance the test clock to the next scheduled sweep, which must be within 5 minutes.
4. Read the comparison with GET /comparisons/{comparisonId}.

**Expected result**

- The comparison is marked failed at the next sweep, which happens within 5 minutes of the comparison becoming older than 10 minutes.

### CMP-TC-F-048-01 – One sweep handles at most 100 stuck analyses, oldest first

| Field | Value |
|---|---|
| AC | CMP-AC-F-048 |
| Type | Functional |
| Priority | Medium |
| Screen | Sweeper |
| Requirement | CMP-BE-20 |
| Blocked by | None |
| Preconditions | 150 comparisons are in the running state and were created more than 10 minutes before the sweep (data seeded, time controlled). |
| Request | none (sweep); read the statuses from the data store |

**Test data**

| Field | Value |
|---|---|
| stuck_comparisons | 150 |
| sweep_limit | 100 |

**Steps**
1. Seed 150 running comparisons, each created more than 10 minutes before the sweep.
2. Run one sweep.
3. Check the statuses of the 150 comparisons in the data store.
4. Run the sweep a second time.

**Expected result**

- After one sweep, the 100 oldest comparisons are marked failed and the other 50 are still running. The 50 remain running until the next sweep.

### CMP-TC-F-049-01 – Finished analyses are not touched by the sweep

| Field | Value |
|---|---|
| AC | CMP-AC-F-049 |
| Type | Functional |
| Priority | Medium |
| Screen | Sweeper |
| Requirement | CMP-BE-20 |
| Blocked by | None |
| Preconditions | Two comparisons of Sam's were created 2 hours ago: one with status done and one with status failed (data seeded, with an error text recorded on the failed one). |
| Request | none (sweep); read with GET /comparisons/{comparisonId} as Sam |

**Test data**

| Field | Value |
|---|---|
| seeded_age | 2 hours |
| done_status | done |
| failed_status | failed |

**Steps**
1. Note the status and error of both comparisons.
2. Run the sweep.
3. Read both comparisons with GET /comparisons/{comparisonId}.

**Expected result**

- Neither comparison's status or error changes.

### CMP-TC-F-050-01 – History lists the five most recent comparisons, newest first

| Field | Value |
|---|---|
| AC | CMP-AC-F-050 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons |
| Requirement | CMP-BE-21, CMP-BR-07 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has 7 comparisons with different creation times, one of them failed. |
| Request | GET /comparisons |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparisons_owned | 7 |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons.
3. Read the items in the response.

**Expected result**

- Sam sees 5 comparisons, ordered from newest to oldest. Each item shows its number, input, status, progress step, competitor count used, creation time and error.

### CMP-TC-F-051-01 – Comparison outside the five most recent cannot be opened

| Field | Value |
|---|---|
| AC | CMP-AC-F-051 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-22, CMP-BR-07 |
| Blocked by | None |
| Preconditions | Sam has 7 comparisons. The sixth newest is number 1042. |
| Request | GET /comparisons/1042 |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparison_number | 1042 |
| position | sixth newest |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons/1042.

**Expected result**

- The message "Comparison not found." is returned.

### CMP-TC-F-051-02 – Fifth most recent comparison opens (inside the window)

| Field | Value |
|---|---|
| AC | CMP-AC-F-051 |
| Type | Functional |
| Priority | Medium |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-22, CMP-BR-07 |
| Blocked by | None |
| Preconditions | Sam has 7 comparisons. The fifth newest is a done comparison with a known number. Added as the inside edge of the five-item window. |
| Request | GET /comparisons/{comparisonId of the fifth newest} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| position | fifth newest |

**Steps**
1. Sign in as Sam.
2. Note the number of the fifth newest comparison from GET /comparisons.
3. Send GET /comparisons/{comparisonId} for that number.

**Expected result**

- The comparison opens in full and is not reported as not found.

### CMP-TC-F-052-01 – Comparison among the five most recent opens in full

| Field | Value |
|---|---|
| AC | CMP-AC-F-052 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-22 |
| Blocked by | None |
| Preconditions | Mock AI provider in use. Sam has a done comparison that is among the five most recent. |
| Request | GET /comparisons/{comparisonId} |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparison_status | done |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons/{comparisonId} for the done comparison.

**Expected result**

- Sam sees the comparison's input, status, progress step, competitor count used, competitors, comparison, SWOT, summary and processed time.

### CMP-TC-F-053-01 – Comparison number 0 is not found

| Field | Value |
|---|---|
| AC | CMP-AC-F-053 |
| Type | Functional |
| Priority | Medium |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-22 |
| Blocked by | None |
| Preconditions | Sam is an approved user. |
| Request | GET /comparisons/0 |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparison_number | 0 |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons/0.

**Expected result**

- The message "Comparison not found." is returned.

### CMP-TC-F-053-02 – Negative comparison number -1 is not found

| Field | Value |
|---|---|
| AC | CMP-AC-F-053 |
| Type | Functional |
| Priority | Medium |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-22 |
| Blocked by | None |
| Preconditions | Sam is an approved user. |
| Request | GET /comparisons/-1 |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparison_number | -1 |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons/-1.

**Expected result**

- The message "Comparison not found." is returned.

### CMP-TC-F-053-03 – Non-numeric comparison identifier is not found

| Field | Value |
|---|---|
| AC | CMP-AC-F-053 |
| Type | Functional |
| Priority | Medium |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-22 |
| Blocked by | None |
| Preconditions | Sam is an approved user. |
| Request | GET /comparisons/abc |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparison_number | abc |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons/abc.

**Expected result**

- The message "Comparison not found." is returned.

### CMP-TC-F-054-01 – Another user's comparison is not found

| Field | Value |
|---|---|
| AC | CMP-AC-F-054 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-23 |
| Blocked by | None |
| Preconditions | Lee owns comparison 2001, which is among Lee's five most recent. Sam is an approved user. |
| Request | GET /comparisons/2001 |

**Test data**

| Field | Value |
|---|---|
| user | Sam |
| session | env:TEST_SAM_SESSION_COOKIE |
| comparison_number | 2001 |
| owner | Lee |

**Steps**
1. Sign in as Sam.
2. Send GET /comparisons/2001.

**Expected result**

- The message "Comparison not found." is returned.

### CMP-TC-F-055-01 – Administrator cannot read other users' comparisons through these routes

| Field | Value |
|---|---|
| AC | CMP-AC-F-055 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons/{comparisonId} |
| Requirement | CMP-BE-23 |
| Blocked by | None |
| Preconditions | Lee owns comparison 2001. Priya is an administrator (role admin). |
| Request | GET /comparisons/2001 |

**Test data**

| Field | Value |
|---|---|
| user | Priya |
| session | env:TEST_PRIYA_SESSION_COOKIE |
| comparison_number | 2001 |
| owner | Lee |

**Steps**
1. Sign in as Priya.
2. Send GET /comparisons/2001.

**Expected result**

- The message "Comparison not found." is returned.

### CMP-TC-F-056-01 – New user's history is empty

| Field | Value |
|---|---|
| AC | CMP-AC-F-056 |
| Type | Functional |
| Priority | Medium |
| Screen | API: GET /comparisons |
| Requirement | CMP-BE-21 |
| Blocked by | None |
| Preconditions | Maya is an approved user who has never started an analysis. |
| Request | GET /comparisons |

**Test data**

| Field | Value |
|---|---|
| user | Maya |
| session | env:TEST_MAYA_SESSION_COOKIE |
| comparisons_owned | 0 |

**Steps**
1. Sign in as Maya.
2. Send GET /comparisons.

**Expected result**

- Maya sees no comparisons (an empty list).

### CMP-TC-F-057-01 – Pending user cannot read the history

| Field | Value |
|---|---|
| AC | CMP-AC-F-057 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons |
| Requirement | CMP-BE-24 |
| Blocked by | None |
| Preconditions | Lee's access status is pending. Lee has comparisons in the data store. |
| Request | GET /comparisons |

**Test data**

| Field | Value |
|---|---|
| user | Lee |
| session | env:TEST_LEE_SESSION_COOKIE |
| access_state | pending |

**Steps**
1. Sign in as Lee.
2. Send GET /comparisons.

**Expected result**

- The request is refused with the message "pending". No comparison is shown.

### CMP-TC-F-057-02 – Blocked user cannot read the history

| Field | Value |
|---|---|
| AC | CMP-AC-F-057 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons |
| Requirement | CMP-BE-24 |
| Blocked by | None |
| Preconditions | Lee's access status is blocked. Lee has comparisons in the data store. |
| Request | GET /comparisons |

**Test data**

| Field | Value |
|---|---|
| user | Lee |
| session | env:TEST_LEE_SESSION_COOKIE |
| access_state | blocked |

**Steps**
1. Sign in as Lee.
2. Send GET /comparisons.

**Expected result**

- The request is refused with the message "blocked". No comparison is shown.

### CMP-TC-F-058-01 – Signed-out visitor cannot read the history

| Field | Value |
|---|---|
| AC | CMP-AC-F-058 |
| Type | Functional |
| Priority | High |
| Screen | API: GET /comparisons |
| Requirement | CMP-BE-24 |
| Blocked by | None |
| Preconditions | The visitor has no session. |
| Request | GET /comparisons, sent without a session cookie |

**Test data**

| Field | Value |
|---|---|
| user | visitor (not signed in) |

**Steps**
1. Send GET /comparisons without signing in.

**Expected result**

- The request is refused with the message "Sign in required.". No comparison is shown.

## Open questions

Questions from `requirements-backend.md` that affect expected results (listed in each test case as Blocked by):

- **Q-01** – Failed runs use the allowance. Test cases: CMP-TC-F-023-01, CMP-TC-F-028-01.
- **Q-02** – Competitor count message. Test cases: CMP-TC-F-017-01, CMP-TC-F-017-03.
- **Q-04** – Scrape entry is recorded as a success. Test cases: CMP-TC-F-032-01.
- **Q-05** – Mock pauses are undocumented. Test cases: CMP-TC-F-044-01.
- **Q-06** – Incomplete evidence is not labelled in the backend. Test cases: CMP-TC-F-036-01.
- **Q-08** – Provider recorded at submission, read again at run time. Test cases: CMP-TC-F-029-01.

Test design questions (not in the requirements file, so not in Blocked by):

- **TDQ-01** – Pending and blocked refusal text. The AC gives only the words "pending" and "blocked" as the message. The requirements do not give the full text. Tests use the AC words exactly (CMP-TC-F-003-01, CMP-TC-F-003-02, CMP-TC-F-057-01, CMP-TC-F-057-02). Please confirm the intended text.
- **TDQ-02** – Gemini attribution. AC CMP-AC-F-029 says the record shows the AI provider Gemini. A Gemini run calls a real provider, which these tests must not do. CMP-TC-F-029-01 runs with the mock provider and checks the record shows the configured value. The Gemini line is not verified. A decision is needed on how to verify provider attribution without a real call.
- **TDQ-03** – Time and stage control. Cases CMP-TC-F-030-02, CMP-TC-F-031-01, CMP-TC-F-042-01, CMP-TC-F-043-01, CMP-TC-F-045-01, CMP-TC-F-046-01 to 03, CMP-TC-F-047-01 need a test clock or seeded creation times, and a hook that holds a stage open. The mock provider does not pause in the SWOT or find-competitors stages. The harness design is not given in the ACs.
- **TDQ-04** – Failure fixtures. Cases for an unreadable site ("Acme Forms"), a partly read site ("Lumen Notes"), a stage error, a 1,500-character error, a missing AI mapping, and DNS stubs for vendor.example.com and no-such-site.example.com need test fixtures. The mock provider alone does not produce them.
- **TDQ-05** – Progress step 0. CMP-TC-F-001-01 reads the record straight after the response. The first stage may write step 1 before the read, so the read may need to be fast. The AC does not say how long step 0 lasts.
- **TDQ-06** – Status codes and body errors. The ACs give no HTTP status codes for refusals and no body error text for a malformed request (requirements A-08 and Q-02). Tests check the message and the data, not the status code. Only CMP-BE-01 gives 202 for an accepted submission, and that is not asserted here.
- **TDQ-07** – Settings and seeding. Maximum, default and daily allowance are set outside this area (administrator settings or configuration). Audit entries are read from the data store, because the admin AI activity view is out of scope.

## Coverage

### AC to test case

| AC | Test cases | Requirement |
|---|---|---|
| CMP-AC-F-001 | CMP-TC-F-001-01 | CMP-BE-01, CMP-BE-05, CMP-BE-07, CMP-BE-08, CMP-BR-04, CMP-BR-05 |
| CMP-AC-F-002 | CMP-TC-F-002-01 | CMP-BE-02, CMP-BE-04, CMP-BE-07, CMP-BR-03 |
| CMP-AC-F-003 | CMP-TC-F-003-01, CMP-TC-F-003-02 | CMP-BE-24, CMP-BE-25 |
| CMP-AC-F-004 | CMP-TC-F-004-01 | CMP-BE-24, CMP-BE-25 |
| CMP-AC-F-005 | CMP-TC-F-005-01, CMP-TC-F-005-02, CMP-TC-F-005-03 | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| CMP-AC-F-006 | CMP-TC-F-006-01, CMP-TC-F-006-02, CMP-TC-F-006-03, CMP-TC-F-006-04 | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| CMP-AC-F-007 | CMP-TC-F-007-01, CMP-TC-F-007-02, CMP-TC-F-007-03, CMP-TC-F-007-04 | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| CMP-AC-F-008 | CMP-TC-F-008-01 | CMP-BE-03, CMP-BR-04 |
| CMP-AC-F-009 | CMP-TC-F-009-01 | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| CMP-AC-F-010 | CMP-TC-F-010-01 | CMP-BE-03, CMP-BE-25, CMP-BR-04 |
| CMP-AC-F-011 | CMP-TC-F-011-01 | CMP-BE-04, CMP-BE-25, CMP-BR-03 |
| CMP-AC-F-012 | CMP-TC-F-012-01 | CMP-BE-04, CMP-BR-03 |
| CMP-AC-F-013 | CMP-TC-F-013-01 | CMP-BE-04, CMP-BE-25, CMP-BR-03 |
| CMP-AC-F-014 | CMP-TC-F-014-01, CMP-TC-F-014-02 | CMP-BE-04, CMP-BR-03, CMP-BE-25 |
| CMP-AC-F-015 | CMP-TC-F-015-01 | CMP-BE-05, CMP-BR-05 |
| CMP-AC-F-016 | CMP-TC-F-016-01, CMP-TC-F-016-02 | CMP-BE-05, CMP-BR-05 |
| CMP-AC-F-017 | CMP-TC-F-017-01, CMP-TC-F-017-02, CMP-TC-F-017-03 | CMP-BE-05, CMP-BE-25, CMP-BR-05 |
| CMP-AC-F-018 | CMP-TC-F-018-01, CMP-TC-F-018-02 | CMP-BE-05, CMP-BE-25, CMP-BR-05 |
| CMP-AC-F-019 | CMP-TC-F-019-01 | CMP-BE-05, CMP-BR-05 |
| CMP-AC-F-020 | CMP-TC-F-020-01 | CMP-BE-06, CMP-BR-01 |
| CMP-AC-F-021 | CMP-TC-F-021-01 | CMP-BE-06, CMP-BE-25, CMP-BR-01, CMP-BR-06 |
| CMP-AC-F-022 | CMP-TC-F-022-01, CMP-TC-F-022-02 | CMP-BE-06, CMP-BR-01, CMP-BE-25 |
| CMP-AC-F-023 | CMP-TC-F-023-01 | CMP-BE-06, CMP-BE-25, CMP-BR-01 |
| CMP-AC-F-024 | CMP-TC-F-024-01, CMP-TC-F-024-02 | CMP-BE-06, CMP-BE-25, CMP-BR-01 |
| CMP-AC-F-025 | CMP-TC-F-025-01 | CMP-BE-06, CMP-BR-02 |
| CMP-AC-F-026 | CMP-TC-F-026-01 | CMP-BE-25, CMP-BR-01, CMP-BR-06 |
| CMP-AC-F-027 | CMP-TC-F-027-01 | CMP-BE-06, CMP-BE-26, CMP-BR-01 |
| CMP-AC-F-028 | CMP-TC-F-028-01 | CMP-BE-06, CMP-BR-14 |
| CMP-AC-F-029 | CMP-TC-F-029-01 | CMP-BE-07, CMP-BE-10, CMP-BE-12, CMP-BE-13, CMP-BE-14, CMP-BR-11, CMP-BR-13 |
| CMP-AC-F-030 | CMP-TC-F-030-01, CMP-TC-F-030-02 | CMP-BE-15, CMP-BR-11 |
| CMP-AC-F-031 | CMP-TC-F-031-01 | CMP-BE-10, CMP-BE-15 |
| CMP-AC-F-032 | CMP-TC-F-032-01 | CMP-BE-11, CMP-BE-16 |
| CMP-AC-F-033 | CMP-TC-F-033-01 | CMP-BE-16, CMP-BR-13 |
| CMP-AC-F-034 | CMP-TC-F-034-01 | CMP-BE-12, CMP-BR-10 |
| CMP-AC-F-035 | CMP-TC-F-035-01 | CMP-BE-13, CMP-BR-10 |
| CMP-AC-F-036 | CMP-TC-F-036-01 | CMP-BE-12, CMP-BR-10 |
| CMP-AC-F-037 | CMP-TC-F-037-01 | CMP-BE-17, CMP-BR-11 |
| CMP-AC-F-038 | CMP-TC-F-038-01 | CMP-BE-17 |
| CMP-AC-F-039 | CMP-TC-F-039-01 | CMP-BE-09, CMP-BE-17 |
| CMP-AC-F-040 | CMP-TC-F-040-01 | CMP-BE-17, CMP-BR-12 |
| CMP-AC-F-041 | CMP-TC-F-041-01 | CMP-BE-16, CMP-BE-17 |
| CMP-AC-F-042 | CMP-TC-F-042-01 | CMP-BE-18, CMP-BR-09 |
| CMP-AC-F-043 | CMP-TC-F-043-01 | CMP-BE-18, CMP-BR-09 |
| CMP-AC-F-044 | CMP-TC-F-044-01 | CMP-BE-19 |
| CMP-AC-F-045 | CMP-TC-F-045-01 | CMP-BE-20, CMP-BR-08 |
| CMP-AC-F-046 | CMP-TC-F-046-01, CMP-TC-F-046-02, CMP-TC-F-046-03 | CMP-BE-20, CMP-BR-08 |
| CMP-AC-F-047 | CMP-TC-F-047-01 | CMP-BE-20 |
| CMP-AC-F-048 | CMP-TC-F-048-01 | CMP-BE-20 |
| CMP-AC-F-049 | CMP-TC-F-049-01 | CMP-BE-20 |
| CMP-AC-F-050 | CMP-TC-F-050-01 | CMP-BE-21, CMP-BR-07 |
| CMP-AC-F-051 | CMP-TC-F-051-01, CMP-TC-F-051-02 | CMP-BE-22, CMP-BR-07 |
| CMP-AC-F-052 | CMP-TC-F-052-01 | CMP-BE-22 |
| CMP-AC-F-053 | CMP-TC-F-053-01, CMP-TC-F-053-02, CMP-TC-F-053-03 | CMP-BE-22 |
| CMP-AC-F-054 | CMP-TC-F-054-01 | CMP-BE-23 |
| CMP-AC-F-055 | CMP-TC-F-055-01 | CMP-BE-23 |
| CMP-AC-F-056 | CMP-TC-F-056-01 | CMP-BE-21 |
| CMP-AC-F-057 | CMP-TC-F-057-01, CMP-TC-F-057-02 | CMP-BE-24 |
| CMP-AC-F-058 | CMP-TC-F-058-01 | CMP-BE-24 |

ACs covered: 58 of 58.

### Requirements with no test case

None. Every CMP-BE and CMP-BR requirement has at least one test case.

Requirements checked: 40 (CMP-BE 26, CMP-BR 14).
