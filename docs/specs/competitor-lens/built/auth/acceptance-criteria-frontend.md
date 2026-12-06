# Auth (Google sign-in and sessions) – Acceptance Criteria (Frontend, as built)

Status: AS-BUILT. Each scenario describes what a person sees and does today. Requirement IDs (AUTH-FE-xx, AUTH-BE-xx) are in the trailing comment on each scenario title. Functional behaviour behind these screens is in `acceptance-criteria-backend.md`.

Screens covered in this area (no SCR IDs are assigned in the source; the names below are used in the scenario comments):
- **Sign-in page** (`/login`)
- **Access gate** (wraps `/`, `/pending`, `/blocked` and `/admin`)
- **Sign-out controls** (dashboard and access-state page)

## UI AC

```gherkin
Feature: Sign-in page layout and content
  The sign-in page explains the workspace and offers one way in: Google.

  Scenario: Wide screen shows the identity panel beside the sign-in column  # AUTH-AC-U-001 · Sign-in page · AUTH-FE-01 · AUTH-FE-02
    Given a visitor opens the sign-in page on a desktop-width screen
    Then the browser tab title reads "Sign in — Competitor Lens"
    And a dark identity panel is shown on the left
    And the sign-in column is shown on the right

  Scenario: Identity panel shows the headline and description  # AUTH-AC-U-002 · Sign-in page · AUTH-FE-03
    Given a visitor opens the sign-in page on a desktop-width screen
    Then the identity panel shows the label "Market research workspace"
    And it shows the headline "See the market as it is, not as the pitch decks say."
    And it shows the description "A quiet place for marketers to study software competitors with clarity. Workspace access is approved by an administrator."
    And its footer reads "Secure access · market intelligence"

  Scenario: Sign-in column shows the heading, the line, the button and the note  # AUTH-AC-U-003 · Sign-in page · AUTH-FE-04
    Given Google sign-in is configured
    When a visitor opens the sign-in page
    Then they see the heading "Welcome back"
    And they see the line "Use your Google account to access your workspace."
    And they see a button labelled "Sign in with Google" with the Google mark
    And they see the note "New accounts wait for administrator approval before they can use the workspace. Service accounts are not accepted."

  Scenario: Sign-in column content appears in the expected top-to-bottom order  # AUTH-AC-U-004 · Sign-in page · AUTH-FE-04 · AUTH-FE-08
    Given Google sign-in is not configured
    When a visitor opens the sign-in page
    Then the heading "Welcome back" is first
    And the "Sign in with Google" button comes next
    And the "not configured" notice comes below the button
    And the note about approval comes last

  Scenario: Phone-width screen shows only the sign-in column with the brand mark above the heading  # AUTH-AC-U-005 · Sign-in page · AUTH-FE-02
    Given a visitor opens the sign-in page on a phone-width screen
    Then the identity panel is not shown
    And the brand mark appears above the heading "Welcome back"
    And the "Sign in with Google" button fills the width of the sign-in column

Feature: Sign-in page states
  The sign-in page changes its button and messages to match the sign-in status.

  Scenario: Status is loading and the button is not yet shown  # AUTH-AC-U-006 · Sign-in page · state: loading · AUTH-FE-06
    Given the sign-in status has not yet arrived
    When a visitor opens the sign-in page
    Then a grey placeholder bar is shown where the button will be
    And no "Sign in with Google" button is shown
    And no "not configured" notice is shown

  Scenario: Status cannot be fetched and the visitor is offered a retry  # AUTH-AC-U-007 · Sign-in page · state: error · AUTH-FE-07
    Given the sign-in status cannot be fetched
    When a visitor opens the sign-in page
    Then an error block is shown with the title "Could not reach Competitor Lens"
    And it shows the detail "We could not check sign-in availability. Check your connection and retry."
    And it shows a "Try again" button
    And no "Sign in with Google" button is shown

  Scenario: Retry during a check shows that it is retrying  # AUTH-AC-U-008 · Sign-in page · state: loading · AUTH-FE-07
    Given the sign-in status check has failed and the error block is shown
    When the visitor selects "Try again" and the check is still running
    Then the button reads "Retrying"
    And the button is unavailable
    When the check succeeds and Google sign-in is configured
    Then the "Sign in with Google" button appears in place of the error block

  Scenario: Not configured shows the disabled button and the notice  # AUTH-AC-U-009 · Sign-in page · state: disabled · AUTH-FE-08 · AUTH-BE-03
    Given Google sign-in is not configured
    When a visitor opens the sign-in page
    Then the "Sign in with Google" button is shown but unavailable
    And a notice reads "Google sign-in is not configured yet"
    And the notice reads "An administrator needs to finish setup. This page checks again every 15 seconds."

  Scenario: Sign-in becomes available without a page reload  # AUTH-AC-U-010 · Sign-in page · state: success · AUTH-FE-05 · AUTH-FE-08
    Given a visitor has the sign-in page open and Google sign-in is not configured
    When Google sign-in becomes configured
    And 15 seconds have passed since the last check
    Then the "not configured" notice is no longer shown
    And the "Sign in with Google" button is available

  Scenario: Configured sign-in shows an available button  # AUTH-AC-U-011 · Sign-in page · state: default · AUTH-FE-09
    Given Google sign-in is configured
    When a visitor opens the sign-in page
    Then the "Sign in with Google" button is available to select
    And no notice is shown

  Scenario: Starting sign-in shows that Google is opening and blocks a second press  # AUTH-AC-U-012 · Sign-in page · state: loading · AUTH-FE-09 · AUTH-FE-10
    Given Google sign-in is configured
    When a visitor selects "Sign in with Google"
    Then the button reads "Opening Google"
    And the button is unavailable
    And the visitor is taken to Google's sign-in page in the full browser window

Feature: Sign-in error messages
  A failed sign-in brings the visitor back with a message that matches the reason.

  Scenario Outline: Returning visitor sees the message that matches why sign-in did not finish  # AUTH-AC-U-013 · Sign-in page · state: error · AUTH-FE-11 · AUTH-FE-BR-01
    Given a visitor is sent back to the sign-in page because "<situation>"
    Then an error banner is shown above the button
    And the banner title reads "<title>"
    And the banner text reads "<body>"

    Examples:
      | situation                                                     | title                           | body                                                                                                                 |
      | Google sign-in is not set up yet                              | Sign-in unavailable             | Google sign-in is not configured yet. Please try again once an administrator has finished setup.                     |
      | the Google account is a service account                       | Service accounts cannot sign in | This Google identity is a service account. Competitor Lens only accepts sign-in from a person's own Google account. |
      | the account has been blocked                                  | Access has been blocked         | This account has been blocked from Competitor Lens. Contact your administrator if you believe this is a mistake.    |
      | Google did not finish the sign-in                             | Google sign-in did not complete | We could not finish signing you in with Google. Please try again.                                                    |
      | the sign-in attempt expired or was opened in another tab      | Sign-in session expired         | The sign-in request expired or was opened in another tab. Start again from this page.                                |
      | the email belongs to a different Google identity              | Email already linked            | This email is already associated with a different Google identity. Contact your administrator to resolve it.        |
      | something unexpected happened                                 | Sign-in failed                  | Something went wrong while signing you in. Please try again.                                                         |

  Scenario: Error banner is announced to screen reader users  # AUTH-AC-U-014 · Sign-in page · state: error · AUTH-FE-11
    Given a visitor is sent back to the sign-in page after a failed sign-in
    Then the error banner is announced as an alert when it appears
    And the title is read before the text

  Scenario: Clean visit shows no error banner  # AUTH-AC-U-015 · Sign-in page · state: default · AUTH-FE-11
    Given a visitor opens the sign-in page with no reason in the address
    Then no error banner is shown

  Scenario: Signed-in visitor who opens the sign-in page is taken to the workspace  # AUTH-AC-U-016 · Sign-in page · AUTH-FE-12 · AUTH-BE-19
    Given a visitor is already signed in
    When they open the sign-in page
    Then they are taken to the workspace address
    And the sign-in page is replaced in their history

Feature: Access gate
  Protected screens show a loading view, then either the screen or the page that matches the person's status.

  Scenario: Protected screen shows a loading view while access is checked  # AUTH-AC-U-017 · Access gate · state: loading · AUTH-FE-15
    Given a visitor opens the workspace
    While the access check is running
    Then a placeholder layout of grey bars is shown
    And no workspace content is shown

  Scenario: Failed access check offers a retry and shows no protected content  # AUTH-AC-U-018 · Access gate · state: error · AUTH-FE-16
    Given the access check fails for a visitor opening the workspace
    Then the brand mark is shown
    And an error block is shown with the title "We couldn't confirm your access"
    And it shows the detail "Your session could not be checked. Retry to continue securely."
    And a "Try again" button is shown
    And no workspace content is shown

  Scenario: Retry on the access error shows that it is retrying  # AUTH-AC-U-019 · Access gate · state: loading · AUTH-FE-16
    Given the access error is shown
    When the visitor selects "Try again" and the check is still running
    Then the button reads "Retrying"
    And the button is unavailable

  Scenario: Visitor who is not signed in opening the workspace is sent to sign-in  # AUTH-AC-U-020 · Access gate · AUTH-FE-13 · AUTH-FE-14 · AUTH-BE-27
    Given no one is signed in
    When a visitor opens the workspace
    Then they are taken to the sign-in page
    And the workspace is replaced in their history

  Scenario: Pending person is sent to the awaiting-approval page  # AUTH-AC-U-021 · Access gate · state: pending · AUTH-FE-14 · AUTH-BR-02
    Given a signed-in person whose status is pending
    When they open the workspace
    Then they are taken to the awaiting-approval page

  Scenario: Blocked person is sent to the blocked page  # AUTH-AC-U-022 · Access gate · state: blocked · AUTH-FE-14 · AUTH-BR-06
    Given a signed-in person whose status is blocked
    When they open the workspace
    Then they are taken to the blocked page

  Scenario: Approved person opening the awaiting-approval page is taken to the workspace  # AUTH-AC-U-023 · Access gate · AUTH-FE-14
    Given a signed-in person whose status is approved
    When they open the awaiting-approval page
    Then they are taken to the workspace

  Scenario: Approved person sees the workspace once the check completes  # AUTH-AC-U-024 · Access gate · state: success · AUTH-FE-17
    Given a signed-in person whose status is approved
    When they open the workspace
    Then the placeholder layout is replaced by the workspace
    And no sign-in or status page is shown

  Scenario: Person who is not an administrator is sent to the workspace from the admin page  # AUTH-AC-U-025 · Access gate · AUTH-FE-14 · AUTH-BE-29
    Given a signed-in approved person whose role is "user"
    When they open the admin page
    Then they are taken to the workspace

  Scenario: Administrator sees the admin page  # AUTH-AC-U-026 · Access gate · AUTH-FE-17 · AUTH-BE-29
    Given a signed-in approved person whose role is "admin"
    When they open the admin page
    Then the admin page content is shown
    And the placeholder layout is not shown

Feature: Sign-out
  Signing out returns the person to the sign-in page. Failure feedback differs between the two places.

  Scenario: Dashboard sign-out returns the person to the sign-in page  # AUTH-AC-U-027 · Sign-out controls · AUTH-FE-18 · AUTH-FE-20 · AUTH-BE-31
    Given an approved person is on the workspace
    When they sign out from the workspace
    Then they are taken to the sign-in page
    And the workspace is replaced in their history

  Scenario: Access-state page shows the sign-out button and its busy label  # AUTH-AC-U-028 · Sign-out controls · state: loading · AUTH-FE-19
    Given a pending person is on the awaiting-approval page
    Then a "Sign out" button is shown
    When they select "Sign out" and the request is still running
    Then the button reads "Signing out"
    And the button is unavailable

  Scenario: Failed sign-out on the access-state page shows a message  # AUTH-AC-U-029 · Sign-out controls · state: error · AUTH-FE-19
    Given a blocked person is on the blocked page
    When they select "Sign out" and the request fails
    Then a message appears with the title "Sign-out failed"
    And the message reads "Please try again."
    And the person stays on the blocked page

  Scenario: Failed sign-out on the workspace shows no message as built  # AUTH-AC-U-030 · Sign-out controls · state: error · AUTH-FE-18
    Given an approved person is on the workspace
    When they sign out from the workspace and the request fails
    Then no sign-out failure message is shown
    # As built. See the frontend open question Q-03.

Feature: Keyboard and screen reader basics
  The sign-in controls work without a mouse and are described to screen readers.

  Scenario: Sign-in button is reached with the keyboard and activated with Enter or Space  # AUTH-AC-U-031 · Sign-in page · AUTH-FE-04 · AUTH-FE-09
    Given Google sign-in is configured
    When a keyboard user moves focus through the sign-in page
    Then the "Sign in with Google" button receives focus
    And pressing Enter or Space starts Google sign-in

  Scenario: Unavailable sign-in button is skipped by keyboard and not activated  # AUTH-AC-U-032 · Sign-in page · state: disabled · AUTH-FE-08
    Given Google sign-in is not configured
    When a keyboard user moves focus through the sign-in page
    Then the "Sign in with Google" button is marked as unavailable
    And pressing Enter or Space on it does nothing

  Scenario: Retry in the error block is reached with the keyboard  # AUTH-AC-U-033 · Sign-in page · state: error · AUTH-FE-07 · AUTH-FE-16
    Given the sign-in status error block is shown
    When a keyboard user moves focus through the page
    Then the "Try again" button receives focus
    And pressing Enter or Space retries the check

  Scenario: Button name is the words "Sign in with Google" for screen readers  # AUTH-AC-U-034 · Sign-in page · AUTH-FE-04
    Given Google sign-in is configured
    When a screen reader user reaches the "Sign in with Google" button
    Then the button is announced as "Sign in with Google"
    And the Google mark is not read out

  Scenario: Sign-in column and identity panel headings are both listed for screen readers  # AUTH-AC-U-035 · Sign-in page · AUTH-FE-04
    Given a visitor opens the sign-in page
    When a screen reader user lists the page headings
    Then the heading "Welcome back" is listed for the sign-in column
    And the identity panel headline is listed as its own heading
```

## Traceability

| Requirement | UI AC |
|---|---|
| AUTH-FE-01 | AUTH-AC-U-001 |
| AUTH-FE-02 | AUTH-AC-U-001, AUTH-AC-U-004, AUTH-AC-U-005 |
| AUTH-FE-03 | AUTH-AC-U-002 |
| AUTH-FE-04 | AUTH-AC-U-003, AUTH-AC-U-004, AUTH-AC-U-031, AUTH-AC-U-034, AUTH-AC-U-035 |
| AUTH-FE-05 | AUTH-AC-U-010 |
| AUTH-FE-06 | AUTH-AC-U-006 |
| AUTH-FE-07 | AUTH-AC-U-007, AUTH-AC-U-008, AUTH-AC-U-033 |
| AUTH-FE-08 | AUTH-AC-U-004, AUTH-AC-U-009, AUTH-AC-U-010, AUTH-AC-U-032 |
| AUTH-FE-09 | AUTH-AC-U-011, AUTH-AC-U-012, AUTH-AC-U-031 |
| AUTH-FE-10 | AUTH-AC-U-012 |
| AUTH-FE-11 | AUTH-AC-U-013, AUTH-AC-U-014, AUTH-AC-U-015 |
| AUTH-FE-12 | AUTH-AC-U-016 |
| AUTH-FE-13 | AUTH-AC-U-020, AUTH-AC-U-021, AUTH-AC-U-022, AUTH-AC-U-025, AUTH-AC-U-026 |
| AUTH-FE-14 | AUTH-AC-U-020, AUTH-AC-U-021, AUTH-AC-U-022, AUTH-AC-U-023, AUTH-AC-U-025 |
| AUTH-FE-15 | AUTH-AC-U-017 |
| AUTH-FE-16 | AUTH-AC-U-018, AUTH-AC-U-019, AUTH-AC-U-033 |
| AUTH-FE-17 | AUTH-AC-U-024, AUTH-AC-U-026 |
| AUTH-FE-18 | AUTH-AC-U-027, AUTH-AC-U-030 |
| AUTH-FE-19 | AUTH-AC-U-028, AUTH-AC-U-029 |
| AUTH-FE-20 | AUTH-AC-U-027 (the sign-out succeeds only because the browser's credentials are sent; the scenario tests the outcome, not the request) |

## Gaps

- AUTH-FE-20 describes how requests are sent, not what a person sees. It is covered only through the outcome of AUTH-AC-U-027. A request-level check belongs in the test-case stage, not here.
- The content of the workspace and the admin page is specified in other areas; AUTH-AC-U-024 and AUTH-AC-U-026 check only that the gate's placeholder is replaced.
- The access-state page body (`/pending`, `/blocked`) is not specified here; AUTH-AC-U-021 and AUTH-AC-U-022 check routing only.
- Visual details (colours, animation, exact spacing) are not in the requirements and are not tested here.
