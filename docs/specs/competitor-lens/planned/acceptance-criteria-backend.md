# Competitor Lens – Planned Backend Acceptance Criteria

These scenarios describe what the planned backend and operations items require. Every item is "Planned – to confirm" (see `requirements-backend.md`, Q-01). The scenarios are written so they can be checked once the owner confirms each item.

## Functional AC

```gherkin
Feature: Planned – Production database setup  # PLN-BE-01

  Scenario: Production database is prepared before the published service starts  # PLN-AC-F-001 · PLN-BE-01
    Given a production database that does not yet have the restricted application login
    When the release owner sets up the restricted login and its permissions in that database
    Then the setup reports that the restricted login and its permissions are in place
    And the published service is started only after this setup is complete

  Scenario: Published service does not start before the database setup is complete  # PLN-AC-F-002 · PLN-BE-01
    Given a production database where the restricted application login has not been set up
    When the release owner tries to start the published service
    Then the published service does not start
    And the release owner sees that the database setup is still needed
```

```gherkin
Feature: Planned – Production schema changes  # PLN-BE-02

  Scenario: Production schema change is reviewed before it is applied  # PLN-AC-F-003 · PLN-BE-02
    Given a schema change is ready for production
    When the release owner publishes the app
    Then the publish process shows the schema differences for review
    And the change is applied only after that review

  Scenario: Starting the published service does not change the production database structure  # PLN-AC-F-004 · PLN-BE-02
    Given the published service is restarted
    When it starts up
    Then the structure of the production database is unchanged
```

```gherkin
Feature: Planned – Access rule changes  # PLN-BE-03

  Scenario: Access rule change is checked before release  # PLN-AC-F-005 · PLN-BE-03
    Given a developer has changed an access rule for a table that holds user data
    When the developer finishes the change
    Then the change is written as a database migration
    And the change is applied to the development database
    And the restricted login is set up again in the development database
    And the data-isolation checks are run and pass before the change is released

  Scenario: Access rule change is not released when a data-isolation check fails  # PLN-AC-F-006 · PLN-BE-03
    Given a developer has changed an access rule and the data-isolation checks are run
    When one data-isolation check fails
    Then the change is not released
    And the developer sees which check failed
```

```gherkin
Feature: Planned – Secrets and restarts  # PLN-BE-04

  Scenario: Running app uses a newly saved secret after a restart  # PLN-AC-F-007 · PLN-BE-04
    Given the owner has saved a new value for a secret in the app's secrets settings
    When the owner restarts the running app
    Then the running app uses the new value
    And no change to the code was needed

  Scenario: Published app uses updated secrets only after it is republished  # PLN-AC-F-008 · PLN-BE-04
    Given the owner has updated the secrets for the published app
    When the owner republishes the app
    Then the published app uses the updated values
```

```gherkin
Feature: Planned – Google sign-in return address  # PLN-BE-05

  Scenario: Google sign-in completes when the return address matches exactly  # PLN-AC-F-009 · PLN-BE-05
    Given the development address of the app is registered with Google as the return address for sign-in
    When a visitor starts sign-in from the development address
    Then Google returns the visitor to the app
    And sign-in completes

  Scenario: Google sign-in does not complete when the return address differs by one character  # PLN-AC-F-010 · PLN-BE-05
    Given the return address registered with Google differs from the app's address by one character
    When a visitor starts sign-in
    Then sign-in does not complete

  Scenario: Published address is registered separately from the development address  # PLN-AC-F-011 · PLN-BE-05
    Given the development address and the published address are both registered with Google
    When a visitor starts sign-in from the published address
    Then sign-in completes on the published address
    And the registration of the development address is not needed for it
```

```gherkin
Feature: Planned – Preview excludes the API path  # PLN-BE-06

  Scenario: API path is not shown in the app preview  # PLN-AC-F-012 · PLN-BE-06
    Given the app is running in the platform preview
    When someone opens the part of the address reserved for the API in the preview
    Then the API part of the address is not shown in the preview
```

## Traceability

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| PLN-BE-01 | n/a (backend) | PLN-AC-F-001, PLN-AC-F-002 | n/a |
| PLN-BE-02 | n/a (backend) | PLN-AC-F-003, PLN-AC-F-004 | n/a |
| PLN-BE-03 | n/a (backend) | PLN-AC-F-005, PLN-AC-F-006 | n/a |
| PLN-BE-04 | n/a (backend) | PLN-AC-F-007, PLN-AC-F-008 | n/a |
| PLN-BE-05 | n/a (backend) | PLN-AC-F-009, PLN-AC-F-010, PLN-AC-F-011 | n/a |
| PLN-BE-06 | n/a (backend) | PLN-AC-F-012 | n/a |

**Gaps**
- No UI AC file is written because the sources describe no planned frontend work.
- Every PLN-BE item has at least one Functional AC. No item lacks a scenario.
- The acceptance behaviour for PLN-BE-02 to PLN-BE-05 describes steps a person performs. The sources do not state how they are verified, so the owner should confirm them (Q-01, Q-02).
