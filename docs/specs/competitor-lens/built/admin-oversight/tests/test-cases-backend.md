# Admin oversight (ADM) – Backend Test Cases

Source: `requirements-backend.md` and `acceptance-criteria-backend.md` (Section A, Functional AC). This file and `test-cases-backend.json` are generated from the same test case data; the JSON is read by the Playwright runner.

## Test plan summary

**Scope:** the backend API for admin oversight: `GET /admin/comparisons`, `GET /admin/comparisons/{comparisonId}`, `GET /admin/ai-activity`, `GET /admin/vendor-failures`, and the administrator CSV report route `GET /admin/comparisons/{comparisonId}/report.csv`. Front-end behaviour is out of scope (see `acceptance-criteria-frontend.md`).

**Test types:** functional only (API). Every test case is type `functional`. There are no UI test cases in this file.

**Environment:** `env:TEST_BASE_URL` points to a local or staging API. Do not run against production: the fixture data writes rows.

**Test identities.** Only test accounts are used. Emails and passwords come from environment variables; no value is written in this file.

| Identity | Email and password (environment names) | Used for |
|---|---|---|
| Admin test identity | env:TEST_ADMIN_EMAIL / env:TEST_ADMIN_PASSWORD | Approved, role admin. Stands in for "Sam" in ADM-AC-F-005. |
| Second admin test identity | env:TEST_ADMIN2_EMAIL / env:TEST_ADMIN2_PASSWORD | Approved, role admin. Changes Sam's role in ADM-AC-F-005 only. |
| Member test identity | env:TEST_MEMBER_EMAIL / env:TEST_MEMBER_PASSWORD | Approved, role user. Non-admin. |
| Pending test identity | env:TEST_PENDING_EMAIL / env:TEST_PENDING_PASSWORD | Account status pending. |
| Blocked test identity | env:TEST_BLOCKED_EMAIL / env:TEST_BLOCKED_PASSWORD | Account status blocked. |
| AI service identity | env:TEST_SERVICE_IDENTITY_EMAIL | Actor on AI audit records. Not a sign-in account. |

**Fixture data.** Seeded rows are created before the test that names them and reset afterwards. Fixture owners Ana, Ben and Cara are seeded accounts with the addresses ana@example.com, ben@example.com and cara@example.com. They are not signed in. Calendar dates in the ACs (for example 1 December) are seeded on those dates in the test year. Relative times (N days ago, N hours ago) are measured from the time of the request. Each test records the numeric id of the seeded row it needs.

**Requests.** The request field names the call. Query parameter names come from the API contract: `userId` (owner filter), `search`, `limit`, `offset`, `period`.

**Status codes.** The ACs name refusal messages only. HTTP status codes are asserted only where `ADM-BE-10` states them (404 for an unknown comparison, 400 for an invalid comparison id). Other refusal status codes are not asserted (see Q-04).

**Set-up route.** ADM-AC-F-005 changes Sam's role with `PATCH /admin/users/{userId}`. That route is outside this spec and is used only as a set-up step.

## Test cases

### Access to admin oversight views

#### ADM-TC-F-001-01 – Visitor who is not signed in is refused the comparison list

| Field | Value |
|---|---|
| AC | ADM-AC-F-001 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-01, ADM-BR-01 |
| Request | GET /admin/comparisons (sent with no session) |
| Preconditions | No session is active. At least one comparison exists in the system. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | none (no session) |
| expected_message | Sign in required. |

**Steps**

1. Make sure no session is active.
2. Send the request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Sign in required."
- The response holds no comparison records.

#### ADM-TC-F-002-01 – Pending member is refused the AI activity ledger

| Field | Value |
|---|---|
| AC | ADM-AC-F-002 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-02, ADM-BR-01 |
| Request | GET /admin/ai-activity |
| Preconditions | The pending test identity has an account with status pending and is signed in. At least one AI audit record exists. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_PENDING_EMAIL |
| password | env:TEST_PENDING_PASSWORD |
| expected_access_state | pending |

**Steps**

1. Sign in as the pending test identity.
2. Send the request in the request field.
3. Read the response.

**Expected result**

- The request is refused and the access state in the response is "pending".
- The response holds no audit records.

#### ADM-TC-F-003-01 – Blocked member is refused the vendor failure summary

| Field | Value |
|---|---|
| AC | ADM-AC-F-003 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-02, ADM-BR-01 |
| Request | GET /admin/vendor-failures |
| Preconditions | The blocked test identity has an account with status blocked and is signed in. At least one scrape failure with vendor failures exists. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_BLOCKED_EMAIL |
| password | env:TEST_BLOCKED_PASSWORD |
| expected_access_state | blocked |

**Steps**

1. Sign in as the blocked test identity.
2. Send the request in the request field.
3. Read the response.

**Expected result**

- The request is refused and the access state in the response is "blocked".
- The response holds no vendor failure data.

#### ADM-TC-F-004-01 – Approved member is refused the list of all comparisons

| Field | Value |
|---|---|
| AC | ADM-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-03, ADM-BR-01 |
| Request | GET /admin/comparisons |
| Preconditions | The member test identity (env:TEST_MEMBER_EMAIL) has an approved account with the user role and is signed in. At least one comparison exists. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_MEMBER_EMAIL |
| password | env:TEST_MEMBER_PASSWORD |
| expected_message | Administrator access required. |

**Steps**

1. Sign in as the member test identity.
2. Send the request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Administrator access required."
- The response holds no oversight data.

#### ADM-TC-F-004-02 – Approved member is refused the detail of one comparison

| Field | Value |
|---|---|
| AC | ADM-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-03, ADM-BR-01 |
| Request | GET /admin/comparisons/{comparisonId} |
| Preconditions | The member test identity (env:TEST_MEMBER_EMAIL) has an approved account with the user role and is signed in. At least one comparison exists. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_MEMBER_EMAIL |
| password | env:TEST_MEMBER_PASSWORD |
| expected_message | Administrator access required. |
| comparisonId | id of any existing comparison (recorded in the fixture) |

**Steps**

1. Sign in as the member test identity.
2. Send the request in the request field with the comparison id from the test data.
3. Read the response.

**Expected result**

- The request is refused with the message "Administrator access required."
- The response holds no oversight data.

#### ADM-TC-F-004-03 – Approved member is refused the AI activity ledger

| Field | Value |
|---|---|
| AC | ADM-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-03, ADM-BR-01 |
| Request | GET /admin/ai-activity |
| Preconditions | The member test identity (env:TEST_MEMBER_EMAIL) has an approved account with the user role and is signed in. At least one comparison exists. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_MEMBER_EMAIL |
| password | env:TEST_MEMBER_PASSWORD |
| expected_message | Administrator access required. |

**Steps**

1. Sign in as the member test identity.
2. Send the request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Administrator access required."
- The response holds no oversight data.

#### ADM-TC-F-004-04 – Approved member is refused the vendor failure summary

| Field | Value |
|---|---|
| AC | ADM-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-03, ADM-BR-01 |
| Request | GET /admin/vendor-failures |
| Preconditions | The member test identity (env:TEST_MEMBER_EMAIL) has an approved account with the user role and is signed in. At least one comparison exists. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_MEMBER_EMAIL |
| password | env:TEST_MEMBER_PASSWORD |
| expected_message | Administrator access required. |

**Steps**

1. Sign in as the member test identity.
2. Send the request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Administrator access required."
- The response holds no oversight data.

#### ADM-TC-F-005-01 – Administrator loses access and is refused on the next request

| Field | Value |
|---|---|
| AC | ADM-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-04, ADM-BR-01 |
| Request | Session B: PATCH /admin/users/{userId} to set Sam's role to user (set-up step). Session A: GET /admin/comparisons |
| Preconditions | Sam is the admin test identity (env:TEST_ADMIN_EMAIL), an approved administrator. Sam is signed in on session A and session A stays open. The second admin test identity (env:TEST_ADMIN2_EMAIL) is an approved administrator and is signed in on session B. |

**Test data**

| Field | Value |
|---|---|
| sam | env:TEST_ADMIN_EMAIL |
| other_administrator | env:TEST_ADMIN2_EMAIL |
| sam_new_role | user |

**Steps**

1. In session B, sign in as the second admin test identity.
2. In session B, change Sam's role from administrator to an ordinary member, using the user management route (set-up step outside this spec).
3. In session A, which is still open, send the list request in the request field.
4. Read the response.

**Expected result**

- Sam is refused with the message "Administrator access required."
- The response holds no comparison records.

### All comparisons list

#### ADM-TC-F-010-01 – Administrator sees comparisons from every member, newest first

| Field | Value |
|---|---|
| AC | ADM-AC-F-010 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-05, ADM-BE-08, ADM-BE-11 |
| Request | GET /admin/comparisons |
| Preconditions | Three comparisons exist: Ana's url comparison of acme.example created 1 December; Ben's text comparison "Northwind pricing page" created 3 December; Cara's url comparison of globex.example created 2 December. Owners ana@example.com, ben@example.com and cara@example.com are seeded accounts and are not signed in. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |

- expected_order (exact text, entries separated by the pipe character): ben@example.com | text | Northwind pricing page; cara@example.com | url | globex.example; ana@example.com | url | acme.example

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with no filters.
3. Read the items in the order returned.
4. Check each item's fields.

**Expected result**

- The list holds all three comparisons in this order: Ben's, Cara's, then Ana's.
- Each item shows the owner's email, input type, input value, provider, status and created time.

#### ADM-TC-F-011-01 – Administrator sees a comparison that a member has not yet finished

| Field | Value |
|---|---|
| AC | ADM-AC-F-011 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-08, ADM-BE-11 |
| Request | GET /admin/comparisons |
| Preconditions | Ana's comparison of acme.example has status running (processing not finished). The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_status | running |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Find the item for Ana's acme.example comparison.
4. Read its status.

**Expected result**

- The item for Ana's acme.example comparison shows the status "running".

#### ADM-TC-F-012-01 – Owner filter shows only that member's comparisons

| Field | Value |
|---|---|
| AC | ADM-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-06, ADM-BE-05 |
| Request | GET /admin/comparisons?userId={Ana's id} |
| Preconditions | Ana has 2 comparisons and Ben has 1 comparison. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| userId | id of Ana's seeded account (recorded in the fixture) |
| expected_count | 2 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field, with the owner filter set to Ana's id.
3. Read the items and the total.

**Expected result**

- The list holds 2 comparisons, both with the owner email ana@example.com.
- The total is 2.

#### ADM-TC-F-013-01 – Search finds a comparison by part of its input, ignoring letter case

| Field | Value |
|---|---|
| AC | ADM-AC-F-013 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-06 |
| Request | GET /admin/comparisons?search=CLOUD%20pri |
| Preconditions | A comparison with the input value "Acme Cloud Pricing" exists. No other comparison has an input value or owner email containing "cloud pri". The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search | CLOUD pri |
| matching_input_value | Acme Cloud Pricing |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the items.

**Expected result**

- The list holds the comparison whose input value is "Acme Cloud Pricing".

#### ADM-TC-F-013-02 – Search ignores letter case: lower-case search finds the same comparison

| Field | Value |
|---|---|
| AC | ADM-AC-F-013 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-06 |
| Request | GET /admin/comparisons?search=cloud%20pri |
| Preconditions | The same data as ADM-TC-F-013-01. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search | cloud pri |
| matching_input_value | Acme Cloud Pricing |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the items.

**Expected result**

- The list holds the comparison whose input value is "Acme Cloud Pricing".

#### ADM-TC-F-014-01 – Search finds a comparison by the owner's email

| Field | Value |
|---|---|
| AC | ADM-AC-F-014 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-06 |
| Request | GET /admin/comparisons?search=ana%40example |
| Preconditions | Ana, whose email is ana@example.com, owns a comparison of acme.example. No other comparison has an input value or owner email containing "ana@example". The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search | ana@example |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the items.

**Expected result**

- The list holds Ana's acme.example comparison.

#### ADM-TC-F-015-01 – Search with no match returns an empty list with a total of zero

| Field | Value |
|---|---|
| AC | ADM-AC-F-015 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-06 |
| Request | GET /admin/comparisons?search=zzz-no-match |
| Preconditions | No comparison has the input value or owner email "zzz-no-match". The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search | zzz-no-match |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the items and the total.

**Expected result**

- The list holds no comparisons.
- The total is 0.

#### ADM-TC-F-016-01 – Empty search applies no filter

| Field | Value |
|---|---|
| AC | ADM-AC-F-016 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BR-04, ADM-BE-06 |
| Request | GET /admin/comparisons?search= |
| Preconditions | There are 4 comparisons in total. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search | (empty) |
| expected_total | 4 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with the search left empty.
3. Read the items and the total.

**Expected result**

- The list holds all 4 comparisons.
- The total is 4.

#### ADM-TC-F-017-01 – Search text of exactly 200 characters is accepted

| Field | Value |
|---|---|
| AC | ADM-AC-F-017 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-06, ADM-BR-04 |
| Request | GET /admin/comparisons?search=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa |
| Preconditions | There are comparisons in the system. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search_length | 200 |
| search_text | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with 200 characters of search text.
3. Read the response.

**Expected result**

- The search is accepted and the list is shown, with items and a total.
- The request is not refused.

#### ADM-TC-F-018-01 – Search text of 201 characters is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-018 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BR-04 |
| Request | GET /admin/comparisons?search=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| search_length | 201 |
| search_text | aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with 201 characters of search text.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid comparison filters."
- The response holds no comparison records.

#### ADM-TC-F-019-01 – Page of 100 is accepted and holds at most 100 comparisons

| Field | Value |
|---|---|
| AC | ADM-AC-F-019 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BR-03 |
| Request | GET /admin/comparisons?limit=100&offset=0 |
| Preconditions | There are 150 comparisons in the system. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| limit | 100 |
| offset | 0 |
| seeded_total | 150 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Count the items and read the total.

**Expected result**

- The request is not refused.
- The list holds 100 comparisons.
- The total is 150.

#### ADM-TC-F-019-02 – Page size of 1 (lower limit) is accepted and holds one comparison

| Field | Value |
|---|---|
| AC | ADM-AC-F-019 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BR-03, ADM-BE-07 |
| Request | GET /admin/comparisons?limit=1&offset=0 |
| Preconditions | There are 150 comparisons in the system. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| limit | 1 |
| offset | 0 |
| seeded_total | 150 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Count the items and read the total.

**Expected result**

- The request is not refused.
- The list holds 1 comparison.
- The total is 150.

#### ADM-TC-F-020-01 – Page size of 101 is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-020 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BR-03 |
| Request | GET /admin/comparisons?limit=101 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| limit | 101 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid comparison filters."

#### ADM-TC-F-021-01 – Page size of 0 is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-021 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BR-03 |
| Request | GET /admin/comparisons?limit=0 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| limit | 0 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid comparison filters."

#### ADM-TC-F-022-01 – List without paging choices shows 25 comparisons from the start

| Field | Value |
|---|---|
| AC | ADM-AC-F-022 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BR-03 |
| Request | GET /admin/comparisons (no limit or offset sent) |
| Preconditions | There are 30 comparisons in the system. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |
| Blocked by | Q-08 (see Open questions) |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_default_limit | 25 |
| seeded_total | 30 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with no paging choices.
3. Count the items and read the total.

**Expected result**

- The list holds the first 25 comparisons, newest first.
- The total is 30.

#### ADM-TC-F-023-01 – Page beyond the last record is empty but still reports the total

| Field | Value |
|---|---|
| AC | ADM-AC-F-023 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07 |
| Request | GET /admin/comparisons?offset=30 |
| Preconditions | There are 30 comparisons in the system. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| offset | 30 |
| seeded_total | 30 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with the offset set to 30.
3. Read the items and the total.

**Expected result**

- The list holds no comparisons.
- The total is 30.

#### ADM-TC-F-023-02 – Negative offset is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-023 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BR-03 |
| Request | GET /admin/comparisons?offset=-1 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| offset | -1 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid comparison filters."

#### ADM-TC-F-024-01 – Owner filter of zero is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-024 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-07, ADM-BE-06 |
| Request | GET /admin/comparisons?userId=0 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| userId | 0 |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with the owner filter set to 0.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid comparison filters."

#### ADM-TC-F-024-02 – Owner filter that is not a whole number is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-024 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-06, ADM-BE-07 |
| Request | GET /admin/comparisons?userId=abc |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| userId | abc |

**Steps**

1. Sign in as the admin test identity.
2. Send the list request in the request field with the owner filter set to abc.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid comparison filters."

### Comparison detail

#### ADM-TC-F-030-01 – Administrator opens a completed comparison and sees everything recorded

| Field | Value |
|---|---|
| AC | ADM-AC-F-030 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-09, ADM-BE-11 |
| Request | GET /admin/comparisons/{comparisonId} |
| Preconditions | Ana's comparison of acme.example (input type url) has status done, with 3 competitor results, a comparison table, a SWOT analysis and a summary. Processing was completed by the service identity on 2 December. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | id of Ana's acme.example comparison (recorded in the fixture) |
| owner_email | ana@example.com |
| input_type | url |
| input_value | acme.example |
| status | done |
| competitor_results | 3 |
| processed_by_email | env:TEST_SERVICE_IDENTITY_EMAIL |
| processed_on | 2 December |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field with Ana's comparison id.
3. Read every field in the response.

**Expected result**

- The detail shows the owner email ana@example.com, input type url, input value acme.example, provider, status done and created time.
- It also shows the progress step, the 3 competitor results, the comparison results, the SWOT results, the summary, the processed-by email (the service identity) and the processed time on 2 December.

#### ADM-TC-F-031-01 – Failed comparison shows the recorded error

| Field | Value |
|---|---|
| AC | ADM-AC-F-031 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-09 |
| Request | GET /admin/comparisons/{comparisonId} |
| Preconditions | Ben's comparison of globex.example has status failed with the error "Vendor website could not be read.". The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | id of Ben's globex.example comparison (recorded in the fixture) |
| expected_status | failed |
| expected_error | Vendor website could not be read. |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field with Ben's comparison id.
3. Read the status and the error in the response.

**Expected result**

- The status shows "failed".
- The error "Vendor website could not be read." is shown.

#### ADM-TC-F-032-01 – Comparison with no processing record shows empty fields as not recorded

| Field | Value |
|---|---|
| AC | ADM-AC-F-032 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-09 |
| Request | GET /admin/comparisons/{comparisonId} |
| Preconditions | Cara's comparison of initech.example is still running and has no summary and no processing record. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | id of Cara's initech.example comparison (recorded in the fixture) |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field with Cara's comparison id.
3. Read the processed-by email, the processed-at time and the summary.

**Expected result**

- The processed-by email is shown as empty (null).
- The processed-at time is shown as empty (null).
- The summary is shown as empty (null).

#### ADM-TC-F-033-01 – Unknown comparison number is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-033 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-10 |
| Request | GET /admin/comparisons/999999 |
| Preconditions | No comparison has the number 999999. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | 999999 |
| expected_http_status | 404 |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field.
3. Read the response.

**Expected result**

- The request is refused with HTTP status 404 and the message "Comparison not found."

#### ADM-TC-F-034-01 – Comparison number of zero is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-034 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-10 |
| Request | GET /admin/comparisons/0 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | 0 |
| expected_http_status | 400 |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field.
3. Read the response.

**Expected result**

- The request is refused with HTTP status 400 and the message "Invalid comparison id."

#### ADM-TC-F-034-02 – Negative comparison number is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-034 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-10 |
| Request | GET /admin/comparisons/-1 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | -1 |
| expected_http_status | 400 |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field.
3. Read the response.

**Expected result**

- The request is refused with HTTP status 400 and the message "Invalid comparison id."

#### ADM-TC-F-034-03 – Comparison number that is not a number is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-034 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-10 |
| Request | GET /admin/comparisons/abc |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | abc |
| expected_http_status | 400 |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field.
3. Read the response.

**Expected result**

- The request is refused with HTTP status 400 and the message "Invalid comparison id."

#### ADM-TC-F-035-01 – Opening a comparison does not change it

| Field | Value |
|---|---|
| AC | ADM-AC-F-035 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BR-02, ADM-BE-09 |
| Request | GET /admin/comparisons/{comparisonId} and GET /admin/comparisons |
| Preconditions | Ana's comparison of acme.example has status done and a recorded summary. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | id of Ana's acme.example comparison (recorded in the fixture) |
| expected_status | done |

**Steps**

1. Sign in as the admin test identity.
2. Send the detail request in the request field and note the status and the summary.
3. Send the detail request again to open the comparison.
4. Send the list request in the request field and find Ana's acme.example comparison.
5. Compare the status and summary with the first reading.

**Expected result**

- The comparison still has status done and the same summary.
- The comparison list still shows the same record once.

### AI activity ledger

#### ADM-TC-F-040-01 – Ledger lists AI actions newest first, showing the service identity and the member

| Field | Value |
|---|---|
| AC | ADM-AC-F-040 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-12, ADM-BE-13 |
| Request | GET /admin/ai-activity |
| Preconditions | An AI action was taken for Ana on 1 December by the service identity. An AI action was taken for Ben on 3 December by the service identity. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| actor_email | env:TEST_SERVICE_IDENTITY_EMAIL |
| first_record_user_email | ben@example.com |
| second_record_user_email | ana@example.com |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field.
3. Read the first and second records and their actor and member emails.

**Expected result**

- The first record is Ben's action and the second is Ana's.
- Each record shows the actor email as the service identity and the user-acted-for email as the member.

#### ADM-TC-F-041-01 – Ledger record shows the usage and timing details that were recorded

| Field | Value |
|---|---|
| AC | ADM-AC-F-041 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-13 |
| Request | GET /admin/ai-activity |
| Preconditions | An AI comparison action for Ana used a provider and model, 1,200 input tokens, 300 output tokens, took 2,500 milliseconds, and fetched 4 pages with 1 failed. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| input_tokens | 1200 |
| output_tokens | 300 |
| duration_ms | 2500 |
| pages_fetched | 4 |
| pages_failed | 1 |
| provider_and_model | as recorded in the fixture |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field.
3. Find Ana's record for the comparison action.
4. Read its usage and timing fields.

**Expected result**

- That record shows the provider and model that were recorded, 1200 input tokens, 300 output tokens, 2500 milliseconds, 4 pages fetched and 1 page failed.

#### ADM-TC-F-042-01 – Failed AI action shows the failure and its error text

| Field | Value |
|---|---|
| AC | ADM-AC-F-042 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-13 |
| Request | GET /admin/ai-activity |
| Preconditions | An AI action for Ana failed with the error "Provider request timed out.". The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_success | false |
| expected_error | Provider request timed out. |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field.
3. Find Ana's failed record.
4. Read the success flag and the error.

**Expected result**

- That record shows success as false.
- It shows the error "Provider request timed out.".

#### ADM-TC-F-043-01 – Ledger record with unrecorded details shows them as empty

| Field | Value |
|---|---|
| AC | ADM-AC-F-043 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-13 |
| Request | GET /admin/ai-activity |
| Preconditions | An AI action for Ana has no provider, model, token counts or page counts recorded. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected | provider, model, input tokens, output tokens, pages fetched and pages failed are null |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field.
3. Find Ana's record for that action.
4. Read the provider, model, token and page fields.

**Expected result**

- That record shows the provider, model, input tokens, output tokens, pages fetched and pages failed as empty (null).

#### ADM-TC-F-044-01 – Ledger shows 25 records per page by default

| Field | Value |
|---|---|
| AC | ADM-AC-F-044 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-12, ADM-BR-03 |
| Request | GET /admin/ai-activity (no limit or offset sent) |
| Preconditions | There are 30 AI actions in the ledger. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |
| Blocked by | Q-08 (see Open questions) |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_default_limit | 25 |
| seeded_total | 30 |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field with no paging choices.
3. Count the records and read the total.

**Expected result**

- The ledger holds the 25 newest records.
- The total is 30.

#### ADM-TC-F-045-01 – Ledger page size of 101 is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-045 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-12, ADM-BR-03 |
| Request | GET /admin/ai-activity?limit=101 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| limit | 101 |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid AI activity page."

#### ADM-TC-F-045-02 – Ledger page size of 0 is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-045 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-12, ADM-BR-03 |
| Request | GET /admin/ai-activity?limit=0 |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| limit | 0 |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid AI activity page."

#### ADM-TC-F-046-01 – Viewing the ledger does not change any record

| Field | Value |
|---|---|
| AC | ADM-AC-F-046 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-14, ADM-BR-02 |
| Request | GET /admin/ai-activity |
| Preconditions | The ledger holds 30 AI actions. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| seeded_total | 30 |

**Steps**

1. Sign in as the admin test identity.
2. Send the ledger request in the request field and note the total and the records.
3. Send the ledger request again to view the ledger.
4. Compare the total and the records with the first reading.

**Expected result**

- The ledger still holds 30 AI actions.
- The records shown are unchanged from the first view.

### Vendor failure summary

#### ADM-TC-F-050-01 – Period defaults to all time

| Field | Value |
|---|---|
| AC | ADM-AC-F-050 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-15, ADM-BR-06 |
| Request | GET /admin/vendor-failures (no period sent) |
| Preconditions | A vendor failure for shop.example was recorded 100 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| days_ago | 100 |
| expected_site | https://shop.example |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with no period.
3. Read the vendor list.

**Expected result**

- A vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-051-01 – Unknown period is refused

| Field | Value |
|---|---|
| AC | ADM-AC-F-051 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-15 |
| Request | GET /admin/vendor-failures?period=2d |
| Preconditions | The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 2d |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 2d.
3. Read the response.

**Expected result**

- The request is refused with the message "Invalid vendor failure period."

#### ADM-TC-F-051-02 – Period all is accepted and gives the same list as no period

| Field | Value |
|---|---|
| AC | ADM-AC-F-051 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-15, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=all |
| Preconditions | The same data as ADM-TC-F-050-01. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | all |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to all.
3. Read the vendor list.

**Expected result**

- The request is accepted and returns the same vendor list as the request without a period.

#### ADM-TC-F-052-01 – Period 7d keeps a failure recorded 6 days ago

| Field | Value |
|---|---|
| AC | ADM-AC-F-052 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-16, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=7d |
| Preconditions | A vendor failure for shop.example was recorded 6 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 7d |
| days_ago | 6 |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| expected | listed |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 7d.
3. Read the vendor list.

**Expected result**

- A vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-052-02 – Period 7d drops a failure recorded 8 days ago

| Field | Value |
|---|---|
| AC | ADM-AC-F-052 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-16, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=7d |
| Preconditions | A vendor failure for shop.example was recorded 8 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 7d |
| days_ago | 8 |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| expected | not listed |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 7d.
3. Read the vendor list.

**Expected result**

- No vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-052-03 – Period 30d keeps a failure recorded 29 days ago

| Field | Value |
|---|---|
| AC | ADM-AC-F-052 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-16, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=30d |
| Preconditions | A vendor failure for shop.example was recorded 29 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 30d |
| days_ago | 29 |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| expected | listed |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 30d.
3. Read the vendor list.

**Expected result**

- A vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-052-04 – Period 30d drops a failure recorded 31 days ago

| Field | Value |
|---|---|
| AC | ADM-AC-F-052 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-16, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=30d |
| Preconditions | A vendor failure for shop.example was recorded 31 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 30d |
| days_ago | 31 |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| expected | not listed |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 30d.
3. Read the vendor list.

**Expected result**

- No vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-052-05 – Period 90d keeps a failure recorded 89 days ago

| Field | Value |
|---|---|
| AC | ADM-AC-F-052 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-16, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=90d |
| Preconditions | A vendor failure for shop.example was recorded 89 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 90d |
| days_ago | 89 |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| expected | listed |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 90d.
3. Read the vendor list.

**Expected result**

- A vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-052-06 – Period 90d drops a failure recorded 91 days ago

| Field | Value |
|---|---|
| AC | ADM-AC-F-052 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-16, ADM-BR-06 |
| Request | GET /admin/vendor-failures?period=90d |
| Preconditions | A vendor failure for shop.example was recorded 91 days ago in a scrape audit record with the error text below. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 90d |
| days_ago | 91 |
| error_text | Vendor website evidence unavailable or incomplete: Example Shop (https://shop.example) — page timed out |
| expected | not listed |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 90d.
3. Read the vendor list.

**Expected result**

- No vendor with the site "https://shop.example" is listed.

#### ADM-TC-F-053-01 – Records that are not vendor failures are ignored

| Field | Value |
|---|---|
| AC | ADM-AC-F-053 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-17, ADM-BR-08 |
| Request | GET /admin/vendor-failures |
| Preconditions | A scrape record for shop.example has the error "Page could not be read: Example Shop (https://shop.example) — page timed out", which does not begin with the vendor failure prefix. A non-scrape AI action has the error "Provider request failed for https://shop.example". No other vendor failure data exists. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_total | 0 |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the vendor list and the total.

**Expected result**

- No vendor with the site "https://shop.example" is listed.
- The total is 0.

#### ADM-TC-F-054-01 – Entries without a valid site address are skipped and the rest still count

| Field | Value |
|---|---|
| AC | ADM-AC-F-054 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-17 |
| Request | GET /admin/vendor-failures |
| Preconditions | A scrape failure has the error text below: one entry names Mystery Store with no site address, and one names Acme Parts with the site https://acme.example/shop. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_vendor | Acme Parts |
| expected_site | https://acme.example |

- error_text (exact text, entries separated by the pipe character): Vendor website evidence unavailable or incomplete: Mystery Store | Acme Parts (https://acme.example/shop)

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the vendor list.

**Expected result**

- A vendor named "Acme Parts" is listed with the site "https://acme.example". "Mystery Store" is not listed.

#### ADM-TC-F-055-01 – Missing failure reason is replaced with the standard text

| Field | Value |
|---|---|
| AC | ADM-AC-F-055 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-18 |
| Request | GET /admin/vendor-failures |
| Preconditions | A scrape failure has the error text below, which lists Acme Parts with no reason. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| error_text | Vendor website evidence unavailable or incomplete: Acme Parts (https://acme.example) |
| expected_reason | No page-level failure reason was recorded. |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Find Acme Parts in the vendor list.
4. Read its latest failure reason.

**Expected result**

- The latest failure reason for "Acme Parts" is "No page-level failure reason was recorded."

#### ADM-TC-F-056-01 – Www and http variants of one site are counted as one vendor

| Field | Value |
|---|---|
| AC | ADM-AC-F-056 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-18, ADM-BE-19, ADM-BR-09 |
| Request | GET /admin/vendor-failures |
| Preconditions | A scrape failure for Ana's comparison lists Acme Parts (http://www.Acme.example/a). A scrape failure for Ben's comparison lists Acme Parts (https://acme.example/b). The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| error_text_ana | Vendor website evidence unavailable or incomplete: Acme Parts (http://www.Acme.example/a) |
| error_text_ben | Vendor website evidence unavailable or incomplete: Acme Parts (https://acme.example/b) |
| expected_site | https://acme.example |
| expected_affected_comparisons | 2 |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Count the vendors with the site https://acme.example.
4. Read its affected comparison count.

**Expected result**

- One vendor is listed with the site "https://acme.example".
- It shows 2 affected comparisons.

#### ADM-TC-F-057-01 – Same vendor failing twice in one comparison is counted once

| Field | Value |
|---|---|
| AC | ADM-AC-F-057 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-19, ADM-BR-08 |
| Request | GET /admin/vendor-failures |
| Preconditions | Two scrape failures for Ana's comparison both list Acme Parts (https://acme.example). The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| error_text | Vendor website evidence unavailable or incomplete: Acme Parts (https://acme.example) |
| expected_affected_comparisons | 1 |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Find Acme Parts in the vendor list.
4. Read its affected comparison count.

**Expected result**

- "Acme Parts" shows 1 affected comparison.

#### ADM-TC-F-058-01 – Latest reason and time come from the most recent failure

| Field | Value |
|---|---|
| AC | ADM-AC-F-058 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-19 |
| Request | GET /admin/vendor-failures |
| Preconditions | A scrape failure on 1 December lists Acme Parts (https://acme.example) with the reason "robots.txt disallows reading". A scrape failure on 4 December lists Acme Parts (https://acme.example) with the reason "page timed out". The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| older_reason | robots.txt disallows reading |
| older_date | 1 December |
| newer_reason | page timed out |
| newer_date | 4 December |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Find Acme Parts in the vendor list.
4. Read its latest failure reason and latest failure time.

**Expected result**

- The latest failure reason for "Acme Parts" is "page timed out".
- The latest failure time is 4 December.

#### ADM-TC-F-059-01 – Vendors are ranked by affected comparisons, then latest failure

| Field | Value |
|---|---|
| AC | ADM-AC-F-059 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-20 |
| Request | GET /admin/vendor-failures |
| Preconditions | beta.example affects 3 comparisons with its latest failure on 2 December. alpha.example affects 3 comparisons with its latest failure on 4 December. gamma.example affects 1 comparison with its latest failure on 5 December. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_order | alpha.example; beta.example; gamma.example |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the order of the vendors in the list.

**Expected result**

- The vendors are listed in this order: "alpha.example", then "beta.example", then "gamma.example".

#### ADM-TC-F-059-02 – Vendors with the same count and latest failure time are ordered by site name

| Field | Value |
|---|---|
| AC | ADM-AC-F-059 |
| Type | Functional |
| Priority | Medium |
| Screen | n/a (API) |
| Requirement | ADM-BE-20 |
| Request | GET /admin/vendor-failures |
| Preconditions | charlie.example and delta.example each affect 2 comparisons, and both have their latest failure at the same time, 3 December. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| expected_order | charlie.example; delta.example |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the order of these two vendors in the list.

**Expected result**

- charlie.example is listed before delta.example.

#### ADM-TC-F-060-01 – Vendor list holds at most 100 sites while the total counts all of them

| Field | Value |
|---|---|
| AC | ADM-AC-F-060 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-20, ADM-BR-07 |
| Request | GET /admin/vendor-failures |
| Preconditions | 103 different vendor sites have recorded failures. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| seeded_vendor_sites | 103 |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Count the vendors in the list and read the total.

**Expected result**

- The list holds 100 vendors.
- The total is 103.

#### ADM-TC-F-061-01 – No recorded failures gives an empty summary

| Field | Value |
|---|---|
| AC | ADM-AC-F-061 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-20, ADM-BR-05, ADM-BE-21 |
| Request | GET /admin/vendor-failures |
| Preconditions | No scrape failure has been recorded. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the vendor list, the total and the alert.

**Expected result**

- The list holds no vendors.
- The total is 0.
- The alert is not triggered (the recent failure count is 0 and triggered is false).

### Vendor failure alert

#### ADM-TC-F-070-01 – Four recent failure records do not trigger the alert

| Field | Value |
|---|---|
| AC | ADM-AC-F-070 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-21, ADM-BR-05 |
| Request | GET /admin/vendor-failures |
| Preconditions | 4 scrape failure records with vendor failures were recorded in the last 24 hours. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| recent_records | 4 |
| expected_count | 4 |
| expected_triggered | false |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the recent failure count and the alert.

**Expected result**

- The recent failure count is 4.
- The alert is not triggered.

#### ADM-TC-F-071-01 – Five recent failure records trigger the alert

| Field | Value |
|---|---|
| AC | ADM-AC-F-071 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-21, ADM-BR-05 |
| Request | GET /admin/vendor-failures |
| Preconditions | 5 scrape failure records with vendor failures were recorded in the last 24 hours. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| recent_records | 5 |
| expected_count | 5 |
| expected_triggered | true |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the recent failure count and the alert.

**Expected result**

- The recent failure count is 5.
- The alert is triggered.

#### ADM-TC-F-072-01 – Alert window is fixed at 24 hours and ignores the chosen period

| Field | Value |
|---|---|
| AC | ADM-AC-F-072 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-21, ADM-BR-05 |
| Request | GET /admin/vendor-failures?period=7d |
| Preconditions | 6 scrape failure records with vendor failures were recorded 3 days ago. 4 scrape failure records with vendor failures were recorded 2 hours ago. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |
| Blocked by | Q-03 (see Open questions) |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| period | 7d |
| expected_count | 4 |
| expected_triggered | false |
| expected_window_hours | 24 |
| expected_threshold | 5 |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field with the period set to 7d.
3. Read the recent failure count, the alert, the window and the threshold.

**Expected result**

- The recent failure count is 4.
- The alert is not triggered.
- The alert reports a window of 24 hours and a threshold of 5.

#### ADM-TC-F-073-01 – Records older than 24 hours do not count toward the alert

| Field | Value |
|---|---|
| AC | ADM-AC-F-073 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-21, ADM-BR-05 |
| Request | GET /admin/vendor-failures |
| Preconditions | 5 scrape failure records with vendor failures were recorded 25 hours ago. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| records_age_hours | 25 |
| expected_count | 0 |
| expected_triggered | false |

**Steps**

1. Sign in as the admin test identity.
2. Send the vendor failure request in the request field.
3. Read the recent failure count and the alert.

**Expected result**

- The recent failure count is 0.
- The alert is not triggered.

### Comparison report downloads for administrators

#### ADM-TC-F-080-01 – Administrator downloads the report of a completed comparison

| Field | Value |
|---|---|
| AC | ADM-AC-F-080 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-22, ADM-BE-03 |
| Request | GET /admin/comparisons/{comparisonId}/report.csv |
| Preconditions | Ana's comparison of acme.example has status done. The admin test identity (env:TEST_ADMIN_EMAIL) has an approved account with the admin role and is signed in. |
| Blocked by | Q-05 (see Open questions) |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_ADMIN_EMAIL |
| password | env:TEST_ADMIN_PASSWORD |
| comparisonId | id of Ana's acme.example comparison (recorded in the fixture) |

**Steps**

1. Sign in as the admin test identity.
2. Send the CSV report request in the request field with Ana's comparison id.
3. Read the response.

**Expected result**

- The report is provided as a file for download.

#### ADM-TC-F-081-01 – Member is refused an administrator report download

| Field | Value |
|---|---|
| AC | ADM-AC-F-081 |
| Type | Functional |
| Priority | High |
| Screen | n/a (API) |
| Requirement | ADM-BE-22, ADM-BE-03 |
| Request | GET /admin/comparisons/{comparisonId}/report.csv |
| Preconditions | The member test identity owns a completed comparison, whose id is recorded in the test data. The member test identity (env:TEST_MEMBER_EMAIL) has an approved account with the user role and is signed in. |

**Test data**

| Field | Value |
|---|---|
| signed_in_as | env:TEST_MEMBER_EMAIL |
| password | env:TEST_MEMBER_PASSWORD |
| comparisonId | id of the member's completed comparison (recorded in the fixture) |
| expected_message | Administrator access required. |

**Steps**

1. Sign in as the member test identity.
2. Send the CSV report request in the request field with the member's comparison id.
3. Read the response.

**Expected result**

- The request is refused with the message "Administrator access required."

## Open questions

**Questions that block an expected result** (these test cases still exist and list the question in `blocked_by`; the conflict is not resolved here):

- **Q-03** (alert and period): blocks ADM-TC-F-072-01. The AC says the alert ignores the chosen period; the question asks whether that is intended.
- **Q-05** (report ownership): blocks ADM-TC-F-080-01. The AC gives only "provided as a file for download"; the report content and the owning area are not confirmed.
- **Q-08** (default page size): blocks ADM-TC-F-022-01 and ADM-TC-F-044-01. The back end defaults to 25; the front end requests 20. The ACs give 25.

**Behaviour the ACs do not specify, so it is not tested** (no expected result can be justified):

- **Q-02** (search wildcards): whether `%` and `_` in search text match literally. No case is written.
- **Q-04** (contract gap): HTTP status codes for refusals are not documented in the contract. Only 404 and 400 from ADM-BE-10 are asserted.
- **Q-07** (period meaning): the exact edges (exactly 7, 30 or 90 days; exactly 24 hours) are not in the ACs. The ACs use 6 and 8 days, 29 and 31, 89 and 91, and 2 and 25 hours; these give the same result under either reading.
- **Q-06** (volume): no volume or performance case; no AC covers it.
- **ADM-BE-22** (report content and 409 for an incomplete comparison): not in the ACs. Not tested.
- **Q-01** (documentation conflict about the vendor view): no effect on these expected results.

## Coverage

Acceptance criteria covered: 51 of 51. Test cases: 68 (functional 68, UI 0). Test cases with blocked_by: 4.

| AC | Scenario | Test cases | Requirements verified |
|---|---|---|---|
| ADM-AC-F-001 | Visitor who is not signed in is refused the comparison list | ADM-TC-F-001-01 | ADM-BE-01, ADM-BR-01 |
| ADM-AC-F-002 | Member whose account is pending approval is refused the AI activity ledger | ADM-TC-F-002-01 | ADM-BE-02, ADM-BR-01 |
| ADM-AC-F-003 | Member whose account is blocked is refused the vendor failure summary | ADM-TC-F-003-01 | ADM-BE-02, ADM-BR-01 |
| ADM-AC-F-004 | Approved member is refused each admin view | ADM-TC-F-004-01, ADM-TC-F-004-02, ADM-TC-F-004-03, ADM-TC-F-004-04 | ADM-BE-03, ADM-BR-01 |
| ADM-AC-F-005 | Administrator loses access and is refused on the next request | ADM-TC-F-005-01 | ADM-BE-04, ADM-BR-01 |
| ADM-AC-F-010 | Administrator sees comparisons from every member, newest first | ADM-TC-F-010-01 | ADM-BE-05, ADM-BE-08, ADM-BE-11 |
| ADM-AC-F-011 | Administrator sees a comparison that a member has not yet finished | ADM-TC-F-011-01 | ADM-BE-08, ADM-BE-11 |
| ADM-AC-F-012 | Owner filter shows only that member's comparisons | ADM-TC-F-012-01 | ADM-BE-05, ADM-BE-06 |
| ADM-AC-F-013 | Search finds a comparison by part of its input, ignoring letter case | ADM-TC-F-013-01, ADM-TC-F-013-02 | ADM-BE-06 |
| ADM-AC-F-014 | Search finds a comparison by the owner's email | ADM-TC-F-014-01 | ADM-BE-06 |
| ADM-AC-F-015 | Search with no match returns an empty list with a total of zero | ADM-TC-F-015-01 | ADM-BE-06 |
| ADM-AC-F-016 | Empty search applies no filter | ADM-TC-F-016-01 | ADM-BE-06, ADM-BR-04 |
| ADM-AC-F-017 | Search text of exactly 200 characters is accepted | ADM-TC-F-017-01 | ADM-BE-06, ADM-BR-04 |
| ADM-AC-F-018 | Search text of 201 characters is refused | ADM-TC-F-018-01 | ADM-BE-07, ADM-BR-04 |
| ADM-AC-F-019 | Page of 100 is accepted and holds at most 100 comparisons | ADM-TC-F-019-01, ADM-TC-F-019-02 | ADM-BE-07, ADM-BR-03 |
| ADM-AC-F-020 | Page size of 101 is refused | ADM-TC-F-020-01 | ADM-BE-07, ADM-BR-03 |
| ADM-AC-F-021 | Page size of 0 is refused | ADM-TC-F-021-01 | ADM-BE-07, ADM-BR-03 |
| ADM-AC-F-022 | List without paging choices shows 25 comparisons from the start | ADM-TC-F-022-01 | ADM-BE-07, ADM-BR-03 |
| ADM-AC-F-023 | Page beyond the last record is empty but still reports the total | ADM-TC-F-023-01, ADM-TC-F-023-02 | ADM-BE-07, ADM-BR-03 |
| ADM-AC-F-024 | Owner filter of zero is refused | ADM-TC-F-024-01, ADM-TC-F-024-02 | ADM-BE-06, ADM-BE-07 |
| ADM-AC-F-030 | Administrator opens a completed comparison and sees everything recorded | ADM-TC-F-030-01 | ADM-BE-09, ADM-BE-11 |
| ADM-AC-F-031 | Failed comparison shows the recorded error | ADM-TC-F-031-01 | ADM-BE-09 |
| ADM-AC-F-032 | Comparison with no processing record shows empty fields as not recorded | ADM-TC-F-032-01 | ADM-BE-09 |
| ADM-AC-F-033 | Unknown comparison number is refused | ADM-TC-F-033-01 | ADM-BE-10 |
| ADM-AC-F-034 | Comparison number that is not a positive whole number is refused | ADM-TC-F-034-01, ADM-TC-F-034-02, ADM-TC-F-034-03 | ADM-BE-10 |
| ADM-AC-F-035 | Opening a comparison does not change it | ADM-TC-F-035-01 | ADM-BE-09, ADM-BR-02 |
| ADM-AC-F-040 | Ledger lists AI actions newest first, showing the service identity and the member | ADM-TC-F-040-01 | ADM-BE-12, ADM-BE-13 |
| ADM-AC-F-041 | Ledger record shows the usage and timing details that were recorded | ADM-TC-F-041-01 | ADM-BE-13 |
| ADM-AC-F-042 | Failed AI action shows the failure and its error text | ADM-TC-F-042-01 | ADM-BE-13 |
| ADM-AC-F-043 | Ledger record with unrecorded details shows them as empty | ADM-TC-F-043-01 | ADM-BE-13 |
| ADM-AC-F-044 | Ledger shows 25 records per page by default | ADM-TC-F-044-01 | ADM-BE-12, ADM-BR-03 |
| ADM-AC-F-045 | Ledger page size of 101 is refused | ADM-TC-F-045-01, ADM-TC-F-045-02 | ADM-BE-12, ADM-BR-03 |
| ADM-AC-F-046 | Viewing the ledger does not change any record | ADM-TC-F-046-01 | ADM-BE-14, ADM-BR-02 |
| ADM-AC-F-050 | Period defaults to all time | ADM-TC-F-050-01 | ADM-BE-15, ADM-BR-06 |
| ADM-AC-F-051 | Unknown period is refused | ADM-TC-F-051-01, ADM-TC-F-051-02 | ADM-BE-15, ADM-BR-06 |
| ADM-AC-F-052 | Period keeps only failures from the chosen number of days | ADM-TC-F-052-01, ADM-TC-F-052-02, ADM-TC-F-052-03, ADM-TC-F-052-04, ADM-TC-F-052-05, ADM-TC-F-052-06 | ADM-BE-16, ADM-BR-06 |
| ADM-AC-F-053 | Records that are not vendor failures are ignored | ADM-TC-F-053-01 | ADM-BE-17, ADM-BR-08 |
| ADM-AC-F-054 | Entries without a valid site address are skipped and the rest still count | ADM-TC-F-054-01 | ADM-BE-17 |
| ADM-AC-F-055 | Missing failure reason is replaced with the standard text | ADM-TC-F-055-01 | ADM-BE-18 |
| ADM-AC-F-056 | Www and http variants of one site are counted as one vendor | ADM-TC-F-056-01 | ADM-BE-18, ADM-BE-19, ADM-BR-09 |
| ADM-AC-F-057 | Same vendor failing twice in one comparison is counted once | ADM-TC-F-057-01 | ADM-BE-19, ADM-BR-08 |
| ADM-AC-F-058 | Latest reason and time come from the most recent failure | ADM-TC-F-058-01 | ADM-BE-19 |
| ADM-AC-F-059 | Vendors are ranked by affected comparisons, then latest failure, then site name | ADM-TC-F-059-01, ADM-TC-F-059-02 | ADM-BE-20 |
| ADM-AC-F-060 | Vendor list holds at most 100 sites while the total counts all of them | ADM-TC-F-060-01 | ADM-BE-20, ADM-BR-07 |
| ADM-AC-F-061 | No recorded failures gives an empty summary | ADM-TC-F-061-01 | ADM-BE-20, ADM-BE-21, ADM-BR-05 |
| ADM-AC-F-070 | Four recent failure records do not trigger the alert | ADM-TC-F-070-01 | ADM-BE-21, ADM-BR-05 |
| ADM-AC-F-071 | Five recent failure records trigger the alert | ADM-TC-F-071-01 | ADM-BE-21, ADM-BR-05 |
| ADM-AC-F-072 | Alert window is fixed at 24 hours and ignores the chosen period | ADM-TC-F-072-01 | ADM-BE-21, ADM-BR-05 |
| ADM-AC-F-073 | Records older than 24 hours do not count toward the alert | ADM-TC-F-073-01 | ADM-BE-21, ADM-BR-05 |
| ADM-AC-F-080 | Administrator downloads the report of a completed comparison | ADM-TC-F-080-01 | ADM-BE-03, ADM-BE-22 |
| ADM-AC-F-081 | Member is refused an administrator report download | ADM-TC-F-081-01 | ADM-BE-03, ADM-BE-22 |

**Requirement IDs with no test case:** none.
