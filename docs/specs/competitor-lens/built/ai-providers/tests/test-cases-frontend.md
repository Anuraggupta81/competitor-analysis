# AI providers and AI attribution – Test Cases (frontend, as built)

## Test plan summary

**Scope.** The UI acceptance criteria AIP-AC-U-001 to AIP-AC-U-007 in `acceptance-criteria-frontend.md`, covering the two dashboard views that show AI attribution: the workspace settings panel and the comparison result view (header and footer). The admin screens, the sign-in pages and the functional or back-end criteria are not covered by this file.

**Environment.** Local or staging only. The tests read data and do not change it, but they need the seeded records described below. Never run against production.

**Test data approach.**
- One approved test user, signed in with credentials from environment variables. No password is written in this file.
- Saved comparisons of three competitors, seeded for the approved test user. The stored provider and the processed date vary per test case, as listed in each test's test data. The interface cannot choose the provider of a comparison, so the seeding is required.

**Test types.** UI only (`ui`). Every test case in this file is a UI test case. Expected results are the wording of the UI acceptance criteria. Where an open question could change the wording, the test case lists it in `blocked_by` and the expected result is still the AC wording.

**Priority.** High for the Must requirements (AIP-FE-01 to AIP-FE-04); Medium for the Should requirement AIP-FE-05.

## Test cases

### AIP-TC-U-001-01 – Settings panel shows the AI service attribution

| Field | Value |
|---|---|
| AC | AIP-AC-U-001 |
| Type | UI |
| Priority | High |
| Screen | Dashboard – workspace settings panel |
| Requirement | AIP-FE-01 |
| Blocked by | none |
| Preconditions | The approved test user exists and can sign in. The environment under test has an AI service email address configured. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the workspace settings panel.
3. Find the label "AI service attribution" in the settings panel.
4. Look at the line directly beneath that label.

**Expected result**
- The settings panel shows the label "AI service attribution".
- Directly beneath the label, the AI service email address is shown.
- The email shown is the AI service email address configured for the environment under test.

### AIP-TC-U-002-01 – OpenAI result is labelled as live in the header

| Field | Value |
|---|---|
| AC | AIP-AC-U-002 |
| Type | UI |
| Priority | High |
| Screen | Dashboard – comparison result view |
| Requirement | AIP-FE-02, AIP-FE-04 |
| Blocked by | none |
| Preconditions | The approved test user exists. A saved comparison of 3 competitors exists for this user, with its stored provider set to openai and its processed date set to 3 December 2026. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |
| Competitors | 3 |
| Stored provider | openai |
| Processed date | 3 December 2026 |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the saved comparison with 3 competitors and the stored provider openai.
3. Look at the result header at the top of the result.

**Expected result**
- The result header reads "Analysed" followed by the processed date, in the date format the dashboard already uses.
- The result header then reads "3 competitors".
- The result header then reads "Live · OpenAI", in that order.

### AIP-TC-U-003-01 – Mock result is labelled as demo in the header

| Field | Value |
|---|---|
| AC | AIP-AC-U-003 |
| Type | UI |
| Priority | High |
| Screen | Dashboard – comparison result view |
| Requirement | AIP-FE-02, AIP-FE-04 |
| Blocked by | Q-02 |
| Preconditions | The approved test user exists. A saved comparison of 3 competitors exists for this user, with its stored provider set to mock. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |
| Competitors | 3 |
| Stored provider | mock |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the saved comparison with 3 competitors and the stored provider mock.
3. Look at the end of the result header.

**Expected result**
- The result header ends with "Demo · Mock".

### AIP-TC-U-004-01 – Footer names the provider, the update date and the source reminder

| Field | Value |
|---|---|
| AC | AIP-AC-U-004 |
| Type | UI |
| Priority | High |
| Screen | Dashboard – comparison result view |
| Requirement | AIP-FE-03 |
| Blocked by | none |
| Preconditions | The approved test user exists. A saved comparison of 3 competitors exists for this user, with its stored provider set to openai and its processed date set to 3 December 2026. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |
| Competitors | 3 |
| Stored provider | openai |
| Processed date | 3 December 2026 |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the saved comparison with the stored provider openai and the processed date 3 December 2026.
3. Scroll to the bottom of the result, under the result content.
4. Read the footer.

**Expected result**
- The footer reads "Generated with" followed by "Live · OpenAI".
- The footer then reads "· updated" followed by "3 December 2026".
- The footer then shows the sentence "Validate material decisions against primary sources.", in that order.

### AIP-TC-U-005-01 – Footer omits the update date when no processing date is recorded

| Field | Value |
|---|---|
| AC | AIP-AC-U-005 |
| Type | UI |
| Priority | High |
| Screen | Dashboard – comparison result view |
| Requirement | AIP-FE-03 |
| Blocked by | Q-04 |
| Preconditions | The approved test user exists. A saved comparison of 3 competitors exists for this user, with its stored provider set to openai and no processed date recorded. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |
| Competitors | 3 |
| Stored provider | openai |
| Processed date | none recorded |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the saved comparison with the stored provider openai and no processed date.
3. Scroll to the bottom of the result, under the result content.
4. Read the footer.

**Expected result**
- The footer reads "Generated with" followed by "Live · OpenAI".
- The footer does not show the word "updated".

### AIP-TC-U-006-01 – Gemini result is labelled "Demo · Gemini" in the header and footer

| Field | Value |
|---|---|
| AC | AIP-AC-U-006 |
| Type | UI |
| Priority | High |
| Screen | Dashboard – comparison result view |
| Requirement | AIP-FE-04 |
| Blocked by | Q-01, Q-02 |
| Preconditions | The approved test user exists. A saved comparison of 3 competitors exists for this user, with its stored provider set to gemini. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |
| Competitors | 3 |
| Stored provider | gemini |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the saved comparison with the stored provider gemini.
3. Look at the result header.
4. Scroll to the bottom of the result and read the footer.

**Expected result**
- The result header shows "Demo · Gemini".
- The footer shows "Demo · Gemini".

### AIP-TC-U-007-01 – Settings panel offers no control to change the AI provider or identity

| Field | Value |
|---|---|
| AC | AIP-AC-U-007 |
| Type | UI |
| Priority | Medium |
| Screen | Dashboard – workspace settings panel |
| Requirement | AIP-FE-05 |
| Blocked by | none |
| Preconditions | The approved test user exists and can sign in. |

**Test data**

| Field | Value |
|---|---|
| Email | env:TEST_APPROVED_USER_EMAIL |
| Password | env:TEST_APPROVED_USER_PASSWORD |

**Steps**
1. Sign in with the email and password from the test data.
2. On the dashboard, open the workspace settings panel.
3. Look through every button, field and menu in the settings panel.

**Expected result**
- The settings panel has no button, field or menu for changing the AI provider.
- The settings panel has no button, field or menu for changing the AI service identity.

## Open questions

These do not change the test cases above. They are listed so that the owner can close them before the first run.

- **T-OQ-01 (opening controls not named).** The spec does not name the visible control that opens the workspace settings panel, or the control or list item that opens a saved comparison. No mockups exist in the `ai-providers` folder. Steps 2 and 3 of AIP-TC-U-001-01 and AIP-TC-U-007-01, and step 2 of the comparison tests, use descriptions. The visible labels are needed before a person or the runner can follow them exactly.
- **T-OQ-02 (seeded comparisons).** The interface cannot choose the stored provider or leave the processed date empty. The runner or tester needs seeded comparisons for openai, mock and gemini, with and without a processed date. Confirm how this data is created in the test environment.
- **T-OQ-03 (date format).** AIP-AC-U-004 writes the processed date as "3 December 2026". Assumption A-02 in `requirements-frontend.md` says the date format is the one the dashboard already uses and is not fixed by the spec. The footer test expects the AC wording. Confirm that the dashboard format is this one.
- **T-OQ-04 (coverage gaps in the ACs).** The following requirement behaviour has no UI acceptance criterion, so no test case has been written for it, as the expected results come only from the ACs:
  - AIP-FE-02: the header uses the created date when no processed date exists. Related to Q-04.
  - AIP-FE-04: the "tavily" label and any other or missing provider value (shown as "Demo · Mock"). Related to Q-03 and to Q-02.
  - AIP-FE-01: the panel is shown to approved users only. No AC covers a user who is not approved.
  Add UI acceptance criteria for these if they must be tested.

## Coverage

| AC | Test cases | Requirement | Screen |
|---|---|---|---|
| AIP-AC-U-001 | AIP-TC-U-001-01 | AIP-FE-01 | Dashboard – workspace settings panel |
| AIP-AC-U-002 | AIP-TC-U-002-01 | AIP-FE-02, AIP-FE-04 | Dashboard – comparison result view |
| AIP-AC-U-003 | AIP-TC-U-003-01 | AIP-FE-02, AIP-FE-04 | Dashboard – comparison result view |
| AIP-AC-U-004 | AIP-TC-U-004-01 | AIP-FE-03 | Dashboard – comparison result view |
| AIP-AC-U-005 | AIP-TC-U-005-01 | AIP-FE-03 | Dashboard – comparison result view |
| AIP-AC-U-006 | AIP-TC-U-006-01 | AIP-FE-04 | Dashboard – comparison result view |
| AIP-AC-U-007 | AIP-TC-U-007-01 | AIP-FE-05 | Dashboard – workspace settings panel |

**ACs covered:** 7 of 7.

**Requirements with no test case:**
- AIP-FE-BR-01 (attribution labels are display text only and do not change what the backend records). No UI acceptance criterion covers it, and the change to backend records cannot be seen from the dashboard.

**Requirements covered only in part (see T-OQ-04):**
- AIP-FE-02: main path tested; created-date fallback not tested.
- AIP-FE-04: the openai, mock and gemini labels are tested; the "tavily" label and other or missing values are not tested.
