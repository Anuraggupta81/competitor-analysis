# Access states and user administration – Backend Test Cases

Source: `acceptance-criteria-backend.md` (Functional AC), `requirements-backend.md`. Status: as built. Generated from `tests/test-cases-backend.json`.

## Test plan summary

**Scope.** Backend behaviour of access states and user administration, as built. It covers Google sign-in account rules (create, promote, refuse), the startup seed for the AI service identity, the access guards (signed in, approved, administrator), the current-status endpoint, the member list and member change endpoints, the sign-in refusals, and the database rules on the users table.

**Environment.** A local or staging API and database that can be reset between runs. Do not run these cases against production: they create and change accounts.

**Test types.** Functional only. Screen behaviour belongs to the UI AC, which is not part of this file.

**Test data approach.** Named example.com accounts (table below). Sessions and Google identities are created by the test harness (see T-OQ-01). No secret value appears in this file or in the JSON. No case needs a secret; if one is needed later, reference it with the `env:` prefix.

**Priority.** High for the main path of each scenario and for each refusal the scenario states. Medium for boundary or derived cases, which say so in the title.

**Screen column.** For backend cases this names the surface: `API` (HTTP endpoint), `Sign-in callback`, `Startup`, or `Database`.

**Conventions.** Quoted values in single quotes are exact: messages, reasons, roles, and statuses. "Boss's session" means a session for boss@example.com with role 'admin' and status 'approved'. Requirement IDs come from `requirements-backend.md`. Q-nn are the requirement open questions. T-OQ-nn are open questions raised by this test design (listed under Open questions).

**Counts.** 63 test cases: 54 High, 9 Medium. All functional. 51 of 51 acceptance-criteria scenarios covered.

### Test accounts used in the cases

| Name in ACs | Email | State used in the cases |
|---|---|---|
| Sam | sam@example.com | role 'user', status 'approved' (unless a case says otherwise) |
| Priya | priya@example.com | role 'user', status 'pending' |
| Lee | lee@example.com | role 'user', status 'blocked' |
| Boss | boss@example.com | administrator: role 'admin', status 'approved' (in the admin email list) |
| Dana | dana@example.com | role 'admin', status 'approved' (or 'pending' where the case says so) |
| Ana, Ben, Cy | ana@example.com, ben@example.com, cy@example.com | members for list order and AI email cases |
| New person | new.person@example.com | no account before the first sign-in |
| AI service identity | the configured AI service address | role 'service', status 'approved'; the value is not reproduced in the spec (see T-OQ-02) |

## Test cases

### ACC-TC-F-001-01 – First Google sign-in creates a pending member account

| Field | Value |
|---|---|
| AC | ACC-AC-F-001 – First Google sign-in creates a pending member account |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-01, ACC-BR-01 |
| Blocked by | None |
| Preconditions | No account exists for new.person@example.com. |
| Request | Google sign-in completes for new.person@example.com (sign-in callback, see T-OQ-01); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| email | new.person@example.com |

**Steps**

1. Complete a Google sign-in with new.person@example.com, using this email for the first time.
2. Request the member list as Boss.
3. Find the entry for new.person@example.com in the list.

**Expected result**

An account exists for new.person@example.com. Its role is 'user'. Its status is 'pending'.


### ACC-TC-F-001-02 – First sign-in with a mixed-case email stores the address in lower case

| Field | Value |
|---|---|
| AC | ACC-AC-F-001 – First Google sign-in creates a pending member account |
| Type | Functional |
| Priority | Medium |
| Screen | Sign-in callback |
| Requirements | ACC-BE-01, ACC-BR-09 |
| Blocked by | None |
| Preconditions | No account exists for new.person@example.com. |
| Request | Google sign-in for New.Person@Example.com (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| google_email_entered | New.Person@Example.com |
| stored_email | new.person@example.com |

**Steps**

1. Complete a Google sign-in with New.Person@Example.com, using this email for the first time.
2. Request the member list as Boss.
3. Find the entry for this person and count the entries for this address in any letter case.

**Expected result**

Exactly one account exists, stored as 'new.person@example.com'. Its role is 'user'. Its status is 'pending'.


### ACC-TC-F-002-01 – Sign-in with the same email in different capitals reuses the existing account

| Field | Value |
|---|---|
| AC | ACC-AC-F-002 – Sign-in with the same email in different capitals reuses the account |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-01, ACC-BR-09 |
| Blocked by | None |
| Preconditions | An account exists for sam@example.com with status 'approved'. Record Sam's last sign-in time before the test. |
| Request | Google sign-in for SAM@Example.com (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| existing_email | sam@example.com |
| google_email_entered | SAM@Example.com |

**Steps**

1. Record Sam's last sign-in time.
2. Complete a Google sign-in with SAM@Example.com.
3. Request the member list as Boss and count the accounts for sam@example.com.
4. Check Sam's status and last sign-in time in the list.

**Expected result**

No second account is created: exactly one account exists for sam@example.com. Sam's status is still 'approved'. Sam's last sign-in time is later than the time recorded in step 1.


### ACC-TC-F-003-01 – Listed admin email becomes an approved administrator at sign-in

| Field | Value |
|---|---|
| AC | ACC-AC-F-003 – Listed admin email becomes an approved administrator at sign-in |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-02, ACC-BR-04 |
| Blocked by | None |
| Preconditions | boss@example.com is in the admin email list. An account exists for boss@example.com with role 'user' and status 'pending'. |
| Request | Google sign-in for boss@example.com (sign-in callback); then GET /api/auth/me |

**Test data**

| Field | Value |
|---|---|
| email | boss@example.com |
| admin_email_list | boss@example.com |

**Steps**

1. Complete a Google sign-in with boss@example.com.
2. Request the current status for this session.
3. Check the role and status of Boss's account in the member list.

**Expected result**

Boss's account has role 'admin'. Boss's account has status 'approved'.


### ACC-TC-F-004-01 – Admin list entry with spaces and capitals matches a lower-case sign-in email

| Field | Value |
|---|---|
| AC | ACC-AC-F-004 – Admin list matching ignores capitals and spaces around entries |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-02, ACC-BR-09 |
| Blocked by | None |
| Preconditions | The admin email list contains ' Boss@Example.com ' with a space before and after the address. No account exists for boss@example.com. |
| Request | Google sign-in for boss@example.com (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| admin_email_list_entry |  Boss@Example.com  |
| google_email | boss@example.com |

**Steps**

1. Confirm the admin email list contains ' Boss@Example.com ' with the spaces.
2. Complete a Google sign-in with boss@example.com.
3. Check Boss's role and status in the member list.

**Expected result**

Boss's account is promoted: role 'admin' and status 'approved'.


### ACC-TC-F-004-02 – Admin list matching also ignores capitals in the sign-in email

| Field | Value |
|---|---|
| AC | ACC-AC-F-004 – Admin list matching ignores capitals and spaces around entries |
| Type | Functional |
| Priority | Medium |
| Screen | Sign-in callback |
| Requirements | ACC-BE-02, ACC-BR-09 |
| Blocked by | None |
| Preconditions | The admin email list contains ' Boss@Example.com ' with spaces. An account exists for boss@example.com with role 'user' and status 'pending'. |
| Request | Google sign-in for BOSS@EXAMPLE.COM (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| admin_email_list_entry |  Boss@Example.com  |
| google_email | BOSS@EXAMPLE.COM |

**Steps**

1. Complete a Google sign-in with BOSS@EXAMPLE.COM.
2. Check Boss's role and status in the member list.
3. Count the accounts for boss@example.com.

**Expected result**

Boss's account has role 'admin' and status 'approved'. Exactly one account exists for boss@example.com.


### ACC-TC-F-005-01 – Listed admin email that was blocked is approved again at sign-in

| Field | Value |
|---|---|
| AC | ACC-AC-F-005 – Listed admin email that was blocked is approved again at sign-in |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-02, ACC-BR-04 |
| Blocked by | Q-01 |
| Preconditions | boss@example.com is in the admin email list. Boss's account has status 'blocked'. |
| Request | Google sign-in for boss@example.com (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| email | boss@example.com |
| admin_email_list | boss@example.com |

**Steps**

1. Confirm Boss's account has status 'blocked'.
2. Complete a Google sign-in with boss@example.com.
3. Check Boss's role and status in the member list.

**Expected result**

Boss's account has role 'admin'. Boss's account has status 'approved'.


### ACC-TC-F-006-01 – Sign-in by an approved member not on the admin list keeps role and status and refreshes the profile

| Field | Value |
|---|---|
| AC | ACC-AC-F-006 – Sign-in by a member not on the admin list keeps their role and status |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-03 |
| Blocked by | None |
| Preconditions | An account exists for sam@example.com with role 'user' and status 'approved'. sam@example.com is not in the admin email list. Record Sam's last sign-in time. |
| Request | Google sign-in for sam@example.com with profile name 'Samantha Reed' (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| email | sam@example.com |
| google_profile_name | Samantha Reed |

**Steps**

1. Record Sam's last sign-in time.
2. Complete a Google sign-in with sam@example.com and the profile name 'Samantha Reed'.
3. Check Sam's role, status, name, and last sign-in time in the member list.

**Expected result**

Sam's role is still 'user' and status is still 'approved'. Sam's name is 'Samantha Reed'. Sam's last sign-in time is later than the time recorded in step 1.


### ACC-TC-F-006-02 – Sign-in by an administrator not on the admin list keeps the admin role

| Field | Value |
|---|---|
| AC | ACC-AC-F-006 – Sign-in by a member not on the admin list keeps their role and status |
| Type | Functional |
| Priority | Medium |
| Screen | Sign-in callback |
| Requirements | ACC-BE-03 |
| Blocked by | None |
| Preconditions | An account exists for dana@example.com with role 'admin' and status 'approved'. dana@example.com is not in the admin email list. |
| Request | Google sign-in for dana@example.com (sign-in callback); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| email | dana@example.com |

**Steps**

1. Complete a Google sign-in with dana@example.com.
2. Check Dana's role and status in the member list.

**Expected result**

Dana's role is still 'admin'. Dana's status is still 'approved'.


### ACC-TC-F-007-01 – Blocked member who signs in stays blocked and cannot use the workspace

| Field | Value |
|---|---|
| AC | ACC-AC-F-007 – A blocked member who signs in stays blocked |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-03, ACC-BR-02 |
| Blocked by | None |
| Preconditions | An account exists for lee@example.com with status 'blocked'. lee@example.com is not in the admin email list. |
| Request | Google sign-in for lee@example.com (sign-in callback); then GET /api/auth/me with Lee's session |

**Test data**

| Field | Value |
|---|---|
| email | lee@example.com |

**Steps**

1. Complete a Google sign-in with lee@example.com.
2. Check Lee's status in the member list as Boss.
3. Request the current status with Lee's session.

**Expected result**

Lee's status is still 'blocked'. The current status shows the access flag 'no' and the message 'Your account is blocked. Contact your administrator.'


### ACC-TC-F-008-01 – Sign-in with the AI service address is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-008 – Sign-in with the AI service address is refused |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-04, ACC-BR-07 |
| Blocked by | None |
| Preconditions | The AI service identity exists (seeded at startup). |
| Request | Google sign-in with the AI service address (sign-in callback); then GET /api/auth/me in the same browser |

**Test data**

| Field | Value |
|---|---|
| google_email | the configured AI service address (value not reproduced in the spec, see T-OQ-02) |

**Steps**

1. Start a Google sign-in using the AI service address.
2. Observe where the person is returned.
3. Request the current status in the same browser.

**Expected result**

No session is started: the current status returns no user. The person is returned to the sign-in page with the refusal reason 'service_account'.


### ACC-TC-F-009-01 – A different Google identity cannot take over an existing email account

| Field | Value |
|---|---|
| AC | ACC-AC-F-009 – A different Google identity cannot take over an existing email account |
| Type | Functional |
| Priority | High |
| Screen | Sign-in callback |
| Requirements | ACC-BE-05 |
| Blocked by | None |
| Preconditions | An account exists for sam@example.com and is linked to Google identity 'gid-sam-1'. Record Sam's stored name, role, status, Google identity, and last sign-in time. |
| Request | Google sign-in for sam@example.com from Google identity 'gid-other-2' (sign-in callback) |

**Test data**

| Field | Value |
|---|---|
| email | sam@example.com |
| linked_google_identity | gid-sam-1 |
| other_google_identity | gid-other-2 |

**Steps**

1. Record Sam's stored name, role, status, Google identity, and last sign-in time.
2. Complete a Google sign-in with the email sam@example.com from Google identity 'gid-other-2'.
3. Read the refusal reason.
4. Check Sam's stored record again.

**Expected result**

The sign-in is refused with the reason 'email_conflict', meaning the email belongs to another account. Sam's stored record is unchanged, including the linked Google identity 'gid-sam-1'.


### ACC-TC-F-010-01 – Startup creates the approved service identity when it is missing

| Field | Value |
|---|---|
| AC | ACC-AC-F-010 – Startup creates the approved service identity when it is missing |
| Type | Functional |
| Priority | High |
| Screen | Startup |
| Requirements | ACC-BE-06, ACC-BR-07 |
| Blocked by | None |
| Preconditions | No account exists for the AI service address. |
| Request | Start the application (startup seeding); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| ai_service_address | the configured AI service address (value not reproduced in the spec, see T-OQ-02) |

**Steps**

1. Confirm no account exists for the AI service address.
2. Start the application.
3. Request the member list as Boss and find the entry for the AI service address.

**Expected result**

An account exists for the AI service address. Its role is 'service'. It is marked as the service identity (service flag set). Its status is 'approved'.


### ACC-TC-F-011-01 – A second startup changes nothing about the service identity

| Field | Value |
|---|---|
| AC | ACC-AC-F-011 – A second startup changes nothing about the service identity |
| Type | Functional |
| Priority | High |
| Screen | Startup |
| Requirements | ACC-BE-06, ACC-BR-07 |
| Blocked by | None |
| Preconditions | The service identity exists with role 'service' and status 'approved'. Record its role and status. |
| Request | Restart the application (startup seeding); then GET /api/admin/users with Boss's administrator session |

**Test data**

| Field | Value |
|---|---|
| ai_service_address | the configured AI service address (value not reproduced in the spec, see T-OQ-02) |

**Steps**

1. Record the service identity's role and status.
2. Restart the application.
3. Request the member list as Boss and count the accounts for the AI service address.
4. Compare the role and status with the values recorded in step 1.

**Expected result**

Exactly one account exists for the AI service address. Its role is still 'service' and its status is still 'approved'.


### ACC-TC-F-012-01 – Startup stops when the service address belongs to a person

| Field | Value |
|---|---|
| AC | ACC-AC-F-012 – Startup stops when the service address belongs to a person |
| Type | Functional |
| Priority | High |
| Screen | Startup |
| Requirements | ACC-BE-07 |
| Blocked by | None |
| Preconditions | A human account exists with the AI service address as its email. Record its role and status. |
| Request | Start the application (startup seeding) |

**Test data**

| Field | Value |
|---|---|
| ai_service_address | the configured AI service address (value not reproduced in the spec, see T-OQ-02) |

**Steps**

1. Record the role and status of the human account that uses the AI service address.
2. Start the application.
3. Read the startup result and the reason given.
4. Check the human account's role, status, and service flag.

**Expected result**

Startup is refused. The reason says the service address conflicts with a human account. The human account keeps its recorded role and status, and it is not converted: it does not have role 'service' and is not marked as the service identity.


### ACC-TC-F-013-01 – Member list request with no signed-in session is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-013 – Request with no signed-in session is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-08 |
| Blocked by | None |
| Preconditions | Nobody is signed in: the request carries no session. |
| Request | GET /api/admin/users with no session |

**Test data**

No test data needed.

**Steps**

1. Make sure the request has no session.
2. Send the member list request.

**Expected result**

The request is refused with HTTP 401 and the message 'Sign in required.'


### ACC-TC-F-013-02 – A database error while reading the session's account is treated as not signed in

| Field | Value |
|---|---|
| AC | ACC-AC-F-013 – Request with no signed-in session is refused |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirements | ACC-BE-08 |
| Blocked by | None |
| Preconditions | A session exists for Sam (status 'approved'). The account read for the session is made to fail (fault injection, see T-OQ-05). |
| Request | GET /api/admin/users with Sam's session while the account read fails |

**Test data**

| Field | Value |
|---|---|
| email | sam@example.com |

**Steps**

1. Sign Sam in so that a session exists.
2. Make the account read for the session fail.
3. Send the member list request with Sam's session.

**Expected result**

The request is refused with HTTP 401 and the message 'Sign in required.'


### ACC-TC-F-014-01 – A session tied to the service identity counts as signed out

| Field | Value |
|---|---|
| AC | ACC-AC-F-014 – A session tied to the service identity counts as signed out |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-08, ACC-BR-07 |
| Blocked by | None |
| Preconditions | A session holds the ID of the AI service identity (test harness creates it, see T-OQ-01). |
| Request | GET /api/auth/me with the service-identity session |

**Test data**

| Field | Value |
|---|---|
| session_holds | ID of the AI service identity |

**Steps**

1. Create a session that holds the ID of the AI service identity.
2. Request the current status with that session.

**Expected result**

No user profile is returned. The access flag is 'no'. The message tells the person they cannot access the workspace; the exact wording is not given in the AC (see T-OQ-04).


### ACC-TC-F-015-01 – A block applies on the member's very next request without a new sign-in

| Field | Value |
|---|---|
| AC | ACC-AC-F-015 – A change to a member's role applies on their very next request |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-21, ACC-BR-08, ACC-BE-09 |
| Blocked by | None |
| Preconditions | Sam is signed in with status 'approved' and role 'user'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "blocked"} (Boss's session); then GET /api/admin/users with Sam's session (no new sign-in) |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |
| administrator | boss@example.com |
| userId | Sam's user ID (from the member list) |
| body | {"status": "blocked"} |

**Steps**

1. As Boss, change Sam's status to 'blocked'.
2. Without signing Sam in again, send Sam's next member list request with the same session.
3. Read the refusal reason.

**Expected result**

The change is accepted. Sam's request is refused with HTTP 403 and the reason 'blocked'. Sam did not need to sign in again.


### ACC-TC-F-015-02 – Restoring the status applies on the next request without a new sign-in

| Field | Value |
|---|---|
| AC | ACC-AC-F-015 – A change to a member's role applies on their very next request |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirements | ACC-BE-21, ACC-BE-10, ACC-BR-08 |
| Blocked by | None |
| Preconditions | Sam's status is 'blocked' (after ACC-TC-F-015-01). Sam's session from ACC-TC-F-015-01 is still held. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "approved"} (Boss's session); then GET /api/admin/users with Sam's session (no new sign-in) |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |
| administrator | boss@example.com |
| userId | Sam's user ID (from the member list) |
| body | {"status": "approved"} |

**Steps**

1. As Boss, change Sam's status to 'approved'.
2. With the same Sam session, send the member list request.
3. Read the refusal message.

**Expected result**

Sam's request is refused with HTTP 403 and the message 'Administrator access required.' The reason 'blocked' no longer applies, so the change was picked up without a new sign-in.


### ACC-TC-F-016-01 – Pending member is refused the member list with the reason pending

| Field | Value |
|---|---|
| AC | ACC-AC-F-016 – Pending member is refused the admin area with the reason "pending" |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-09, ACC-BR-02 |
| Blocked by | None |
| Preconditions | Priya is signed in and her status is 'pending'. |
| Request | GET /api/admin/users with Priya's session |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| status | pending |

**Steps**

1. Send the member list request as Priya.
2. Read the refusal reason.

**Expected result**

The request is refused with HTTP 403 and the reason 'pending'.


### ACC-TC-F-017-01 – Blocked member is refused the member list with the reason blocked

| Field | Value |
|---|---|
| AC | ACC-AC-F-017 – Blocked member is refused the admin area with the reason "blocked" |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-09, ACC-BR-02 |
| Blocked by | None |
| Preconditions | Lee is signed in and his status is 'blocked'. |
| Request | GET /api/admin/users with Lee's session |

**Test data**

| Field | Value |
|---|---|
| member | lee@example.com |
| status | blocked |

**Steps**

1. Send the member list request as Lee.
2. Read the refusal reason.

**Expected result**

The request is refused with HTTP 403 and the reason 'blocked'.


### ACC-TC-F-018-01 – Pending account with the admin role is still refused the admin area

| Field | Value |
|---|---|
| AC | ACC-AC-F-018 – Pending account with the admin role is still refused the admin area |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-09, ACC-BR-03 |
| Blocked by | None |
| Preconditions | Dana's account has role 'admin' and status 'pending'. Dana is signed in. |
| Request | GET /api/admin/users with Dana's session |

**Test data**

| Field | Value |
|---|---|
| member | dana@example.com |
| role | admin |
| status | pending |

**Steps**

1. Send the member list request as Dana.
2. Read the refusal reason.

**Expected result**

The request is refused with HTTP 403 and the reason 'pending'.


### ACC-TC-F-018-02 – Admin access is gained only after the status is approved

| Field | Value |
|---|---|
| AC | ACC-AC-F-018 – Pending account with the admin role is still refused the admin area |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BR-03, ACC-BE-13 |
| Blocked by | None |
| Preconditions | Dana's account has role 'admin' and status 'pending' (as in ACC-TC-F-018-01). Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "approved"} (Boss's session); then GET /api/admin/users with Dana's session |

**Test data**

| Field | Value |
|---|---|
| member | dana@example.com |
| userId | Dana's user ID (from the member list) |
| body | {"status": "approved"} |

**Steps**

1. As Boss, change Dana's status to 'approved'.
2. Send the member list request as Dana with the same session.

**Expected result**

The change is accepted. Dana's member list request succeeds and returns the list of accounts.


### ACC-TC-F-019-01 – Approved member who is not an administrator is refused the admin area

| Field | Value |
|---|---|
| AC | ACC-AC-F-019 – Approved member who is not an administrator is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-10, ACC-BR-03 |
| Blocked by | None |
| Preconditions | Sam is signed in with status 'approved' and role 'user'. |
| Request | GET /api/admin/users with Sam's session |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |
| status | approved |
| role | user |

**Steps**

1. Send the member list request as Sam.
2. Read the refusal message.

**Expected result**

The request is refused with HTTP 403 and the message 'Administrator access required.'


### ACC-TC-F-020-01 – Approved member is told they can access the workspace

| Field | Value |
|---|---|
| AC | ACC-AC-F-020 – Approved member is told they can access the workspace |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-11, ACC-BR-02 |
| Blocked by | None |
| Preconditions | Sam is signed in with status 'approved'. |
| Request | GET /api/auth/me with Sam's session |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |

**Steps**

1. Request the current status with Sam's session.
2. Read the profile, status, access flag, and message.

**Expected result**

Sam's profile is returned with status 'approved'. The access flag is 'yes'. The message is 'Your account is approved.'


### ACC-TC-F-021-01 – Pending member is told they are awaiting approval

| Field | Value |
|---|---|
| AC | ACC-AC-F-021 – Pending member is told they are awaiting approval |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-11, ACC-BR-02 |
| Blocked by | None |
| Preconditions | Priya is signed in with status 'pending'. |
| Request | GET /api/auth/me with Priya's session |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |

**Steps**

1. Request the current status with Priya's session.
2. Read the profile, status, access flag, and message.

**Expected result**

Priya's profile is returned with status 'pending'. The access flag is 'no'. The message is 'Your account is awaiting administrator approval.'


### ACC-TC-F-022-01 – Blocked member is told to contact the administrator

| Field | Value |
|---|---|
| AC | ACC-AC-F-022 – Blocked member is told to contact the administrator |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-11, ACC-BR-02 |
| Blocked by | None |
| Preconditions | Lee is signed in with status 'blocked'. |
| Request | GET /api/auth/me with Lee's session |

**Test data**

| Field | Value |
|---|---|
| member | lee@example.com |

**Steps**

1. Request the current status with Lee's session.
2. Read the profile, status, access flag, and message.

**Expected result**

Lee's profile is returned with status 'blocked'. The access flag is 'no'. The message is 'Your account is blocked. Contact your administrator.'


### ACC-TC-F-023-01 – Visitor who is not signed in is told to sign in

| Field | Value |
|---|---|
| AC | ACC-AC-F-023 – Visitor who is not signed in is told to sign in |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-11 |
| Blocked by | None |
| Preconditions | Nobody is signed in: the request carries no session. |
| Request | GET /api/auth/me with no session |

**Test data**

No test data needed.

**Steps**

1. Request the current status with no session.
2. Read the profile, access flag, and message.

**Expected result**

No user profile is returned. The access flag is 'no'. The message is 'Sign in to continue.'


### ACC-TC-F-024-01 – Members are listed newest first

| Field | Value |
|---|---|
| AC | ACC-AC-F-024 – Members are listed newest first with ties broken by ID |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-12 |
| Blocked by | None |
| Preconditions | Accounts exist for Ana (created 1 January), Ben (created 3 January), and Cy (created 2 January). Boss is signed in as an approved administrator. |
| Request | GET /api/admin/users with Boss's session |

**Test data**

| Field | Value |
|---|---|
| ana_created | 1 January |
| ben_created | 3 January |
| cy_created | 2 January |

**Steps**

1. Request the member list as Boss.
2. Find Ben, Cy, and Ana in the list.
3. Note the order of the three entries.

**Expected result**

Among these three members, Ben appears first, then Cy, then Ana.


### ACC-TC-F-024-02 – Members created at the same time are ordered by ID

| Field | Value |
|---|---|
| AC | ACC-AC-F-024 – Members are listed newest first with ties broken by ID |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirements | ACC-BE-12 |
| Blocked by | None |
| Preconditions | Accounts exist for Ana and Cy, both created on 2 January. Record the user ID of each. Boss is signed in as an approved administrator. |
| Request | GET /api/admin/users with Boss's session |

**Test data**

| Field | Value |
|---|---|
| ana_created | 2 January |
| cy_created | 2 January |

**Steps**

1. Record the user IDs of Ana and Cy.
2. Request the member list as Boss.
3. Note the order of Ana and Cy in the list.

**Expected result**

Ana and Cy appear next to each other, ordered by user ID in the direction stated in the open question (see T-OQ-03). The AC does not state whether the ID order is ascending or descending.


### ACC-TC-F-025-01 – Every account is returned in one list with no paging

| Field | Value |
|---|---|
| AC | ACC-AC-F-025 – Every account is returned in one list with no paging |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-12 |
| Blocked by | Q-06 |
| Preconditions | 60 accounts exist. Boss is signed in as an approved administrator. |
| Request | GET /api/admin/users with Boss's session |

**Test data**

| Field | Value |
|---|---|
| account_count | 60 |

**Steps**

1. Request the member list as Boss once.
2. Count the accounts in the response.
3. Check the response for any paging control or next-page value.

**Expected result**

All 60 accounts are returned in the same list. The response has no paging control or next-page value.


### ACC-TC-F-026-01 – Each member shows their active AI email, or none

| Field | Value |
|---|---|
| AC | ACC-AC-F-026 – Each member shows their active AI email, or none |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-12 |
| Blocked by | None |
| Preconditions | Sam has an active AI attribution to the AI service address. Ana has no active AI attribution. Boss is signed in as an approved administrator. |
| Request | GET /api/admin/users with Boss's session |

**Test data**

| Field | Value |
|---|---|
| member_with_attribution | sam@example.com |
| member_without_attribution | ana@example.com |
| ai_service_address | the configured AI service address (see T-OQ-02) |

**Steps**

1. Request the member list as Boss.
2. Find Sam's entry and read its AI email.
3. Find Ana's entry and read its AI email.

**Expected result**

Sam's entry shows the AI service address as its AI email. Ana's entry shows no AI email.


### ACC-TC-F-027-01 – The service identity appears as a read-only, approved service account

| Field | Value |
|---|---|
| AC | ACC-AC-F-027 – The service identity appears as a read-only, approved service account |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-12, ACC-BE-06, ACC-BR-07 |
| Blocked by | None |
| Preconditions | The AI service identity exists. Boss is signed in as an approved administrator. |
| Request | GET /api/admin/users with Boss's session |

**Test data**

| Field | Value |
|---|---|
| ai_service_address | the configured AI service address (see T-OQ-02) |

**Steps**

1. Request the member list as Boss.
2. Find the entry for the AI service address.
3. Read its role, status, and service account marking.

**Expected result**

The service identity appears with role 'service', status 'approved', and is marked as a service account.


### ACC-TC-F-028-01 – Administrator approves a pending member

| Field | Value |
|---|---|
| AC | ACC-AC-F-028 – Administrator approves a pending member |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-13, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Priya's account has role 'user' and status 'pending'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"status": "approved"} |

**Steps**

1. As Boss, set Priya's status to 'approved'.
2. Read the returned record.

**Expected result**

The change is accepted and the updated record for Priya is returned. Priya's status is 'approved'. Priya's role is still 'user'.


### ACC-TC-F-029-01 – Administrator blocks an approved member

| Field | Value |
|---|---|
| AC | ACC-AC-F-029 – Administrator blocks an approved member |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-13, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Sam's account has status 'approved'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "blocked"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |
| userId | Sam's user ID (from the member list) |
| body | {"status": "blocked"} |

**Steps**

1. As Boss, set Sam's status to 'blocked'.
2. Read the returned record.

**Expected result**

The change is accepted and the updated record for Sam is returned. Sam's status is 'blocked'.


### ACC-TC-F-030-01 – Administrator grants the admin role without changing a pending status

| Field | Value |
|---|---|
| AC | ACC-AC-F-030 – Administrator grants the admin role without changing a pending status |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-13, ACC-BR-03 |
| Blocked by | None |
| Preconditions | Priya's account has role 'user' and status 'pending'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"role": "admin"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"role": "admin"} |

**Steps**

1. As Boss, set Priya's role to 'admin'.
2. Read the returned record.

**Expected result**

Priya's role is 'admin'. Priya's status is still 'pending'.


### ACC-TC-F-030-02 – Pending administrator still cannot open the admin area

| Field | Value |
|---|---|
| AC | ACC-AC-F-030 – Administrator grants the admin role without changing a pending status |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-09, ACC-BR-03 |
| Blocked by | None |
| Preconditions | Priya's account has role 'admin' and status 'pending' (after ACC-TC-F-030-01). Priya is signed in. |
| Request | GET /api/admin/users with Priya's session |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |

**Steps**

1. Send the member list request as Priya.

**Expected result**

The request is refused with HTTP 403 and the reason 'pending'.


### ACC-TC-F-031-01 – Administrator removes the admin role from another administrator

| Field | Value |
|---|---|
| AC | ACC-AC-F-031 – Administrator removes the admin role from another administrator |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-13, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Dana's account has role 'admin' and status 'approved'. Boss is signed in as an approved administrator, and Boss is not Dana. |
| Request | PATCH /api/admin/users/{userId} with body {"role": "user"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | dana@example.com |
| userId | Dana's user ID (from the member list) |
| body | {"role": "user"} |

**Steps**

1. As Boss, set Dana's role to 'user'.
2. Read the returned record.

**Expected result**

Dana's role is 'user'. Dana's status is still 'approved'.


### ACC-TC-F-032-01 – Role and status are changed in one request

| Field | Value |
|---|---|
| AC | ACC-AC-F-032 – A role and a status can be changed in one request |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-13, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Priya's account has role 'user' and status 'pending'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"role": "admin", "status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"role": "admin", "status": "approved"} |

**Steps**

1. As Boss, set Priya's role to 'admin' and her status to 'approved' in one request.
2. Read the returned record.
3. Check Priya's role and status in the member list.

**Expected result**

Both changes are saved: Priya's role is 'admin' and her status is 'approved'. The updated record is returned.


### ACC-TC-F-033-01 – Administrator returns an approved member to pending

| Field | Value |
|---|---|
| AC | ACC-AC-F-033 – An administrator can return another member to pending |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-13, ACC-BR-06 |
| Blocked by | Q-04 |
| Preconditions | Sam's account has status 'approved'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "pending"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |
| userId | Sam's user ID (from the member list) |
| body | {"status": "pending"} |

**Steps**

1. As Boss, set Sam's status to 'pending'.
2. Read the returned record.

**Expected result**

Sam's status is 'pending'.


### ACC-TC-F-033-02 – Member returned to pending is refused the admin area with the reason pending

| Field | Value |
|---|---|
| AC | ACC-AC-F-033 – An administrator can return another member to pending |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirements | ACC-BE-09, ACC-BR-02 |
| Blocked by | Q-04 |
| Preconditions | Sam's status is 'pending' (after ACC-TC-F-033-01). Sam is signed in. |
| Request | GET /api/admin/users with Sam's session |

**Test data**

| Field | Value |
|---|---|
| member | sam@example.com |
| status | pending |

**Steps**

1. Send the member list request as Sam.
2. Read the refusal reason.

**Expected result**

The request is refused with HTTP 403 and the reason 'pending'.


### ACC-TC-F-034-01 – A change with neither role nor status is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-034 – A change with neither role nor status is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-14, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Priya's account has status 'pending'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with an empty body {} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {} |

**Steps**

1. As Boss, submit a change for Priya that contains no role and no status.
2. Read the refusal message.
3. Check Priya's status in the member list.

**Expected result**

The change is refused with HTTP 400 and the message 'Choose an access change.' Priya's status is still 'pending'.


### ACC-TC-F-035-01 – The service role cannot be assigned to a member

| Field | Value |
|---|---|
| AC | ACC-AC-F-035 – The service role cannot be assigned to a member |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-14, ACC-BE-18, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Priya's account has role 'user'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"role": "service"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"role": "service"} |

**Steps**

1. As Boss, set Priya's role to 'service'.
2. Read the refusal message.
3. Check Priya's role in the member list.

**Expected result**

The change is refused with HTTP 400 and the message 'Invalid user action.' Priya's role is still 'user'.


### ACC-TC-F-036-01 – An unknown status value is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-036 – An unknown status value is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-14, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Priya's account has status 'pending'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "deleted"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"status": "deleted"} |

**Steps**

1. As Boss, set Priya's status to 'deleted'.
2. Read the refusal message.
3. Check Priya's status in the member list.

**Expected result**

The change is refused with HTTP 400 and the message 'Invalid user action.' Priya's status is still 'pending'.


### ACC-TC-F-037-01 – A user ID of zero is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-037 – A user ID of zero is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-14, ACC-BR-06 |
| Blocked by | None |
| Preconditions | Boss is signed in as an approved administrator. No account is changed by this test. |
| Request | PATCH /api/admin/users/0 with body {"status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| userId | 0 |
| body | {"status": "approved"} |

**Steps**

1. As Boss, submit a status change for user ID 0.
2. Read the refusal message.

**Expected result**

The change is refused with HTTP 400 and the message 'Invalid user action.'


### ACC-TC-F-037-02 – A negative user ID is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-037 – A user ID of zero is refused |
| Type | Functional |
| Priority | Medium |
| Screen | API |
| Requirements | ACC-BE-14 |
| Blocked by | None |
| Preconditions | Boss is signed in as an approved administrator. No account is changed by this test. |
| Request | PATCH /api/admin/users/-1 with body {"status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| userId | -1 |
| body | {"status": "approved"} |

**Steps**

1. As Boss, submit a status change for user ID -1.
2. Read the refusal message.

**Expected result**

The change is refused with HTTP 400 and the message 'Invalid user action.'


### ACC-TC-F-038-01 – A user ID that is not a whole number is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-038 – A user ID that is not a whole number is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-14 |
| Blocked by | None |
| Preconditions | Boss is signed in as an approved administrator. No account is changed by this test. |
| Request | PATCH /api/admin/users/abc with body {"status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| userId | abc |
| body | {"status": "approved"} |

**Steps**

1. As Boss, submit a status change for user ID 'abc'.
2. Read the refusal message.

**Expected result**

The change is refused with HTTP 400 and the message 'Invalid user action.'


### ACC-TC-F-039-01 – A change for a member who does not exist is refused

| Field | Value |
|---|---|
| AC | ACC-AC-F-039 – A change for a member who does not exist is refused |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-16 |
| Blocked by | None |
| Preconditions | No account exists with user ID 999999. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/999999 with body {"status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| userId | 999999 |
| body | {"status": "approved"} |

**Steps**

1. As Boss, submit a status change for user ID 999999.
2. Read the refusal message.

**Expected result**

The change is refused with HTTP 404 and the message 'User not found.'


### ACC-TC-F-040-01 – A non-administrator cannot change access

| Field | Value |
|---|---|
| AC | ACC-AC-F-040 – A non-administrator cannot change access |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-10, ACC-BR-03 |
| Blocked by | None |
| Preconditions | Sam is signed in with status 'approved' and role 'user'. Priya's account has status 'pending'. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "approved"} (Sam's session) |

**Test data**

| Field | Value |
|---|---|
| actor | sam@example.com |
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"status": "approved"} |

**Steps**

1. As Sam, set Priya's status to 'approved'.
2. Read the refusal message.
3. Check Priya's status in the member list as Boss.

**Expected result**

The change is refused with HTTP 403 and the message 'Administrator access required.' Priya's status is still 'pending'.


### ACC-TC-F-041-01 – A pending administrator cannot change access

| Field | Value |
|---|---|
| AC | ACC-AC-F-041 – A pending administrator cannot change access |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-09, ACC-BR-02 |
| Blocked by | None |
| Preconditions | Dana's account has role 'admin' and status 'pending'. Dana is signed in. Priya's account has status 'pending'. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "approved"} (Dana's session) |

**Test data**

| Field | Value |
|---|---|
| actor | dana@example.com |
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"status": "approved"} |

**Steps**

1. As Dana, set Priya's status to 'approved'.
2. Read the refusal reason.
3. Check Priya's status in the member list as Boss.

**Expected result**

The change is refused with HTTP 403 and the reason 'pending'. Priya's status is still 'pending'.


### ACC-TC-F-042-01 – Administrator cannot block their own account

| Field | Value |
|---|---|
| AC | ACC-AC-F-042 – Administrator cannot block their own account |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-15, ACC-BR-05 |
| Blocked by | None |
| Preconditions | Dana is signed in as an approved administrator (role 'admin', status 'approved'). |
| Request | PATCH /api/admin/users/{userId} with body {"status": "blocked"} (Dana's session, own user ID) |

**Test data**

| Field | Value |
|---|---|
| actor | dana@example.com |
| userId | Dana's user ID |
| body | {"status": "blocked"} |

**Steps**

1. As Dana, set Dana's own status to 'blocked'.
2. Read the refusal message.
3. Check Dana's status in the member list.

**Expected result**

The change is refused with HTTP 403 and the message 'You cannot demote or block your own administrator account.' Dana's status is still 'approved'.


### ACC-TC-F-043-01 – Administrator cannot set their own status to pending

| Field | Value |
|---|---|
| AC | ACC-AC-F-043 – Administrator cannot set their own status to pending |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-15, ACC-BR-05 |
| Blocked by | None |
| Preconditions | Dana is signed in as an approved administrator (role 'admin', status 'approved'). |
| Request | PATCH /api/admin/users/{userId} with body {"status": "pending"} (Dana's session, own user ID) |

**Test data**

| Field | Value |
|---|---|
| actor | dana@example.com |
| userId | Dana's user ID |
| body | {"status": "pending"} |

**Steps**

1. As Dana, set Dana's own status to 'pending'.
2. Read the refusal message.
3. Check Dana's status in the member list.

**Expected result**

The change is refused with HTTP 403 and the message 'You cannot demote or block your own administrator account.' Dana's status is still 'approved'.


### ACC-TC-F-044-01 – Administrator cannot remove their own admin role

| Field | Value |
|---|---|
| AC | ACC-AC-F-044 – Administrator cannot remove their own admin role |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-15, ACC-BR-05 |
| Blocked by | None |
| Preconditions | Dana is signed in as an approved administrator (role 'admin', status 'approved'). |
| Request | PATCH /api/admin/users/{userId} with body {"role": "user"} (Dana's session, own user ID) |

**Test data**

| Field | Value |
|---|---|
| actor | dana@example.com |
| userId | Dana's user ID |
| body | {"role": "user"} |

**Steps**

1. As Dana, set Dana's own role to 'user'.
2. Read the refusal message.
3. Check Dana's role in the member list.

**Expected result**

The change is refused with HTTP 403 and the message 'You cannot demote or block your own administrator account.' Dana's role is still 'admin'.


### ACC-TC-F-045-01 – Administrator may keep their own approved admin status

| Field | Value |
|---|---|
| AC | ACC-AC-F-045 – Administrator may keep their own approved admin status |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-15, ACC-BR-05 |
| Blocked by | None |
| Preconditions | Dana is signed in as an approved administrator (role 'admin', status 'approved'). |
| Request | PATCH /api/admin/users/{userId} with body {"role": "admin", "status": "approved"} (Dana's session, own user ID) |

**Test data**

| Field | Value |
|---|---|
| actor | dana@example.com |
| userId | Dana's user ID |
| body | {"role": "admin", "status": "approved"} |

**Steps**

1. As Dana, submit a change setting Dana's own role to 'admin' and status to 'approved'.
2. Read the returned record.
3. Request the member list with Dana's session.

**Expected result**

The change is accepted and the updated record is returned. Dana's role is 'admin' and status is 'approved'. Dana's member list request succeeds.


### ACC-TC-F-046-01 – Stored rules refuse blocking one's own account when the change bypasses the change screen

| Field | Value |
|---|---|
| AC | ACC-AC-F-046 – Stored rules refuse blocking or demoting one's own account even outside the screens |
| Type | Functional |
| Priority | High |
| Screen | Database |
| Requirements | ACC-BE-19, ACC-BR-05 |
| Blocked by | None |
| Preconditions | Dana's stored record has role 'admin' and status 'approved'. A database write is made under Dana's administrator context, bypassing the API (see T-OQ-05). |
| Request | Direct write to Dana's row in the users table, bypassing the API (see T-OQ-05) |

**Test data**

| Field | Value |
|---|---|
| member | dana@example.com |
| attempted_status | blocked |

**Steps**

1. Record Dana's stored role and status.
2. Attempt to set Dana's stored status to 'blocked' through the direct database route.
3. Read Dana's stored record.

**Expected result**

The write is refused. Dana's stored record is unchanged: role 'admin' and status 'approved'.


### ACC-TC-F-046-02 – Stored rules refuse demoting one's own account when the change bypasses the change screen

| Field | Value |
|---|---|
| AC | ACC-AC-F-046 – Stored rules refuse blocking or demoting one's own account even outside the screens |
| Type | Functional |
| Priority | Medium |
| Screen | Database |
| Requirements | ACC-BE-19, ACC-BR-05 |
| Blocked by | None |
| Preconditions | Dana's stored record has role 'admin' and status 'approved'. A database write is made under Dana's administrator context, bypassing the API (see T-OQ-05). |
| Request | Direct write to Dana's row in the users table, bypassing the API (see T-OQ-05) |

**Test data**

| Field | Value |
|---|---|
| member | dana@example.com |
| attempted_role | user |

**Steps**

1. Record Dana's stored role and status.
2. Attempt to set Dana's stored role to 'user' through the direct database route.
3. Read Dana's stored record.

**Expected result**

The write is refused. Dana's stored record is unchanged: role 'admin' and status 'approved'.


### ACC-TC-F-047-01 – Administrator cannot change the service identity

| Field | Value |
|---|---|
| AC | ACC-AC-F-047 – Administrator cannot change the service identity |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-16, ACC-BR-07 |
| Blocked by | None |
| Preconditions | The AI service identity exists with status 'approved'. Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "blocked"} (Boss's session, service identity's user ID) |

**Test data**

| Field | Value |
|---|---|
| member | the AI service identity |
| userId | the service identity's user ID (from the member list) |
| body | {"status": "blocked"} |

**Steps**

1. As Boss, set the AI service identity's status to 'blocked'.
2. Read the refusal message.
3. Check the AI service identity's status in the member list.

**Expected result**

The change is refused with HTTP 403 and the message 'The service account is read-only.' The AI service identity's status is still 'approved'.


### ACC-TC-F-048-01 – A change that cannot be saved reports a general failure

| Field | Value |
|---|---|
| AC | ACC-AC-F-048 – A change that cannot be saved reports a general failure |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-17 |
| Blocked by | None |
| Preconditions | Priya's account has status 'pending'. The store is made unable to save changes (fault injection, see T-OQ-05). Boss is signed in as an approved administrator. |
| Request | PATCH /api/admin/users/{userId} with body {"status": "approved"} (Boss's session) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| userId | Priya's user ID (from the member list) |
| body | {"status": "approved"} |

**Steps**

1. Make the store unable to save changes.
2. As Boss, set Priya's status to 'approved'.
3. Read the failure message.
4. Restore the store and check Priya's status in the member list.

**Expected result**

The change is refused with HTTP 500 and the message 'The user change could not be saved.' Priya's status is still 'pending'.


### ACC-TC-F-049-01 – A second account for the same email in different capitals is not stored

| Field | Value |
|---|---|
| AC | ACC-AC-F-049 – A second account for the same email in different capitals is not stored |
| Type | Functional |
| Priority | High |
| Screen | Database |
| Requirements | ACC-BE-18, ACC-BR-09 |
| Blocked by | None |
| Preconditions | An account exists for sam@example.com. |
| Request | Direct save of a second account row with email SAM@EXAMPLE.COM, bypassing the API (see T-OQ-05) |

**Test data**

| Field | Value |
|---|---|
| existing_email | sam@example.com |
| second_email | SAM@EXAMPLE.COM |

**Steps**

1. Attempt to save a second account for SAM@EXAMPLE.COM.
2. Count the stored accounts for sam@example.com.

**Expected result**

The second account is not stored. Exactly one account exists for sam@example.com.


### ACC-TC-F-050-01 – A record cannot carry the service role unless it is the service identity

| Field | Value |
|---|---|
| AC | ACC-AC-F-050 – A record cannot carry the service role unless it is the service identity |
| Type | Functional |
| Priority | High |
| Screen | Database |
| Requirements | ACC-BE-18, ACC-BE-19 |
| Blocked by | None |
| Preconditions | Priya's account is a regular member account: role 'user', service flag not set. |
| Request | Direct update of Priya's row in the users table to role 'service', bypassing the API (see T-OQ-05) |

**Test data**

| Field | Value |
|---|---|
| member | priya@example.com |
| attempted_role | service |

**Steps**

1. Attempt to set Priya's stored role to 'service' through the direct database route.
2. Read Priya's stored record.

**Expected result**

The stored record for Priya is not changed to the service role: role is still 'user' and the service flag is not set.


### ACC-TC-F-051-01 – An approved member cannot see another member's account record through the member list

| Field | Value |
|---|---|
| AC | ACC-AC-F-051 – An approved member cannot see another member's account record |
| Type | Functional |
| Priority | High |
| Screen | API |
| Requirements | ACC-BE-20, ACC-BE-10 |
| Blocked by | None |
| Preconditions | Sam is signed in with status 'approved' and role 'user'. Ana is another member. |
| Request | GET /api/admin/users with Sam's session |

**Test data**

| Field | Value |
|---|---|
| actor | sam@example.com |
| other_member | ana@example.com |

**Steps**

1. Send the member list request as Sam.
2. Read the response for any record of Ana.

**Expected result**

The request is refused with HTTP 403 and the message 'Administrator access required.' Ana's account record is not returned to Sam.


### ACC-TC-F-051-02 – A direct read of another member's account record returns nothing, while the member's own record is returned

| Field | Value |
|---|---|
| AC | ACC-AC-F-051 – An approved member cannot see another member's account record |
| Type | Functional |
| Priority | High |
| Screen | Database |
| Requirements | ACC-BE-20 |
| Blocked by | None |
| Preconditions | Sam and Ana have accounts. A database read is made under Sam's session context, bypassing the API (see T-OQ-05). |
| Request | Direct read of the users table under Sam's session context, bypassing the API (see T-OQ-05) |

**Test data**

| Field | Value |
|---|---|
| actor | sam@example.com |
| other_member | ana@example.com |

**Steps**

1. Read Ana's account row under Sam's session context.
2. Read Sam's own account row under Sam's session context.

**Expected result**

Ana's account row is not returned (zero rows). Sam's own account row is returned.


## Open questions

These do not change the test cases. They limit what the cases can check, or name a setup the tester must confirm.

- **T-OQ-01 – Sign-in harness.** How does the test harness complete a Google sign-in for a given email and Google identity, without a live Google login? Options include a test sign-in route, a stubbed Google callback, or a seeded session. Needed by every sign-in and session case.
- **T-OQ-02 – AI service address.** Which address does the test environment configure as the AI service address? The requirements do not reproduce it (A-05, Q-08). Cases refer to "the configured AI service address". If the value is sensitive, supply it through an `env:` reference and do not write it into the spec.
- **T-OQ-03 – ID order for ties.** ACC-AC-F-024 says ties are broken by ID but does not say ascending or descending. ACC-TC-F-024-02 records that gap and does not assume a direction.
- **T-OQ-04 – Message for a service-identity session.** ACC-AC-F-014 says the person "is told they cannot access the workspace" but gives no wording. ACC-TC-F-014-01 does not invent the wording. Confirm it before the case is run as a pass or fail.
- **T-OQ-05 – Test hooks.** Needed to set up these cases: (a) the admin email list contents; (b) a failure on the account read for a session (ACC-TC-F-013-02); (c) a store that cannot save (ACC-TC-F-048-01); (d) direct database writes and reads under a named member's context, bypassing the API (ACC-TC-F-046-01, -046-02, -049-01, -050-01, -051-02); (e) an active AI attribution for Sam (ACC-TC-F-026-01); (f) 60 accounts (ACC-TC-F-025-01).
- **T-OQ-06 – "Members-only page".** ACC-AC-F-015 refers to a members-only page without naming it. The cases use the member list endpoint, where the approved-user guard applies. Which other page is meant is not identified; requirement Q-09 leaves other routes outside the file.
- **T-OQ-07 – Self-pending through the database.** Requirement Q-02 asks whether the database rule should refuse an administrator setting their own status to 'pending'. No case is written for that path. ACC-AC-F-046 covers self-block and self-demotion only.
- **T-OQ-08 – "Any route".** ACC-AC-F-051 says "through any route". The cases cover the member list endpoint and a direct read under the member's context. Other routes are not enumerated.
- **T-OQ-09 – Current-status endpoint.** The cases use GET /api/auth/me, which requirement ACC-BE-11 describes as the current-user status endpoint in routes/auth.ts. The API description also lists GET /api/auth/status. Confirm which one the AC means.
- **T-OQ-10 – Success responses.** The requirements give the refusal codes (400, 401, 403, 404, 500) but not the success code. The cases say "accepted" or "succeeds" and do not name a success code.
- **T-OQ-11 – Sign-in refusal carriage.** The requirements say the reasons 'service_account' and 'email_conflict' are carried back to the sign-in page as a query value (A-06), without naming the parameter. The cases check the reason value only.
- **T-OQ-12 – Requirement questions with no case here.** Q-03 (two administrators demoting each other at the same time), Q-05 (audit record for access changes), and Q-07 (screen display of refusal reasons, which is frontend) have no AC and therefore no case. Q-08 and Q-09 are covered by T-OQ-02 and T-OQ-06.

### Requirement open questions that block an expected result

- **Q-01:** blocks ACC-TC-F-005-01.
- **Q-04:** blocks ACC-TC-F-033-01, ACC-TC-F-033-02.
- **Q-06:** blocks ACC-TC-F-025-01.
- Q-02, Q-03, Q-05, Q-07, Q-08, Q-09 block no expected result in this file (see T-OQ-06, T-OQ-07, T-OQ-12).

## Coverage

### Acceptance criteria to test cases

| AC | Scenario | Requirements (from AC tags) | Test cases |
|---|---|---|---|
| ACC-AC-F-001 | First Google sign-in creates a pending member account | ACC-BE-01, ACC-BR-01 | ACC-TC-F-001-01, ACC-TC-F-001-02 |
| ACC-AC-F-002 | Sign-in with the same email in different capitals reuses the account | ACC-BE-01, ACC-BR-09 | ACC-TC-F-002-01 |
| ACC-AC-F-003 | Listed admin email becomes an approved administrator at sign-in | ACC-BE-02, ACC-BR-04 | ACC-TC-F-003-01 |
| ACC-AC-F-004 | Admin list matching ignores capitals and spaces around entries | ACC-BE-02, ACC-BR-09 | ACC-TC-F-004-01, ACC-TC-F-004-02 |
| ACC-AC-F-005 | Listed admin email that was blocked is approved again at sign-in | ACC-BE-02, ACC-BR-04 | ACC-TC-F-005-01 |
| ACC-AC-F-006 | Sign-in by a member not on the admin list keeps their role and status | ACC-BE-03 | ACC-TC-F-006-01, ACC-TC-F-006-02 |
| ACC-AC-F-007 | A blocked member who signs in stays blocked | ACC-BE-03, ACC-BR-02 | ACC-TC-F-007-01 |
| ACC-AC-F-008 | Sign-in with the AI service address is refused | ACC-BE-04, ACC-BR-07 | ACC-TC-F-008-01 |
| ACC-AC-F-009 | A different Google identity cannot take over an existing email account | ACC-BE-05 | ACC-TC-F-009-01 |
| ACC-AC-F-010 | Startup creates the approved service identity when it is missing | ACC-BE-06, ACC-BR-07 | ACC-TC-F-010-01 |
| ACC-AC-F-011 | A second startup changes nothing about the service identity | ACC-BE-06, ACC-BR-07 | ACC-TC-F-011-01 |
| ACC-AC-F-012 | Startup stops when the service address belongs to a person | ACC-BE-07 | ACC-TC-F-012-01 |
| ACC-AC-F-013 | Request with no signed-in session is refused | ACC-BE-08 | ACC-TC-F-013-01, ACC-TC-F-013-02 |
| ACC-AC-F-014 | A session tied to the service identity counts as signed out | ACC-BE-08, ACC-BR-07 | ACC-TC-F-014-01 |
| ACC-AC-F-015 | A change to a member's role applies on their very next request | ACC-BE-21, ACC-BR-08 | ACC-TC-F-015-01, ACC-TC-F-015-02 |
| ACC-AC-F-016 | Pending member is refused the admin area with the reason "pending" | ACC-BE-09, ACC-BR-02 | ACC-TC-F-016-01 |
| ACC-AC-F-017 | Blocked member is refused the admin area with the reason "blocked" | ACC-BE-09, ACC-BR-02 | ACC-TC-F-017-01 |
| ACC-AC-F-018 | Pending account with the admin role is still refused the admin area | ACC-BE-09, ACC-BR-03 | ACC-TC-F-018-01, ACC-TC-F-018-02 |
| ACC-AC-F-019 | Approved member who is not an administrator is refused | ACC-BE-10, ACC-BR-03 | ACC-TC-F-019-01 |
| ACC-AC-F-020 | Approved member is told they can access the workspace | ACC-BE-11, ACC-BR-02 | ACC-TC-F-020-01 |
| ACC-AC-F-021 | Pending member is told they are awaiting approval | ACC-BE-11, ACC-BR-02 | ACC-TC-F-021-01 |
| ACC-AC-F-022 | Blocked member is told to contact the administrator | ACC-BE-11, ACC-BR-02 | ACC-TC-F-022-01 |
| ACC-AC-F-023 | Visitor who is not signed in is told to sign in | ACC-BE-11 | ACC-TC-F-023-01 |
| ACC-AC-F-024 | Members are listed newest first with ties broken by ID | ACC-BE-12 | ACC-TC-F-024-01, ACC-TC-F-024-02 |
| ACC-AC-F-025 | Every account is returned in one list with no paging | ACC-BE-12 | ACC-TC-F-025-01 |
| ACC-AC-F-026 | Each member shows their active AI email, or none | ACC-BE-12 | ACC-TC-F-026-01 |
| ACC-AC-F-027 | The service identity appears as a read-only, approved service account | ACC-BE-06, ACC-BE-12, ACC-BR-07 | ACC-TC-F-027-01 |
| ACC-AC-F-028 | Administrator approves a pending member | ACC-BE-13 | ACC-TC-F-028-01 |
| ACC-AC-F-029 | Administrator blocks an approved member | ACC-BE-13, ACC-BR-06 | ACC-TC-F-029-01 |
| ACC-AC-F-030 | Administrator grants the admin role without changing a pending status | ACC-BE-13, ACC-BR-03 | ACC-TC-F-030-01, ACC-TC-F-030-02 |
| ACC-AC-F-031 | Administrator removes the admin role from another administrator | ACC-BE-13, ACC-BR-06 | ACC-TC-F-031-01 |
| ACC-AC-F-032 | A role and a status can be changed in one request | ACC-BE-13, ACC-BR-06 | ACC-TC-F-032-01 |
| ACC-AC-F-033 | An administrator can return another member to pending | ACC-BE-13, ACC-BR-06 | ACC-TC-F-033-01, ACC-TC-F-033-02 |
| ACC-AC-F-034 | A change with neither role nor status is refused | ACC-BE-14, ACC-BR-06 | ACC-TC-F-034-01 |
| ACC-AC-F-035 | The service role cannot be assigned to a member | ACC-BE-14, ACC-BE-18, ACC-BR-06 | ACC-TC-F-035-01 |
| ACC-AC-F-036 | An unknown status value is refused | ACC-BE-14, ACC-BR-06 | ACC-TC-F-036-01 |
| ACC-AC-F-037 | A user ID of zero is refused | ACC-BE-14, ACC-BR-06 | ACC-TC-F-037-01, ACC-TC-F-037-02 |
| ACC-AC-F-038 | A user ID that is not a whole number is refused | ACC-BE-14 | ACC-TC-F-038-01 |
| ACC-AC-F-039 | A change for a member who does not exist is refused | ACC-BE-16 | ACC-TC-F-039-01 |
| ACC-AC-F-040 | A non-administrator cannot change access | ACC-BE-10, ACC-BR-03 | ACC-TC-F-040-01 |
| ACC-AC-F-041 | A pending administrator cannot change access | ACC-BE-09, ACC-BR-02 | ACC-TC-F-041-01 |
| ACC-AC-F-042 | Administrator cannot block their own account | ACC-BE-15, ACC-BR-05 | ACC-TC-F-042-01 |
| ACC-AC-F-043 | Administrator cannot set their own status to pending | ACC-BE-15, ACC-BR-05 | ACC-TC-F-043-01 |
| ACC-AC-F-044 | Administrator cannot remove their own admin role | ACC-BE-15, ACC-BR-05 | ACC-TC-F-044-01 |
| ACC-AC-F-045 | Administrator may keep their own approved admin status | ACC-BE-15, ACC-BR-05 | ACC-TC-F-045-01 |
| ACC-AC-F-046 | Stored rules refuse blocking or demoting one's own account even outside the screens | ACC-BE-19, ACC-BR-05 | ACC-TC-F-046-01, ACC-TC-F-046-02 |
| ACC-AC-F-047 | Administrator cannot change the service identity | ACC-BE-16, ACC-BR-07 | ACC-TC-F-047-01 |
| ACC-AC-F-048 | A change that cannot be saved reports a general failure | ACC-BE-17 | ACC-TC-F-048-01 |
| ACC-AC-F-049 | A second account for the same email in different capitals is not stored | ACC-BE-18, ACC-BR-09 | ACC-TC-F-049-01 |
| ACC-AC-F-050 | A record cannot carry the service role unless it is the service identity | ACC-BE-18 | ACC-TC-F-050-01 |
| ACC-AC-F-051 | An approved member cannot see another member's account record | ACC-BE-10, ACC-BE-20 | ACC-TC-F-051-01, ACC-TC-F-051-02 |

ACs covered: 51 of 51.

### Requirement IDs to test cases

| Requirement | Test cases |
|---|---|
| ACC-BE-01 | ACC-TC-F-001-01, ACC-TC-F-001-02, ACC-TC-F-002-01 |
| ACC-BE-02 | ACC-TC-F-003-01, ACC-TC-F-004-01, ACC-TC-F-004-02, ACC-TC-F-005-01 |
| ACC-BE-03 | ACC-TC-F-006-01, ACC-TC-F-006-02, ACC-TC-F-007-01 |
| ACC-BE-04 | ACC-TC-F-008-01 |
| ACC-BE-05 | ACC-TC-F-009-01 |
| ACC-BE-06 | ACC-TC-F-010-01, ACC-TC-F-011-01, ACC-TC-F-027-01 |
| ACC-BE-07 | ACC-TC-F-012-01 |
| ACC-BE-08 | ACC-TC-F-013-01, ACC-TC-F-013-02, ACC-TC-F-014-01 |
| ACC-BE-09 | ACC-TC-F-015-01, ACC-TC-F-016-01, ACC-TC-F-017-01, ACC-TC-F-018-01, ACC-TC-F-030-02, ACC-TC-F-033-02, ACC-TC-F-041-01 |
| ACC-BE-10 | ACC-TC-F-015-02, ACC-TC-F-019-01, ACC-TC-F-040-01, ACC-TC-F-051-01 |
| ACC-BE-11 | ACC-TC-F-020-01, ACC-TC-F-021-01, ACC-TC-F-022-01, ACC-TC-F-023-01 |
| ACC-BE-12 | ACC-TC-F-024-01, ACC-TC-F-024-02, ACC-TC-F-025-01, ACC-TC-F-026-01, ACC-TC-F-027-01 |
| ACC-BE-13 | ACC-TC-F-018-02, ACC-TC-F-028-01, ACC-TC-F-029-01, ACC-TC-F-030-01, ACC-TC-F-031-01, ACC-TC-F-032-01, ACC-TC-F-033-01 |
| ACC-BE-14 | ACC-TC-F-034-01, ACC-TC-F-035-01, ACC-TC-F-036-01, ACC-TC-F-037-01, ACC-TC-F-037-02, ACC-TC-F-038-01 |
| ACC-BE-15 | ACC-TC-F-042-01, ACC-TC-F-043-01, ACC-TC-F-044-01, ACC-TC-F-045-01 |
| ACC-BE-16 | ACC-TC-F-039-01, ACC-TC-F-047-01 |
| ACC-BE-17 | ACC-TC-F-048-01 |
| ACC-BE-18 | ACC-TC-F-035-01, ACC-TC-F-049-01, ACC-TC-F-050-01 |
| ACC-BE-19 | ACC-TC-F-046-01, ACC-TC-F-046-02, ACC-TC-F-050-01 |
| ACC-BE-20 | ACC-TC-F-051-01, ACC-TC-F-051-02 |
| ACC-BE-21 | ACC-TC-F-015-01, ACC-TC-F-015-02 |
| ACC-BR-01 | ACC-TC-F-001-01 |
| ACC-BR-02 | ACC-TC-F-007-01, ACC-TC-F-016-01, ACC-TC-F-017-01, ACC-TC-F-020-01, ACC-TC-F-021-01, ACC-TC-F-022-01, ACC-TC-F-033-02, ACC-TC-F-041-01 |
| ACC-BR-03 | ACC-TC-F-018-01, ACC-TC-F-018-02, ACC-TC-F-019-01, ACC-TC-F-030-01, ACC-TC-F-030-02, ACC-TC-F-040-01 |
| ACC-BR-04 | ACC-TC-F-003-01, ACC-TC-F-005-01 |
| ACC-BR-05 | ACC-TC-F-042-01, ACC-TC-F-043-01, ACC-TC-F-044-01, ACC-TC-F-045-01, ACC-TC-F-046-01, ACC-TC-F-046-02 |
| ACC-BR-06 | ACC-TC-F-028-01, ACC-TC-F-029-01, ACC-TC-F-031-01, ACC-TC-F-032-01, ACC-TC-F-033-01, ACC-TC-F-034-01, ACC-TC-F-035-01, ACC-TC-F-036-01, ACC-TC-F-037-01 |
| ACC-BR-07 | ACC-TC-F-008-01, ACC-TC-F-010-01, ACC-TC-F-011-01, ACC-TC-F-014-01, ACC-TC-F-027-01, ACC-TC-F-047-01 |
| ACC-BR-08 | ACC-TC-F-015-01, ACC-TC-F-015-02 |
| ACC-BR-09 | ACC-TC-F-001-02, ACC-TC-F-002-01, ACC-TC-F-004-01, ACC-TC-F-004-02, ACC-TC-F-049-01 |

### Requirements with no test case

None. Every ACC-BE and ACC-BR requirement has at least one test case.

### Requirements with a sub-point not tested

- ACC-BE-06: the rule that the service account gets no Google identity is not checked. The seed, the repeat-start rule, and the role and status are checked.
- ACC-BE-17: the rule that the failure is logged without user details is not checked. The general failure message and the unchanged status are checked.
- ACC-BE-18: the rule that the Google identity is stored uniquely is not checked. No AC covers it. The email uniqueness, the service-role pairing, and the refused role are checked.
- ACC-BE-19: the database refusal of a pending self-change (Q-02, T-OQ-07) is not checked.

