# Settings (frontend) – Test Cases (as built)

## Test plan summary

**Scope.** The UI acceptance criteria SET-AC-U-001 to SET-AC-U-046 in `acceptance-criteria-frontend.md`, covering the admin Settings tab (SET-SCR-01) and the analysis page competitor picker and workspace panels (SET-SCR-02). Requirements are in `requirements-frontend.md`. Functional and back-end cases are not part of this plan.

**Test types.** All cases are UI cases (`ui`). Each case checks what the person sees, the state of a control, or a message.

**Environment.** A local or staging build with the test accounts below. Do not run against production: the cases change the saved settings. Phone width is 375 pixels and desktop width is 1280 pixels (SET-A-10).

**Test data approach.** Accounts: ada@example.com (administrator) and sam@example.com (approved user). Passwords come from the environment variables `TEST_ADMIN_PASSWORD` and `TEST_USER_PASSWORD`; no password value is written in this plan. The saved maximum is 5 and the saved default is 2 unless a case says otherwise. After any case that changes the settings, restore the saved maximum 5 and default 2 before the next case.

**Priority.** High: the main path of a Must requirement, or a validation or blocking rule. Medium: boundary values, responsive checks, and other states.

**Blocked cases.** A case listed as blocked by an open question (SET-Q-xx) can be run, but its expected result is uncertain until the question is answered. The open questions are listed below.

**Counts.** 55 test cases in total, all of type ui.

## Test cases

### SET-TC-U-001-01 – Settings tab shows heading, competitor count card, fields, help text and Save settings

| Field | Value |
|---|---|
| AC | SET-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-01 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The heading "Comparison settings" is shown.
- The text "Control how many alternatives are included in each new market comparison." is shown.
- A "Competitor count" card shows a "Maximum competitors" field and a "Default competitors" field.
- The "Maximum competitors" field shows the help text "Choose a value from 1 to 10."
- The "Default competitors" field shows the help text "Must not exceed the maximum."
- A "Save settings" button is shown.

### SET-TC-U-002-01 – Read-only limits panel lists daily limit, AI provider, AI service email and the note

| Field | Value |
|---|---|
| AC | SET-AC-U-002 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-02 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The configured daily allowance is 10. An AI provider and an AI service email are configured. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| daily_limit | 10 |
| ai_provider | name of the active AI provider as configured |
| ai_service_email | AI service address as configured (not fixed by the criteria) |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- A "Read-only limits" panel is shown.
- The panel lists "Daily limit" with the value 10.
- The panel lists "AI provider" with the name of the active provider.
- The panel lists "AI service email" with the service address.
- The panel shows the text "Daily limits and service attribution are managed by the workspace configuration and cannot be changed here."

### SET-TC-U-003-01 – Both fields show the saved values when the Settings tab loads

| Field | Value |
|---|---|
| AC | SET-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| saved_maximum | 5 |
| saved_default | 2 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The "Maximum competitors" field shows 5.
- The "Default competitors" field shows 2.

### SET-TC-U-004-01 – Save settings is disabled when no value has been changed

| Field | Value |
|---|---|
| AC | SET-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-05 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Do not change either field.

**Expected result**

- The "Save settings" button is disabled.

### SET-TC-U-004-02 – Save settings becomes enabled when the maximum is changed to 6

| Field | Value |
|---|---|
| AC | SET-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-05 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| new_maximum | 6 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 6.

**Expected result**

- The "Save settings" button is enabled.

### SET-TC-U-005-01 – Default above the maximum shows the alert, marks the default invalid and blocks saving

| Field | Value |
|---|---|
| AC | SET-AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-04, SET-FE-05, SET-BR-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 3 |
| default | 4 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 3.
5. Replace the value in the "Default competitors" field with 4.

**Expected result**

- The message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." appears on the Settings tab.
- The "Default competitors" field is marked as invalid.
- The "Save settings" button is disabled.

### SET-TC-U-006-01 – Maximum of 11 shows the alert and blocks saving

| Field | Value |
|---|---|
| AC | SET-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-04, SET-FE-05, SET-BR-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 11 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 11.

**Expected result**

- The message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." appears.
- The "Save settings" button is disabled.

### SET-TC-U-006-02 – Empty maximum shows the same alert and blocks saving

| Field | Value |
|---|---|
| AC | SET-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-04, SET-FE-05, SET-BR-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | (empty) |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Clear the "Maximum competitors" field.

**Expected result**

- The message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." appears.
- The "Save settings" button is disabled.

### SET-TC-U-006-03 – Maximum of 10 (upper limit of the range) is accepted without an alert

| Field | Value |
|---|---|
| AC | SET-AC-U-006 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-04, SET-FE-05, SET-BR-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 10 |
| default | 2 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 10.

**Expected result**

- The message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." does not appear.
- The "Save settings" button is enabled.

### SET-TC-U-006-04 – Maximum of 0 (below the range) shows the same alert and blocks saving

| Field | Value |
|---|---|
| AC | SET-AC-U-006 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-04, SET-FE-05, SET-BR-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 0 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 0.

**Expected result**

- The message "Use whole numbers from 1 to 10, and keep the default at or below the maximum." appears.
- The "Save settings" button is disabled.

### SET-TC-U-007-01 – Successful save shows the Settings saved notice and the new values

| Field | Value |
|---|---|
| AC | SET-AC-U-007 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-06, SET-FE-05 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 7 |
| default | 3 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 7.
5. Replace the value in the "Default competitors" field with 3.
6. Select "Save settings".

**Expected result**

- A notice appears with the title "Settings saved".
- The notice says "The competitor maximum and default have been updated."
- The "Maximum competitors" field shows 7.
- The "Default competitors" field shows 3.
- The "Save settings" button is disabled again.

### SET-TC-U-008-01 – Failed save shows the Settings were not saved notice and keeps the typed values

| Field | Value |
|---|---|
| AC | SET-AC-U-008 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-07 |
| Blocked by | SET-Q-09 |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The Settings tab has loaded. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 7 |
| default | 3 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 7.
5. Replace the value in the "Default competitors" field with 3.
6. Turn off the connection (set the browser to offline) before the next step.
7. Select "Save settings".

**Expected result**

- A notice appears with the title "Settings were not saved".
- The notice says "Check your connection and try again."
- The "Maximum competitors" field still shows 7.
- The "Default competitors" field still shows 3.

### SET-TC-U-009-01 – Both fields are disabled and Save settings shows progress while a save is in progress

| Field | Value |
|---|---|
| AC | SET-AC-U-009 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-09, SET-FE-05 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The save request is slowed so that it has not finished when the screen is checked. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 7 |
| default | 3 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 7.
5. Replace the value in the "Default competitors" field with 3.
6. Select "Save settings".
7. While the save is still in progress, look at both fields and the "Save settings" button.

**Expected result**

- The "Maximum competitors" field is disabled.
- The "Default competitors" field is disabled.
- The "Save settings" button shows a progress indicator.
- The "Save settings" button is disabled.

### SET-TC-U-010-01 – Placeholder shapes show in the card while the settings load

| Field | Value |
|---|---|
| AC | SET-AC-U-010 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-08 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The settings fetch is slowed so that it has not finished. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab while the settings are still loading.

**Expected result**

- Placeholder shapes are shown in the card.
- No "Maximum competitors" field is shown.
- No "Default competitors" field is shown.

### SET-TC-U-011-01 – Settings unavailable error card with a retry control when the settings cannot be loaded

| Field | Value |
|---|---|
| AC | SET-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-08 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The settings cannot be fetched (the settings request fails). |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The title "Settings unavailable" is shown.
- The text "Workspace settings could not be loaded. Your current configuration has not changed." is shown.
- A retry control is shown in the card.

### SET-TC-U-011-02 – Retry control loads the settings and shows the saved values

| Field | Value |
|---|---|
| AC | SET-AC-U-011 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-08 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The first settings request fails and the next request succeeds. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Select the retry control in the card.

**Expected result**

- The "Maximum competitors" field is shown with 5.
- The "Default competitors" field is shown with 2.

### SET-TC-U-012-01 – Line under the save button names the last updater and the time of the save

| Field | Value |
|---|---|
| AC | SET-AC-U-012 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-01 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. Ada saved the settings on 1 December 2026. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| save_date | 1 December 2026 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The line under the "Save settings" button reads "Last updated by ada@example.com".
- The line is followed by the date of the save, 1 December 2026, and the time of the save.

### SET-TC-U-013-01 – Line under the save button says no attribution is recorded when no administrator has changed the settings

| Field | Value |
|---|---|
| AC | SET-AC-U-013 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-01 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The settings have never been changed by an administrator. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The line under the "Save settings" button reads "No update attribution recorded".

### SET-TC-U-014-01 – Background refresh does not overwrite a value being typed

| Field | Value |
|---|---|
| AC | SET-AC-U-014 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-03 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 6 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 6.
5. Cause the settings to refresh in the background while the field still holds 6 (the test harness triggers a refetch of the settings data).

**Expected result**

- The "Maximum competitors" field still shows 6.

### SET-TC-U-015-01 – Settings tab stacks into one column at phone width

| Field | Value |
|---|---|
| AC | SET-AC-U-015 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-22 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The screen is 375 pixels wide (phone). |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| width_px | 375 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The "Competitor count" card and the "Read-only limits" panel appear one above the other.
- The "Save settings" button is visible without scrolling sideways.

### SET-TC-U-016-01 – Settings tab shows the card and the read-only panel side by side at desktop width

| Field | Value |
|---|---|
| AC | SET-AC-U-016 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-22 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The screen is 1280 pixels wide (desktop). |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| width_px | 1280 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.

**Expected result**

- The "Competitor count" card and the "Read-only limits" panel appear side by side.

### SET-TC-U-017-01 – Keyboard user reaches both fields and Save settings in order and can start a save with Enter

| Field | Value |
|---|---|
| AC | SET-AC-U-017 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-21, SET-FE-05 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The Maximum competitors field holds 6 and the Default competitors field holds 2, so Save settings is enabled. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 6 |
| default | 2 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Place keyboard focus on the page heading area (for example by clicking the heading text), without changing any field.
5. Press Tab.
6. Press Tab again.
7. Press Tab again.
8. Press Enter on the "Save settings" button.

**Expected result**

- After the first Tab, focus is on the "Maximum competitors" field.
- After the second Tab, focus is on the "Default competitors" field.
- After the third Tab, focus is on the "Save settings" button.
- After Enter, the save starts (both fields are disabled and the button shows a progress indicator).

### SET-TC-U-018-01 – Each field has a visible label and its help text is read out with it

| Field | Value |
|---|---|
| AC | SET-AC-U-018 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-21 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Check the label and the help text of each field with a screen reader or in the accessibility tree.

**Expected result**

- The "Maximum competitors" field has a visible label.
- The help text "Choose a value from 1 to 10." is read out with the "Maximum competitors" field.
- The "Default competitors" field has a visible label.
- The help text "Must not exceed the maximum." is read out with the "Default competitors" field.

### SET-TC-U-019-01 – Invalid default is announced as invalid and the alert is read out with the field

| Field | Value |
|---|---|
| AC | SET-AC-U-019 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-04 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 3 |
| default | 4 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Replace the value in the "Maximum competitors" field with 3.
5. Replace the value in the "Default competitors" field with 4.
6. Check the "Default competitors" field and the alert with a screen reader or in the accessibility tree.

**Expected result**

- The "Default competitors" field is announced as invalid.
- The alert "Use whole numbers from 1 to 10, and keep the default at or below the maximum." is read out with the "Default competitors" field.

### SET-TC-U-020-01 – A visible focus ring surrounds whichever field or button has keyboard focus

| Field | Value |
|---|---|
| AC | SET-AC-U-020 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-21 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The saved maximum competitors is 5 and the saved default competitors is 2. The Maximum competitors field holds 6, so Save settings is enabled. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |
| maximum | 6 |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the admin workspace.
3. Select the Settings tab.
4. Place keyboard focus on the page heading area, without changing any field.
5. Press Tab until focus is on the "Maximum competitors" field, then check the focus.
6. Press Tab until focus is on the "Default competitors" field, then check the focus.
7. Press Tab until focus is on the "Save settings" button, then check the focus.

**Expected result**

- A visible focus ring surrounds the "Maximum competitors" field when it has focus.
- A visible focus ring surrounds the "Default competitors" field when it has focus.
- A visible focus ring surrounds the "Save settings" button when it has focus.

### SET-TC-U-021-01 – Non-administrator does not see the Settings tab or the Save settings button

| Field | Value |
|---|---|
| AC | SET-AC-U-021 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-01 |
| Requirement | SET-FE-20, SET-BE-10 |
| Blocked by | None |
| Preconditions | The approved, non-administrator account sam@example.com exists. Sam is signed out. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Try to reach the admin workspace.

**Expected result**

- No "Settings" tab is shown to sam@example.com.
- No "Save settings" button is shown.

### SET-TC-U-022-01 – Picker shows the label, the Competitors field with its value, the controls and the range help

| Field | Value |
|---|---|
| AC | SET-AC-U-022 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-10, SET-FE-13 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- A group labelled "Choose competitor count" is shown.
- The group has a field labelled "Competitors" showing 2.
- The group has a "Decrease competitors" control and an "Increase competitors" control.
- The help text under the field reads "Choose from 1 to 5."

### SET-TC-U-023-01 – Count starts at the stored default

| Field | Value |
|---|---|
| AC | SET-AC-U-023 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-13, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The stored default is 3 and the stored maximum is 5. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| stored_default | 3 |
| stored_maximum | 5 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The "Competitors" field shows 3.

### SET-TC-U-024-01 – Increase control is disabled when the count reaches the maximum

| Field | Value |
|---|---|
| AC | SET-AC-U-024 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-10, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The stored maximum is 5 and the stored default is 4, so the count starts at 4. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| stored_default | 4 |
| stored_maximum | 5 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Select "Increase competitors".

**Expected result**

- The "Competitors" field shows 5.
- The "Increase competitors" control is disabled.

### SET-TC-U-025-01 – Decrease control is disabled when the count reaches one

| Field | Value |
|---|---|
| AC | SET-AC-U-025 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count starts at 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Select "Decrease competitors".

**Expected result**

- The "Competitors" field shows 1.
- The "Decrease competitors" control is disabled.

### SET-TC-U-026-01 – A typed number within the range is applied

| Field | Value |
|---|---|
| AC | SET-AC-U-026 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| typed_value | 4 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Type 4 into the "Competitors" field.

**Expected result**

- The "Competitors" field shows 4.

### SET-TC-U-026-02 – A typed number equal to the maximum (5) is applied

| Field | Value |
|---|---|
| AC | SET-AC-U-026 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| typed_value | 5 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Type 5 into the "Competitors" field.

**Expected result**

- The "Competitors" field shows 5.

### SET-TC-U-027-01 – A typed number above the maximum (9) is not applied

| Field | Value |
|---|---|
| AC | SET-AC-U-027 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| typed_value | 9 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Type 9 into the "Competitors" field.

**Expected result**

- The "Competitors" field still shows 2.

### SET-TC-U-027-02 – A typed number one above the maximum (6) is not applied

| Field | Value |
|---|---|
| AC | SET-AC-U-027 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| typed_value | 6 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Type 6 into the "Competitors" field.

**Expected result**

- The "Competitors" field still shows 2.

### SET-TC-U-028-01 – Clearing the Competitors field returns it to the last applied count

| Field | Value |
|---|---|
| AC | SET-AC-U-028 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Clear the "Competitors" field.

**Expected result**

- The "Competitors" field shows 2 again.

### SET-TC-U-028-02 – A typed zero is not applied

| Field | Value |
|---|---|
| AC | SET-AC-U-028 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-11, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| typed_value | 0 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Type 0 into the "Competitors" field.

**Expected result**

- The "Competitors" field still shows 2.

### SET-TC-U-029-01 – When the maximum is one, both controls are disabled and the count shows one

| Field | Value |
|---|---|
| AC | SET-AC-U-029 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-12, SET-BR-04 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The stored maximum is 1 and the stored default is 1 (the default cannot exceed the maximum). |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| stored_maximum | 1 |
| stored_default | 1 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The "Competitors" field shows 1.
- The "Decrease competitors" control is disabled.
- The "Increase competitors" control is disabled.

### SET-TC-U-030-01 – Picker and its input are locked while an analysis is being started

| Field | Value |
|---|---|
| AC | SET-AC-U-030 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-10 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The analysis creation request is slowed so that the analysis is still being created when the picker is checked. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| website | https://example.com |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Enter "https://example.com" in the website field.
4. Press "Analyze market".
5. While the analysis is still being created, look at the picker and the analysis button.

**Expected result**

- The "Competitors" field is disabled.
- The "Decrease competitors" and "Increase competitors" controls are disabled.
- The analysis button reads "Starting analysis…"

### SET-TC-U-031-01 – Analysis starts with the count chosen in the picker and shows the Analysis started notice

| Field | Value |
|---|---|
| AC | SET-AC-U-031 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-13, SET-FE-06 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The count starts at 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| website | https://example.com |
| chosen_count | 3 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Select "Increase competitors" once, so the count is 3.
4. Enter "https://example.com" in the website field.
5. Press "Analyze market".

**Expected result**

- A notice appears with the title "Analysis started".
- The notice says "We’re gathering evidence for your comparison."

### SET-TC-U-032-01 – Headline states the stored maximum number of similar tools

| Field | Value |
|---|---|
| AC | SET-AC-U-032 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-14 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The headline line reads "We’ll find up to 5 similar tools…"

### SET-TC-U-033-01 – Workspace settings panel shows maximum, remaining allowance, AI service email and the note

| Field | Value |
|---|---|
| AC | SET-AC-U-033 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-15 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The stored maximum is 5. Sam has used 2 of 10 analyses today, so 8 remain. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| stored_maximum | 5 |
| used_today | 2 |
| daily_limit | 10 |
| ai_service_email | AI service address as configured (not fixed by the criteria) |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The "Workspace settings" panel shows "Maximum competitors" with 5.
- The panel shows "Available today" with 8.
- The panel shows "AI service attribution" with the AI service email.
- The panel shows the note "Comparisons summarize publicly available product information, not private customer data."
- The panel does not show a default count.

### SET-TC-U-034-01 – Administrator sees the allowance as Unlimited and the exemption line

| Field | Value |
|---|---|
| AC | SET-AC-U-034 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-15, SET-FE-16, SET-BR-07 |
| Blocked by | None |
| Preconditions | The administrator account ada@example.com exists. Ada is signed out. The stored maximum is 5. |

**Test data**

| Field | Value |
|---|---|
| admin_email | ada@example.com |
| admin_password | env:TEST_ADMIN_PASSWORD |

**Steps**

1. Sign in as ada@example.com with the admin password from the test data.
2. Open the analysis page.

**Expected result**

- The "Workspace settings" panel shows "Available today" with "Unlimited".
- The daily research panel says "Administrator accounts are exempt from the daily limit."

### SET-TC-U-035-01 – Daily research panel shows usage against the allowance

| Field | Value |
|---|---|
| AC | SET-AC-U-035 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-16 |
| Blocked by | None |
| Preconditions | Sam is an approved user. Sam has used 3 of 10 analyses today. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| used_today | 3 |
| daily_limit | 10 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The daily research panel reads "3 of 10 analyses used today".
- The daily research panel reads "7 comparisons remaining today".
- A progress bar shows 3 of 10 used.

### SET-TC-U-036-01 – Remaining count uses the singular word when one remains

| Field | Value |
|---|---|
| AC | SET-AC-U-036 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-16, SET-BR-07 |
| Blocked by | None |
| Preconditions | Sam is an approved user. Sam has used 9 of 10 analyses today. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| used_today | 9 |
| daily_limit | 10 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The daily research panel reads "9 of 10 analyses used today".
- The daily research panel reads "1 comparison remaining today".

### SET-TC-U-037-01 – Analysis button is disabled with a notice when no allowance is left

| Field | Value |
|---|---|
| AC | SET-AC-U-037 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-17, SET-BR-07 |
| Blocked by | None |
| Preconditions | Sam is an approved user. Sam has used 10 of 10 analyses today. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| used_today | 10 |
| daily_limit | 10 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The "Analyze market" button is disabled.
- The text "Daily comparison limit reached." appears near the button.
- The daily research panel reads "0 comparisons remaining today".

### SET-TC-U-038-01 – Workspace unavailable message with a Retry button when settings cannot load

| Field | Value |
|---|---|
| AC | SET-AC-U-038 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-18 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The settings cannot be fetched (the settings request fails). |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The title "Workspace unavailable" is shown.
- The text "We could not load your workspace settings. Try again shortly." is shown.
- A "Retry" button is shown.

### SET-TC-U-038-02 – Retry button loads the settings and shows the analysis form

| Field | Value |
|---|---|
| AC | SET-AC-U-038 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-18 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The first settings request fails and the next request succeeds. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Press "Retry".

**Expected result**

- The analysis form is shown, including the "Competitors" picker and the "Analyze market" button.

### SET-TC-U-039-01 – Placeholder shapes show in place of the analysis form while settings load

| Field | Value |
|---|---|
| AC | SET-AC-U-039 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-18 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The settings fetch is slowed so that it has not finished. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page while the settings are still loading.

**Expected result**

- Placeholder shapes are shown in place of the analysis form.

### SET-TC-U-040-01 – Recent analysis shows the number of competitors recorded for it

| Field | Value |
|---|---|
| AC | SET-AC-U-040 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-19, SET-BE-06 |
| Blocked by | None |
| Preconditions | Sam is an approved user. Sam has a recent analysis recorded with 5 competitors. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| recorded_count | 5 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Look at the recent list.

**Expected result**

- That analysis in the recent list shows "5 competitors".

### SET-TC-U-041-01 – Recent analysis with no recorded count shows a dash

| Field | Value |
|---|---|
| AC | SET-AC-U-041 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-19 |
| Blocked by | None |
| Preconditions | Sam is an approved user. Sam has a recent analysis with no recorded competitor count. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Look at the recent list.

**Expected result**

- That analysis in the recent list shows "— competitors".

### SET-TC-U-042-01 – Refused count shows the reason under the website field and a notice, and starts no analysis

| Field | Value |
|---|---|
| AC | SET-AC-U-042 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-13 |
| Blocked by | SET-Q-10 |
| Preconditions | Sam opened the analysis page when the stored maximum was 5, and the count is 4. Ada has then lowered the Maximum competitors to 3 (default 2) and saved. Sam has not reloaded the page. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| website | https://example.com |
| count_at_submit | 4 |
| maximum_now | 3 |

**Steps**

1. With the analysis page still open and the count at 4, enter "https://example.com" in the website field.
2. Press "Analyze market".

**Expected result**

- The message "Choose between 1 and 3 competitors." appears under the website field.
- A notice appears with the title "Analysis could not start" and the same message.
- No new analysis appears in the recent list.

### SET-TC-U-043-01 – Analysis page stacks the workspace panel below the form at phone width

| Field | Value |
|---|---|
| AC | SET-AC-U-043 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-22 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The screen is 375 pixels wide (phone). |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| width_px | 375 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The analysis form is shown first.
- The "Workspace settings" panel appears below the form.
- The "Decrease competitors" and "Increase competitors" controls are at least 44 pixels square.

### SET-TC-U-044-01 – Analysis form and workspace panel appear side by side at desktop width

| Field | Value |
|---|---|
| AC | SET-AC-U-044 |
| Type | UI |
| Priority | Medium |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-22 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. The screen is 1280 pixels wide (desktop). |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |
| width_px | 1280 |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.

**Expected result**

- The analysis form and the "Workspace settings" panel appear side by side.

### SET-TC-U-045-01 – Keyboard user moves through the picker controls in order with a visible focus ring

| Field | Value |
|---|---|
| AC | SET-AC-U-045 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-21 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. Keyboard focus is on the page heading area. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Press Tab until focus is on the "Decrease competitors" control.
4. Press Tab again.
5. Press Tab again.

**Expected result**

- Focus is on the "Decrease competitors" control, and a visible focus ring surrounds it.
- After the next Tab, focus is on the "Competitors" field.
- After the next Tab, focus is on the "Increase competitors" control, and a visible focus ring surrounds it.

### SET-TC-U-046-01 – Picker controls have accessible names and the field help text is linked to the field

| Field | Value |
|---|---|
| AC | SET-AC-U-046 |
| Type | UI |
| Priority | High |
| Screen | SET-SCR-02 |
| Requirement | SET-FE-21 |
| Blocked by | None |
| Preconditions | Sam is an approved user. The saved maximum is 5 and the saved default is 2. |

**Test data**

| Field | Value |
|---|---|
| user_email | sam@example.com |
| user_password | env:TEST_USER_PASSWORD |

**Steps**

1. Sign in as sam@example.com with the user password from the test data.
2. Open the analysis page.
3. Check the "Competitors" field, its help text and the two controls with a screen reader or in the accessibility tree.

**Expected result**

- The "Competitors" field has a visible label.
- The help text "Choose from 1 to 5." is read out with the "Competitors" field.
- The decrease control is announced as "Decrease competitors".
- The increase control is announced as "Increase competitors".

## Open questions

From `requirements-frontend.md`, section 8:

- **SET-Q-09**: Is the generic "Settings were not saved" message on the admin screen intended, given that the server's specific message is not shown? Blocks: SET-TC-U-008-01.
- **SET-Q-10**: Is the inline placement of a refused count under the website field (not beside the picker) intended? Blocks: SET-TC-U-042-01.
- **SET-Q-11**: Is it intended that a non-default count chosen in the picker returns to the stored default after a reload? Blocks: none.

Test design notes (not requirement questions; no test case is blocked by them):

- SET-Q-11 is not blocking any test case: no UI AC in this set reloads the analysis page after a count is chosen, so it is not tested here.
- SET-AC-U-017 and SET-TC-U-017-01: the AC does not say where Tab starts, and Save settings is disabled until a valid change is made (SET-AC-U-004). The case therefore starts with a valid change and a focus point before the first field.
- SET-AC-U-028: the AC does not say whether a cleared Competitors field is restored at once or when focus leaves it. The case checks the value shown after the clear step, as written in the AC.
- SET-AC-U-011 and SET-TC-U-011-02: the label of the retry control in the admin card is not given in the AC or requirements (SET-FE-08 says only "a retry control"). Steps refer to it by its position in the card.
- SET-AC-U-033: the AI service email value is configuration and is not fixed by the AC (see the gap noted in the AC file). The case checks that an address is shown, not its text.
- SET-AC-U-002: the AI provider name is configuration and is not fixed by the AC. The case checks that a provider name is shown.
- SET-AC-U-014: a background refresh is hard to trigger from the screen, so the case uses a test harness refetch. The expected result is the AC's.
- SET-AC-U-042: the case needs a second session (Ada) to lower the maximum; the AC does not specify how this is done.
- SET-FE-17 (second sentence, a notice "Daily limit reached" when submit runs anyway): the button is disabled in this state, so a user cannot trigger it through the screen. No test case covers it; it is not an AC scenario.
- The count sent with a new analysis (SET-FE-13) is not visible on the screen after submit. The UI ACs do not check it, so these cases do not verify it; the backend ACs cover the saved count.
- No mockups folder exists for this built area. Labels, messages and states are taken from the UI ACs and the frontend requirements.

## Coverage

### AC to test cases

| AC | Screen | Test cases |
|---|---|---|
| SET-AC-U-001 | SET-SCR-01 | SET-TC-U-001-01 |
| SET-AC-U-002 | SET-SCR-01 | SET-TC-U-002-01 |
| SET-AC-U-003 | SET-SCR-01 | SET-TC-U-003-01 |
| SET-AC-U-004 | SET-SCR-01 | SET-TC-U-004-01, SET-TC-U-004-02 |
| SET-AC-U-005 | SET-SCR-01 | SET-TC-U-005-01 |
| SET-AC-U-006 | SET-SCR-01 | SET-TC-U-006-01, SET-TC-U-006-02, SET-TC-U-006-03, SET-TC-U-006-04 |
| SET-AC-U-007 | SET-SCR-01 | SET-TC-U-007-01 |
| SET-AC-U-008 | SET-SCR-01 | SET-TC-U-008-01 |
| SET-AC-U-009 | SET-SCR-01 | SET-TC-U-009-01 |
| SET-AC-U-010 | SET-SCR-01 | SET-TC-U-010-01 |
| SET-AC-U-011 | SET-SCR-01 | SET-TC-U-011-01, SET-TC-U-011-02 |
| SET-AC-U-012 | SET-SCR-01 | SET-TC-U-012-01 |
| SET-AC-U-013 | SET-SCR-01 | SET-TC-U-013-01 |
| SET-AC-U-014 | SET-SCR-01 | SET-TC-U-014-01 |
| SET-AC-U-015 | SET-SCR-01 | SET-TC-U-015-01 |
| SET-AC-U-016 | SET-SCR-01 | SET-TC-U-016-01 |
| SET-AC-U-017 | SET-SCR-01 | SET-TC-U-017-01 |
| SET-AC-U-018 | SET-SCR-01 | SET-TC-U-018-01 |
| SET-AC-U-019 | SET-SCR-01 | SET-TC-U-019-01 |
| SET-AC-U-020 | SET-SCR-01 | SET-TC-U-020-01 |
| SET-AC-U-021 | SET-SCR-01 | SET-TC-U-021-01 |
| SET-AC-U-022 | SET-SCR-02 | SET-TC-U-022-01 |
| SET-AC-U-023 | SET-SCR-02 | SET-TC-U-023-01 |
| SET-AC-U-024 | SET-SCR-02 | SET-TC-U-024-01 |
| SET-AC-U-025 | SET-SCR-02 | SET-TC-U-025-01 |
| SET-AC-U-026 | SET-SCR-02 | SET-TC-U-026-01, SET-TC-U-026-02 |
| SET-AC-U-027 | SET-SCR-02 | SET-TC-U-027-01, SET-TC-U-027-02 |
| SET-AC-U-028 | SET-SCR-02 | SET-TC-U-028-01, SET-TC-U-028-02 |
| SET-AC-U-029 | SET-SCR-02 | SET-TC-U-029-01 |
| SET-AC-U-030 | SET-SCR-02 | SET-TC-U-030-01 |
| SET-AC-U-031 | SET-SCR-02 | SET-TC-U-031-01 |
| SET-AC-U-032 | SET-SCR-02 | SET-TC-U-032-01 |
| SET-AC-U-033 | SET-SCR-02 | SET-TC-U-033-01 |
| SET-AC-U-034 | SET-SCR-02 | SET-TC-U-034-01 |
| SET-AC-U-035 | SET-SCR-02 | SET-TC-U-035-01 |
| SET-AC-U-036 | SET-SCR-02 | SET-TC-U-036-01 |
| SET-AC-U-037 | SET-SCR-02 | SET-TC-U-037-01 |
| SET-AC-U-038 | SET-SCR-02 | SET-TC-U-038-01, SET-TC-U-038-02 |
| SET-AC-U-039 | SET-SCR-02 | SET-TC-U-039-01 |
| SET-AC-U-040 | SET-SCR-02 | SET-TC-U-040-01 |
| SET-AC-U-041 | SET-SCR-02 | SET-TC-U-041-01 |
| SET-AC-U-042 | SET-SCR-02 | SET-TC-U-042-01 |
| SET-AC-U-043 | SET-SCR-02 | SET-TC-U-043-01 |
| SET-AC-U-044 | SET-SCR-02 | SET-TC-U-044-01 |
| SET-AC-U-045 | SET-SCR-02 | SET-TC-U-045-01 |
| SET-AC-U-046 | SET-SCR-02 | SET-TC-U-046-01 |

### Requirement to test cases (frontend)

| Requirement | Test cases |
|---|---|
| SET-FE-01 | SET-TC-U-001-01, SET-TC-U-012-01, SET-TC-U-013-01 |
| SET-FE-02 | SET-TC-U-002-01 |
| SET-FE-03 | SET-TC-U-003-01, SET-TC-U-014-01 |
| SET-FE-04 | SET-TC-U-005-01, SET-TC-U-006-01, SET-TC-U-006-02, SET-TC-U-006-03, SET-TC-U-006-04, SET-TC-U-019-01 |
| SET-FE-05 | SET-TC-U-004-01, SET-TC-U-004-02, SET-TC-U-005-01, SET-TC-U-006-01, SET-TC-U-006-02, SET-TC-U-006-03, SET-TC-U-006-04, SET-TC-U-007-01, SET-TC-U-009-01, SET-TC-U-017-01 |
| SET-FE-06 | SET-TC-U-007-01, SET-TC-U-031-01 |
| SET-FE-07 | SET-TC-U-008-01 |
| SET-FE-08 | SET-TC-U-010-01, SET-TC-U-011-01, SET-TC-U-011-02 |
| SET-FE-09 | SET-TC-U-009-01 |
| SET-FE-10 | SET-TC-U-022-01, SET-TC-U-024-01, SET-TC-U-030-01 |
| SET-FE-11 | SET-TC-U-025-01, SET-TC-U-026-01, SET-TC-U-026-02, SET-TC-U-027-01, SET-TC-U-027-02, SET-TC-U-028-01, SET-TC-U-028-02 |
| SET-FE-12 | SET-TC-U-029-01 |
| SET-FE-13 | SET-TC-U-022-01, SET-TC-U-023-01, SET-TC-U-031-01, SET-TC-U-042-01 |
| SET-FE-14 | SET-TC-U-032-01 |
| SET-FE-15 | SET-TC-U-033-01, SET-TC-U-034-01 |
| SET-FE-16 | SET-TC-U-034-01, SET-TC-U-035-01, SET-TC-U-036-01 |
| SET-FE-17 | SET-TC-U-037-01 |
| SET-FE-18 | SET-TC-U-038-01, SET-TC-U-038-02, SET-TC-U-039-01 |
| SET-FE-19 | SET-TC-U-040-01, SET-TC-U-041-01 |
| SET-FE-20 | SET-TC-U-021-01 |
| SET-FE-21 | SET-TC-U-017-01, SET-TC-U-018-01, SET-TC-U-020-01, SET-TC-U-045-01, SET-TC-U-046-01 |
| SET-FE-22 | SET-TC-U-015-01, SET-TC-U-016-01, SET-TC-U-043-01, SET-TC-U-044-01 |

### Requirements with no test case

None. Every SET-FE requirement (SET-FE-01 to SET-FE-22) has at least one test case. SET-FE-17 is covered for its main path only; its second sentence is noted under the design notes above. SET-Q-11 is an open question with no test case.
