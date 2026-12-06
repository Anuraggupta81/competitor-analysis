# Competitor Lens – Data Security and Database Isolation (Backend) – Acceptance Criteria (as built)

These scenarios describe what the built system does today, as observable outcomes. They are written for business and operations readers. Each scenario ends with a trailing comment that gives its AC ID and the requirement IDs it verifies (see `requirements-backend.md`). This area has no user interface, so there is no UI AC section.

Terms used in the steps:
- **Restricted application login**: the database login the application uses for ordinary requests. It is configured through the `APP_DATABASE_URL` setting and must be the limited login named `app_runtime`.
- **Owner login**: the database login configured through the `DATABASE_URL` setting. It is used only for schema migrations, provisioning and startup seeds, never for ordinary requests.
- **Row-level security (RLS)**: rules inside the database that decide which rows a query may see or change, applied by the database itself rather than by application code. "Forced" means the rules also bind the table's owner.
- **Identity context**: the person, or the internal process, on whose behalf one database transaction runs. It lasts only for that transaction.
- **Session**: the server-side record of a signed-in browser. The browser holds only an opaque session cookie.

## Section A – Functional AC

```gherkin
Feature: Startup refuses an unsafe database setup  # SEC-BE-02, SEC-BE-03, SEC-BE-04, SEC-BE-05, SEC-BE-06, SEC-BE-07, SEC-BE-08, SEC-BE-09, SEC-BE-34
  The application checks its restricted application login before it serves
  any request. If the login is too powerful, or the database is not set up as
  the application expects, the application does not start and reports why.

  Scenario: Startup refuses when the restricted application login is an administrator of the database  # SEC-AC-F-001 · SEC-BE-03 · SEC-BR-01
    Given the restricted application login has superuser rights on the database
    When the application starts
    Then the application does not start
    And it reports that the restricted application login must be a limited account

  Scenario: Startup refuses when the restricted application login can bypass row-level security  # SEC-AC-F-002 · SEC-BE-03 · SEC-BR-01
    Given the restricted application login is allowed to bypass row-level security
    When the application starts
    Then the application does not start
    And it reports that the restricted application login must not bypass row-level security

  Scenario: Startup refuses when the restricted application login can create roles or databases  # SEC-AC-F-003 · SEC-BE-04 · SEC-BR-01
    Given the restricted application login is allowed to create roles or databases
    When the application starts
    Then the application does not start
    And it reports that the restricted application login must not be able to create roles or databases

  Scenario: Startup refuses when the configured login is not the restricted application login  # SEC-AC-F-004 · SEC-BE-05 · SEC-BR-01
    Given the login in the restricted database setting has a name other than the restricted application login name
    When the application starts
    Then the application does not start
    And it reports that the restricted login is not the one expected

  Scenario: Startup refuses when the restricted application login owns a protected table  # SEC-AC-F-005 · SEC-BE-05 · SEC-BR-01
    Given the restricted application login is the owner of one of the application tables
    When the application starts
    Then the application does not start
    And it reports that the restricted application login must not own application tables

  Scenario: Startup refuses when one of the protected tables is missing  # SEC-AC-F-006 · SEC-BE-06 · SEC-BE-34
    Given the database has no "app settings" table
    When the application starts
    Then the application does not start
    And it reports which protected table is missing
    And it does not create the missing table

  Scenario: Startup refuses when row-level security is not forced on a protected table  # SEC-AC-F-007 · SEC-BE-07 · SEC-BE-10 · SEC-BR-02
    Given row-level security is enabled but not forced for the "comparisons" table
    When the application starts
    Then the application does not start
    And it reports that row-level security must be enabled and forced on every protected table

  Scenario: Startup refuses when the restricted application login can delete rows from an application table  # SEC-AC-F-008 · SEC-BE-08 · SEC-BR-09
    Given the restricted application login has permission to delete rows from the "ai audit log" table
    When the application starts
    Then the application does not start
    And it reports that the restricted application login must not have delete permission

  Scenario: Startup completes when the restricted application login is limited as designed  # SEC-AC-F-009 · SEC-BE-01 · SEC-BE-03 · SEC-BE-04 · SEC-BE-05 · SEC-BE-06 · SEC-BE-07 · SEC-BE-08
    Given the restricted application login is limited, owns no application table, and has no delete permission
    And every protected table has row-level security enabled and forced
    When the application starts
    Then the application starts serving requests
    And the startup seeds run after the database check has passed

  Scenario: A refused startup does not run the startup seeds or start the listener  # SEC-AC-F-010 · SEC-BE-09 · SEC-BE-23
    Given the restricted application login has superuser rights on the database
    When the application starts
    Then the service identity is not created or changed
    And the application does not accept any network connection

  Scenario: Startup refusal messages never show a password or a connection address  # SEC-AC-F-011 · SEC-BE-09
    Given the restricted application login has superuser rights on the database
    When the application starts
    Then the reason shown names the setting that is wrong
    And the reason does not show any password or connection address

  Scenario: Startup refuses when the owner login setting is missing  # SEC-AC-F-012 · SEC-BE-02
    Given the owner login setting is empty
    When the application starts
    Then the application does not start
    And it reports that the owner login setting must be set

  Scenario: Startup refuses when the restricted application login setting is missing  # SEC-AC-F-013 · SEC-BE-02
    Given the restricted application login setting is empty
    When the application starts
    Then the application does not start
    And it reports that the restricted application login must be configured

  Scenario: Startup reports one generic message when the database check cannot connect  # SEC-AC-F-014 · SEC-BE-09
    Given the database cannot be reached with the restricted application login
    When the application starts
    Then the application does not start
    And it reports that the runtime database check failed and suggests checking the restricted login and its grants

  Scenario: Ordinary requests use the restricted login and startup seeds use the owner login  # SEC-AC-F-015 · SEC-BE-01 · SEC-BR-10
    Given both the owner login and the restricted application login are configured correctly
    When the application starts and then serves a signed-in person's request
    Then the startup seeds run with the owner login
    And the signed-in person's request runs with the restricted application login only

Feature: Row-level security isolates each person's data  # SEC-BE-10, SEC-BE-11, SEC-BE-15, SEC-BE-16, SEC-BE-17, SEC-BE-18, SEC-BE-19
  Every ordinary database transaction states who it runs for. The database then
  returns only the rows that person may see. Row-level security is forced on the
  six protected tables. The sessions table is protected by privileges, not by row rules.

  Scenario: A database request with no identity context sees no comparisons  # SEC-AC-F-016 · SEC-BE-10 · SEC-BE-11 · SEC-BR-02
    Given a database request is made through the restricted application login with no identity set
    When it asks for all comparisons
    Then no comparison is returned

  Scenario: A signed-in person sees only their own comparisons  # SEC-AC-F-017 · SEC-BE-15 · SEC-BE-11
    Given person A and person B each have one comparison
    When person A asks for all comparisons
    Then only person A's comparison is returned

  Scenario: An administrator sees every person's comparisons  # SEC-AC-F-018 · SEC-BE-15
    Given person A and person B each have one comparison
    When an administrator asks for all comparisons
    Then both comparisons are returned

  Scenario: An administrator can change only their own comparisons  # SEC-AC-F-019 · SEC-BE-15
    Given person A has a comparison with the status "done"
    When an administrator tries to change that comparison to "failed"
    Then the comparison still has the status "done"

  Scenario: A person cannot create a comparison in another person's name  # SEC-AC-F-020 · SEC-BE-15
    Given person A is signed in
    When person A tries to create a comparison owned by person B
    Then the comparison is not created

  Scenario: A session that belongs to the AI service identity is refused as a signed-in account  # SEC-AC-F-021 · SEC-BE-14 · SEC-BR-06
    Given a request carries a session for the AI service identity
    When the request asks for the signed-in person's data
    Then the request is refused with "Signed-in account is unavailable."

  Scenario: A change to a person's role takes effect on their next request  # SEC-AC-F-022 · SEC-BE-14
    Given person A is an ordinary user with an active session
    And an administrator changes person A's role to administrator
    When person A makes their next request
    Then the request is handled with administrator rights

  Scenario: A person can read only their own user record  # SEC-AC-F-023 · SEC-BE-12
    Given person A and person B are approved users
    When person A asks for person B's user record
    Then person B's record is not returned

  Scenario: An administrator can read every user record  # SEC-AC-F-024 · SEC-BE-12
    Given person A and person B are approved users
    When an administrator asks for all user records
    Then person A's record and person B's record are both returned

  Scenario: An ordinary user cannot change their own role or status through the database  # SEC-AC-F-025 · SEC-BE-12
    Given person A is an ordinary approved user
    When person A tries to change their own status to "blocked" through the restricted application login
    Then their status is unchanged

  Scenario: An administrator cannot demote their own account  # SEC-AC-F-026 · SEC-BE-13 · SEC-BR-05
    Given an administrator is signed in
    When the administrator tries to change their own role to "user"
    Then the role is unchanged
    And the change is refused

  Scenario: An administrator cannot block their own account  # SEC-AC-F-027 · SEC-BE-13 · SEC-BR-05
    Given an administrator is signed in
    When the administrator tries to change their own status to "blocked"
    Then the status is unchanged
    And the change is refused

  Scenario: An administrator cannot change the AI service identity's user record  # SEC-AC-F-028 · SEC-BE-12 · SEC-BR-06
    Given the AI service identity has a user record
    When an administrator tries to change its role or status through the restricted application login
    Then the record is unchanged

  Scenario: A signed-in person can read the shared website text cache  # SEC-AC-F-029 · SEC-BE-16
    Given a website text is in the cache
    When a signed-in person reads the cache entry for that website
    Then the cached text is returned

  Scenario: A signed-in person cannot write to the shared website text cache  # SEC-AC-F-030 · SEC-BE-16
    Given a signed-in person is using the restricted application login
    When they try to add a new website text entry
    Then the entry is not added

  Scenario: A signed-in person can read both competitor count settings  # SEC-AC-F-031 · SEC-BE-19
    Given the two competitor count settings exist
    When a signed-in person reads the settings
    Then both settings are returned

  Scenario: An ordinary user cannot change the competitor count settings  # SEC-AC-F-032 · SEC-BE-19
    Given an ordinary signed-in user
    When they try to change the maximum competitor count to 9
    Then the maximum competitor count is unchanged

  Scenario: An administrator can change the maximum competitor count  # SEC-AC-F-033 · SEC-BE-19
    Given an administrator is signed in
    When they change the maximum competitor count to 9
    Then the maximum competitor count reads 9

  Scenario: The restricted application login cannot add or remove a competitor count setting  # SEC-AC-F-034 · SEC-BE-19 · SEC-BR-09
    Given an administrator is signed in
    When they try to add a new setting or remove an existing one through the restricted application login
    Then the change is refused
    And both existing settings remain

  Scenario: A person can read only their own AI actor mapping  # SEC-AC-F-035 · SEC-BE-17
    Given person A and person B each have an active AI actor mapping
    When person A reads AI actor mappings
    Then only person A's mapping is returned

  Scenario: An administrator can read every AI actor mapping  # SEC-AC-F-036 · SEC-BE-17
    Given person A and person B each have an active AI actor mapping
    When an administrator reads AI actor mappings
    Then both mappings are returned

  Scenario: A person cannot change their own AI actor mapping  # SEC-AC-F-037 · SEC-BE-17 · SEC-BR-04
    Given person A has an active AI actor mapping
    When person A tries to deactivate it through the restricted application login
    Then the mapping is still active

  Scenario: An administrator cannot change an AI actor mapping through the restricted application login  # SEC-AC-F-038 · SEC-BE-17 · SEC-BR-04
    Given person A has an active AI actor mapping
    When an administrator tries to deactivate it through the restricted application login
    Then the mapping is still active

  Scenario: An ordinary signed-in person cannot record a new AI actor mapping  # SEC-AC-F-039 · SEC-BE-17
    Given person A is signed in with an active mapping
    When person A tries to record a second AI actor mapping for themselves
    Then the new mapping is not recorded

  Scenario: An ordinary user cannot read AI audit entries  # SEC-AC-F-040 · SEC-BE-18
    Given an AI audit entry exists for person A's comparison
    When person A asks for AI audit entries
    Then no entries are returned

  Scenario: An administrator can read AI audit entries  # SEC-AC-F-041 · SEC-BE-18
    Given an AI audit entry exists for person A's comparison
    When an administrator asks for AI audit entries for that comparison
    Then the entry is returned

  Scenario: The AI service identity cannot write an audit entry for a different person  # SEC-AC-F-042 · SEC-BE-18 · SEC-BE-21
    Given the AI service identity is processing a comparison for person A
    When it tries to write an audit entry on behalf of person B
    Then the entry is not written
```

```gherkin
Feature: AI service processing is limited to one comparison  # SEC-BE-15, SEC-BE-21, SEC-BE-22, SEC-BE-23, SEC-BE-24
  The AI service identity is an approved internal account with no Google login.
  While it processes a comparison, it may read and update only that comparison,
  and only for the person who requested it.

  Scenario: The AI service identity sees only the comparison it is processing  # SEC-AC-F-043 · SEC-BE-15
    Given person A has two comparisons, one of them being processed
    When the AI service identity reads comparisons for person A's processing step
    Then only the comparison being processed is returned

  Scenario: The AI service identity updates its one comparison  # SEC-AC-F-044 · SEC-BE-15
    Given person A has a comparison being processed
    When the AI service identity records a progress step of 1 for that comparison
    Then the progress step is saved as 1

  Scenario: The AI service identity cannot start a new comparison  # SEC-AC-F-045 · SEC-BE-15 · SEC-BR-06
    Given the AI service identity is processing a comparison for person A
    When it tries to create a new comparison
    Then the comparison is not created

  Scenario: AI processing is refused when the identity does not match the configured AI service identity  # SEC-AC-F-046 · SEC-BE-21 · SEC-BR-06
    Given an AI processing step names an identity other than the configured AI service identity
    When the step starts
    Then it is refused before any database work runs

  Scenario: AI processing is refused when the person has no active mapping or the comparison is not theirs  # SEC-AC-F-047 · SEC-BE-21
    Given an AI processing step for person A names a comparison that belongs to person B
    When the step starts
    Then it fails with "AI actor mapping or processing comparison is unavailable."

  Scenario: Google sign-in is refused for the AI service identity's email address  # SEC-AC-F-048 · SEC-BE-22 · SEC-BR-06
    Given the configured AI service email address
    When someone signs in with Google using that address
    Then the sign-in is refused

  Scenario: Google sign-in is refused when the Google account and the email belong to two different accounts  # SEC-AC-F-049 · SEC-BE-22
    Given a Google account is linked to person A
    And another account already uses the email address that the Google account reports for person B
    When the Google account signs in
    Then the sign-in is refused

  Scenario: A first sign-in creates a default AI actor mapping to the AI service identity  # SEC-AC-F-050 · SEC-BE-24
    Given a new approved person with no AI actor mapping
    When they complete Google sign-in
    Then an active AI actor mapping to the AI service identity is created for them

  Scenario: A later sign-in keeps an existing active AI actor mapping  # SEC-AC-F-051 · SEC-BE-24 · SEC-BR-04
    Given person A already has an active AI actor mapping
    When person A completes Google sign-in again
    Then their active mapping is unchanged
    And no second active mapping is created
```

```gherkin
Feature: Append-only records, history and stored limits  # SEC-BE-08, SEC-BE-16, SEC-BE-17, SEC-BE-18, SEC-BE-20, SEC-BE-23, SEC-BE-25
  Audit entries and mapping history are never deleted or edited. Stored values
  have fixed limits. Startup keeps the AI service identity correct.

  Scenario: An AI audit entry cannot be changed  # SEC-AC-F-052 · SEC-BE-18 · SEC-BR-03
    Given an AI audit entry exists
    When an administrator tries to change its outcome through the restricted application login
    Then the entry is unchanged

  Scenario: An AI audit entry cannot be deleted  # SEC-AC-F-053 · SEC-BE-18 · SEC-BE-08 · SEC-BR-03
    Given an AI audit entry exists
    When an administrator tries to delete it through the restricted application login
    Then the entry still exists

  Scenario: A comparison cannot be deleted by an administrator  # SEC-AC-F-054 · SEC-BE-08 · SEC-BR-09
    Given person A has a comparison
    When an administrator tries to delete it through the restricted application login
    Then the comparison still exists

  Scenario: A website text cache entry cannot be deleted by a signed-in person  # SEC-AC-F-055 · SEC-BE-16 · SEC-BR-09
    Given a website text is in the cache
    When a signed-in person tries to delete that cache entry
    Then the entry still exists

  Scenario: An existing AI actor mapping from before the AI service identity is kept and deactivated at startup  # SEC-AC-F-056 · SEC-BE-23 · SEC-BR-04
    Given person A has an active AI actor mapping to an address other than the AI service identity
    When the application starts
    Then that old mapping is no longer active
    And it still exists in the mapping history
    And a new active mapping to the AI service identity is created for person A

  Scenario: The AI service identity is created at startup when it does not exist  # SEC-AC-F-057 · SEC-BE-23 · SEC-BR-06
    Given no user record exists for the AI service identity
    When the application starts
    Then an approved "AI Service" user record is created with the service role
    And that record has no Google account linked

  Scenario: Startup refuses when the AI service email address belongs to a person  # SEC-AC-F-058 · SEC-BE-23 · SEC-BR-06
    Given the AI service email address is already the email of a human user
    When the application starts
    Then the application does not start
    And it reports that the AI service email conflicts with a human account

  Scenario: A comparison cannot store a negative progress step  # SEC-AC-F-059 · SEC-BE-20
    Given a comparison exists
    When a progress step of -1 is saved for it
    Then the save is refused

  Scenario: A comparison cannot record a competitor count of 11  # SEC-AC-F-060 · SEC-BE-20 · SEC-BR-09
    Given a comparison exists
    When a competitor count of 11 is recorded for it
    Then the save is refused

  Scenario: A comparison accepts a competitor count of 10  # SEC-AC-F-061 · SEC-BE-20
    Given a comparison exists
    When a competitor count of 10 is recorded for it
    Then the save is accepted

  Scenario: An AI audit entry cannot record a negative duration  # SEC-AC-F-062 · SEC-BE-20
    Given an AI audit entry is being written
    When its duration is recorded as -5 milliseconds
    Then the entry is refused

  Scenario: A stuck comparison is marked failed with the interruption message at startup  # SEC-AC-F-063 · SEC-BE-25 · SEC-BR-07
    Given person A has a comparison that has been running for 11 minutes
    When the application starts
    Then the comparison's status is "failed"
    And its error reads "Interrupted, please retry"
    And an AI audit entry records the failed save with that message

  Scenario: A comparison that has been running for 9 minutes is not marked failed  # SEC-AC-F-064 · SEC-BE-25 · SEC-BR-07
    Given person A has a comparison that has been running for 9 minutes
    When the stuck-comparison check runs
    Then the comparison's status is still "running"

  Scenario: The stuck-comparison check runs again every 5 minutes  # SEC-AC-F-065 · SEC-BE-25
    Given the application is running
    When 5 minutes pass
    Then the stuck-comparison check runs again

  Scenario: One stuck-comparison pass marks at most 100 comparisons  # SEC-AC-F-066 · SEC-BE-25
    Given 150 comparisons have been running for more than 10 minutes
    When the stuck-comparison check runs
    Then 100 of them are marked failed
    And the remaining 50 are marked failed by the next pass
```

```gherkin
Feature: Signed-in sessions are kept on the server  # SEC-BE-26, SEC-BE-27, SEC-BE-28, SEC-BE-29, SEC-BE-30
  A session is a record kept in the database. The browser holds only an opaque
  session cookie. The cookie is not readable by page scripts and is sent only over
  secure connections on the same site.

  Scenario: A signed-in session is stored in the database and the browser holds only an identifier  # SEC-AC-F-067 · SEC-BE-26 · SEC-BE-28
    Given a person completes Google sign-in
    When the sign-in finishes
    Then a session record is stored in the database for that person
    And the browser holds only the session cookie, which carries an opaque identifier

  Scenario: The session cookie has the required security attributes  # SEC-AC-F-068 · SEC-BE-28
    Given a person has just signed in
    When the browser receives the session cookie
    Then the cookie is marked as unreadable by page scripts
    And the cookie is marked as sent only over secure connections
    And the cookie is marked SameSite "Lax"
    And the cookie is not sent to other host names

  Scenario: A session lasts seven days  # SEC-AC-F-069 · SEC-BE-27 · SEC-BR-08
    Given a person signed in 6 days and 23 hours ago
    When they make a request 2 hours later
    Then they are signed out
    And a sign-in is required again

  Scenario: An expired session is not accepted  # SEC-AC-F-070 · SEC-BE-26 · SEC-BR-08
    Given a session record whose expiry time has passed
    When the browser sends that session cookie
    Then the person is treated as signed out

  Scenario: Logging out ends the session and clears the cookie  # SEC-AC-F-071 · SEC-BE-27 · SEC-BE-29 · SEC-BR-08
    Given a person is signed in
    When they log out
    Then the session is marked as expired in the database
    And the browser's session cookie is cleared
    And the old session cookie no longer signs them in

  Scenario: A logout request from another site is refused  # SEC-AC-F-072 · SEC-BE-29
    Given a person is signed in
    When a page on another site sends a logout request on their behalf
    Then the request is refused with a "Cross-site request refused" message
    And the person remains signed in

  Scenario: Starting Google sign-in gives the browser a new session identifier  # SEC-AC-F-073 · SEC-BE-29
    Given a visitor already has a session cookie
    When they start Google sign-in
    Then the browser receives a new session cookie with a different identifier

  Scenario: Sign-in attempt details are removed from the session once the sign-in callback runs  # SEC-AC-F-074 · SEC-BE-29
    Given a visitor has started Google sign-in and their session holds the sign-in attempt details
    When the Google sign-in callback runs
    Then the session no longer holds the sign-in attempt details

  Scenario: The application starts without a session secret and sign-in is unavailable  # SEC-AC-F-075 · SEC-BE-30
    Given the session secret setting is empty
    When the application starts
    Then the application starts
    And when a visitor starts Google sign-in they are sent to the login page with the message that sign-in is not configured
```

```gherkin
Feature: Provisioning and verification tools  # SEC-BE-31, SEC-BE-32, SEC-BE-33
  Operators create the restricted application login and its rights with a
  provisioning step. The policy step applies the row rules. The isolation test
  checks them. Each step refuses bad input and reports results without showing secrets.

  Scenario: Provisioning refuses a restricted login setting that is not the restricted application login  # SEC-AC-F-076 · SEC-BE-31
    Given the restricted application login setting names a different login
    When the operator runs provisioning
    Then provisioning stops
    And it reports that the restricted setting must use the restricted application login

  Scenario: Provisioning refuses a restricted application password shorter than 24 characters  # SEC-AC-F-077 · SEC-BE-31
    Given the restricted application login setting has a password of 20 characters
    When the operator runs provisioning
    Then provisioning stops
    And it reports that the password must be at least 24 characters

  Scenario: Provisioning refuses settings that point at different databases  # SEC-AC-F-078 · SEC-BE-31
    Given the owner login setting and the restricted application login setting name different databases
    When the operator runs provisioning
    Then provisioning stops
    And it reports that both settings must target the same database

  Scenario: Provisioning creates the restricted login with only the allowed rights and reports success without showing secrets  # SEC-AC-F-079 · SEC-BE-31 · SEC-BE-32
    Given the two database settings are valid
    When the operator runs provisioning
    Then the restricted application login has no superuser, bypass, role-creation or database-creation rights
    And the login has only the table rights on the allowed list
    And the result is reported without showing any password

  Scenario: The policy step applies all row rules or none of them  # SEC-AC-F-080 · SEC-BE-32
    Given one of the row rules cannot be applied to the database
    When the policy step runs
    Then no row rule change is kept
    And it reports that the row-level security policies could not be applied

  Scenario: The policy step turns on forced row-level security for all six protected tables  # SEC-AC-F-081 · SEC-BE-32 · SEC-BE-10
    Given the policy step has finished successfully
    When an operator checks the six protected tables
    Then each one has row-level security enabled and forced

  Scenario: The isolation test reports each check and fails when a check fails  # SEC-AC-F-082 · SEC-BE-33
    Given the isolation test runs with the restricted application login
    When one of its checks does not pass
    Then the report shows a FAIL line for that check
    And the test run ends as a failure

  Scenario: The isolation test removes all its test data when it finishes  # SEC-AC-F-083 · SEC-BE-33
    Given the isolation test has created its test people and comparisons
    When the test run finishes
    Then none of the test data remains in the database
```

```gherkin
Feature: Startup does not change the database structure  # SEC-BE-34, SEC-BE-06
  Tables, row rules and roles are set up before the application starts. The
  application's startup only checks and seeds data.

  Scenario: Startup leaves the database structure unchanged  # SEC-AC-F-084 · SEC-BE-34
    Given the database has all protected tables and the required row rules
    When the application starts
    Then no table, row rule or role is added, removed or changed

Feature: Website text cache is reused for 24 hours and overwritten, not deleted  # SEC-BE-35, SEC-BR-09
  The shared website text cache holds one entry per web address.

  Scenario: A cached website text younger than 24 hours is reused  # SEC-AC-F-085 · SEC-BE-35
    Given a website text was cached 20 hours ago
    When a comparison needs that website
    Then the cached text is used
    And the website is not fetched again

  Scenario: A cached website text older than 24 hours is refreshed in place  # SEC-AC-F-086 · SEC-BE-35 · SEC-BR-09
    Given a website text was cached 25 hours ago
    When a comparison needs that website
    Then the website is fetched again
    And the cache keeps one entry for that address, now holding the new text
```

## Traceability

Functional AC only; this area has no screens, so there are no UI AC.

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| SEC-BE-01 | none | SEC-AC-F-009, SEC-AC-F-015 | none |
| SEC-BE-02 | none | SEC-AC-F-012, SEC-AC-F-013 | none |
| SEC-BE-03 | none | SEC-AC-F-001, SEC-AC-F-002, SEC-AC-F-009 | none |
| SEC-BE-04 | none | SEC-AC-F-003, SEC-AC-F-009 | none |
| SEC-BE-05 | none | SEC-AC-F-004, SEC-AC-F-005, SEC-AC-F-009 | none |
| SEC-BE-06 | none | SEC-AC-F-006, SEC-AC-F-009 | none |
| SEC-BE-07 | none | SEC-AC-F-007, SEC-AC-F-009 | none |
| SEC-BE-08 | none | SEC-AC-F-008, SEC-AC-F-009, SEC-AC-F-053, SEC-AC-F-054 | none |
| SEC-BE-09 | none | SEC-AC-F-010, SEC-AC-F-011, SEC-AC-F-014 | none |
| SEC-BE-10 | none | SEC-AC-F-016, SEC-AC-F-007, SEC-AC-F-081 | none |
| SEC-BE-11 | none | SEC-AC-F-016, SEC-AC-F-017 | none |
| SEC-BE-12 | none | SEC-AC-F-023, SEC-AC-F-024, SEC-AC-F-025, SEC-AC-F-028 | none |
| SEC-BE-13 | none | SEC-AC-F-026, SEC-AC-F-027 | none |
| SEC-BE-14 | none | SEC-AC-F-021, SEC-AC-F-022 | none |
| SEC-BE-15 | none | SEC-AC-F-017, SEC-AC-F-018, SEC-AC-F-019, SEC-AC-F-020, SEC-AC-F-043, SEC-AC-F-044, SEC-AC-F-045 | none |
| SEC-BE-16 | none | SEC-AC-F-029, SEC-AC-F-030, SEC-AC-F-055 | none |
| SEC-BE-17 | none | SEC-AC-F-035, SEC-AC-F-036, SEC-AC-F-037, SEC-AC-F-038, SEC-AC-F-039, SEC-AC-F-051 | none |
| SEC-BE-18 | none | SEC-AC-F-040, SEC-AC-F-041, SEC-AC-F-042, SEC-AC-F-052, SEC-AC-F-053 | none |
| SEC-BE-19 | none | SEC-AC-F-031, SEC-AC-F-032, SEC-AC-F-033, SEC-AC-F-034 | none |
| SEC-BE-20 | none | SEC-AC-F-059, SEC-AC-F-060, SEC-AC-F-061, SEC-AC-F-062 | none |
| SEC-BE-21 | none | SEC-AC-F-042, SEC-AC-F-046, SEC-AC-F-047 | none |
| SEC-BE-22 | none | SEC-AC-F-048, SEC-AC-F-049 | none |
| SEC-BE-23 | none | SEC-AC-F-010, SEC-AC-F-056, SEC-AC-F-057, SEC-AC-F-058 | none |
| SEC-BE-24 | none | SEC-AC-F-050, SEC-AC-F-051 | none |
| SEC-BE-25 | none | SEC-AC-F-063, SEC-AC-F-064, SEC-AC-F-065, SEC-AC-F-066 | none |
| SEC-BE-26 | none | SEC-AC-F-067, SEC-AC-F-070 | none |
| SEC-BE-27 | none | SEC-AC-F-069, SEC-AC-F-071 | none |
| SEC-BE-28 | none | SEC-AC-F-067, SEC-AC-F-068 | none |
| SEC-BE-29 | none | SEC-AC-F-071, SEC-AC-F-072, SEC-AC-F-073, SEC-AC-F-074 | none |
| SEC-BE-30 | none | SEC-AC-F-075 | none |
| SEC-BE-31 | none | SEC-AC-F-076, SEC-AC-F-077, SEC-AC-F-078, SEC-AC-F-079 | none |
| SEC-BE-32 | none | SEC-AC-F-079, SEC-AC-F-080, SEC-AC-F-081 | none |
| SEC-BE-33 | none | SEC-AC-F-082, SEC-AC-F-083 | none |
| SEC-BE-34 | none | SEC-AC-F-006, SEC-AC-F-084 | none |
| SEC-BE-35 | none | SEC-AC-F-085, SEC-AC-F-086 | none |
| SEC-BR-01 | none | SEC-AC-F-001 to SEC-AC-F-005, SEC-AC-F-009 | none |
| SEC-BR-02 | none | SEC-AC-F-007, SEC-AC-F-016 | none |
| SEC-BR-03 | none | SEC-AC-F-052, SEC-AC-F-053 | none |
| SEC-BR-04 | none | SEC-AC-F-037, SEC-AC-F-038, SEC-AC-F-051, SEC-AC-F-056 | none |
| SEC-BR-05 | none | SEC-AC-F-026, SEC-AC-F-027 | none |
| SEC-BR-06 | none | SEC-AC-F-021, SEC-AC-F-028, SEC-AC-F-045, SEC-AC-F-046, SEC-AC-F-048, SEC-AC-F-057, SEC-AC-F-058 | none |
| SEC-BR-07 | none | SEC-AC-F-063, SEC-AC-F-064 | none |
| SEC-BR-08 | none | SEC-AC-F-069, SEC-AC-F-070, SEC-AC-F-071 | none |
| SEC-BR-09 | none | SEC-AC-F-034, SEC-AC-F-054, SEC-AC-F-055, SEC-AC-F-060, SEC-AC-F-086 | none |
| SEC-BR-10 | none | SEC-AC-F-015 | none |

### Gaps

- **SEC-BE-17 (one active mapping per person):** the unique index has no scenario. It is a database constraint that a person cannot trigger through the application.
- **SEC-BE-10 (`sessions` has no row rules):** not observable by a person. It is covered by open question Q-04 in the requirements file.
- **SEC-BE-12 and SEC-BE-22 (other service-role rows):** only the AI service email case is covered (SEC-AC-F-048). Refusal for any other service-role row is not written as a scenario.
- **SEC-BE-34 (structure unchanged):** only the startup check is covered (SEC-AC-F-084). The migration tooling is outside the running application and has no scenario.
- **Owner-login behaviour (Q-01, Q-09):** no scenario. The behaviour depends on owner privileges that the code does not verify. Write scenarios after the open question is answered.
- **Retention periods (Q-06):** no scenario, because no retention period is built.
- **Test-only sign-in route (Q-07):** no scenario; it is outside this area's sources.
