# Settings (backend) – Test Cases

Source: `acceptance-criteria-backend.md` (Section A, Functional AC) and `requirements-backend.md`. Requirement IDs are SET-BE-xx and SET-BR-xx. Test case IDs follow the AC: `SET-AC-F-001` gives `SET-TC-F-001-01`.

## Test plan summary

- **Scope:** the backend API for the Settings area: the two stored competitor counts (maximum and default), the settings reads for approved users, the administrator read and update, the competitor count on comparison creation, the daily allowance figures, and the access rules. Screen behaviour is in the frontend criteria and is not covered here.
- **Test types:** functional only. Each test is an API request, a database check, or a restart or configuration change in a test environment.
- **Environment:** a local or staging API with its own database. These tests change stored settings, create comparison records, and change the DAILY_LIMIT setting. Never run them against production.
- **Sign-in:** each request is sent as the named user through the project's test sign-in. Credentials come from environment variables and are not written in this file. The test users are ada@example.com and grace@example.com (administrators), sam@example.com (approved user, not an administrator), pending.user@example.com (access pending) and blocked.user@example.com (access blocked). The last two email addresses are chosen for these tests; the ACs do not name them.
- **Test setup:** steps marked "Set up" use the database or the configuration directly. They are needed to reach the states the ACs describe, such as stored values outside the settings screen, missing records, or comparison timestamps 25 hours old.
- **Reset:** before each test, the stored pair is reset to a maximum of 5 and a default of 2, DAILY_LIMIT is reset to the value in the test's preconditions, and the test users' comparison records are reset to the state in the preconditions.
- **Expected results:** taken only from the Functional AC. Where the AC gives no value (for example the exact provider name), the check says only that the field is present.
- **Comparison runs:** tests that create a comparison assume the test environment lets the comparison start. How the test environment supplies the AI provider is not in the ACs.

## Test cases

### SET-TC-F-001-01 – Settings start at a maximum of 5 and a default of 2 when never saved

| Field | Value |
|---|---|
| AC | SET-AC-F-001 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-01, SET-BE-02 |
| Blocked by | None |
| Preconditions | The two competitor-count records are absent from the application settings table (fresh database). ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| records_before_start | none |
| expected_maximum | 5 |
| expected_default | 2 |

**Request:** GET /api/admin/settings

**Steps**

1. Set up: confirm that no competitor-count records exist in the application settings table.
2. Start the API.
3. Sign in as ada@example.com.
4. Send GET /api/admin/settings.

**Expected result**

- The maximum competitors setting is 5.
- The default competitors setting is 2.
- No last-updater email is shown (updatedByEmail is null).

### SET-TC-F-002-01 – Saved competitor settings are still in place after a restart

| Field | Value |
|---|---|
| AC | SET-AC-F-002 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-02, SET-BR-06 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator and sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| approved_user | sam@example.com |
| saved_maximum | 3 |
| saved_default | 2 |

**Request:** PATCH /api/admin/settings, then GET /api/settings as sam@example.com

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 2 and confirm the save succeeds.
3. Restart the API.
4. Sign in as sam@example.com.
5. Send GET /api/settings.

**Expected result**

- The maximum competitors setting is still 3.
- The default competitors setting is still 2.

### SET-TC-F-003-01 – Approved user sees the current limits, usage, provider and service email

| Field | Value |
|---|---|
| AC | SET-AC-F-003 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-07, SET-BE-13, SET-BE-14 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. The daily allowance is 10 comparisons (DAILY_LIMIT is 10). sam@example.com has created 2 comparisons in the last 24 hours. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| comparisons_created_last_24h | 2 |
| daily_allowance | 10 |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- maxCompetitors is 5 and defaultCompetitors is 2.
- usedToday is 2 and remainingToday is 8 (dailyLimit is 10).
- The response includes the AI provider name (provider) and the AI service email (aiServiceEmail). Their values come from runtime configuration and are not fixed by this test.

### SET-TC-F-004-01 – Remaining comparisons show zero once all ten are used

| Field | Value |
|---|---|
| AC | SET-AC-F-004 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-13, SET-BR-07 |
| Blocked by | None |
| Preconditions | The daily allowance is 10 comparisons. sam@example.com has created 10 comparisons in the last 24 hours (test setup, timestamps 1 hour ago). |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| comparisons_created_last_24h | 10 |
| daily_allowance | 10 |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- usedToday is 10.
- remainingToday is 0.

### SET-TC-F-005-01 – Comparisons older than 24 hours do not count toward today's allowance

| Field | Value |
|---|---|
| AC | SET-AC-F-005 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-13, SET-BR-07 |
| Blocked by | None |
| Preconditions | The daily allowance is 10 comparisons. sam@example.com has 3 comparisons with a created time 25 hours before now and no others (test setup). |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| comparisons_created_25h_ago | 3 |
| daily_allowance | 10 |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- usedToday is 0.
- remainingToday is 10.

### SET-TC-F-006-01 – User with pending access is refused the competitor settings

| Field | Value |
|---|---|
| AC | SET-AC-F-006 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-10 |
| Blocked by | None |
| Preconditions | pending.user@example.com is signed in with access still pending approval (test setup). |

**Test data**

| Field | Value |
|---|---|
| user | pending.user@example.com |
| expected_access_state | pending |

**Request:** GET /api/settings as pending.user@example.com

**Steps**

1. Sign in as pending.user@example.com.
2. Send GET /api/settings.

**Expected result**

- The request is refused with an access state of "pending".
- The response contains no maxCompetitors, defaultCompetitors or other settings values.

### SET-TC-F-007-01 – User with blocked access is refused the competitor settings

| Field | Value |
|---|---|
| AC | SET-AC-F-007 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-10 |
| Blocked by | None |
| Preconditions | blocked.user@example.com is signed in with access blocked (test setup). |

**Test data**

| Field | Value |
|---|---|
| user | blocked.user@example.com |
| expected_access_state | blocked |

**Request:** GET /api/settings as blocked.user@example.com

**Steps**

1. Sign in as blocked.user@example.com.
2. Send GET /api/settings.

**Expected result**

- The request is refused with an access state of "blocked".
- The response contains no maxCompetitors, defaultCompetitors or other settings values.

### SET-TC-F-008-01 – Visitor who is not signed in is refused the competitor settings

| Field | Value |
|---|---|
| AC | SET-AC-F-008 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-10 |
| Blocked by | None |
| Preconditions | No user is signed in. The visitor sends the request without a session. |

**Test data**

| Field | Value |
|---|---|
| user | anonymous visitor |

**Request:** GET /api/settings (no session)

**Steps**

1. Send GET /api/settings without signing in.

**Expected result**

- The request is refused with the message "Sign in required."
- The response contains no maxCompetitors, defaultCompetitors or other settings values.

### SET-TC-F-009-01 – Administrator sees the counts, description, last changer and time of the change

| Field | Value |
|---|---|
| AC | SET-AC-F-009 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-08, SET-BE-01 |
| Blocked by | None |
| Preconditions | ada@example.com saved a maximum of 4 and a default of 3 on 1 December 2026, and that save is the latest record (test setup). |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maximum | 4 |
| default | 3 |
| saved_on | 1 December 2026 |

**Request:** GET /api/admin/settings

**Steps**

1. Sign in as ada@example.com.
2. Send GET /api/admin/settings.

**Expected result**

- maxCompetitors is 4 and defaultCompetitors is 3.
- The description is "How many competitors the AI searches for and compares, 1-10".
- updatedByEmail is "ada@example.com".
- updatedAt is a date and time on 1 December 2026.

### SET-TC-F-010-01 – Approved user who is not an administrator is refused the admin settings

| Field | Value |
|---|---|
| AC | SET-AC-F-010 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-10 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. sam@example.com is an approved user and not an administrator. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |

**Request:** GET /api/admin/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/admin/settings.

**Expected result**

- The request is refused with the message "Administrator access required."
- The response contains no admin competitor settings values.

### SET-TC-F-011-01 – Administrator saves a maximum of 7 and a default of 3

| Field | Value |
|---|---|
| AC | SET-AC-F-011 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-09, SET-BR-03, SET-BR-08 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 7 |
| defaultCompetitors | 3 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 7, "defaultCompetitors": 3}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 7 and defaultCompetitors 3.

**Expected result**

- The save succeeds (no error is returned).
- The returned settings show maxCompetitors 7 and defaultCompetitors 3.

### SET-TC-F-012-01 – A save records the administrator who made it and the time of the save

| Field | Value |
|---|---|
| AC | SET-AC-F-012 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-09, SET-BE-01 |
| Blocked by | None |
| Preconditions | The competitor settings were saved before, by grace@example.com, with a maximum of 5 and a default of 2. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 7 |
| defaultCompetitors | 3 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 7, "defaultCompetitors": 3}, then GET /api/admin/settings

**Steps**

1. Sign in as ada@example.com.
2. Note the current time.
3. Send the update with maxCompetitors 7 and defaultCompetitors 3.
4. Note the current time again.
5. Send GET /api/admin/settings as ada@example.com.

**Expected result**

- updatedByEmail is "ada@example.com".
- updatedAt is between the two times noted around the save.

### SET-TC-F-013-01 – Lowest allowed values, 1 and 1, are accepted

| Field | Value |
|---|---|
| AC | SET-AC-F-013 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 1 |
| defaultCompetitors | 1 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 1, "defaultCompetitors": 1}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 1 and defaultCompetitors 1.

**Expected result**

- The save succeeds (no error is returned).
- The returned settings show maxCompetitors 1 and defaultCompetitors 1.

### SET-TC-F-014-01 – Highest allowed values, 10 and 10, are accepted

| Field | Value |
|---|---|
| AC | SET-AC-F-014 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 10 |
| defaultCompetitors | 10 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 10, "defaultCompetitors": 10}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 10 and defaultCompetitors 10.

**Expected result**

- The save succeeds (no error is returned).
- The returned settings show maxCompetitors 10 and defaultCompetitors 10.

### SET-TC-F-015-01 – A default equal to the maximum, 3 and 3, is accepted

| Field | Value |
|---|---|
| AC | SET-AC-F-015 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 3 |
| defaultCompetitors | 3 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 3, "defaultCompetitors": 3}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 3.

**Expected result**

- The save succeeds (no error is returned).
- The returned settings show maxCompetitors 3 and defaultCompetitors 3.

### SET-TC-F-016-01 – A maximum of zero is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-016 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | SET-Q-01 |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 0 |
| defaultCompetitors | 1 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 0, "defaultCompetitors": 1}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 0, defaultCompetitors 1.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10.".
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-017-01 – A maximum of eleven is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-017 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | SET-Q-01 |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 11 |
| defaultCompetitors | 2 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 11, "defaultCompetitors": 2}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 11, defaultCompetitors 2.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10.".
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-018-01 – A decimal maximum of 2.5 is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-018 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | SET-Q-01 |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 2.5 |
| defaultCompetitors | 2 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 2.5, "defaultCompetitors": 2}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 2.5, defaultCompetitors 2.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10.".
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-019-01 – A save without a default is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-019 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | SET-Q-01 |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 5 |
| defaultCompetitors | null |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 5}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 5, defaultCompetitors left empty.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10.".
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-020-01 – A default of 4 above a maximum of 3 is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-020 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | SET-Q-01 |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 3 |
| defaultCompetitors | 4 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 3, "defaultCompetitors": 4}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 3, defaultCompetitors 4.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Default competitors cannot exceed the maximum.".
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-020-02 – A default of 11 is refused by the range check, which runs before the maximum check

| Field | Value |
|---|---|
| AC | SET-AC-F-020 |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirement | SET-BR-03, SET-BE-09 |
| Blocked by | SET-Q-01 |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| maxCompetitors | 10 |
| defaultCompetitors | 11 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 10, "defaultCompetitors": 11}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 10, defaultCompetitors 11.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Maximum and default competitors must be whole numbers from 1 to 10.".
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-021-01 – A refused save keeps the previous values and the previous administrator

| Field | Value |
|---|---|
| AC | SET-AC-F-021 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-03, SET-BR-06 |
| Blocked by | SET-Q-01 |
| Preconditions | ada@example.com saved a maximum of 5 and a default of 2, so ada@example.com is the last person to change the settings. grace@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| previous_administrator | ada@example.com |
| administrator | grace@example.com |
| maxCompetitors | 3 |
| defaultCompetitors | 4 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 3, "defaultCompetitors": 4} as grace@example.com

**Steps**

1. Sign in as grace@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 4.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values and updatedByEmail.

**Expected result**

- The save is refused with the message "Default competitors cannot exceed the maximum." (same input and rule as SET-AC-F-020).
- The saved settings still show maxCompetitors 5 and defaultCompetitors 2.
- updatedByEmail is still "ada@example.com".

### SET-TC-F-022-01 – Approved user who is not an administrator cannot save the counts

| Field | Value |
|---|---|
| AC | SET-AC-F-022 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-10, SET-BE-11 |
| Blocked by | None |
| Preconditions | maximum 5 and default 2 are stored. sam@example.com is an approved user and not an administrator. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| maxCompetitors | 3 |
| defaultCompetitors | 2 |

**Request:** PATCH /api/admin/settings as sam@example.com with body {"maxCompetitors": 3, "defaultCompetitors": 2}

**Steps**

1. Sign in as sam@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 2.
3. Read the refusal message.
4. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Administrator access required."
- The saved settings still show maxCompetitors 5 and defaultCompetitors 2.

### SET-TC-F-023-01 – Visitor who is not signed in cannot save the counts

| Field | Value |
|---|---|
| AC | SET-AC-F-023 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-10 |
| Blocked by | None |
| Preconditions | No user is signed in. maximum 5 and default 2 are stored. |

**Test data**

| Field | Value |
|---|---|
| user | anonymous visitor |
| maxCompetitors | 3 |
| defaultCompetitors | 2 |

**Request:** PATCH /api/admin/settings (no session) with body {"maxCompetitors": 3, "defaultCompetitors": 2}

**Steps**

1. Send the update with maxCompetitors 3 and defaultCompetitors 2, without signing in.
2. Read the refusal message.
3. Send GET /api/admin/settings as ada@example.com and read the stored values.

**Expected result**

- The save is refused with the message "Sign in required."
- The saved settings do not change: maxCompetitors is still 5 and defaultCompetitors is still 2.

### SET-TC-F-024-01 – Approved users see a saved change on their next request

| Field | Value |
|---|---|
| AC | SET-AC-F-024 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-07, SET-BR-08 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. ada@example.com is an administrator and sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| approved_user | sam@example.com |
| maxCompetitors | 7 |
| defaultCompetitors | 3 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 7, "defaultCompetitors": 3}, then GET /api/settings as sam@example.com

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 7 and defaultCompetitors 3.
3. Sign in as sam@example.com.
4. Send GET /api/settings.

**Expected result**

- maxCompetitors is 7.
- defaultCompetitors is 3.

### SET-TC-F-025-01 – New comparison without a chosen count uses the default and records it

| Field | Value |
|---|---|
| AC | SET-AC-F-025 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-04, SET-BE-06, SET-BE-03 |
| Blocked by | None |
| Preconditions | The default is 2 and the maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| default | 2 |
| maximum | 5 |
| request_body | {"inputType": "text", "inputValue": "Competitor comparison test description"} |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "Competitor comparison test description"} (no competitorCount), then GET /api/comparisons/{comparisonId}

**Steps**

1. Sign in as sam@example.com.
2. Send the create request without a competitorCount.
3. Send GET /api/comparisons/{comparisonId} for the new comparison and read competitorCountUsed.

**Expected result**

- The comparison is recorded with competitorCountUsed 2.
- The comparison run is started with 2 competitors, as the comparison record shows.

### SET-TC-F-026-01 – A count of 1 is accepted

| Field | Value |
|---|---|
| AC | SET-AC-F-026 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-04 |
| Blocked by | None |
| Preconditions | The maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 1 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 1}

**Steps**

1. Sign in as sam@example.com.
2. Send the create request with competitorCount 1.
3. Send GET /api/comparisons/{comparisonId} for the new comparison and read competitorCountUsed.

**Expected result**

- The comparison is accepted and created.
- The comparison is recorded with 1 competitor.

### SET-TC-F-027-01 – A count equal to the maximum, 5, is accepted

| Field | Value |
|---|---|
| AC | SET-AC-F-027 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-04 |
| Blocked by | None |
| Preconditions | The maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 5 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 5}

**Steps**

1. Sign in as sam@example.com.
2. Send the create request with competitorCount 5.
3. Send GET /api/comparisons/{comparisonId} for the new comparison and read competitorCountUsed.

**Expected result**

- The comparison is accepted and created.
- The comparison is recorded with 5 competitors.

### SET-TC-F-028-01 – A count one above the maximum, 6, is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-028 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-04, SET-BE-05 |
| Blocked by | None |
| Preconditions | The maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 6 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 6}

**Steps**

1. Sign in as sam@example.com.
2. Note the number of comparisons sam@example.com has (GET /api/comparisons).
3. Send the create request with competitorCount 6.
4. Read the refusal message.
5. Send GET /api/comparisons again and compare the number of comparisons.

**Expected result**

- The request is refused with the message "Choose between 1 and 5 competitors.".
- No new comparison is created for sam@example.com (the number of comparisons is unchanged).

### SET-TC-F-029-01 – A count of zero is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-029 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-04, SET-BE-05 |
| Blocked by | SET-Q-02 |
| Preconditions | The maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 0 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 0}

**Steps**

1. Sign in as sam@example.com.
2. Note the number of comparisons sam@example.com has (GET /api/comparisons).
3. Send the create request with competitorCount 0.
4. Read the refusal message.
5. Send GET /api/comparisons again and compare the number of comparisons.

**Expected result**

- The request is refused with the message "Choose between 1 and 5 competitors.".
- No new comparison is created for sam@example.com (the number of comparisons is unchanged).

### SET-TC-F-034-01 – A refused request creates no comparison

| Field | Value |
|---|---|
| AC | SET-AC-F-034 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-05 |
| Blocked by | None |
| Preconditions | The maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 9 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 9}

**Steps**

1. Sign in as sam@example.com.
2. Note the number of comparisons sam@example.com has (GET /api/comparisons).
3. Send the create request with competitorCount 9.
4. Read the refusal message.
5. Send GET /api/comparisons again and compare the number of comparisons.

**Expected result**

- The request is refused with the message "Choose between 1 and 5 competitors.".
- No new comparison is created for sam@example.com (the number of comparisons is unchanged).

### SET-TC-F-030-01 – A count above a lowered maximum is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-030 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-04, SET-BR-05, SET-BE-05 |
| Blocked by | None |
| Preconditions | ada@example.com has lowered the maximum to 3 and the default to 2 (PATCH /api/admin/settings with body {"maxCompetitors": 3, "defaultCompetitors": 2}). sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 4 |
| administrator | ada@example.com |
| maxCompetitors | 3 |
| defaultCompetitors | 2 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 4}

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 2.
3. Sign in as sam@example.com.
4. Send the create request with competitorCount 4.
5. Read the refusal message.

**Expected result**

- The request is refused with the message "Choose between 1 and 3 competitors."

### SET-TC-F-031-01 – A count equal to a lowered maximum, 3, is accepted

| Field | Value |
|---|---|
| AC | SET-AC-F-031 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-04 |
| Blocked by | None |
| Preconditions | ada@example.com has lowered the maximum to 3 and the default to 2. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| competitorCount | 3 |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "...", "competitorCount": 3}

**Steps**

1. Sign in as sam@example.com.
2. Send the create request with competitorCount 3.
3. Send GET /api/comparisons/{comparisonId} for the new comparison and read competitorCountUsed.

**Expected result**

- The comparison is accepted and created.
- The comparison is recorded with 3 competitors.

### SET-TC-F-032-01 – A comparison created earlier keeps the count it was recorded with

| Field | Value |
|---|---|
| AC | SET-AC-F-032 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-06, SET-BR-05 |
| Blocked by | None |
| Preconditions | sam@example.com's earlier comparison was recorded with competitorCountUsed 2 (test setup). The maximum is 5. |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| administrator | ada@example.com |
| earlier_count | 2 |
| new_maximum | 3 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 3, "defaultCompetitors": 2}, then GET /api/comparisons/{comparisonId} as sam@example.com

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 2.
3. Sign in as sam@example.com.
4. Send GET /api/comparisons/{comparisonId} for the earlier comparison.

**Expected result**

- The earlier comparison is still recorded with competitorCountUsed 2.
- It still lists 2 competitors.

### SET-TC-F-033-01 – A changed default applies to the next comparison started without a count

| Field | Value |
|---|---|
| AC | SET-AC-F-033 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-04, SET-BE-03, SET-BR-05 |
| Blocked by | None |
| Preconditions | The default is 2 and the maximum is 5. sam@example.com is an approved user with allowance remaining. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| approved_user | sam@example.com |
| maxCompetitors | 5 |
| defaultCompetitors | 4 |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 5, "defaultCompetitors": 4}, then POST /api/comparisons with body {"inputType": "text", "inputValue": "Competitor comparison test description"} (no competitorCount)

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 5 and defaultCompetitors 4.
3. Sign in as sam@example.com.
4. Send the create request without a competitorCount.
5. Send GET /api/comparisons/{comparisonId} for the new comparison and read competitorCountUsed.

**Expected result**

- The comparison is recorded with competitorCountUsed 4.

### SET-TC-F-035-01 – A stored maximum of 12 is read as 10

| Field | Value |
|---|---|
| AC | SET-AC-F-035 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-01 |
| Blocked by | None |
| Preconditions | Test setup changes the stored value directly in the database, outside the settings screen and endpoints. sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 12 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count value to "12".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 10.

### SET-TC-F-035-02 – A stored maximum of 10 is read as 10 (upper boundary)

| Field | Value |
|---|---|
| AC | SET-AC-F-035 |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirement | SET-BR-01 |
| Blocked by | None |
| Preconditions | Test setup changes the stored value directly in the database, outside the settings screen and endpoints. sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 10 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count value to "10".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 10.

### SET-TC-F-036-01 – A stored maximum of zero is read as one

| Field | Value |
|---|---|
| AC | SET-AC-F-036 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-01 |
| Blocked by | None |
| Preconditions | Test setup changes the stored value directly in the database, outside the settings screen and endpoints. sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 0 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count value to "0".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 1.

### SET-TC-F-036-02 – A stored maximum of 1 is read as 1 (lower boundary)

| Field | Value |
|---|---|
| AC | SET-AC-F-036 |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirement | SET-BR-01 |
| Blocked by | None |
| Preconditions | Test setup changes the stored value directly in the database, outside the settings screen and endpoints. sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 1 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count value to "1".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 1.

### SET-TC-F-037-01 – A stored maximum of 1.5 is read as five

| Field | Value |
|---|---|
| AC | SET-AC-F-037 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-01 |
| Blocked by | None |
| Preconditions | Test setup changes the stored value directly in the database, outside the settings screen and endpoints. sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 1.5 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count value to "1.5".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 5.

### SET-TC-F-037-02 – A stored maximum that is not numeric, "abc", is read as five

| Field | Value |
|---|---|
| AC | SET-AC-F-037 |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirement | SET-BR-01 |
| Blocked by | None |
| Preconditions | Test setup changes the stored value directly in the database, outside the settings screen and endpoints. sam@example.com is an approved user. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | abc |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count value to "abc".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 5.

### SET-TC-F-038-01 – A missing stored default is read as two when the maximum is 5

| Field | Value |
|---|---|
| AC | SET-AC-F-038 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-02 |
| Blocked by | None |
| Preconditions | Test setup deletes the stored competitor_count_default record. The stored maximum is 5. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count_default | missing |
| stored_competitor_count | 5 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: delete the competitor_count_default record.
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- defaultCompetitors is 2.

### SET-TC-F-039-01 – A missing stored default is read as one when the maximum is one

| Field | Value |
|---|---|
| AC | SET-AC-F-039 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-02 |
| Blocked by | None |
| Preconditions | Test setup sets the maximum to 1 (PATCH /api/admin/settings with body {"maxCompetitors": 1, "defaultCompetitors": 1} as ada@example.com), then deletes the competitor_count_default record. |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| stored_competitor_count | 1 |
| stored_competitor_count_default | missing |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: save maxCompetitors 1 and defaultCompetitors 1 as ada@example.com, then delete the competitor_count_default record.
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- defaultCompetitors is 1.

### SET-TC-F-040-01 – A stored default above the maximum is read as the maximum

| Field | Value |
|---|---|
| AC | SET-AC-F-040 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-02 |
| Blocked by | None |
| Preconditions | The maximum is 3. Test setup changes the stored competitor_count_default value to "4" outside the settings screen. |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 3 |
| stored_competitor_count_default | 4 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count_default value to "4".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- defaultCompetitors is 3.

### SET-TC-F-041-01 – A stored default of zero is read as one

| Field | Value |
|---|---|
| AC | SET-AC-F-041 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-02 |
| Blocked by | None |
| Preconditions | The maximum is 5. Test setup changes the stored competitor_count_default value to "0". |

**Test data**

| Field | Value |
|---|---|
| stored_competitor_count | 5 |
| stored_competitor_count_default | 0 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: change the stored competitor_count_default value to "0".
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- defaultCompetitors is 1.

### SET-TC-F-042-01 – User who has used nine comparisons today can start a tenth

| Field | Value |
|---|---|
| AC | SET-AC-F-042 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-07 |
| Blocked by | None |
| Preconditions | The daily allowance is 10 comparisons. sam@example.com has created 9 comparisons in the last 24 hours (test setup, timestamps 1 hour ago). |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| comparisons_created_last_24h | 9 |
| request_body | {"inputType": "text", "inputValue": "Competitor comparison test description"} |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "Competitor comparison test description"}

**Steps**

1. Sign in as sam@example.com.
2. Send the create request.

**Expected result**

- The comparison is accepted and a new comparison is created for sam@example.com.

### SET-TC-F-043-01 – User who has used all ten comparisons today is refused

| Field | Value |
|---|---|
| AC | SET-AC-F-043 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-07 |
| Blocked by | None |
| Preconditions | The daily allowance is 10 comparisons. sam@example.com has created 10 comparisons in the last 24 hours (test setup, timestamps 1 hour ago). |

**Test data**

| Field | Value |
|---|---|
| approved_user | sam@example.com |
| comparisons_created_last_24h | 10 |
| request_body | {"inputType": "text", "inputValue": "Competitor comparison test description"} |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "Competitor comparison test description"}

**Steps**

1. Sign in as sam@example.com.
2. Note the number of comparisons sam@example.com has (GET /api/comparisons).
3. Send the create request.
4. Read the refusal message.
5. Send GET /api/comparisons again and compare the number of comparisons.

**Expected result**

- The request is refused with the message "Daily analysis limit reached (10 per rolling 24 hours)."
- No new comparison is created for sam@example.com.

### SET-TC-F-044-01 – An administrator is not limited by the daily allowance

| Field | Value |
|---|---|
| AC | SET-AC-F-044 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-07 |
| Blocked by | None |
| Preconditions | The daily allowance is 10 comparisons. ada@example.com has created 10 comparisons in the last 24 hours (test setup). |

**Test data**

| Field | Value |
|---|---|
| administrator | ada@example.com |
| comparisons_created_last_24h | 10 |
| request_body | {"inputType": "text", "inputValue": "Competitor comparison test description"} |

**Request:** POST /api/comparisons with body {"inputType": "text", "inputValue": "Competitor comparison test description"}

**Steps**

1. Sign in as ada@example.com.
2. Send the create request.

**Expected result**

- The comparison is accepted.

### SET-TC-F-045-01 – The configured daily allowance of 7 is reported

| Field | Value |
|---|---|
| AC | SET-AC-F-045 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-12 |
| Blocked by | None |
| Preconditions | The DAILY_LIMIT configuration value is 7 and the API has been started with it. |

**Test data**

| Field | Value |
|---|---|
| DAILY_LIMIT | 7 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- dailyLimit is 7.

### SET-TC-F-046-01 – The daily allowance is 10 when DAILY_LIMIT is not configured

| Field | Value |
|---|---|
| AC | SET-AC-F-046 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-12 |
| Blocked by | None |
| Preconditions | The DAILY_LIMIT configuration value is not set, and the API has been started without it. |

**Test data**

| Field | Value |
|---|---|
| DAILY_LIMIT | not set |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- dailyLimit is 10.

### SET-TC-F-047-01 – The daily allowance is 10 when DAILY_LIMIT is 0

| Field | Value |
|---|---|
| AC | SET-AC-F-047 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-12 |
| Blocked by | None |
| Preconditions | The DAILY_LIMIT configuration value is 0, and the API has been started with it. |

**Test data**

| Field | Value |
|---|---|
| DAILY_LIMIT | 0 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- dailyLimit is 10.

### SET-TC-F-047-02 – The daily allowance is 10 when DAILY_LIMIT is a negative number

| Field | Value |
|---|---|
| AC | SET-AC-F-047 |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirement | SET-BE-12 |
| Blocked by | None |
| Preconditions | The DAILY_LIMIT configuration value is -3, and the API has been started with it. |

**Test data**

| Field | Value |
|---|---|
| DAILY_LIMIT | -3 |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Sign in as sam@example.com.
2. Send GET /api/settings.

**Expected result**

- dailyLimit is 10.

### SET-TC-F-048-01 – Saving the competitor counts does not change the daily allowance

| Field | Value |
|---|---|
| AC | SET-AC-F-048 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-12 |
| Blocked by | None |
| Preconditions | The DAILY_LIMIT configuration value is 7. ada@example.com is an administrator. |

**Test data**

| Field | Value |
|---|---|
| DAILY_LIMIT | 7 |
| administrator | ada@example.com |
| maxCompetitors | 3 |
| defaultCompetitors | 2 |
| approved_user | sam@example.com |

**Request:** PATCH /api/admin/settings with body {"maxCompetitors": 3, "defaultCompetitors": 2}, then GET /api/settings as sam@example.com

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 3 and defaultCompetitors 2.
3. Sign in as sam@example.com.
4. Send GET /api/settings.

**Expected result**

- dailyLimit is still 7.

### SET-TC-F-049-01 – Approved user who is not an administrator cannot change the stored counts directly

| Field | Value |
|---|---|
| AC | SET-AC-F-049 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-11 |
| Blocked by | None |
| Preconditions | Shared test users exist as listed in the test plan summary. Stored maximum is 5 and stored default is 2. sam@example.com is an approved user and not an administrator. |

**Test data**

| Field | Value |
|---|---|
| user | sam@example.com |
| attempted_value | 3 |
| stored_competitor_count | 5 |

**Request:** Direct database update of competitor_count, run in a session with sam@example.com's application role

**Steps**

1. Set up: connect to the database in a session that carries sam@example.com's application role. This is not the settings screen and not the settings endpoints.
2. Attempt to update the stored competitor_count value to 3.
3. Send GET /api/settings as sam@example.com and read maxCompetitors.

**Expected result**

- The stored maximum competitors value does not change: it is still 5.

### SET-TC-F-050-01 – Approved user still sees the defaults when the settings records are missing

| Field | Value |
|---|---|
| AC | SET-AC-F-050 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-07, SET-BR-01, SET-BR-02 |
| Blocked by | SET-Q-04 |
| Preconditions | Test setup deletes both competitor-count records (competitor_count and competitor_count_default). |

**Test data**

| Field | Value |
|---|---|
| stored_records | missing |
| approved_user | sam@example.com |

**Request:** GET /api/settings as sam@example.com

**Steps**

1. Set up: delete both competitor-count records.
2. Sign in as sam@example.com.
3. Send GET /api/settings.

**Expected result**

- maxCompetitors is 5.
- defaultCompetitors is 2.

### SET-TC-F-051-01 – Administrator's settings request fails when the settings records are missing

| Field | Value |
|---|---|
| AC | SET-AC-F-051 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BE-08 |
| Blocked by | SET-Q-04 |
| Preconditions | Test setup deletes both competitor-count records (competitor_count and competitor_count_default). |

**Test data**

| Field | Value |
|---|---|
| stored_records | missing |
| administrator | ada@example.com |

**Request:** GET /api/admin/settings

**Steps**

1. Set up: delete both competitor-count records.
2. Sign in as ada@example.com.
3. Send GET /api/admin/settings.

**Expected result**

- The request fails with the message "Something went wrong. Please try again."

### SET-TC-F-052-01 – Only the most recent save is kept

| Field | Value |
|---|---|
| AC | SET-AC-F-052 |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirement | SET-BR-06 |
| Blocked by | None |
| Preconditions | ada@example.com saved a maximum of 7 and a default of 3. grace@example.com then saved a maximum of 4 and a default of 2. |

**Test data**

| Field | Value |
|---|---|
| first_administrator | ada@example.com |
| first_save | {"maxCompetitors": 7, "defaultCompetitors": 3} |
| second_administrator | grace@example.com |
| second_save | {"maxCompetitors": 4, "defaultCompetitors": 2} |
| approved_user | sam@example.com |

**Request:** PATCH /api/admin/settings as ada@example.com, then as grace@example.com, then GET /api/settings and GET /api/admin/settings

**Steps**

1. Sign in as ada@example.com.
2. Send the update with maxCompetitors 7 and defaultCompetitors 3.
3. Sign in as grace@example.com.
4. Send the update with maxCompetitors 4 and defaultCompetitors 2.
5. Sign in as sam@example.com.
6. Send GET /api/settings.
7. Send GET /api/admin/settings as grace@example.com and read updatedByEmail.

**Expected result**

- The approved user sees maxCompetitors 4 and defaultCompetitors 2.
- updatedByEmail is "grace@example.com" (read from the admin response; see open question TD-Q-02).

## Open questions

**Open questions from `requirements-backend.md` that block an expected result** (the test is written to the AC and lists the question in `blocked_by`):

- **SET-Q-01** blocks: SET-TC-F-016-01, SET-TC-F-017-01, SET-TC-F-018-01, SET-TC-F-019-01, SET-TC-F-020-01, SET-TC-F-020-02, SET-TC-F-021-01.
- **SET-Q-02** blocks: SET-TC-F-029-01.
- **SET-Q-04** blocks: SET-TC-F-050-01, SET-TC-F-051-01.

- SET-Q-01 blocks the save refusals because the contract's 400 message for the admin update differs from the message in the ACs and the code.
- SET-Q-02 blocks SET-TC-F-029-01. The contract's competitorCount rule does not settle the count of zero (see TD-Q-01).
- SET-Q-04 blocks the missing-records tests. The ACs describe the current behaviour, which SET-Q-04 asks the owner to confirm.

**Other questions (not blocking an expected result in this file):**

- SET-Q-03 (access responses on the admin read) is not tested because no AC covers it.
- SET-Q-05 (no notice when a stored value is replaced) and SET-Q-06 (two saves at the same time) have no AC and no test case.
- SET-Q-07 and SET-Q-08 are not built and have no test case.

**New questions found while designing these tests (not in `requirements-backend.md`, not resolved here):**

- **TD-Q-01 (AC vs code):** SET-AC-F-029 expects a count of 0 on comparison creation to be refused with "Choose between 1 and 5 competitors." The request schema in `lib/api-zod/src/generated/api.ts` sets competitorCount to a minimum of 1, and `artifacts/api-server/src/routes/comparisons.ts` returns "Provide a valid URL or text description." for any body that fails the schema, before the stored-maximum check. The test is written to the AC. Owner to decide which message and which check apply to a count of 0.
- **TD-Q-02 (AC vs requirement):** SET-AC-F-052 says sam@example.com sees the last person to change the settings. SET-BE-07 lists no updater field in the approved-user response. SET-TC-F-052-01 therefore reads the updater from the admin response. Owner to confirm whether the approved-user response should carry the updater.
- **TD-Q-03 (boundary not specified):** the rolling 24-hour window does not say whether a comparison exactly 24 hours old is counted. No test case; SET-AC-F-005 uses 25 hours.

**Gaps noted in the ACs (no test case needed beyond the checks shown):** the exact text for a pending or blocked user (SET-AC-F-006 and -007 check the access state only); the date and time format (checks use the stored timestamp); the provider name and AI service email values (checks confirm presence only).

## Coverage

### AC to test case

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| SET-AC-F-001 | SET-TC-F-001-01 | SET-BE-01, SET-BE-02 | API |
| SET-AC-F-002 | SET-TC-F-002-01 | SET-BE-02, SET-BR-06 | API |
| SET-AC-F-003 | SET-TC-F-003-01 | SET-BE-07, SET-BE-13, SET-BE-14 | API |
| SET-AC-F-004 | SET-TC-F-004-01 | SET-BE-13, SET-BR-07 | API |
| SET-AC-F-005 | SET-TC-F-005-01 | SET-BE-13, SET-BR-07 | API |
| SET-AC-F-006 | SET-TC-F-006-01 | SET-BE-10 | API |
| SET-AC-F-007 | SET-TC-F-007-01 | SET-BE-10 | API |
| SET-AC-F-008 | SET-TC-F-008-01 | SET-BE-10 | API |
| SET-AC-F-009 | SET-TC-F-009-01 | SET-BE-08, SET-BE-01 | API |
| SET-AC-F-010 | SET-TC-F-010-01 | SET-BE-10 | API |
| SET-AC-F-011 | SET-TC-F-011-01 | SET-BE-09, SET-BR-03, SET-BR-08 | API |
| SET-AC-F-012 | SET-TC-F-012-01 | SET-BE-09, SET-BE-01 | API |
| SET-AC-F-013 | SET-TC-F-013-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-014 | SET-TC-F-014-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-015 | SET-TC-F-015-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-016 | SET-TC-F-016-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-017 | SET-TC-F-017-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-018 | SET-TC-F-018-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-019 | SET-TC-F-019-01 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-020 | SET-TC-F-020-01, SET-TC-F-020-02 | SET-BR-03, SET-BE-09 | API |
| SET-AC-F-021 | SET-TC-F-021-01 | SET-BR-03, SET-BR-06 | API |
| SET-AC-F-022 | SET-TC-F-022-01 | SET-BE-10, SET-BE-11 | API |
| SET-AC-F-023 | SET-TC-F-023-01 | SET-BE-10 | API |
| SET-AC-F-024 | SET-TC-F-024-01 | SET-BE-07, SET-BR-08 | API |
| SET-AC-F-025 | SET-TC-F-025-01 | SET-BE-04, SET-BE-06, SET-BE-03 | API |
| SET-AC-F-026 | SET-TC-F-026-01 | SET-BR-04 | API |
| SET-AC-F-027 | SET-TC-F-027-01 | SET-BR-04 | API |
| SET-AC-F-028 | SET-TC-F-028-01 | SET-BR-04, SET-BE-05 | API |
| SET-AC-F-029 | SET-TC-F-029-01 | SET-BR-04, SET-BE-05 | API |
| SET-AC-F-030 | SET-TC-F-030-01 | SET-BR-04, SET-BR-05, SET-BE-05 | API |
| SET-AC-F-031 | SET-TC-F-031-01 | SET-BR-04 | API |
| SET-AC-F-032 | SET-TC-F-032-01 | SET-BE-06, SET-BR-05 | API |
| SET-AC-F-033 | SET-TC-F-033-01 | SET-BE-04, SET-BE-03, SET-BR-05 | API |
| SET-AC-F-034 | SET-TC-F-034-01 | SET-BE-05 | API |
| SET-AC-F-035 | SET-TC-F-035-01, SET-TC-F-035-02 | SET-BR-01 | API |
| SET-AC-F-036 | SET-TC-F-036-01, SET-TC-F-036-02 | SET-BR-01 | API |
| SET-AC-F-037 | SET-TC-F-037-01, SET-TC-F-037-02 | SET-BR-01 | API |
| SET-AC-F-038 | SET-TC-F-038-01 | SET-BR-02 | API |
| SET-AC-F-039 | SET-TC-F-039-01 | SET-BR-02 | API |
| SET-AC-F-040 | SET-TC-F-040-01 | SET-BR-02 | API |
| SET-AC-F-041 | SET-TC-F-041-01 | SET-BR-02 | API |
| SET-AC-F-042 | SET-TC-F-042-01 | SET-BR-07 | API |
| SET-AC-F-043 | SET-TC-F-043-01 | SET-BR-07 | API |
| SET-AC-F-044 | SET-TC-F-044-01 | SET-BR-07 | API |
| SET-AC-F-045 | SET-TC-F-045-01 | SET-BE-12 | API |
| SET-AC-F-046 | SET-TC-F-046-01 | SET-BE-12 | API |
| SET-AC-F-047 | SET-TC-F-047-01, SET-TC-F-047-02 | SET-BE-12 | API |
| SET-AC-F-048 | SET-TC-F-048-01 | SET-BE-12 | API |
| SET-AC-F-049 | SET-TC-F-049-01 | SET-BE-11 | API |
| SET-AC-F-050 | SET-TC-F-050-01 | SET-BE-07, SET-BR-01, SET-BR-02 | API |
| SET-AC-F-051 | SET-TC-F-051-01 | SET-BE-08 | API |
| SET-AC-F-052 | SET-TC-F-052-01 | SET-BR-06 | API |

ACs covered: 52 of 52.

### Requirement to test case

| Requirement | Test cases |
|---|---|
| SET-BE-01 | SET-TC-F-001-01, SET-TC-F-009-01, SET-TC-F-012-01 |
| SET-BE-02 | SET-TC-F-001-01, SET-TC-F-002-01 |
| SET-BE-03 | SET-TC-F-025-01, SET-TC-F-033-01 |
| SET-BE-04 | SET-TC-F-025-01, SET-TC-F-033-01 |
| SET-BE-05 | SET-TC-F-028-01, SET-TC-F-029-01, SET-TC-F-034-01, SET-TC-F-030-01 |
| SET-BE-06 | SET-TC-F-025-01, SET-TC-F-032-01 |
| SET-BE-07 | SET-TC-F-003-01, SET-TC-F-024-01, SET-TC-F-050-01 |
| SET-BE-08 | SET-TC-F-009-01, SET-TC-F-051-01 |
| SET-BE-09 | SET-TC-F-011-01, SET-TC-F-012-01, SET-TC-F-013-01, SET-TC-F-014-01, SET-TC-F-015-01, SET-TC-F-016-01, SET-TC-F-017-01, SET-TC-F-018-01, SET-TC-F-019-01, SET-TC-F-020-01, SET-TC-F-020-02 |
| SET-BE-10 | SET-TC-F-006-01, SET-TC-F-007-01, SET-TC-F-008-01, SET-TC-F-010-01, SET-TC-F-022-01, SET-TC-F-023-01 |
| SET-BE-11 | SET-TC-F-022-01, SET-TC-F-049-01 |
| SET-BE-12 | SET-TC-F-045-01, SET-TC-F-046-01, SET-TC-F-047-01, SET-TC-F-047-02, SET-TC-F-048-01 |
| SET-BE-13 | SET-TC-F-003-01, SET-TC-F-004-01, SET-TC-F-005-01 |
| SET-BE-14 | SET-TC-F-003-01 |
| SET-BR-01 | SET-TC-F-035-01, SET-TC-F-035-02, SET-TC-F-036-01, SET-TC-F-036-02, SET-TC-F-037-01, SET-TC-F-037-02, SET-TC-F-050-01 |
| SET-BR-02 | SET-TC-F-038-01, SET-TC-F-039-01, SET-TC-F-040-01, SET-TC-F-041-01, SET-TC-F-050-01 |
| SET-BR-03 | SET-TC-F-011-01, SET-TC-F-013-01, SET-TC-F-014-01, SET-TC-F-015-01, SET-TC-F-016-01, SET-TC-F-017-01, SET-TC-F-018-01, SET-TC-F-019-01, SET-TC-F-020-01, SET-TC-F-020-02, SET-TC-F-021-01 |
| SET-BR-04 | SET-TC-F-026-01, SET-TC-F-027-01, SET-TC-F-028-01, SET-TC-F-029-01, SET-TC-F-030-01, SET-TC-F-031-01 |
| SET-BR-05 | SET-TC-F-030-01, SET-TC-F-032-01, SET-TC-F-033-01 |
| SET-BR-06 | SET-TC-F-002-01, SET-TC-F-021-01, SET-TC-F-052-01 |
| SET-BR-07 | SET-TC-F-004-01, SET-TC-F-005-01, SET-TC-F-042-01, SET-TC-F-043-01, SET-TC-F-044-01 |
| SET-BR-08 | SET-TC-F-011-01, SET-TC-F-024-01 |

Requirements with no test case: none.

