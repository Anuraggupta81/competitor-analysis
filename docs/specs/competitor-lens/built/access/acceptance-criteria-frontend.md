# Access states and user administration – Frontend Acceptance Criteria (as built)

These scenarios describe what a person sees and can do today. Requirement IDs are in `requirements-frontend.md`; backend rules are in `requirements-backend.md`. Screens are named by their route (see requirements-frontend A-01). Sample people: Priya Nair (pending, priya.nair@example.com), Sam Okafor (approved member, sam@example.com), Dana Reyes (approved administrator, dana@example.com), Lee Tan (blocked, lee@example.com).

## UI AC

```gherkin
Feature: Pending access page content  # ACC-FE-01 · ACC-FE-03 · Pending page (/pending)

  Scenario: Pending page explains that the request is waiting  # ACC-AC-U-001 · ACC-FE-01 · ACC-BE-11 · ACC-BR-01
    Given Priya Nair has signed in and her account is pending
    When she opens the pending page
    Then she sees the label "Awaiting approval"
    And she sees the heading "Your request is with an administrator."
    And she sees the explanation "Your account is ready for review. An administrator must approve membership before comparisons and workspace records become available. There’s nothing else you need to do."
    And the page heading reads "One last step, then you’re in."

  Scenario: Pending page shows the signed-in email and the side note  # ACC-AC-U-002 · ACC-FE-03 · Pending page (/pending)
    Given Priya Nair has signed in and her account is pending
    When she opens the pending page on a wide screen
    Then she sees her email "priya.nair@example.com" under the explanation
    And the side panel reads "Secure access is reviewed by your administrator."
    And the side panel footer reads "Competitor Lens · access control"
    And the side panel sits beside the explanation

  Scenario: Pending page offers a sign-out button in its header  # ACC-AC-U-003 · ACC-FE-04 · Pending page (/pending)
    Given Priya Nair is on the pending page
    Then the header shows a button labelled "Sign out"
    And the page offers no button to open the workspace

Feature: Blocked access page content  # ACC-FE-02 · ACC-FE-03 · Blocked page (/blocked)

  Scenario: Blocked page explains that access is paused  # ACC-AC-U-004 · ACC-FE-02 · ACC-BE-11 · ACC-BR-02
    Given Lee Tan has signed in and his account is blocked
    When he opens the blocked page
    Then he sees the label "Access blocked"
    And he sees the heading "This account cannot enter the workspace."
    And he sees the explanation "Your account has been blocked from Competitor Lens. If you believe this is a mistake, contact your workspace administrator."
    And the page heading reads "Access is paused."

  Scenario: Blocked page shows the signed-in email and the side note  # ACC-AC-U-005 · ACC-FE-03 · Blocked page (/blocked)
    Given Lee Tan has signed in and his account is blocked
    When he opens the blocked page
    Then he sees his email "lee@example.com" under the explanation
    And the side panel reads "Membership is governed by your administrator."

Feature: Sign-out on access pages  # ACC-FE-04 · Pending page and Blocked page

  Scenario: Sign-out takes a pending person to the sign-in page  # ACC-AC-U-006 · ACC-FE-04 · Pending page (/pending)
    Given Priya Nair is on the pending page
    When she selects "Sign out"
    Then she is taken to the sign-in page
    And the pending page is no longer shown

  Scenario: Sign-out button reads "Signing out" while it is working  # ACC-AC-U-007 · ACC-FE-04 · Blocked page (/blocked)
    Given Lee Tan is on the blocked page
    When he selects "Sign out"
    Then the button reads "Signing out" while the sign-out is in progress
    And the button cannot be selected again until the sign-out finishes

  Scenario: A failed sign-out shows a notice and keeps the person on the page  # ACC-AC-U-008 · ACC-FE-04 · Blocked page (/blocked)
    Given Lee Tan is on the blocked page
    And signing out fails
    When he selects "Sign out"
    Then a notice titled "Sign-out failed" appears
    And the notice says "Please try again."
    And he remains on the blocked page

  Scenario: Keyboard user can reach and use the sign-out button  # ACC-AC-U-047 · ACC-FE-04 · Pending page (/pending)
    Given Priya Nair is on the pending page and uses only the keyboard
    When she moves through the page with the Tab key
    Then the "Sign out" button can be reached
    And pressing Enter or Space on it starts the sign-out

Feature: Routing between access states  # ACC-FE-05 · Gate for pending, blocked, admin, and workspace

  Scenario: Person who is not signed in is sent to the sign-in page from the pending page  # ACC-AC-U-009 · ACC-FE-05 · Pending page (/pending)
    Given nobody is signed in
    When someone opens the pending page address
    Then they are taken to the sign-in page

  Scenario: Blocked person opening the pending page sees the blocked page  # ACC-AC-U-010 · ACC-FE-05 · Blocked page (/blocked)
    Given Lee Tan is signed in and his account is blocked
    When he opens the pending page address
    Then he sees the blocked page
    And he does not see the pending page

  Scenario: Pending person opening the blocked page sees the pending page  # ACC-AC-U-011 · ACC-FE-05 · Pending page (/pending)
    Given Priya Nair is signed in and her account is pending
    When she opens the blocked page address
    Then she sees the pending page
    And she does not see the blocked page

  Scenario: Approved member opening the pending page is taken to the workspace  # ACC-AC-U-012 · ACC-FE-05 · Workspace (/)
    Given Sam Okafor is signed in and his account is approved
    When he opens the pending page address
    Then he is taken to the workspace

  Scenario: Approved member who is not an administrator is taken away from the admin page  # ACC-AC-U-013 · ACC-FE-05 · Admin page (/admin)
    Given Sam Okafor is signed in with the role "user" and the status "approved"
    When he opens the admin page address
    Then he is taken to the workspace
    And he does not see any member information

  Scenario: Pending person opening the admin page sees the pending page  # ACC-AC-U-014 · ACC-FE-05 · Admin page (/admin)
    Given Priya Nair is signed in with the status "pending"
    When she opens the admin page address
    Then she sees the pending page

  Scenario: Blocked person opening the workspace address sees the blocked page  # ACC-AC-U-015 · ACC-FE-05 · Blocked page (/blocked)
    Given Lee Tan is signed in and his account is blocked
    When he opens the workspace address
    Then he sees the blocked page

Feature: Loading and access-check failure  # ACC-FE-06 · ACC-FE-07 · Access gate (all protected pages)

  Scenario: Grey placeholder bars show while access is being checked  # ACC-AC-U-016 · ACC-FE-06 · Access gate (all protected pages)
    Given Priya Nair opens the pending page
    And her access is still being checked
    Then grey placeholder bars are shown in place of the page content
    And no access page text is shown yet

  Scenario: Failed access check shows a retry option  # ACC-AC-U-017 · ACC-FE-07 · Access gate (all protected pages)
    Given Priya Nair opens the pending page
    And her access cannot be checked
    Then she sees the heading "We couldn't confirm your access"
    And she sees the detail "Your session could not be checked. Retry to continue securely."
    And she sees a button labelled "Try again"

  Scenario: Retry button reads "Retrying" while it is trying again  # ACC-AC-U-018 · ACC-FE-07 · Access gate (all protected pages)
    Given Priya Nair sees the failed access check
    When she selects "Try again"
    Then the button reads "Retrying"
    And the button cannot be selected while the retry is running

Feature: Pending person taken into the workspace after approval  # ACC-FE-08 · Pending page (/pending)

  Scenario: Pending person returning to the browser window after approval is taken to the workspace  # ACC-AC-U-019 · ACC-FE-08 · ACC-BE-21 · Pending page (/pending)
    Given Priya Nair has the pending page open in a browser window
    And an administrator approves her account
    When she returns to that browser window
    Then she is taken to the workspace

Feature: Admin Users tab layout  # ACC-FE-09 · ACC-FE-10 · Admin page, Users tab (/admin)

  Scenario: Admin page opens on the Users tab  # ACC-AC-U-020 · ACC-FE-09 · Admin page, Users tab (/admin)
    Given Dana Reyes is signed in as an approved administrator
    When she opens the admin page
    Then the page title reads "Workspace oversight"
    And the tabs read "Users", "All comparisons", "AI activity", "Vendor access", and "Settings" in that order
    And the "Users" tab is marked as the current section

  Scenario: Membership heading and member count are shown  # ACC-AC-U-021 · ACC-FE-09 · Admin page, Users tab (/admin)
    Given the Users tab lists 4 members
    Then the section heading reads "Membership"
    And the description reads "Approve access and manage roles. AI attribution is fixed and read-only."
    And the count reads "4 members"

  Scenario: Member count uses the singular for one member  # ACC-AC-U-022 · ACC-FE-09 · Admin page, Users tab (/admin)
    Given the Users tab lists only Dana Reyes
    Then the count reads "1 member"

  Scenario: Member table has the expected columns  # ACC-AC-U-023 · ACC-FE-10 · Admin page, Users tab (/admin)
    Given the Users tab lists members
    Then the column headings read "Member", "Role", "Status", "AI email (read-only)", "Created", "Last login", and "Governance" in that order

  Scenario: Member row shows name, email, and the AI email  # ACC-AC-U-024 · ACC-FE-10 · ACC-FE-11 · Admin page, Users tab (/admin)
    Given Sam Okafor is a member whose active AI email is the AI service address
    Then his row shows the name "Sam Okafor" and the email "sam@example.com"
    And the AI email column shows the AI service address
    And the AI email column is read-only

  Scenario: Member with no AI email shows "Not assigned"  # ACC-AC-U-025 · ACC-FE-11 · Admin page, Users tab (/admin)
    Given Priya Nair has no active AI email
    Then her row shows "Not assigned" in the AI email column

  Scenario: Dates show day, month, year, and time  # ACC-AC-U-026 · ACC-FE-11 · Admin page, Users tab (/admin)
    Given Sam Okafor was created on 6 December 2026 at 09:30 and last signed in at 14:05 the same day
    Then his row shows "6 Dec 2026 · 09:30" under Created
    And his row shows "6 Dec 2026 · 14:05" under Last login

  Scenario: A missing last sign-in shows "Not recorded"  # ACC-AC-U-027 · ACC-FE-11 · Admin page, Users tab (/admin)
    Given Priya Nair has no recorded last sign-in time
    Then her row shows "Not recorded" under Last login

  Scenario: Role and status appear as labelled tags  # ACC-AC-U-028 · ACC-FE-10 · Admin page, Users tab (/admin)
    Given Dana Reyes has the role "admin" and the status "approved"
    And Priya Nair has the role "user" and the status "pending"
    Then Dana's row shows the role "admin" with the green tag style
    And Dana's row shows the status "approved" with the green tag style
    And Priya's row shows the role "user" with the blue tag style
    And Priya's row shows the status "pending" with the amber tag style

  Scenario: Footer note explains service accounts and self-protection  # ACC-AC-U-029 · ACC-FE-10 · Admin page, Users tab (/admin)
    Given the Users tab lists members
    Then the footer of the table reads "Service accounts are read-only and cannot sign in. Self-blocking and self-demotion are unavailable here."

Feature: Member row actions  # ACC-FE-12 · ACC-FE-13 · Admin page, Users tab (/admin)

  Scenario: Pending member row offers Approve, Block, and Make admin  # ACC-AC-U-030 · ACC-FE-12 · Admin page, Users tab (/admin)
    Given Priya Nair is a member with the role "user" and the status "pending"
    Then her row offers "Approve"
    And her row offers "Block"
    And her row offers "Make admin"
    And her row does not offer "Make user"

  Scenario: Approved administrator row offers Block and Make user but not Approve  # ACC-AC-U-031 · ACC-FE-12 · Admin page, Users tab (/admin)
    Given Dana Reyes is a different administrator with the status "approved"
    Then the row for Dana Reyes offers "Block" and "Make user"
    And it does not offer "Approve"
    And it does not offer "Make admin"

  Scenario: Blocked member row offers Approve and Make admin but not Block  # ACC-AC-U-032 · ACC-FE-12 · Admin page, Users tab (/admin)
    Given Lee Tan is a member with the role "user" and the status "blocked"
    Then his row offers "Approve" and "Make admin"
    And his row does not offer "Block"

  Scenario: Service account row shows Read-only and no buttons  # ACC-AC-U-033 · ACC-FE-12 · ACC-BR-07 · Admin page, Users tab (/admin)
    Given the AI service identity is listed as a member with the role "service"
    Then its row shows "Read-only" in the Governance column
    And its row shows no action buttons

  Scenario: Own row is marked "(you)" and cannot block or demote the signed-in administrator  # ACC-AC-U-034 · ACC-FE-13 · ACC-BR-05 · Admin page, Users tab (/admin)
    Given Dana Reyes is signed in as an approved administrator
    Then her own row shows "(you)" after her name
    And the "Block" button on her row cannot be selected
    And the "Make user" button on her row cannot be selected

  Scenario: Hovering over a disabled own-row button shows why  # ACC-AC-U-035 · ACC-FE-13 · ACC-BR-05 · Admin page, Users tab (/admin)
    Given Dana Reyes is signed in as an approved administrator
    When she hovers over the disabled "Block" button on her own row
    Then the tip reads "You cannot block your own account"

  Scenario: Hovering over a disabled "Make user" button on own row shows why  # ACC-AC-U-036 · ACC-FE-13 · ACC-BR-05 · Admin page, Users tab (/admin)
    Given Dana Reyes is signed in as an approved administrator
    When she hovers over the disabled "Make user" button on her own row
    Then the tip reads "You cannot demote your own account"

  Scenario: Keyboard user cannot tab to a disabled own-row button  # ACC-AC-U-037 · ACC-FE-13 · ACC-FE-20 · Admin page, Users tab (/admin)
    Given Dana Reyes is signed in and uses only the keyboard
    When she moves through the buttons of her own row
    Then the "Block" and "Make user" buttons are skipped in the keyboard order

Feature: Changes are saved and reported  # ACC-FE-14 · ACC-FE-15 · ACC-FE-16 · Admin page, Users tab (/admin)

  Scenario: Approving a pending member shows a success notice and updates the row  # ACC-AC-U-038 · ACC-FE-15 · ACC-FE-16 · Admin page, Users tab (/admin)
    Given Dana Reyes is viewing Priya Nair's pending row
    When Dana selects "Approve" on Priya's row
    Then a notice titled "Access approved" appears
    And the notice says "Priya Nair’s membership record has been updated."
    And Priya's row shows the status "approved"
    And the "Approve" button is no longer shown on Priya's row

  Scenario: Blocking a member shows a success notice  # ACC-AC-U-039 · ACC-FE-15 · ACC-FE-16 · Admin page, Users tab (/admin)
    Given Dana Reyes is viewing Sam Okafor's row
    When Dana selects "Block" on Sam's row
    Then a notice titled "Member blocked" appears
    And the notice says "Sam Okafor’s membership record has been updated."
    And Sam's row shows the status "blocked"

  Scenario: Granting admin shows "Administrator granted"  # ACC-AC-U-040 · ACC-FE-15 · Admin page, Users tab (/admin)
    Given Dana Reyes is viewing Sam Okafor's row
    When Dana selects "Make admin" on Sam's row
    Then a notice titled "Administrator granted" appears
    And Sam's row shows the role "admin"

  Scenario: Removing admin shows "Role updated"  # ACC-AC-U-041 · ACC-FE-15 · Admin page, Users tab (/admin)
    Given Dana Reyes is viewing another administrator's row
    When Dana selects "Make user" on that row
    Then a notice titled "Role updated" appears
    And that row shows the role "user"

  Scenario: Failed change shows a notice and leaves the row as it was  # ACC-AC-U-042 · ACC-FE-15 · Admin page, Users tab (/admin)
    Given Dana Reyes is viewing Priya Nair's pending row
    And the change cannot be saved
    When Dana selects "Approve" on Priya's row
    Then a notice titled "Could not update member" appears
    And the notice says "The change was not saved. Refresh and try again."
    And Priya's row still shows the status "pending"

  Scenario: Actions take effect immediately with no confirmation step  # ACC-AC-U-043 · ACC-FE-16 · Admin page, Users tab (/admin)
    Given Dana Reyes is viewing Sam Okafor's row
    When Dana selects "Block"
    Then no confirmation question is shown
    And the block is applied straight away

  Scenario: While one change is being saved, every row action is unavailable  # ACC-AC-U-044 · ACC-FE-14 · Admin page, Users tab (/admin)
    Given Dana Reyes has selected "Approve" on Priya Nair's row
    And the change is still being saved
    Then the action buttons on every member row cannot be selected

Feature: Member list loading, error, and empty states  # ACC-FE-17 · Admin page, Users tab (/admin)

  Scenario: Member list shows five grey placeholder rows while loading  # ACC-AC-U-045 · ACC-FE-17 · Admin page, Users tab (/admin)
    Given the member list is still loading
    Then five grey placeholder rows are shown

  Scenario: Member list failure shows a retry option  # ACC-AC-U-046 · ACC-FE-17 · Admin page, Users tab (/admin)
    Given the member list cannot be loaded
    Then the heading reads "Member list unavailable"
    And the detail reads "We couldn't load membership records. Your permissions have not changed."
    And a "Try again" button is shown

  Scenario: Empty member list says that accounts appear after sign-in  # ACC-AC-U-047 · ACC-FE-17 · Admin page, Users tab (/admin)
    Given there are no member accounts
    Then the heading reads "No members yet"
    And the detail reads "Workspace accounts will appear here after a user signs in."

Feature: Admin section navigation  # ACC-FE-20 · Admin page (/admin)

  Scenario: Admin sections are grouped and the current section is marked  # ACC-AC-U-048 · ACC-FE-20 · Admin page (/admin)
    Given Dana Reyes is on the Users tab
    Then the section navigation is labelled "Admin sections"
    And the "Users" section is marked as the current page
    And the other sections are not marked as current

Feature: Responsive access pages and member table  # ACC-FE-18 · Access pages and Admin page

  Scenario: Pending page stacks on a phone-width screen with the key text readable  # ACC-AC-U-049 · ACC-FE-18 · Pending page (/pending)
    Given Priya Nair opens the pending page on a phone-width screen
    Then the explanation and the side panel appear one above the other
    And the "Sign out" button is visible without scrolling sideways
    And no text is cut off

  Scenario: Admin header hides the Administrator badge and name on a phone-width screen  # ACC-AC-U-050 · ACC-FE-18 · Admin page (/admin)
    Given Dana Reyes opens the admin page on a phone-width screen
    Then the "Administrator" badge is not shown
    And her name and email block in the header is not shown

  Scenario: Member table scrolls sideways inside its own box on a phone  # ACC-AC-U-051 · ACC-FE-18 · Admin page, Users tab (/admin)
    Given Dana Reyes opens the Users tab on a phone-width screen
    When she scrolls the member table sideways
    Then the table scrolls inside its own box
    And the rest of the page does not scroll sideways

  Scenario: Admin section tabs scroll sideways on a phone  # ACC-AC-U-052 · ACC-FE-18 · Admin page (/admin)
    Given Dana Reyes opens the admin page on a phone-width screen
    Then all five section tabs can be reached by scrolling sideways

Feature: Admin link in the workspace  # ACC-FE-19 · Workspace (/)

  Scenario: Workspace shows an Admin link only to administrators  # ACC-AC-U-053 · ACC-FE-19 · Workspace (/)
    Given Sam Okafor is signed in with the role "user" and the status "approved"
    When he opens the workspace
    Then no "Admin" link is shown in the header

  Scenario: Workspace shows an Admin link to an approved administrator  # ACC-AC-U-054 · ACC-FE-19 · Workspace (/)
    Given Dana Reyes is signed in as an approved administrator
    When she opens the workspace
    Then the "Admin" link is shown in the header

Feature: Keyboard and accessibility for member actions  # ACC-FE-12 · ACC-FE-20 · Admin page, Users tab (/admin)

  Scenario: Keyboard user can reach and use a member action button  # ACC-AC-U-055 · ACC-FE-12 · ACC-FE-20 · Admin page, Users tab (/admin)
    Given Dana Reyes is on the Users tab and uses only the keyboard
    When she moves to the "Approve" button on Priya Nair's row
    Then the button can be reached
    And pressing Enter or Space on it approves Priya
```

## Traceability

| Requirement | Screen | UI AC |
|---|---|---|
| ACC-FE-01 | Pending page (/pending) | ACC-AC-U-001 |
| ACC-FE-02 | Blocked page (/blocked) | ACC-AC-U-004 |
| ACC-FE-03 | Pending page, Blocked page | ACC-AC-U-002, ACC-AC-U-005 |
| ACC-FE-04 | Pending page, Blocked page | ACC-AC-U-003, ACC-AC-U-006, ACC-AC-U-007, ACC-AC-U-008, ACC-AC-U-047 |
| ACC-FE-05 | Pending, Blocked, Admin, Workspace | ACC-AC-U-009 to ACC-AC-U-015 |
| ACC-FE-06 | Access gate | ACC-AC-U-016 |
| ACC-FE-07 | Access gate | ACC-AC-U-017, ACC-AC-U-018 |
| ACC-FE-08 | Pending page | ACC-AC-U-019 |
| ACC-FE-09 | Admin page, Users tab | ACC-AC-U-020, ACC-AC-U-021, ACC-AC-U-022 |
| ACC-FE-10 | Admin page, Users tab | ACC-AC-U-023, ACC-AC-U-024, ACC-AC-U-028, ACC-AC-U-029 |
| ACC-FE-11 | Admin page, Users tab | ACC-AC-U-024, ACC-AC-U-025, ACC-AC-U-026, ACC-AC-U-027 |
| ACC-FE-12 | Admin page, Users tab | ACC-AC-U-030, ACC-AC-U-031, ACC-AC-U-032, ACC-AC-U-033, ACC-AC-U-055 |
| ACC-FE-13 | Admin page, Users tab | ACC-AC-U-034, ACC-AC-U-035, ACC-AC-U-036, ACC-AC-U-037 |
| ACC-FE-14 | Admin page, Users tab | ACC-AC-U-044 |
| ACC-FE-15 | Admin page, Users tab | ACC-AC-U-038, ACC-AC-U-039, ACC-AC-U-040, ACC-AC-U-041, ACC-AC-U-042 |
| ACC-FE-16 | Admin page, Users tab | ACC-AC-U-038, ACC-AC-U-043 |
| ACC-FE-17 | Admin page, Users tab | ACC-AC-U-045, ACC-AC-U-046, ACC-AC-U-047 |
| ACC-FE-18 | Pending page, Admin page | ACC-AC-U-049, ACC-AC-U-050, ACC-AC-U-051, ACC-AC-U-052 |
| ACC-FE-19 | Workspace | ACC-AC-U-053, ACC-AC-U-054 |
| ACC-FE-20 | Admin page | ACC-AC-U-037, ACC-AC-U-048, ACC-AC-U-055 |

### Gaps

- Every frontend requirement has at least one UI AC.
- Notices for the success and failure of changes are tested for wording and visibility only. Whether they are announced to assistive technology is an open question (requirements-frontend Q-07) and is not tested.
- The reason for disabled own-row buttons is tested only as a hover tip. Keyboard and screen reader access to that reason is open (requirements-frontend Q-05).
- Focus styling for the sign-out button and member action buttons is open (requirements-frontend Q-06); ACC-AC-U-047 and ACC-AC-U-055 test reachability and activation only.
- Admin sections other than Users, the comparison detail, and the settings tab are out of scope.
