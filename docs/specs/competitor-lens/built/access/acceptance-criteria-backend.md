# Access states and user administration – Backend Acceptance Criteria (as built)

These scenarios describe the behaviour the system has today. Requirement IDs are in `requirements-backend.md`. Screen behaviour is in `acceptance-criteria-frontend.md`. Items listed as open questions in the requirements are not tested as settled behaviour here.

## Functional AC

```gherkin
Feature: New accounts start as pending  # ACC-BE-01 · ACC-BR-01 · ACC-BR-09
  A person who signs in with Google for the first time waits for approval.

  Scenario: First Google sign-in creates a pending member account  # ACC-AC-F-001 · ACC-BE-01 · ACC-BR-01
    Given no account exists for "new.person@example.com"
    When the person signs in with that Google email for the first time
    Then an account is created for "new.person@example.com"
    And the account has the role "user"
    And the account has the status "pending"

  Scenario: Sign-in with the same email in different capitals reuses the account  # ACC-AC-F-002 · ACC-BE-01 · ACC-BR-09
    Given an account exists for "sam@example.com" with the status "approved"
    When Sam signs in with the Google email "SAM@Example.com"
    Then no second account is created for Sam
    And Sam's existing account still has the status "approved"
    And the account's last sign-in time is updated

Feature: Admin email list grants admin access at sign-in  # ACC-BE-02 · ACC-BE-03 · ACC-BR-04
  Addresses listed as administrators are promoted at each sign-in.

  Scenario: Listed admin email becomes an approved administrator at sign-in  # ACC-AC-F-003 · ACC-BE-02 · ACC-BR-04
    Given "boss@example.com" is in the admin email list
    And an account exists for "boss@example.com" with the role "user" and the status "pending"
    When Boss signs in with Google
    Then Boss's account has the role "admin"
    And Boss's account has the status "approved"

  Scenario: Admin list matching ignores capitals and spaces around entries  # ACC-AC-F-004 · ACC-BE-02 · ACC-BR-09
    Given the admin email list contains " Boss@Example.com " with spaces around it
    When someone signs in with the Google email "boss@example.com"
    Then their account is promoted to the role "admin" with the status "approved"

  Scenario: Listed admin email that was blocked is approved again at sign-in  # ACC-AC-F-005 · ACC-BE-02 · ACC-BR-04 · Q-01
    Given "boss@example.com" is in the admin email list
    And Boss's account has the status "blocked"
    When Boss signs in with Google
    Then Boss's account has the role "admin"
    And Boss's account has the status "approved"

  Scenario: Sign-in by a member not on the admin list keeps their role and status  # ACC-AC-F-006 · ACC-BE-03
    Given Sam's account has the role "user" and the status "approved"
    When Sam signs in with Google
    Then Sam's account still has the role "user" and the status "approved"
    And Sam's name and last sign-in time are updated from the Google profile

  Scenario: A blocked member who signs in stays blocked  # ACC-AC-F-007 · ACC-BE-03 · ACC-BR-02
    Given Lee's account has the status "blocked"
    When Lee signs in with Google
    Then Lee's account still has the status "blocked"
    And Lee cannot use the workspace

Feature: The AI service identity cannot sign in  # ACC-BE-04 · ACC-BE-05 · ACC-BR-07
  The service address is not a person and is never a valid sign-in.

  Scenario: Sign-in with the AI service address is refused  # ACC-AC-F-008 · ACC-BE-04 · ACC-BR-07
    Given the AI service address is the configured service identity
    When someone signs in with Google using the AI service address
    Then no session is started for them
    And they are returned to the sign-in page with a refusal reason that the account is a service account

  Scenario: A different Google identity cannot take over an existing email account  # ACC-AC-F-009 · ACC-BE-05
    Given Sam's account for "sam@example.com" is linked to one Google identity
    When a Google sign-in arrives with the email "sam@example.com" from a different Google identity
    Then the sign-in is refused with a refusal reason that the email belongs to another account
    And Sam's account is not changed

Feature: The AI service identity is seeded at startup  # ACC-BE-06 · ACC-BE-07 · ACC-BR-07
  The service identity exists, approved, before people use the workspace.

  Scenario: Startup creates the approved service identity when it is missing  # ACC-AC-F-010 · ACC-BE-06 · ACC-BR-07
    Given no account exists for the configured AI service address
    When the application starts
    Then an account exists for the AI service address
    And that account has the role "service"
    And that account is marked as the service identity
    And that account has the status "approved"

  Scenario: A second startup changes nothing about the service identity  # ACC-AC-F-011 · ACC-BE-06 · ACC-BR-07
    Given the service identity already exists
    When the application starts again
    Then there is still exactly one account for the AI service address
    And its role and status are unchanged

  Scenario: Startup stops when the service address belongs to a person  # ACC-AC-F-012 · ACC-BE-07
    Given a person's own account uses the configured AI service address
    When the application starts
    Then startup is refused
    And the reason given says the service address conflicts with a human account
    And the person's account is not converted into a service identity

Feature: Requests are checked against the current account  # ACC-BE-08 · ACC-BE-21 · ACC-BR-08
  Access comes from the stored account, not from what the session remembers.

  Scenario: Request with no signed-in session is refused  # ACC-AC-F-013 · ACC-BE-08
    Given nobody is signed in
    When someone asks for the list of members
    Then the request is refused
    And the message "Sign in required." is returned

  Scenario: A session tied to the service identity counts as signed out  # ACC-AC-F-014 · ACC-BE-08 · ACC-BR-07
    Given a session holds the ID of the AI service identity
    When the current-status check runs
    Then no user is reported
    And the person is told they cannot access the workspace

  Scenario: A change to a member's role applies on their very next request  # ACC-AC-F-015 · ACC-BE-21 · ACC-BR-08
    Given Sam is signed in with the status "approved" and the role "user"
    And an administrator blocks Sam's account
    When Sam makes their next request for a members-only page
    Then the request is refused with the reason "blocked"
    And Sam does not need to sign in again for the change to apply

Feature: Pending and blocked accounts cannot use approved-only areas  # ACC-BE-09 · ACC-BR-02 · ACC-BR-03
  Only approved accounts pass; the reason tells the person which state they are in.

  Scenario: Pending member is refused the admin area with the reason "pending"  # ACC-AC-F-016 · ACC-BE-09 · ACC-BR-02
    Given Priya is signed in and her status is "pending"
    When Priya asks for the list of members
    Then the request is refused with the reason "pending"

  Scenario: Blocked member is refused the admin area with the reason "blocked"  # ACC-AC-F-017 · ACC-BE-09 · ACC-BR-02
    Given Lee is signed in and his status is "blocked"
    When Lee asks for the list of members
    Then the request is refused with the reason "blocked"

  Scenario: Pending account with the admin role is still refused the admin area  # ACC-AC-F-018 · ACC-BE-09 · ACC-BR-03
    Given Dana's account has the role "admin" and the status "pending"
    And Dana is signed in
    When Dana asks for the list of members
    Then the request is refused with the reason "pending"
    And Dana gains admin access only after the status is "approved"


Feature: Approved member without the administrator role is refused the admin area  # ACC-BE-10 · ACC-BR-03
  Approval alone does not grant administration.

  Scenario: Approved member who is not an administrator is refused  # ACC-AC-F-019 · ACC-BE-10 · ACC-BR-03
    Given Sam is signed in with the status "approved" and the role "user"
    When Sam asks for the list of members
    Then the request is refused with the message "Administrator access required."

Feature: Current-status check reports the access state  # ACC-BE-11 · ACC-BR-02
  The check tells the workspace which page to show.

  Scenario: Approved member is told they can access the workspace  # ACC-AC-F-020 · ACC-BE-11 · ACC-BR-02
    Given Sam is signed in with the status "approved"
    When the current-status check runs
    Then Sam's profile is returned with the status "approved"
    And the access flag is "yes"
    And the message is "Your account is approved."

  Scenario: Pending member is told they are awaiting approval  # ACC-AC-F-021 · ACC-BE-11 · ACC-BR-02
    Given Priya is signed in with the status "pending"
    When the current-status check runs
    Then Priya's profile is returned with the status "pending"
    And the access flag is "no"
    And the message is "Your account is awaiting administrator approval."

  Scenario: Blocked member is told to contact the administrator  # ACC-AC-F-022 · ACC-BE-11 · ACC-BR-02
    Given Lee is signed in with the status "blocked"
    When the current-status check runs
    Then Lee's profile is returned with the status "blocked"
    And the access flag is "no"
    And the message is "Your account is blocked. Contact your administrator."

  Scenario: Visitor who is not signed in is told to sign in  # ACC-AC-F-023 · ACC-BE-11
    Given nobody is signed in
    When the current-status check runs
    Then no profile is returned
    And the access flag is "no"
    And the message is "Sign in to continue."

Feature: Member list shows every account, newest first  # ACC-BE-12 · ACC-BR-09
  Administrators see all accounts, including the service account, with its AI email.

  Scenario: Members are listed newest first with ties broken by ID  # ACC-AC-F-024 · ACC-BE-12
    Given member "Ana" was created on 1 January
    And member "Ben" was created on 3 January
    And member "Cy" was created on 2 January
    When an administrator asks for the list of members
    Then the members are listed in the order "Ben", "Cy", "Ana"

  Scenario: Every account is returned in one list with no paging  # ACC-AC-F-025 · ACC-BE-12
    Given there are 60 accounts
    When an administrator asks for the list of members
    Then all 60 accounts are returned in the same list

  Scenario: Each member shows their active AI email, or none  # ACC-AC-F-026 · ACC-BE-12
    Given Sam has an active AI attribution to the AI service address
    And Ana has no active AI attribution
    When an administrator asks for the list of members
    Then Sam's entry shows the AI service address as the AI email
    And Ana's entry shows no AI email

  Scenario: The service identity appears as a read-only, approved service account  # ACC-AC-F-027 · ACC-BE-12 · ACC-BE-06 · ACC-BR-07
    Given the AI service identity exists
    When an administrator asks for the list of members
    Then the service identity appears with the role "service"
    And it appears with the status "approved"
    And it is marked as a service account

Feature: Administrator approves, blocks, and changes roles  # ACC-BE-13 · ACC-BR-06
  Each change is saved and the updated member is returned.

  Scenario: Administrator approves a pending member  # ACC-AC-F-028 · ACC-BE-13
    Given Priya's account has the role "user" and the status "pending"
    When an administrator sets Priya's status to "approved"
    Then Priya's status is "approved"
    And Priya's role is still "user"
    And the updated record for Priya is returned

  Scenario: Administrator blocks an approved member  # ACC-AC-F-029 · ACC-BE-13 · ACC-BR-06
    Given Sam's account has the status "approved"
    When an administrator sets Sam's status to "blocked"
    Then Sam's status is "blocked"

  Scenario: Administrator grants the admin role without changing a pending status  # ACC-AC-F-030 · ACC-BE-13 · ACC-BR-03
    Given Priya's account has the role "user" and the status "pending"
    When an administrator sets Priya's role to "admin"
    Then Priya's role is "admin"
    And Priya's status is still "pending"
    And Priya still cannot open the admin area

  Scenario: Administrator removes the admin role from another administrator  # ACC-AC-F-031 · ACC-BE-13 · ACC-BR-06
    Given Dana's account has the role "admin" and the status "approved"
    And the signed-in administrator is someone other than Dana
    When the signed-in administrator sets Dana's role to "user"
    Then Dana's role is "user"
    And Dana's status is still "approved"

  Scenario: A role and a status can be changed in one request  # ACC-AC-F-032 · ACC-BE-13 · ACC-BR-06
    Given Priya's account has the role "user" and the status "pending"
    When an administrator sets Priya's role to "admin" and her status to "approved" together
    Then both changes are saved
    And Priya is an approved administrator

  Scenario: An administrator can return another member to pending  # ACC-AC-F-033 · ACC-BE-13 · ACC-BR-06 · Q-04
    Given Sam's account has the status "approved"
    When an administrator sets Sam's status to "pending"
    Then Sam's status is "pending"

Feature: Refused change requests  # ACC-BE-14 · ACC-BR-06
  Invalid or empty changes are refused before anything is saved.

  Scenario: A change with neither role nor status is refused  # ACC-AC-F-034 · ACC-BE-14 · ACC-BR-06
    Given Priya's account has the status "pending"
    When an administrator submits a change that contains no role and no status
    Then the change is refused with the message "Choose an access change."
    And Priya's status is still "pending"

  Scenario: The service role cannot be assigned to a member  # ACC-AC-F-035 · ACC-BE-14 · ACC-BR-06 · ACC-BE-18
    Given Priya's account has the role "user"
    When an administrator sets Priya's role to "service"
    Then the change is refused with the message "Invalid user action."
    And Priya's role is still "user"

  Scenario: An unknown status value is refused  # ACC-AC-F-036 · ACC-BE-14 · ACC-BR-06
    Given Priya's account has the status "pending"
    When an administrator sets Priya's status to "deleted"
    Then the change is refused with the message "Invalid user action."
    And Priya's status is still "pending"

  Scenario: A user ID of zero is refused  # ACC-AC-F-037 · ACC-BE-14 · ACC-BR-06
    When an administrator submits a change for the user ID 0
    Then the change is refused with the message "Invalid user action."

  Scenario: A user ID that is not a whole number is refused  # ACC-AC-F-038 · ACC-BE-14
    When an administrator submits a change for the user ID "abc"
    Then the change is refused with the message "Invalid user action."

  Scenario: A change for a member who does not exist is refused  # ACC-AC-F-039 · ACC-BE-16
    When an administrator submits a change for a user ID that does not exist
    Then the change is refused with the message "User not found."

  Scenario: A non-administrator cannot change access  # ACC-AC-F-040 · ACC-BE-10 · ACC-BR-03
    Given Sam is signed in with the status "approved" and the role "user"
    When Sam tries to set Priya's status to "approved"
    Then the change is refused with the message "Administrator access required."
    And Priya's status is still "pending"

  Scenario: A pending administrator cannot change access  # ACC-AC-F-041 · ACC-BE-09 · ACC-BR-02
    Given Dana is signed in with the role "admin" and the status "pending"
    When Dana tries to set Priya's status to "approved"
    Then the change is refused with the reason "pending"
    And Priya's status is still "pending"

Feature: Administrators cannot block or demote themselves  # ACC-BE-15 · ACC-BR-05
  Self-protection keeps at least one working administrator signed in.

  Scenario: Administrator cannot block their own account  # ACC-AC-F-042 · ACC-BE-15 · ACC-BR-05
    Given Dana is signed in as an approved administrator
    When Dana sets their own status to "blocked"
    Then the change is refused with the message "You cannot demote or block your own administrator account."
    And Dana's status is still "approved"

  Scenario: Administrator cannot set their own status to pending  # ACC-AC-F-043 · ACC-BE-15 · ACC-BR-05
    Given Dana is signed in as an approved administrator
    When Dana sets their own status to "pending"
    Then the change is refused with the message "You cannot demote or block your own administrator account."
    And Dana's status is still "approved"

  Scenario: Administrator cannot remove their own admin role  # ACC-AC-F-044 · ACC-BE-15 · ACC-BR-05
    Given Dana is signed in as an approved administrator
    When Dana sets their own role to "user"
    Then the change is refused with the message "You cannot demote or block your own administrator account."
    And Dana's role is still "admin"

  Scenario: Administrator may keep their own approved admin status  # ACC-AC-F-045 · ACC-BE-15 · ACC-BR-05
    Given Dana is signed in as an approved administrator
    When Dana sets their own role to "admin" and their status to "approved"
    Then the change is accepted
    And Dana remains an approved administrator

  Scenario: Stored rules refuse blocking or demoting one's own account even outside the screens  # ACC-AC-F-046 · ACC-BE-19 · ACC-BR-05
    Given Dana is signed in as an approved administrator
    When a change that would block Dana's own account is saved through a route that bypasses the change screen
    Then the stored record for Dana is not changed

Feature: Service identity is read-only in user administration  # ACC-BE-16 · ACC-BR-07
  The service account is never edited through the member list.

  Scenario: Administrator cannot change the service identity  # ACC-AC-F-047 · ACC-BE-16 · ACC-BR-07
    Given the AI service identity exists with the status "approved"
    When an administrator sets the AI service identity's status to "blocked"
    Then the change is refused with the message "The service account is read-only."
    And the AI service identity's status is still "approved"

Feature: Save failures leave the member unchanged  # ACC-BE-17
  A failed change never looks like a success.

  Scenario: A change that cannot be saved reports a general failure  # ACC-AC-F-048 · ACC-BE-17
    Given Priya's account has the status "pending"
    And the store cannot save changes at the moment
    When an administrator sets Priya's status to "approved"
    Then the change is refused with the message "The user change could not be saved."
    And Priya's status is still "pending"

Feature: Stored account rules  # ACC-BE-18 · ACC-BE-19 · ACC-BR-09
  The stored record enforces uniqueness and the service-role pairing.

  Scenario: A second account for the same email in different capitals is not stored  # ACC-AC-F-049 · ACC-BE-18 · ACC-BR-09
    Given an account exists for "sam@example.com"
    When a second account is saved for "SAM@EXAMPLE.COM"
    Then the second account is not stored
    And only one account exists for Sam's email

  Scenario: A record cannot carry the service role unless it is the service identity  # ACC-AC-F-050 · ACC-BE-18
    Given Priya's account is a regular member account
    When a change tries to give Priya's account the service role
    Then the stored record for Priya is not changed to the service role

Feature: Members cannot read each other's account records  # ACC-BE-20
  Account records are visible only to the account itself and to administrators.

  Scenario: An approved member cannot see another member's account record  # ACC-AC-F-051 · ACC-BE-20 · ACC-BE-10
    Given Sam is signed in with the status "approved" and the role "user"
    And Ana is another member
    When Sam tries to see Ana's account record through any route
    Then Ana's account record is not returned to Sam

```

## Traceability

| Requirement | Functional AC | UI AC |
|---|---|---|
| ACC-BE-01 | ACC-AC-F-001, ACC-AC-F-002 | ACC-AC-U-001 |
| ACC-BE-02 | ACC-AC-F-003, ACC-AC-F-004, ACC-AC-F-005 | — |
| ACC-BE-03 | ACC-AC-F-006, ACC-AC-F-007 | ACC-AC-U-015 |
| ACC-BE-04 | ACC-AC-F-008 | — |
| ACC-BE-05 | ACC-AC-F-009 | — |
| ACC-BE-06 | ACC-AC-F-010, ACC-AC-F-011, ACC-AC-F-027 | ACC-AC-U-033 |
| ACC-BE-07 | ACC-AC-F-012 | — |
| ACC-BE-08 | ACC-AC-F-013, ACC-AC-F-014, ACC-AC-F-015 | ACC-AC-U-009 |
| ACC-BE-09 | ACC-AC-F-016, ACC-AC-F-017, ACC-AC-F-018, ACC-AC-F-041 | ACC-AC-U-010, ACC-AC-U-011, ACC-AC-U-014 |
| ACC-BE-10 | ACC-AC-F-019, ACC-AC-F-040, ACC-AC-F-051 | ACC-AC-U-013 |
| ACC-BE-11 | ACC-AC-F-020, ACC-AC-F-021, ACC-AC-F-022, ACC-AC-F-023 | ACC-AC-U-001, ACC-AC-U-004 |
| ACC-BE-12 | ACC-AC-F-024, ACC-AC-F-025, ACC-AC-F-026, ACC-AC-F-027 | ACC-AC-U-022, ACC-AC-U-023, ACC-AC-U-024, ACC-AC-U-033 |
| ACC-BE-13 | ACC-AC-F-028, ACC-AC-F-029, ACC-AC-F-030, ACC-AC-F-031, ACC-AC-F-032, ACC-AC-F-033 | ACC-AC-U-030, ACC-AC-U-031, ACC-AC-U-032, ACC-AC-U-038, ACC-AC-U-039, ACC-AC-U-040, ACC-AC-U-041 |
| ACC-BE-14 | ACC-AC-F-034, ACC-AC-F-035, ACC-AC-F-036, ACC-AC-F-037, ACC-AC-F-038 | ACC-AC-U-042 |
| ACC-BE-15 | ACC-AC-F-042, ACC-AC-F-043, ACC-AC-F-044, ACC-AC-F-045 | ACC-AC-U-034 |
| ACC-BE-16 | ACC-AC-F-039, ACC-AC-F-047 | ACC-AC-U-033 |
| ACC-BE-17 | ACC-AC-F-048 | ACC-AC-U-042 |
| ACC-BE-18 | ACC-AC-F-035, ACC-AC-F-049, ACC-AC-F-050 | — |
| ACC-BE-19 | ACC-AC-F-046 | — |
| ACC-BE-20 | ACC-AC-F-051 | — |
| ACC-BE-21 | ACC-AC-F-015 | ACC-AC-U-019 |
| ACC-BR-01 | ACC-AC-F-001 | ACC-AC-U-001 |
| ACC-BR-02 | ACC-AC-F-007, ACC-AC-F-016, ACC-AC-F-017, ACC-AC-F-021, ACC-AC-F-022, ACC-AC-F-041 | ACC-AC-U-010, ACC-AC-U-011, ACC-AC-U-012, ACC-AC-U-015 |
| ACC-BR-03 | ACC-AC-F-018, ACC-AC-F-019, ACC-AC-F-030, ACC-AC-F-040 | ACC-AC-U-013, ACC-AC-U-014 |
| ACC-BR-04 | ACC-AC-F-003, ACC-AC-F-005 | — |
| ACC-BR-05 | ACC-AC-F-042, ACC-AC-F-043, ACC-AC-F-044, ACC-AC-F-045, ACC-AC-F-046 | ACC-AC-U-034, ACC-AC-U-035, ACC-AC-U-036 |
| ACC-BR-06 | ACC-AC-F-028 to ACC-AC-F-037 | ACC-AC-U-038, ACC-AC-U-040 |
| ACC-BR-07 | ACC-AC-F-008, ACC-AC-F-010, ACC-AC-F-014, ACC-AC-F-027, ACC-AC-F-047 | ACC-AC-U-033 |
| ACC-BR-08 | ACC-AC-F-015 | ACC-AC-U-019 |
| ACC-BR-09 | ACC-AC-F-002, ACC-AC-F-004, ACC-AC-F-049 | — |

### Gaps

- Every backend requirement and business rule has at least one Functional AC.
- No UI AC exists for ACC-BE-04, ACC-BE-05, ACC-BE-07, ACC-BE-08, ACC-BE-19, ACC-BE-20, ACC-BE-21, ACC-BR-08, and the sign-in refusal behaviour. These are backend-only, or depend on the sign-in page, which is out of scope.
- Open questions Q-01 to Q-09 are recorded in the requirements. Scenarios marked with a question reference describe the current behaviour only. They do not settle the intended behaviour.
- ACC-AC-F-046 checks a stored-rule backstop, and whether the database rule covers a self-pending change is open (requirements Q-02). This scenario does not test that case.
