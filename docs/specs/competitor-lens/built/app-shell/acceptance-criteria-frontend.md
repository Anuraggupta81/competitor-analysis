# App Shell (Frontend) – As-Built Acceptance Criteria

Status: AS-BUILT. Each scenario describes what the code does today. Requirement IDs (APP-FE-xx) are in the trailing comment of each scenario. Open questions that affect a scenario are referenced by their Q number from `requirements-frontend.md`.

Backend criteria for the health route and request logging are in `acceptance-criteria-backend.md`.

## Section B – UI AC

```gherkin
Feature: Page not found  # SCR-APP-01 · APP-FE-12, APP-FE-13, APP-FE-14

  Scenario: Unknown address shows the not-found page  # AC-U-001 · SCR-APP-01 · APP-FE-12 · APP-FE-13
    Given a visitor types an address that matches no page in the app
    When the page loads
    Then they see a warning icon next to the heading "404 Page Not Found"
    And they see the line "Did you forget to add the page to the router?" under the heading

  Scenario: Not-found page offers no action to take  # AC-U-002 · SCR-APP-01 · APP-FE-14
    Given a visitor is on the not-found page
    Then they see no link and no button on the page
    And the only ways to leave are the browser's back control and typing a new address

  Scenario: Not-found page fits a phone-width screen  # AC-U-003 · SCR-APP-01 · APP-FE-13 · responsive
    Given a visitor opens an unknown address on a phone-width screen
    Then the card is centred with space on both sides
    And the heading and the line of text stay inside the screen width without sideways scrolling

  Scenario: Keyboard use on the not-found page reaches no control  # AC-U-004 · SCR-APP-01 · APP-FE-14 · keyboard
    Given a visitor who uses only the keyboard is on the not-found page
    When they press the Tab key repeatedly
    Then no control on the page takes keyboard focus

Feature: Addresses and access redirects  # SCR-APP-04 · APP-FE-01 to APP-FE-06

  Scenario: Each known address shows its own page for a visitor who is not signed in  # AC-U-005 · SCR-APP-04 · APP-FE-01
    Given a visitor who is not signed in
    When they open the sign-in address
    Then they see the Sign in page
    When they open the awaiting-approval address
    Then they are taken to the Sign in page
    When they open the access-paused address
    Then they are taken to the Sign in page

  Scenario: Pages open at the configured base address  # AC-U-006 · SCR-APP-04 · APP-FE-02
    Given the app is served from its configured base address
    When a visitor opens the sign-in page at that address
    Then the sign-in page is shown
    And the address bar keeps the configured base address

  Scenario: Signed-out visitor opening the start page is taken to sign-in  # AC-U-007 · SCR-APP-04 · APP-FE-03
    Given a visitor who is not signed in
    When they open the start page of the app
    Then they are taken to the Sign in page
    And pressing the browser's back control does not return them to the start page

  Scenario: Pending user opening the start page is taken to the awaiting-approval page  # AC-U-008 · SCR-APP-04 · APP-FE-04
    Given a signed-in user whose access is pending approval
    When they open the start page of the app
    Then they are taken to the awaiting-approval page

  Scenario: Blocked user opening the start page is taken to the access-paused page  # AC-U-009 · SCR-APP-04 · APP-FE-04
    Given a signed-in user whose access has been blocked
    When they open the start page of the app
    Then they are taken to the access-paused page

  Scenario: Approved user opening the awaiting-approval page is taken to the workspace  # AC-U-010 · SCR-APP-04 · APP-FE-05
    Given a signed-in user whose access is approved
    When they open the awaiting-approval page
    Then they are taken to the start page of the app

  Scenario: Approved user opening the access-paused page is taken to the workspace  # AC-U-011 · SCR-APP-04 · APP-FE-05
    Given a signed-in user whose access is approved
    When they open the access-paused page
    Then they are taken to the start page of the app

  Scenario: Approved user without the admin role opening the admin page is taken to the start page  # AC-U-012 · SCR-APP-04 · APP-FE-06
    Given a signed-in approved user who is not an administrator
    When they open the admin page
    Then they are taken to the start page of the app

  Scenario: Signed-out visitor opening the admin page is taken to sign-in  # AC-U-013 · SCR-APP-04 · APP-FE-06
    Given a visitor who is not signed in
    When they open the admin page
    Then they are taken to the Sign in page

Feature: Checking access  # SCR-APP-04 · APP-FE-07, APP-FE-08

  Scenario: Loading placeholder shows while the signed-in status is checked  # AC-U-014 · SCR-APP-04 · APP-FE-07 · state: loading
    Given a visitor opens a page that needs an approved account
    When the signed-in status is still being checked
    Then they see grey placeholder blocks where the page content will appear
    And they see no words in the placeholder
    And they see none of the page content

  Scenario: Access check failure shows a message and a Try again button  # AC-U-015 · SCR-APP-04 · APP-FE-08 · state: error
    Given the signed-in status check fails
    Then they see the heading "We couldn't confirm your access"
    And they see the line "Your session could not be checked. Retry to continue securely."
    And they see a "Try again" button
    And they see the Competitor Lens name above the message

  Scenario: Retry shows a progress label and cannot be pressed twice  # AC-U-016 · SCR-APP-04 · APP-FE-08 · state: retrying
    Given the access check has failed and the visitor sees the "Try again" button
    When they press "Try again"
    Then the button reads "Retrying" while the check runs
    And the button cannot be pressed while it reads "Retrying"

  Scenario: Successful retry shows the page  # AC-U-017 · SCR-APP-04 · APP-FE-08
    Given the access check has failed and the visitor pressed "Try again"
    When the second check succeeds for an approved user
    Then the visitor sees the page they asked for in place of the message

  Scenario: Access check failure fits a phone-width screen  # AC-U-018 · SCR-APP-04 · APP-FE-08 · responsive
    Given the access check has failed on a phone-width screen
    Then the heading, the line of text, and the "Try again" button all fit within the screen width
    And the "Try again" button can be reached without sideways scrolling

Feature: Browser tab title and sharing description  # SCR-APP-05 · APP-FE-09, APP-FE-10, APP-FE-11

  Scenario: Sign-in page sets the tab title  # AC-U-019 · SCR-APP-05 · APP-FE-09
    Given a visitor opens the sign-in page
    Then the browser tab shows the title "Sign in — Competitor Lens"

  Scenario: Dashboard sets the tab title  # AC-U-020 · SCR-APP-05 · APP-FE-09
    Given a signed-in approved user opens the start page of the app
    Then the browser tab shows the title "Dashboard — Competitor Lens"

  Scenario: Admin page sets the tab title  # AC-U-021 · SCR-APP-05 · APP-FE-09
    Given a signed-in administrator opens the admin page
    Then the browser tab shows the title "Administration — Competitor Lens"

  Scenario: Default title shows when the page sets none  # AC-U-022 · SCR-APP-05 · APP-FE-11
    Given the app's HTML is loaded before any page has set its own title
    Then the browser tab shows the title "Competitor Lens"

  Scenario: Sharing description carries the product line  # AC-U-023 · SCR-APP-05 · APP-FE-11
    Given the app's address is shared with a preview that reads the page details
    Then the preview shows the title "Competitor Lens"
    And the description reads "A focused competitor research workspace for marketers who want clarity about software markets. Access by invitation and approval."

  Scenario: Tab title from the dashboard stays after moving to the awaiting-approval page  # AC-U-024 · SCR-APP-05 · APP-FE-10 · Q-02
    Given a signed-in approved user has the dashboard open with the tab title "Dashboard — Competitor Lens"
    When they move to the awaiting-approval page
    Then the browser tab still shows "Dashboard — Competitor Lens"

  Scenario: Tab title from the previous page stays on the not-found page  # AC-U-025 · SCR-APP-05 · APP-FE-10 · Q-02
    Given a visitor has the sign-in page open with the tab title "Sign in — Competitor Lens"
    When they open an address that matches no page
    Then the not-found page shows the tab title "Sign in — Competitor Lens"

Feature: Something went wrong screen  # SCR-APP-02 · APP-FE-15 to APP-FE-19

  Scenario: A page that fails shows the Something went wrong screen  # AC-U-026 · SCR-APP-02 · APP-FE-15 · APP-FE-16 · state: error
    Given a visitor has a page open
    When the page fails while it is being shown
    Then they see the heading "Something went wrong"
    And they see the line "This part of the app hit an error. The rest of the app is still running."
    And they see a "Try again" button

  Scenario: Try again shows the page again  # AC-U-027 · SCR-APP-02 · APP-FE-16
    Given the Something went wrong screen is showing
    When the visitor presses "Try again"
    Then the page they were on is shown again
    And the Something went wrong screen is gone

  Scenario: Repeated failure returns the Something went wrong screen  # AC-U-028 · SCR-APP-02 · APP-FE-16
    Given the visitor pressed "Try again" and the page fails again
    Then the Something went wrong screen is shown again with the same heading and line of text

  Scenario: Released build hides technical detail  # AC-U-029 · SCR-APP-02 · APP-FE-17
    Given the app is running as a released build
    When a page fails
    Then the Something went wrong screen shows no technical error text

  Scenario: Development build shows the technical error text  # AC-U-030 · SCR-APP-02 · APP-FE-17
    Given the app is running in development mode
    When a page fails
    Then the Something went wrong screen shows the technical error text in a grey box above the "Try again" button

  Scenario: Moving to another page clears the Something went wrong screen  # AC-U-031 · SCR-APP-02 · APP-FE-18
    Given the Something went wrong screen is showing for one page
    When the visitor moves to a different address
    Then the new page is shown
    And the Something went wrong screen is no longer shown

  Scenario: Something went wrong screen fits a phone-width screen  # AC-U-032 · SCR-APP-02 · APP-FE-16 · responsive
    Given the Something went wrong screen is showing on a phone-width screen
    Then the heading, the line of text, and the "Try again" button all fit within the screen width

  Scenario: Keyboard user can press Try again  # AC-U-033 · SCR-APP-02 · APP-FE-16 · keyboard
    Given the Something went wrong screen is showing
    When a keyboard-only visitor moves focus to "Try again" and presses Enter or Space
    Then the page is shown again

  Scenario: The error is recorded in the developer console  # AC-U-034 · SCR-APP-02 · APP-FE-19 · Q-08
    Given a page fails
    Then the browser's developer console shows the error message and the place in the page where it happened

Feature: Notification area  # SCR-APP-03 · APP-FE-20 to APP-FE-24

  Scenario: Notifications appear at the top of a phone-width screen  # AC-U-035 · SCR-APP-03 · APP-FE-20 · responsive
    Given a visitor is on a phone-width screen
    When a notification is shown
    Then the notification appears at the top of the screen
    And it spans the screen width

  Scenario: Notifications appear at the bottom right of a wide screen  # AC-U-036 · SCR-APP-03 · APP-FE-20 · responsive
    Given a visitor is on a desktop-width screen
    When a notification is shown
    Then the notification appears in the bottom right corner
    And it is no wider than 420 pixels

  Scenario: A new notification replaces the one showing  # AC-U-037 · SCR-APP-03 · APP-FE-21
    Given a notification "Analysis started" is showing
    When a second notification "Report download failed" is shown
    Then only "Report download failed" is shown
    And "Analysis started" is no longer on the screen

  Scenario: Notification shows a bold title and a description below it  # AC-U-038 · SCR-APP-03 · APP-FE-22
    Given a notification with the title "Settings saved" and the description "The competitor maximum and default have been updated."
    When it is shown
    Then the title "Settings saved" is in bold
    And the description sits under the title

  Scenario: Close control dismisses the notification  # AC-U-039 · SCR-APP-03 · APP-FE-22
    Given a notification is showing
    When the visitor selects the close control
    Then the notification leaves the screen

  Scenario: Swiping a notification away dismisses it  # AC-U-040 · SCR-APP-03 · APP-FE-22
    Given a notification is showing on a touch screen
    When the visitor swipes it to the side
    Then the notification leaves the screen

  Scenario: Keyboard user can reach the close control  # AC-U-041 · SCR-APP-03 · APP-FE-22 · keyboard · Q-04
    Given a notification is showing
    When a keyboard-only visitor moves focus to the close control and presses Enter or Space
    Then the notification leaves the screen

  Scenario: Notification leaves the screen after its default display time  # AC-U-042 · SCR-APP-03 · APP-FE-23 · Q-05
    Given a notification is showing and the visitor does not interact with it
    When its default display time has passed
    Then the notification is no longer on the screen

  Scenario: Accepted comparison shows "Analysis started"  # AC-U-043 · SCR-APP-03 · APP-FE-24
    Given a signed-in approved user submits a valid research input on the dashboard
    When the system accepts the comparison
    Then they see the notification "Analysis started"
    And the description reads "We’re gathering evidence for your comparison."

  Scenario: Finished comparison shows "Analysis complete"  # AC-U-044 · SCR-APP-03 · APP-FE-24
    Given a comparison started by the user has finished successfully
    Then they see the notification "Analysis complete"
    And the description reads "Your comparison results are ready."

  Scenario: Failed comparison shows "Analysis failed" with the reason  # AC-U-045 · SCR-APP-03 · APP-FE-24
    Given a comparison started by the user has finished with a failure
    Then they see the notification "Analysis failed"
    And the description shows the error text from the run
    And when the run gives no error text, the description reads "The comparison could not be completed."

  Scenario: Rejected research input shows a check message  # AC-U-046 · SCR-APP-03 · APP-FE-24
    Given a signed-in approved user submits research input the page cannot accept
    Then they see the notification "Check your research input"
    And the description shows the reason the input was not accepted

  Scenario: Non-admin with no comparisons left sees "Daily limit reached" before sending  # AC-U-047 · SCR-APP-03 · APP-FE-24
    Given a signed-in approved user who is not an administrator has no comparisons left today
    When they submit a valid research input
    Then they see the notification "Daily limit reached"
    And the description reads "Your available comparisons reset with the daily allowance."
    And no comparison is started

  Scenario: Server refusal for the daily limit shows "Daily limit reached"  # AC-U-048 · SCR-APP-03 · APP-FE-24
    Given the server refuses a comparison because the user has reached the limit for the past 24 hours
    Then they see the notification "Daily limit reached"
    And the description shows the server's message, or "You have reached your comparison limit for the past 24 hours." when the server gives none

  Scenario: Other server refusal shows "Analysis could not start"  # AC-U-049 · SCR-APP-03 · APP-FE-24
    Given the server refuses a comparison for a reason other than the limit
    Then they see the notification "Analysis could not start"
    And the description shows the server's message, or the error's own message, or "Please check your input and try again." when neither is given

  Scenario: Failed report download shows "Report download failed"  # AC-U-050 · SCR-APP-03 · APP-FE-24
    Given a user asks to download a comparison report and the download fails
    Then they see the notification "Report download failed"
    And the description shows the error message, or "Please try again." when there is none

  Scenario: Saved admin settings show "Settings saved"  # AC-U-051 · SCR-APP-03 · APP-FE-24
    Given an administrator changes the competitor maximum and default and saves them
    When the save succeeds
    Then they see the notification "Settings saved"
    And the description reads "The competitor maximum and default have been updated."

  Scenario: Settings that fail to save show "Settings were not saved"  # AC-U-052 · SCR-APP-03 · APP-FE-24
    Given an administrator saves the competitor settings and the save fails
    Then they see the notification "Settings were not saved"
    And the description reads "Check your connection and try again."

  Scenario: Member change shows the member's name in the confirmation  # AC-U-053 · SCR-APP-03 · APP-FE-24
    Given an administrator changes a member's access and the change is saved
    Then they see a confirmation notification
    And the description reads the member's name followed by "’s membership record has been updated."

  Scenario: Member change that fails shows "Could not update member"  # AC-U-054 · SCR-APP-03 · APP-FE-24
    Given an administrator changes a member's access and the change is not saved
    Then they see the notification "Could not update member"
    And the description reads "The change was not saved. Refresh and try again."

  Scenario: Failed sign-out shows "Sign-out failed"  # AC-U-055 · SCR-APP-03 · APP-FE-24
    Given a signed-in user presses "Sign out" and the sign-out fails
    Then they see the notification "Sign-out failed"
    And the description reads "Please try again."

Feature: Shell-wide data behaviour and automated checks  # SCR-APP-06 · APP-FE-25 to APP-FE-27

  Scenario: A failed data request is tried once more before any error is shown  # AC-U-056 · SCR-APP-06 · APP-FE-25
    Given a page requests data and the first request fails
    When the app tries the request again automatically
    Then the visitor sees no error message if the second request succeeds

  Scenario: Data on screen refreshes when the visitor returns to the browser window  # AC-U-057 · SCR-APP-06 · APP-FE-25
    Given a signed-in user has a page open and switches to another window
    When they return to the browser window
    Then the data on the page is requested again from the system

  Scenario: Dashboard passes the automated accessibility scan  # AC-U-058 · SCR-APP-06 · APP-FE-26
    Given the dashboard is rendered in the automated check
    When the scan runs against the accessibility standards WCAG 2.0 A and AA, WCAG 2.1 AA, and WCAG 2.2 AA
    Then the scan reports no violations
    And the competitor count control is named "Competitors" for screen readers

  Scenario: Admin settings pass the automated accessibility scan  # AC-U-059 · SCR-APP-06 · APP-FE-26
    Given the admin settings view is rendered in the automated check
    When the scan runs against the same standards
    Then the scan reports no violations
    And the maximum and default competitor fields are named for screen readers

  Scenario: Admin users view passes the automated accessibility scan  # AC-U-060 · SCR-APP-06 · APP-FE-26
    Given the admin users view is rendered in the automated check with an AI service account listed
    When the scan runs against the same standards
    Then the scan reports no violations
    And the AI service account row is marked as read-only
    And no control to change the AI service email is shown

  Scenario: Frontend lint check fails on accessibility or hook warnings  # AC-U-061 · SCR-APP-06 · APP-FE-27
    Given the frontend source is checked before release
    When the lint check runs
    Then the check covers accessibility rules and React hook rules
    And the check fails if any warning is reported, even when no error is reported
```

## Traceability

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| APP-FE-01 | SCR-APP-04 | n/a (UI-only file) | AC-U-005 |
| APP-FE-02 | SCR-APP-04 | n/a | AC-U-006 |
| APP-FE-03 | SCR-APP-04 | n/a | AC-U-007 |
| APP-FE-04 | SCR-APP-04 | n/a | AC-U-008, AC-U-009 |
| APP-FE-05 | SCR-APP-04 | n/a | AC-U-010, AC-U-011 |
| APP-FE-06 | SCR-APP-04 | n/a | AC-U-012, AC-U-013 |
| APP-FE-07 | SCR-APP-04 | n/a | AC-U-014 |
| APP-FE-08 | SCR-APP-04 | n/a | AC-U-015, AC-U-016, AC-U-017, AC-U-018 |
| APP-FE-09 | SCR-APP-05 | n/a | AC-U-019, AC-U-020, AC-U-021 |
| APP-FE-10 | SCR-APP-05 | n/a | AC-U-024, AC-U-025 |
| APP-FE-11 | SCR-APP-05 | n/a | AC-U-022, AC-U-023 |
| APP-FE-12 | SCR-APP-01 | n/a | AC-U-001 |
| APP-FE-13 | SCR-APP-01 | n/a | AC-U-001, AC-U-003 |
| APP-FE-14 | SCR-APP-01 | n/a | AC-U-002, AC-U-004 |
| APP-FE-15 | SCR-APP-02 | n/a | AC-U-026 |
| APP-FE-16 | SCR-APP-02 | n/a | AC-U-026, AC-U-027, AC-U-028, AC-U-032, AC-U-033 |
| APP-FE-17 | SCR-APP-02 | n/a | AC-U-029, AC-U-030 |
| APP-FE-18 | SCR-APP-02 | n/a | AC-U-031 |
| APP-FE-19 | SCR-APP-02 | n/a | AC-U-034 |
| APP-FE-20 | SCR-APP-03 | n/a | AC-U-035, AC-U-036 |
| APP-FE-21 | SCR-APP-03 | n/a | AC-U-037 |
| APP-FE-22 | SCR-APP-03 | n/a | AC-U-038, AC-U-039, AC-U-040, AC-U-041 |
| APP-FE-23 | SCR-APP-03 | n/a | AC-U-042 |
| APP-FE-24 | SCR-APP-03 | n/a | AC-U-043 to AC-U-055 |
| APP-FE-25 | SCR-APP-06 | n/a | AC-U-056, AC-U-057 |
| APP-FE-26 | SCR-APP-06 | n/a | AC-U-058, AC-U-059, AC-U-060 |
| APP-FE-27 | SCR-APP-06 | n/a | AC-U-061 |

### Gaps

- None at requirement level: every APP-FE requirement has at least one UI AC.
- Scenarios for the sign-in, awaiting-approval, access-paused, dashboard, and admin page content are in their own specs, not here. Only routing and tab-title behaviour of those pages is covered.
- The accessibility scans do not cover the login, awaiting-approval, access-paused, not-found, Something went wrong, or notification views (Q-11). AC-U-001 to AC-U-004, AC-U-026 to AC-U-034, and AC-U-035 to AC-U-042 are therefore not backed by an automated scan.
- AC-U-041 (keyboard close control) depends on the unresolved accessible name for the close control (Q-04).
