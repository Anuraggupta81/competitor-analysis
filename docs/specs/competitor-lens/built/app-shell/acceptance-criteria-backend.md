# App Shell (Backend) – Health Route and Request Logging – As-Built Acceptance Criteria

Status: AS-BUILT. Each scenario describes what the server does today. Requirement IDs (APP-BE-xx) and business rule IDs (APP-BR-xx) are in the trailing comment of each scenario. Open questions that affect a scenario are referenced by their Q number from `requirements-backend.md`.

## Section A – Functional AC

```gherkin
Feature: Health check  # APP-BE-01 to APP-BE-04

  Scenario: Health check reports that the server is running  # APP-AC-F-001 · APP-BE-01 · APP-BR-04
    Given the API server is running
    When someone requests the health address
    Then they receive a successful reply
    And the reply says the status is "ok"

  Scenario: Health check needs no sign-in  # APP-AC-F-002 · APP-BE-02
    Given a visitor who is not signed in
    When they request the health address
    Then they receive the same reply a signed-in user would receive

  Scenario: Health check reports a failure when its reply does not match the expected shape  # APP-AC-F-003 · APP-BE-03 · APP-BR-04
    Given the health reply would not match the agreed shape
    When someone requests the health address
    Then they receive the generic failure message with a server-error status
    And the server does not report itself as healthy

  Scenario: Start-up checks use the health address  # APP-AC-F-004 · APP-BE-04
    Given the hosting platform is starting the API server
    When it runs its start-up check
    Then it requests the health address

Feature: Request log  # APP-BE-05 to APP-BE-09

  Scenario: Every request is written to the log with its outcome  # APP-AC-F-005 · APP-BE-05
    Given the API server is running
    When a visitor requests any address and receives a reply
    Then the log gets one entry for that request
    And the entry shows a request identifier, the request method, the address path, and the status code of the reply

  Scenario: Query string is left out of the logged address  # APP-AC-F-006 · APP-BE-06 · APP-BR-02
    Given a visitor requests an address that includes a query string with a sign-in code in it
    When the request is written to the log
    Then the logged address shows only the path
    And the sign-in code does not appear in the log

  Scenario: Credentials sent in headers are kept out of the log  # APP-AC-F-007 · APP-BE-07 · APP-BR-01
    Given a signed-in visitor sends a session cookie and an authorization header with a request
    When the request is written to the log
    Then the cookie value does not appear in the log
    And the authorization value does not appear in the log
    And the cookie-setting value in the reply does not appear in the log

  Scenario: Log shows informational entries and above when no level is set  # APP-AC-F-008 · APP-BE-08
    Given the log level setting is not provided
    When the server writes a debug-level message and an informational message
    Then the informational message is written
    And the debug-level message is not written

  Scenario: Log level setting changes what is written  # APP-AC-F-009 · APP-BE-08
    Given the log level setting is set to error
    When the server writes an informational message
    Then the informational message is not written

  Scenario: Production log is one JSON record per line  # APP-AC-F-010 · APP-BE-09
    Given the server runs in the production environment
    When it writes a request entry
    Then the entry is a single JSON record on its own line

  Scenario: Non-production log is written in a readable colour format  # APP-AC-F-011 · APP-BE-09
    Given the server runs in a non-production environment
    When it writes a request entry
    Then the entry is written in a readable, coloured format

Feature: Failed requests  # APP-BE-10 to APP-BE-12

  Scenario: A failed request gets the generic message and no technical detail  # APP-AC-F-012 · APP-BE-10 · APP-BR-03
    Given a request causes an unexpected error on the server
    When the reply is sent
    Then the reply has a server-error status
    And the message reads "Something went wrong. Please try again."
    And the reply contains no error text, stack, or internal detail

  Scenario: A request body that is not valid JSON gets the same generic failure  # APP-AC-F-013 · APP-BE-10 · Q-B02
    Given a visitor sends a request body that is not valid JSON
    When the server cannot read the body
    Then the reply has a server-error status
    And the message reads "Something went wrong. Please try again."

  Scenario: A failed request is recorded as an error without its details  # APP-AC-F-014 · APP-BE-11 · Q-B03
    Given a request has failed
    When the failure is written to the log
    Then the log gets an error-level entry with the message "Request failed"
    And the entry does not include the text or the stack of the underlying error

  Scenario: The frontend shows the error text from a failed reply  # APP-AC-F-015 · APP-BE-12
    Given the server answers a request with an error text in its reply
    When the frontend reports the failure to the user
    Then the notification shows that error text as its description
```

## Traceability

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| APP-BE-01 | n/a (backend) | APP-AC-F-001 | n/a |
| APP-BE-02 | n/a | APP-AC-F-002 | n/a |
| APP-BE-03 | n/a | APP-AC-F-003 | n/a |
| APP-BE-04 | n/a | APP-AC-F-004 | n/a |
| APP-BE-05 | n/a | APP-AC-F-005 | n/a |
| APP-BE-06 | n/a | APP-AC-F-006 | n/a |
| APP-BE-07 | n/a | APP-AC-F-007 | n/a |
| APP-BE-08 | n/a | APP-AC-F-008, APP-AC-F-009 | n/a |
| APP-BE-09 | n/a | APP-AC-F-010, APP-AC-F-011 | n/a |
| APP-BE-10 | n/a | APP-AC-F-012, APP-AC-F-013 | n/a |
| APP-BE-11 | n/a | APP-AC-F-014 | n/a |
| APP-BE-12 | SCR-APP-03 (in `requirements-frontend.md`) | APP-AC-F-015 | n/a |
| APP-BR-01 | n/a | APP-AC-F-007 | n/a |
| APP-BR-02 | n/a | APP-AC-F-006 | n/a |
| APP-BR-03 | n/a | APP-AC-F-012 | n/a |
| APP-BR-04 | n/a | APP-AC-F-001, APP-AC-F-003 | n/a |

### Gaps

- None at requirement level: every APP-BE requirement and every APP-BR rule has at least one Functional AC.
- APP-BE-12 is backend-side only; the notification wording it relies on is checked in `acceptance-criteria-frontend.md` (AC-U-043 to AC-U-055).
- No automated test for the health route or the logging was found in the reviewed files (Q-B05), so these criteria are not yet backed by an automated check.
