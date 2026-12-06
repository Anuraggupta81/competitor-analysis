---
name: requirements-mockups-acceptance
description: Turn a feature idea into (1) captured requirements, (2) HTML mockup screens, and (3) Gherkin acceptance criteria written in plain English, split into Functional AC and UI AC sections. Use this whenever the user wants to spec a feature, screen, page, flow, app, or product change before building it; asks for mockups, wireframes, a requirements doc, user stories, or acceptance criteria; says "write the ACs", "Given/When/Then", "gherkin", "spec this out", "what should the screens look like", or describes a new app or feature in rough terms and wants it pinned down. Also use it when the user asks for a UI spec, screen spec, or design-and-requirements package, even if they never say "acceptance criteria".
---

# Requirements, Mockups and Acceptance Criteria

This skill produces a small, reviewable spec package for one feature or product area:

1. **Requirements** – what the feature must do, for whom, and what is out of scope.
2. **Mockups** – one HTML screen per distinct view, including its states.
3. **Acceptance criteria** – Gherkin scenarios in plain English, in two required sections: **Functional AC** and **UI AC**.
4. **Solution design** – an end-to-end technical design: static design (components, data model, interfaces) and sequence design (Mermaid sequence diagrams per key flow), delivered as Markdown and as a shareable .docx.

The four parts stay linked by IDs (FR-, BR-, SCR-, AC-) so anyone can trace a requirement to the screen it appears on, the scenarios that test it, and the components that deliver it.

Two agents run the skill:
- **requirements-analyst** (`~/.claude/agents/requirements-analyst.md`) produces parts 1–3.
- **solution-architect** (`~/.claude/agents/solution-architect.md`) produces part 4 from the finished spec. Run it after the analyst finishes, from the main session. Agents cannot start other agents, so the handoff goes through the main session.

You can also follow these steps yourself.

## Output location

Unless the user names a location, write everything under the project in:

```
docs/specs/<feature-slug>/
├── requirements.md
├── acceptance-criteria.md
├── solution-design.md
├── solution-design.docx
└── mockups/
    ├── index.html          # links to every screen and state
    ├── SCR-01-<name>.html
    └── SCR-02-<name>.html
```

`<feature-slug>` is lowercase with hyphens, e.g. `customer-onboarding`. Create folders as you need them.

## Step 1 – Capture requirements

Start from what the user gave you. Ask questions only where the answer changes the spec and cannot be safely assumed. Good defaults beat long interviews: if the user has said "a simple login page", assume email and password, a forgot-password link, and standard error messages, then list those assumptions in the file.

Ask at most about 5 questions at once, and only about:
- Who the users are and what they are trying to achieve.
- The main flow from start to finish, and the success outcome.
- Hard business rules (limits, permissions, pricing, deadlines, legal text).
- What is explicitly out of scope.
- Any existing brand, design system, or screens to match.

Write `requirements.md` with this structure:

```markdown
# <Feature name> – Requirements

## 1. Summary
One paragraph: what this is and why it matters.

## 2. Users and goals
| Persona | Goal | Notes |
|---|---|---|

## 3. Scope
**In scope:** ...
**Out of scope:** ...

## 4. Functional requirements
| ID | Requirement | Priority (Must/Should/Could) | Notes |
|---|---|---|---|
| FR-01 | The user can ... | Must | |

## 5. Business rules
- BR-01: ...

## 6. Screens
| Screen ID | Name | Purpose | Requirements covered |
|---|---|---|---|
| SCR-01 | Sign in | Lets a returning user log in | FR-01, FR-02 |

## 7. Assumptions
- A-01: ... (state every default you chose)

## 8. Open questions
- Q-01: ... (owner, if known)
```

Rules for requirements:
- Each requirement states one testable behaviour. "The system should be fast" is not a requirement; "Search results appear within 2 seconds for up to 10,000 records" is.
- Keep IDs stable once assigned. Add new IDs rather than renumbering.
- Every screen in section 6 must cover at least one FR. Every FR should appear on a screen or be marked as back-end only.

## Step 2 – Create the mockups

Create one HTML file per screen, in `mockups/`, named `SCR-<nn>-<name>.html`. Each screen needs its states too. A state is a distinct appearance of the same screen, for example loading, empty, error, or success. Put each state either in its own file (`SCR-01-sign-in--error.html`) or in a clearly labelled section of the same file. Use separate files when the state is a full screen; use a section when it is a small variation.

Mockup rules:
- **Plain HTML and CSS only**, with no build step and no external dependencies except optional web fonts. The file must open by double-clicking it.
- **Realistic content**: real labels, realistic sample data, and the actual error and button text from the requirements. Avoid "Lorem ipsum".
- **Responsive**: lay out for a desktop width (about 1280px) and a phone width (about 375px). Use CSS flexbox or grid with a media query, not fixed pixel widths for the whole page.
- **Annotate**: add a short HTML comment or a visible small tag near each element that matters, such as `FR-03`. Keep tags easy to hide with one CSS class (`.spec-note`) so the mockup can be shown clean.
- **Show every state** listed in the requirements: default, empty, loading, error, disabled, and success where they apply.
- **Keep it honest**: do not invent features that are not in the requirements. If something is needed but unspecified, add it to Open questions and show a placeholder.
- **Accessibility basics**: use real `<label>` elements for inputs, real `<button>` elements, sufficient colour contrast, and visible focus styles.

Create `mockups/index.html` listing every screen and state with a short description and a link. Once all files exist, open the index in a browser only if the user asks. Otherwise tell the user the path.

## Step 3 – Write the acceptance criteria

Write `acceptance-criteria.md`. Use **Gherkin** (Feature, Background, Scenario, Given, When, Then, And, But) but write every step in **plain English** that a business user can read. Avoid code, selectors, CSS names, and technical jargon in steps. Describe what a person does and sees, not how the system is built.

The file must contain these sections, in this order:

### Section A – Functional AC

Covers behaviour: what the system does with data, rules, permissions, calculations, and state changes. Organise scenarios by feature area, one Gherkin `Feature:` block per FR group. Tag each scenario with the FR IDs it verifies.

```gherkin
Feature: Sign in
  Users sign in with their email and password.  # FR-01, FR-02

  Scenario: Returning user signs in with valid details  # AC-F-001 · FR-01
    Given a registered user with the email "sam@example.com"
    When they enter their email and correct password and press "Sign in"
    Then they are taken to their dashboard
    And the dashboard greets them by their first name

  Scenario: Account locks after five failed attempts  # AC-F-002 · FR-03 · BR-02
    Given a registered user with the email "sam@example.com"
    When they enter the wrong password five times in a row
    Then their account is locked for 15 minutes
    And they see the message "Too many attempts. Try again in 15 minutes."
```

Functional AC must cover:
- The happy path for every Must requirement.
- Each business rule, including its boundary values (for example exactly 5 attempts, 0 items, the maximum length).
- Validation and error handling that changes data or flow.
- Permissions: what each persona can and cannot do.
- Anything that is saved, sent, calculated, or deleted.

### Section B – UI AC

Covers what the user sees and how the interface responds. Organise by screen (SCR ID). Tag each scenario with the SCR and state it refers to. Cover:
- **Layout and content**: required elements are present, labels and button text match the mockup, and the order of content is correct.
- **States**: loading, empty, error, disabled, and success views appear under the right conditions.
- **Feedback**: messages appear in the right place and with the right wording.
- **Responsive behaviour**: the screen is usable at phone width, with the key action still visible.
- **Accessibility**: keyboard can reach every action, focus is visible, and form fields have labels and error text tied to them.

```gherkin
Feature: Sign-in screen layout  # SCR-01

  Scenario: Sign-in screen shows the required fields and actions  # AC-U-001 · SCR-01 · FR-01
    Given a visitor opens the sign-in page
    Then they see an "Email" field and a "Password" field
    And they see a "Sign in" button and a "Forgot password?" link
    And the "Sign in" button is disabled until both fields have text

  Scenario: Error message appears next to the field that caused it  # AC-U-002 · SCR-01 · state: error
    Given a visitor is on the sign-in page
    When they submit an empty email field
    Then the message "Enter your email address." appears under the "Email" field
    And the "Email" field is marked as invalid for screen readers
```

### Section C – Other (only where it applies)

Add these only when the requirements call for them:
- **Non-functional AC**: performance, security, availability, data retention, with measurable thresholds.
- **Data AC**: what is stored, validated, and migrated.
- **Integration AC**: behaviour with external systems, including failure cases.

### Writing rules for every scenario

- **One behaviour per scenario.** If you need "And" for an unrelated outcome, split it.
- **Concrete values.** Use real sample data and exact messages, not "some value" or "an error".
- **Title says the outcome**, in the form "<actor> <does something> <gets result>", or "<screen> shows <thing> when <condition>".
- **Given** sets up the state, **When** is the single user action, **Then** is the observable result. Do not put actions in Given or assertions in When.
- **Each scenario carries an ID** (`AC-F-001`, `AC-U-001`, ...) and references its FR/BR/SCR IDs in a trailing comment so the traceability is visible.
- **Cover the negative cases**: invalid input, missing permission, network failure, and duplicates, where relevant.
- **Keep Background short.** Use it only for setup shared by every scenario in the Feature.

End `acceptance-criteria.md` with a traceability table:

```markdown
## Traceability

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| FR-01 | SCR-01 | AC-F-001 | AC-U-001 |
```

Every Must requirement must appear in at least one row with at least one AC. List any gaps under "Gaps" below the table.

## Step 4 – Review before handing over

Check the package against this list and fix anything that fails:

- [ ] Every Must FR has at least one Functional AC and, if it is visible, at least one UI AC.
- [ ] Every screen in requirements has a mockup file, and every state listed in the requirements has a visible representation.
- [ ] Every mockup element that carries a requirement has a matching UI AC or Functional AC.
- [ ] No step describes a button by CSS class, element ID, or code name.
- [ ] Sample data, messages, and labels match between mockups and ACs exactly.
- [ ] Assumptions and open questions are listed, not hidden in the scenarios.
- [ ] The traceability table has no gaps, or the gaps are listed.

## Step 5 – Solution design (solution-architect agent)

Run this step only after Steps 1–4 are complete and the spec is consistent. The solution architect designs against the finished spec, so a late change to requirements means re-running the design.

Ask the solution-architect agent to read `docs/specs/<feature-slug>/` and write `solution-design.md` and `solution-design.docx` in the same folder. The agent follows the structure below; use it as the checklist when reviewing its output.

### Structure of solution-design.md

```markdown
# <Feature name> – Solution Design

## 1. Overview
Purpose, scope, and the requirements it satisfies (FR IDs).

## 2. Architecture at a glance
A short paragraph and a component diagram (Mermaid `flowchart` or `graph`).

## 3. Static design
### 3.1 Components
| Component | Responsibility | Reuses / New | Covers |
|---|---|---|---|
### 3.2 Data model
Entities with key fields and relationships (Mermaid `erDiagram` where useful).
### 3.3 Interfaces
| Method | Path or event | Purpose | Request | Response | Errors | Covers |
|---|---|---|---|---|---|---|
### 3.4 Security and access
Who may call what, and where the check is enforced.
### 3.5 Deployment and dependencies
Runtime, external services, configuration and secrets handling (names only, never values).

## 4. Sequence design
One subsection per key flow, named after the user goal.
### 4.1 <Flow name>
Covers: FR-xx, AC-F-xxx
```mermaid
sequenceDiagram
  ...
```
Notes on failure paths the diagram shows.

## 5. Decisions
| ID | Decision | Options considered | Chosen | Reason |
|---|---|---|---|---|

## 6. Risks and technical open questions
| ID | Risk or question | Impact | Mitigation or owner |
|---|---|---|---|

## 7. Traceability
| Requirement | Components | Interfaces | Sequence diagrams |
|---|---|---|---|
```

### Design rules

- **Start from the codebase.** Reuse the project's existing stack, routes, auth, and components. A design that ignores what is already built is wrong, even if it is tidy.
- **Every requirement lands somewhere.** Each Must FR appears in the traceability table with at least one component and one interface or diagram. Anything left out is listed under risks with the reason.
- **Diagrams match the text.** Every participant in a sequence diagram is a component named in section 3.1. Every endpoint in a diagram is in section 3.3.
- **Show failures.** Each sequence diagram covers at least one failure path, using `alt` or `opt` blocks.
- **No secret values.** Name configuration keys, never their values.

### Word document

The .docx is built from the Markdown by `scripts/build_docx.py` in this skill:

```bash
python "~/.claude/skills/requirements-mockups-acceptance/scripts/build_docx.py" \
  "docs/specs/<feature-slug>/solution-design.md" \
  "docs/specs/<feature-slug>/solution-design.docx"
```

The converter keeps headings, tables, lists, and code blocks. For Mermaid diagrams, it embeds a rendered PNG when the Mermaid CLI (`mmdc`) is on PATH. If it is not, the .docx carries the Mermaid source under a labelled heading, and the written tables still describe everything. Say which case applied in the final report, so the user knows whether the diagrams in the .docx are pictures or source.

## Final message to the user

Report in this order:
1. The folder path and the list of files created, including `solution-design.md` and `solution-design.docx`.
2. The number of FRs, screens, and ACs (functional and UI), the number of components, endpoints, and sequence diagrams, and any gaps.
3. The assumptions you made that the user should confirm, and the open questions, including technical ones.
4. How to view the mockups: open `mockups/index.html` in a browser.
5. Whether the .docx diagrams are images or Mermaid source.

Keep the message short. The files carry the detail.
