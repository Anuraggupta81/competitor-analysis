# Auth (Google sign-in and sessions) – Acceptance Criteria (Backend, as built)

Status: AS-BUILT. Each scenario describes what the system does today. Requirement IDs (AUTH-BE-xx, AUTH-BR-xx) are in the trailing comment on each scenario title. Screen behaviour is in `acceptance-criteria-frontend.md`.

## Functional AC

```gherkin
Feature: Sign-in configuration
  Google sign-in can only start when the operator has provided the Google sign-in
  settings and the session secret.

  Scenario: Sign-in reports that it is configured when all settings are present  # AUTH-AC-F-001 · AUTH-BE-01 · AUTH-BE-02
    Given Google sign-in settings and the session secret are all present
    When a visitor asks whether Google sign-in is available
    Then the answer says sign-in is configured
    And the message reads "Sign in with your Google account."
    And the answer contains no credential values

  Scenario: Sign-in reports that it is not configured when one setting is blank  # AUTH-AC-F-002 · AUTH-BE-02 · AUTH-BR-10
    Given the Google client ID and the session secret are present
    And the Google client secret is set to blank spaces only
    When a visitor asks whether Google sign-in is available
    Then the answer says sign-in is not configured
    And the message reads "Google sign-in is not configured yet"

  Scenario: Sign-in reports not configured when the session secret is missing  # AUTH-AC-F-003 · AUTH-BE-02 · AUTH-BE-24 · AUTH-BR-10
    Given the Google client ID and the Google client secret are present
    And the session secret is missing
    When a visitor asks whether Google sign-in is available
    Then the answer says sign-in is not configured

  Scenario: Starting sign-in while it is not configured returns the visitor to the sign-in page  # AUTH-AC-F-004 · AUTH-BE-03
    Given Google sign-in is not configured
    When a visitor starts Google sign-in
    Then they are sent back to the sign-in page
    And the sign-in page shows "Sign-in unavailable"

Feature: Starting Google sign-in
  A visitor who starts sign-in is sent to Google with a one-time sign-in attempt.

  Scenario: Visitor is sent to Google with a fresh one-time sign-in attempt  # AUTH-AC-F-005 · AUTH-BE-04
    Given Google sign-in is configured
    And the visitor opens the site over a secure connection
    When they start Google sign-in
    Then they are sent to Google's sign-in page
    And the request asks Google for the basic profile and the email address
    And Google is asked to show the account chooser
    And a one-time sign-in attempt is stored for this visitor

  Scenario: Sign-in start is refused over an insecure connection  # AUTH-AC-F-006 · AUTH-BE-05
    Given Google sign-in is configured
    And the visitor reaches the site without a secure connection
    When they start Google sign-in
    Then they are not sent to Google
    And they see the plain message "Google sign-in requires HTTPS."

  Scenario: Return address is built from the site address the visitor used  # AUTH-AC-F-007 · AUTH-BE-06
    Given Google sign-in is configured
    And the visitor opens the site at "competitor-lens.example.com"
    When they start Google sign-in
    Then the return address sent to Google is "https://competitor-lens.example.com/auth/google/callback"

  Scenario: Sign-in start is refused when the site address contains unexpected characters  # AUTH-AC-F-008 · AUTH-BE-06
    Given Google sign-in is configured
    And the site address in the request contains a character that is not allowed in a host name
    When they start Google sign-in
    Then the sign-in does not start
    And they are not sent to Google

Feature: Returning from Google - attempt checks
  A returning visitor is accepted only with the attempt that was started, within ten minutes, and only once.

  Scenario: Return within ten minutes of starting is accepted  # AUTH-AC-F-009 · AUTH-BE-07 · AUTH-BE-08 · AUTH-BR-08
    Given a visitor started Google sign-in nine minutes and fifty-nine seconds ago
    When Google returns the visitor with the matching state and a valid code
    Then the sign-in continues to identity checks

  Scenario: Return exactly ten minutes after starting is still accepted  # AUTH-AC-F-010 · AUTH-BE-08 · AUTH-BR-08
    Given a visitor started Google sign-in exactly ten minutes ago
    When Google returns the visitor with the matching state and a valid code
    Then the sign-in continues to identity checks

  Scenario: Return after more than ten minutes is refused  # AUTH-AC-F-011 · AUTH-BE-08 · AUTH-BR-08
    Given a visitor started Google sign-in ten minutes and one second ago
    When Google returns the visitor with the matching state and a valid code
    Then the visitor is sent to the sign-in page
    And they see "Sign-in session expired"
    And no account is created or changed

  Scenario: Return with a state that does not match the attempt is refused  # AUTH-AC-F-012 · AUTH-BE-08
    Given a visitor started Google sign-in in one browser tab
    When the return carries a different state value
    Then the visitor is sent to the sign-in page
    And they see "Sign-in session expired"

  Scenario: Return with no attempt in progress is refused  # AUTH-AC-F-013 · AUTH-BE-08
    Given a visitor has not started Google sign-in in this browser
    When a return from Google arrives with a state and a code
    Then the visitor is sent to the sign-in page
    And they see "Sign-in session expired"

  Scenario: Reusing a return link a second time is refused  # AUTH-AC-F-014 · AUTH-BE-07 · AUTH-BR-08
    Given a visitor completed a return from Google successfully
    When the same return link is used again in the same browser
    Then the visitor is sent to the sign-in page
    And they see "Sign-in session expired"

  Scenario: Google reports an error or no code is returned  # AUTH-AC-F-015 · AUTH-BE-09
    Given a visitor started Google sign-in
    When Google returns the visitor with an error, or without a code
    Then the visitor is sent to the sign-in page
    And they see "Google sign-in did not complete"

Feature: Verifying the Google identity
  Only a verified Google identity for this application, for this attempt, is accepted.

  Scenario: Failed code exchange is reported as a failed sign-in  # AUTH-AC-F-016 · AUTH-BE-10 · AUTH-BE-20
    Given a visitor returns from Google with a valid state and a code
    When Google does not return an identity token for the code
    Then the visitor is sent to the sign-in page
    And they see "Google sign-in did not complete"

  Scenario: Google account with an unverified email is refused  # AUTH-AC-F-017 · AUTH-BE-11 · AUTH-BR-01
    Given a Google account whose email address Google has not verified
    When the visitor completes Google sign-in
    Then they are sent to the sign-in page
    And they see "Google sign-in did not complete"
    And no account is created

  Scenario: Identity issued for a different sign-in attempt is refused  # AUTH-AC-F-018 · AUTH-BE-11
    Given a visitor started Google sign-in
    When the identity returned by Google does not carry the nonce from that attempt
    Then the visitor is sent to the sign-in page
    And they see "Google sign-in did not complete"

  Scenario: Identity issued for another application is refused  # AUTH-AC-F-019 · AUTH-BE-11
    Given a visitor completed Google sign-in
    When the identity token names a different application as its audience
    Then the visitor is sent to the sign-in page
    And they see "Google sign-in did not complete"

Feature: Service identities cannot sign in
  The AI service identity is not a person and never gets a sign-in session.

  Scenario: The AI service address cannot sign in  # AUTH-AC-F-020 · AUTH-BE-12 · AUTH-BR-04
    Given the AI service identity address is configured
    When a Google account with that address completes sign-in
    Then the visitor is sent to the sign-in page
    And they see "Service accounts cannot sign in"
    And no person record is created or changed

  Scenario: The service address is matched regardless of capital letters  # AUTH-AC-F-021 · AUTH-BE-12 · AUTH-BR-05
    Given the AI service identity address is configured in lower case
    When a Google account whose address is the same written in capital letters completes sign-in
    Then the visitor is sent to the sign-in page
    And they see "Service accounts cannot sign in"

  Scenario: A stored service identity cannot sign in through its Google account  # AUTH-AC-F-022 · AUTH-BE-13 · AUTH-BR-04
    Given a stored service identity is linked to a Google account
    When that Google account completes sign-in
    Then the visitor is sent to the sign-in page
    And they see "Service accounts cannot sign in"

Feature: Email conflicts
  A Google account and an email address that belong to different stored people are not merged.

  Scenario: Email that already belongs to another person blocks sign-in  # AUTH-AC-F-023 · AUTH-BE-14
    Given a stored person has the email address "sam@example.com" under one Google account
    And a different Google account is linked to a stored person with the email address "pat@example.com"
    When the second Google account signs in and its address is now "sam@example.com"
    Then the visitor is sent to the sign-in page
    And they see "Email already linked"
    And neither stored person's details are changed

Feature: Creating and updating people at sign-in
  A first sign-in creates a pending person. Later sign-ins refresh the profile and keep the approval status.

  Scenario: First-time sign-in creates a pending person  # AUTH-AC-F-024 · AUTH-BE-15 · AUTH-BE-16 · AUTH-BR-02
    Given a Google account "new.person@example.com" that has never signed in
    When they complete Google sign-in
    Then a person record is created with the email "new.person@example.com"
    And the record has the role "user" and the status "pending"
    And their current-user answer says "Your account is awaiting administrator approval."

  Scenario: Email is stored in lower case  # AUTH-AC-F-025 · AUTH-BE-15 · AUTH-BR-05
    Given a Google account with the email "Sam.Lee@Example.com"
    When they complete Google sign-in
    Then the stored email address is "sam.lee@example.com"

  Scenario: Missing display name falls back to the email address  # AUTH-AC-F-026 · AUTH-BE-15
    Given a Google account that has no display name
    When they complete Google sign-in
    Then the stored display name is the email address

  Scenario: Returning person has name, picture and last sign-in time refreshed  # AUTH-AC-F-027 · AUTH-BE-15
    Given an approved person with the display name "Sam" and no picture
    And their Google profile now shows the display name "Sam Lee" and a picture
    When they complete Google sign-in
    Then the stored display name is "Sam Lee"
    And the stored picture is the new picture
    And the last sign-in time is the time of this sign-in
    And their status is still "approved"

Feature: Administrator promotion
  Addresses on the administrator list become approved admins at each sign-in.

  Scenario: Pending person on the administrator list is promoted at sign-in  # AUTH-AC-F-028 · AUTH-BE-17 · AUTH-BR-03
    Given the administrator list contains "Admin.User@Example.com"
    And a pending person has the email "admin.user@example.com"
    When they complete Google sign-in
    Then their role is "admin"
    And their status is "approved"
    And their current-user answer says "Your account is approved."

  Scenario: Similar but different address is not promoted  # AUTH-AC-F-029 · AUTH-BE-17 · AUTH-BR-03
    Given the administrator list contains "admin@example.com"
    When a person with the email "admin@example.com.au" completes Google sign-in
    Then their role is "user"
    And their status is "pending"

  Scenario: Approved non-admin keeps their role and status at sign-in  # AUTH-AC-F-030 · AUTH-BE-17
    Given an approved person who is not on the administrator list
    When they complete Google sign-in
    Then their role is still "user"
    And their status is still "approved"

  Scenario: Blocked person on the administrator list is approved at their next sign-in  # AUTH-AC-F-031 · AUTH-BE-17 · AUTH-BR-03
    Given a blocked person whose email is on the administrator list
    When they complete Google sign-in
    Then their role is "admin"
    And their status is "approved"
    # As built. Confirmation requested: backend open question Q-03.

Feature: Default AI attribution at sign-in
  Each person is attributed to the AI service identity by default, with history kept.

  Scenario: First sign-in gives the person an active attribution to the AI service identity  # AUTH-AC-F-032 · AUTH-BE-18 · AUTH-BR-11
    Given a person has no AI attribution record
    When they complete Google sign-in for the first time
    Then one active attribution record links them to the AI service identity
    And its assignment source is recorded as the Google login

  Scenario: Later sign-ins do not add another attribution while one is active  # AUTH-AC-F-033 · AUTH-BE-18 · AUTH-BR-11
    Given a person already has one active attribution record
    When they complete Google sign-in again
    Then the number of attribution records for them is unchanged

  Scenario: Startup moves an old active attribution to the AI service identity without deleting it  # AUTH-AC-F-034 · AUTH-BE-34 · AUTH-BR-11
    Given a person has an active attribution to an older AI address
    When the server starts
    Then the older attribution is marked inactive
    And it is still kept in the history
    And a new active attribution to the AI service identity is added for the same person

Feature: AI service identity at startup
  The service identity exists and is approved before any sign-in can be attempted.

  Scenario: Startup creates the AI service identity when it is missing  # AUTH-AC-F-035 · AUTH-BE-33
    Given no account exists for the AI service identity address
    When the server starts
    Then an account is created with the name "AI Service", the role "service" and the status "approved"

  Scenario: Repeated startups do not duplicate the AI service identity  # AUTH-AC-F-036 · AUTH-BE-33
    Given the AI service identity already exists
    When the server starts again
    Then there is still exactly one account for the AI service identity address

  Scenario: Startup refuses when the AI service address belongs to a person  # AUTH-AC-F-037 · AUTH-BE-33
    Given the AI service identity address belongs to a human account
    When the server starts
    Then startup stops with the message "AI service email conflicts with a human account. Configure a dedicated service email."
    And the human account is not converted

Feature: Signed-in session
  A successful sign-in starts a session that belongs to one person and expires after seven days.

  Scenario: Successful sign-in starts a session and sends the person to the workspace address  # AUTH-AC-F-038 · AUTH-BE-19 · AUTH-BE-21 · AUTH-BE-22
    Given a person completes Google sign-in with a valid identity
    When the sign-in finishes
    Then they are sent to the workspace address
    And the session belongs only to that person
    And the session is kept in the database

  Scenario: Session is still valid six days and twenty-three hours after sign-in  # AUTH-AC-F-039 · AUTH-BE-23 · AUTH-BR-09
    Given a person signed in six days and twenty-three hours ago
    When they ask who is signed in
    Then they are still shown as signed in

  Scenario: Session has ended seven days after sign-in  # AUTH-AC-F-040 · AUTH-BE-21 · AUTH-BE-23 · AUTH-BR-09
    Given a person signed in exactly seven days ago
    When they ask who is signed in
    Then they are shown as not signed in

  Scenario: Session with no person behind it is treated as not signed in  # AUTH-AC-F-041 · AUTH-BE-26
    Given a session refers to a person record that no longer exists
    When they ask who is signed in
    Then they are shown as not signed in

  Scenario: Session that refers to the AI service identity is treated as not signed in  # AUTH-AC-F-042 · AUTH-BE-26 · AUTH-BR-05
    Given a session refers to the AI service identity account
    When they ask who is signed in
    Then they are shown as not signed in
    # Current rule matches the address only. See backend open question Q-04.

  Scenario: Without a session secret no session is remembered  # AUTH-AC-F-043 · AUTH-BE-24
    Given the session secret is missing
    When a visitor asks who is signed in
    Then they are shown as not signed in

Feature: Current user answer
  The current-user answer tells the frontend who is signed in and whether they may use the workspace.

  Scenario: Anonymous visitor is told to sign in  # AUTH-AC-F-044 · AUTH-BE-25 · AUTH-BR-06
    Given no one is signed in
    When a visitor asks who is signed in
    Then no person is returned
    And they cannot use the workspace
    And the message reads "Sign in to continue."

  Scenario: Pending person cannot use the workspace  # AUTH-AC-F-045 · AUTH-BE-25 · AUTH-BR-06
    Given a signed-in person whose status is pending
    When they ask who is signed in
    Then they cannot use the workspace
    And the message reads "Your account is awaiting administrator approval."

  Scenario: Blocked person cannot use the workspace  # AUTH-AC-F-046 · AUTH-BE-25 · AUTH-BR-06
    Given a signed-in person whose status is blocked
    When they ask who is signed in
    Then they cannot use the workspace
    And the message reads "Your account is blocked. Contact your administrator."

  Scenario: Approved person can use the workspace  # AUTH-AC-F-047 · AUTH-BE-25 · AUTH-BR-06
    Given a signed-in person whose status is approved
    When they ask who is signed in
    Then they can use the workspace
    And the message reads "Your account is approved."

  Scenario: Administrator status change takes effect on the next request  # AUTH-AC-F-048 · AUTH-BE-26 · AUTH-BR-06
    Given a person is signed in with the status approved
    And an administrator changes their status to blocked
    When the person makes their next request
    Then the request is judged with the status blocked

Feature: Access guards
  Protected requests are refused in order: not signed in, then not approved, then not an administrator.

  Scenario: Request that needs sign-in is refused for a visitor who is not signed in  # AUTH-AC-F-049 · AUTH-BE-27
    Given no one is signed in
    When a visitor makes a request that needs sign-in
    Then the request is refused
    And the response says "Sign in required."

  Scenario: Request that needs approval is refused for a pending person  # AUTH-AC-F-050 · AUTH-BE-28 · AUTH-BR-06
    Given a signed-in person whose status is pending
    When they make a request that needs an approved person
    Then the request is refused
    And the response says "pending"

  Scenario: Request that needs approval is refused for a blocked person  # AUTH-AC-F-051 · AUTH-BE-28 · AUTH-BR-06
    Given a signed-in person whose status is blocked
    When they make a request that needs an approved person
    Then the request is refused
    And the response says "blocked"

  Scenario: Approved person who is not an administrator is refused an administrator request  # AUTH-AC-F-052 · AUTH-BE-29 · AUTH-BR-07
    Given a signed-in approved person with the role "user"
    When they make a request that needs an administrator
    Then the request is refused
    And the response says "Administrator access required."

  Scenario: Approved administrator is allowed through an administrator request  # AUTH-AC-F-053 · AUTH-BE-29 · AUTH-BR-07
    Given a signed-in approved person with the role "admin"
    When they make a request that needs an administrator
    Then the request is allowed

Feature: Sign-out
  Signing out ends the session and clears the browser's sign-in record.

  Scenario: Signed-in person signs out  # AUTH-AC-F-054 · AUTH-BE-31
    Given a person is signed in
    When they sign out from the same site
    Then the sign-out is reported as successful
    And the browser's sign-in record is cleared
    And when they ask who is signed in they are shown as not signed in

  Scenario: Session record is kept and marked as expired on sign-out  # AUTH-AC-F-055 · AUTH-BE-31
    Given a person is signed in
    When they sign out
    Then the session record is kept in the database
    And it is marked as expired
    # As built: the runtime database role cannot delete rows. See backend open question Q-01.

  Scenario: Sign-out without an active session still reports success  # AUTH-AC-F-056 · AUTH-BE-31
    Given no one is signed in in this browser
    When a visitor signs out
    Then the sign-out is reported as successful

  Scenario: Sign-out from another site is refused and the person stays signed in  # AUTH-AC-F-057 · AUTH-BE-30 · AUTH-BR-12
    Given a person is signed in
    When a sign-out request arrives from a different site
    Then the request is refused with "Cross-site request refused"
    And the person is still signed in

  Scenario: Sign-out from the same site is accepted  # AUTH-AC-F-058 · AUTH-BE-30 · AUTH-BR-12
    Given a person is signed in
    When a sign-out request arrives with the same site as its origin
    Then the sign-out is reported as successful

Feature: Privacy and caching of sign-in responses
  Sign-in details are not written to logs, and sign-in answers are not kept by browsers.

  Scenario: Failed sign-in is logged by stage without the Google code or tokens  # AUTH-AC-F-059 · AUTH-BE-20
    Given a visitor's Google sign-in fails at the identity check
    When the failure is recorded in the server log
    Then the log says that sign-in was refused or failed and at which stage
    And the log does not contain the Google code, any token, or the return address query text

  Scenario: Sign-in answers are marked as not to be stored  # AUTH-AC-F-060 · AUTH-BE-32
    Given a visitor asks whether sign-in is available
    When the answer is sent back
    Then the answer tells browsers not to store it

  Scenario: Start and return pages do not pass the address of the page they came from  # AUTH-AC-F-061 · AUTH-BE-32
    Given a visitor starts Google sign-in
    When the start page sends them to Google
    Then the start page tells the browser not to send the referring address

Feature: Test-only sign-in
  A test sign-in exists only in the test environment and only for approved test identities.

  Scenario: Test sign-in is not available outside the test environment  # AUTH-AC-F-062 · AUTH-BE-35
    Given the server is not running in the test environment
    When a tester asks for a test sign-in
    Then no test sign-in is offered

  Scenario: Test sign-in with the wrong test secret is refused  # AUTH-AC-F-063 · AUTH-BE-35
    Given the server is running in the test environment with a test secret
    When a tester asks for a test sign-in with a different secret
    Then the request is refused
    And the response says "Test authorization failed."

  Scenario: Test sign-in needs a test address on the example.invalid domain  # AUTH-AC-F-064 · AUTH-BE-35
    Given the server is running in the test environment with the correct test secret
    When a tester asks for a test sign-in with the address "tester@example.com"
    Then the request is refused
    And the response says "A seeded example.invalid test email is required."

  Scenario: Test sign-in for a pending test identity is refused  # AUTH-AC-F-065 · AUTH-BE-35 · AUTH-BR-06
    Given a pending test identity with the address "pending@example.invalid" exists
    When a tester asks for a test sign-in with that address and the correct secret
    Then the request is refused
    And the response says "Approved test user not found."

  Scenario: Test sign-in for an approved test identity starts a session  # AUTH-AC-F-066 · AUTH-BE-35
    Given an approved test identity with the address "approved@example.invalid" exists
    When a tester asks for a test sign-in with that address and the correct secret
    Then the sign-in is reported as created
    And the session belongs to that test identity
```

## Traceability

| Requirement | Functional AC |
|---|---|
| AUTH-BE-01 | AUTH-AC-F-001 |
| AUTH-BE-02 | AUTH-AC-F-001, AUTH-AC-F-002, AUTH-AC-F-003 |
| AUTH-BE-03 | AUTH-AC-F-004 |
| AUTH-BE-04 | AUTH-AC-F-005 |
| AUTH-BE-05 | AUTH-AC-F-006 |
| AUTH-BE-06 | AUTH-AC-F-007, AUTH-AC-F-008 |
| AUTH-BE-07 | AUTH-AC-F-009, AUTH-AC-F-014, AUTH-AC-F-015 |
| AUTH-BE-08 | AUTH-AC-F-009, AUTH-AC-F-010, AUTH-AC-F-011, AUTH-AC-F-012, AUTH-AC-F-013 |
| AUTH-BE-09 | AUTH-AC-F-015 |
| AUTH-BE-10 | AUTH-AC-F-016 |
| AUTH-BE-11 | AUTH-AC-F-017, AUTH-AC-F-018, AUTH-AC-F-019 |
| AUTH-BE-12 | AUTH-AC-F-020, AUTH-AC-F-021 |
| AUTH-BE-13 | AUTH-AC-F-022 |
| AUTH-BE-14 | AUTH-AC-F-023 |
| AUTH-BE-15 | AUTH-AC-F-024, AUTH-AC-F-025, AUTH-AC-F-026, AUTH-AC-F-027 |
| AUTH-BE-16 | AUTH-AC-F-024 |
| AUTH-BE-17 | AUTH-AC-F-028, AUTH-AC-F-029, AUTH-AC-F-030, AUTH-AC-F-031 |
| AUTH-BE-18 | AUTH-AC-F-032, AUTH-AC-F-033 |
| AUTH-BE-19 | AUTH-AC-F-038 |
| AUTH-BE-20 | AUTH-AC-F-016, AUTH-AC-F-059 |
| AUTH-BE-21 | AUTH-AC-F-038, AUTH-AC-F-040, AUTH-AC-F-041 |
| AUTH-BE-22 | AUTH-AC-F-038 |
| AUTH-BE-23 | AUTH-AC-F-039, AUTH-AC-F-040 |
| AUTH-BE-24 | AUTH-AC-F-003, AUTH-AC-F-043 |
| AUTH-BE-25 | AUTH-AC-F-044, AUTH-AC-F-045, AUTH-AC-F-046, AUTH-AC-F-047 |
| AUTH-BE-26 | AUTH-AC-F-041, AUTH-AC-F-042, AUTH-AC-F-048 |
| AUTH-BE-27 | AUTH-AC-F-049 |
| AUTH-BE-28 | AUTH-AC-F-050, AUTH-AC-F-051 |
| AUTH-BE-29 | AUTH-AC-F-052, AUTH-AC-F-053 |
| AUTH-BE-30 | AUTH-AC-F-057, AUTH-AC-F-058 |
| AUTH-BE-31 | AUTH-AC-F-054, AUTH-AC-F-055, AUTH-AC-F-056 |
| AUTH-BE-32 | AUTH-AC-F-060, AUTH-AC-F-061 |
| AUTH-BE-33 | AUTH-AC-F-035, AUTH-AC-F-036, AUTH-AC-F-037 |
| AUTH-BE-34 | AUTH-AC-F-034 |
| AUTH-BE-35 | AUTH-AC-F-062, AUTH-AC-F-063, AUTH-AC-F-064, AUTH-AC-F-065, AUTH-AC-F-066 |
| AUTH-BR-01 | AUTH-AC-F-017 |
| AUTH-BR-02 | AUTH-AC-F-024 |
| AUTH-BR-03 | AUTH-AC-F-028, AUTH-AC-F-029, AUTH-AC-F-031 |
| AUTH-BR-04 | AUTH-AC-F-020, AUTH-AC-F-022 |
| AUTH-BR-05 | AUTH-AC-F-021, AUTH-AC-F-025, AUTH-AC-F-042 |
| AUTH-BR-06 | AUTH-AC-F-045, AUTH-AC-F-046, AUTH-AC-F-047, AUTH-AC-F-048, AUTH-AC-F-050, AUTH-AC-F-051, AUTH-AC-F-065 |
| AUTH-BR-07 | AUTH-AC-F-052, AUTH-AC-F-053 |
| AUTH-BR-08 | AUTH-AC-F-009, AUTH-AC-F-010, AUTH-AC-F-011, AUTH-AC-F-014 |
| AUTH-BR-09 | AUTH-AC-F-039, AUTH-AC-F-040 |
| AUTH-BR-10 | AUTH-AC-F-002, AUTH-AC-F-003 |
| AUTH-BR-11 | AUTH-AC-F-032, AUTH-AC-F-033, AUTH-AC-F-034 |
| AUTH-BR-12 | AUTH-AC-F-057, AUTH-AC-F-058 |

## Gaps

- Requirements with no functional AC: none at the time of writing (checked against the table above).
- Sign-out and the access guards are exercised only through the scenarios above; the other areas' routes that use the guards are not re-tested here.
- UI AC are in `acceptance-criteria-frontend.md`.
