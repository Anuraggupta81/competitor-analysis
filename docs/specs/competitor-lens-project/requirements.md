# Competitor Lens (whole project) – Requirements

Status: AS-BUILT, consolidated. This package consolidates the per-area package in `docs/specs/competitor-lens/` (areas AUTH, ACC, SET, CMP, DSC, AIP, ADM, RPT, SEC, APP, PLN) and adds the legal-consent feature, which the code renders but no area file covers. Where the code and an area file disagree, the code is recorded here and the conflict is listed under Open questions.

Source column: the original area IDs (`XXX-BE-nn` backend, `XXX-FE-nn` frontend, `XXX-BR-nn` business rules). Ranges such as `AUTH-BE-01..03` mean every ID in the range. "Code only" means no area ID exists and the source is the code file named in the Notes.

---

## 1. Summary

Competitor Lens is a Google-signed-in research portal for marketers. A marketer submits a product website or a pasted product description. The system finds the subject's competitors, reads public vendor pages, and produces a comparison, a feature matrix, and a SWOT analysis, each with source links. Access is controlled by administrators: new people wait as pending, administrators approve or block members, and only approved members can run analyses. Administrators also see every comparison, the AI audit ledger, vendor read failures, competitor-count settings, and the required legal documents. Every AI action is attributed to one fixed AI service identity acting for the approved member who requested it.

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Marketer (approved member) | Sign in with Google, accept the legal documents, run comparisons, read and export results | Needs administrator approval first |
| New person (pending) | Sign in once and see that approval is pending | Created at first sign-in |
| Blocked person | Be told access is blocked and that they can contact an administrator | Set by an administrator |
| Administrator | Approve, block and change roles; inspect all comparisons and AI activity; tune competitor limits; publish legal documents | Promoted from the admin email list at each sign-in |
| Operator / owner | Configure Google credentials, session secret, admin list, AI service identity and providers; provision the restricted database login | Environment secrets; see `replit.md` |
| Auditor (administrator) | Confirm which AI work was done, for whom, and which sites could not be read | Read-only views |

## 3. Scope

**In scope:**
- Google sign-in, sessions, sign-out, current-user status and the access guards.
- Access states (pending, blocked) and the access gate in the frontend.
- Legal documents: publishing, the consent review at sign-in, the consent gate on the API, and consent history.
- Member administration and the read-only admin oversight views (comparisons, AI activity, vendor read failures).
- Competitor-count settings and the daily allowance.
- Comparison submission, the five-stage pipeline, history, result views and the grounding (search sources) panel.
- Competitor discovery (Firecrawl search), safe website reading, comparison and SWOT analysis (Gemini or OpenAI), the evidence cache.
- AI providers (Gemini, OpenAI, Firecrawl, mock), output checks, audit and attribution.
- CSV and PDF reports for owners (five most recent) and administrators (any comparison).
- Frontend shell (routing, not-found page, error fallback, notices, page titles) and backend health and logging.
- Database security: two connections, row-level security, startup refusals, provisioning and isolation tests.
- Operator steps listed in `replit.md` (planned area PLN).

**Out of scope (as built):**
- Password login, multi-factor authentication, invitation links, and any identity provider other than Google.
- Gmail, Google Drive or any Google API beyond the sign-in identity. OAuth tokens are not kept.
- Market-share estimates. They are never generated or displayed.
- Editing comparisons, deleting records, and any change to audit or mapping rows from the UI.
- Editing AI provider, search provider or AI service identity from the UI.
- Translation of interface wording.
- Scheduled or recurring comparisons, team sharing between members, and email notifications (none exist in the code).

---

## 4. Functional requirements

Priority: Must = the product does not work without it; Should = expected behaviour that a user would notice when missing; Could = optional or test-only.

### 4.1 Sign-in and session

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-01 | The sign-in page (`/login`, title "Sign in — Competitor Lens") reports whether Google sign-in is configured. When it is not, the sign-in button is disabled and a notice explains that an administrator must finish setup. The status is checked on open and every 15 seconds. On wide screens a dark identity panel shows "Market research workspace" and the headline "See the market as it is, not as the pitch decks say."; on narrow screens only the sign-in column shows. | Must | Configuration is checked on every request, so no restart is needed for the check itself | AUTH-BE-01..03, AUTH-FE-01..08 |
| FR-02 | A visitor starts Google sign-in with a secure request. The system creates a single-use state, a PKCE verifier and a nonce, then sends the browser to Google, opening in the top-level window and forcing the account chooser. Plain HTTP starts are refused. | Must | Callback host must be registered with Google | AUTH-BE-04..06, AUTH-FE-09, AUTH-FE-10 |
| FR-03 | The Google callback is accepted only when the attempt is no older than 10 minutes, the state matches (constant-time compare), the identity token is for this client, the email is verified, and the nonce matches. Each attempt is consumed before Google is called. Any other failure returns the visitor to the sign-in page with a code. | Must | Code `oauth_failed`, `invalid_state`, `not_configured` | AUTH-BE-07..11, AUTH-BE-20, AUTH-BR-01, AUTH-BR-08 |
| FR-04 | Google identities that belong to a service account are refused with code `service_account`. A Google email that conflicts with a different existing identity is refused with `email_conflict`. Refusals happen before any user row changes. | Must | AI service identity can never sign in | AUTH-BE-12..14, ACC-BE-04, ACC-BE-05, AUTH-BR-04 |
| FR-05 | At each successful sign-in the user row is created or refreshed. A new person has role `user` and status `pending`. An email in the admin email list (case-insensitive) is saved as role `admin` and status `approved`, whatever its earlier status. Other existing role and status values are left unchanged. Name, avatar and last sign-in time are refreshed. | Must | Admin promotion conflict is Q-01 | AUTH-BE-15..17, ACC-BE-01..03, AUTH-BR-02, AUTH-BR-03, ACC-BR-01, ACC-BR-04, ACC-BR-09 |
| FR-06 | Sign-in errors are shown on the sign-in page as a red alert above the button. Known codes: `not_configured`, `service_account`, `blocked`, `oauth_failed`, `invalid_state`, `email_conflict`, `legal_unavailable`. Any other code shows the generic failure. | Must | Message wording is in the mockup and the AC file | AUTH-FE-11; code only (`pages/login.tsx`) |
| FR-07 | The session is stored in PostgreSQL. It has a 7-day expiry, a `__Host-` cookie that is HTTP-only, Secure, SameSite=Lax, path `/` and host-only. The session holds the internal user ID and the sign-in attempt, nothing else from the identity. Without a session secret no session is created and sign-in is unavailable. | Must | Session also holds consent flags (see FR-19, Q-05). A new session ID is issued when sign-in starts and when it completes | AUTH-BE-19, AUTH-BE-21..24, SEC-BE-26, SEC-BE-28..30, AUTH-BR-09, AUTH-BR-10, SEC-BR-08 |
| FR-08 | The current-user endpoint returns `user: null` for an anonymous or expired session. For a signed-in person it returns profile, role, status, `canAccess` (true only when approved and consent is not pending), a message for each state, and consent details (versions, acceptance times, latest versions). | Must | | AUTH-BE-25, AUTH-BE-26, AUTH-BR-05, ACC-BE-11 |
| FR-09 | Three guards protect routes. "Signed in" returns 401 "Sign in required.". "Approved" returns 403 with body `pending` or `blocked`. "Admin" returns 403 "Administrator access required.". The guards re-read role and status from the database on every request, so a change applies to the next request without signing in again. | Must | Consent gate is FR-21 | AUTH-BE-27..29, ACC-BE-08..10, ACC-BE-21, ADM-BE-01..04, SEC-BE-14, AUTH-BR-06, AUTH-BR-07, ACC-BR-02, ACC-BR-03, ACC-BR-08 |
| FR-10 | Sign-out from the workspace, the access pages and the consent page ends the session. Cross-site sign-out requests are refused with "Cross-site request refused". The stored session is marked expired and the cookie is cleared. Sign-out without a session still reports success. The page then moves to the sign-in page. | Must | Session is marked expired, not deleted (Q-11) | AUTH-BE-30, AUTH-BE-31, AUTH-FE-18..20, AUTH-BR-12, SEC-BE-27 |
| FR-11 | Auth responses carry `Cache-Control: no-store`. The Google start and callback routes also send `Referrer-Policy: no-referrer`. | Must | Back end only | AUTH-BE-32 |
| FR-12 | A test-only sign-in route exists only when the environment is `test` and a non-empty test secret is set. It is not mounted otherwise. | Must | Test environment only; no user-facing behaviour. Kept Must (Q-22) | AUTH-BE-35 |

### 4.2 Access states and the access gate

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-13 | The pending page (`/pending`) shows "Awaiting approval", the heading "Your request is with an administrator.", the explanation text, the side panel "Secure access is reviewed by your administrator.", the footer "Competitor Lens · access control", and a Sign out button. | Must | Screen SCR-04 | ACC-FE-01, ACC-FE-03, ACC-FE-04, APP-FE-04 |
| FR-14 | The blocked page (`/blocked`) shows "Access blocked", the heading "This account cannot enter the workspace.", the blocked explanation, the side panel "Membership is governed by your administrator.", and a Sign out button. | Must | Screen SCR-05 | ACC-FE-02, ACC-FE-03, ACC-FE-04 |
| FR-15 | The access gate sends each visitor to the page for their state. No signed-in person goes to sign-in. Pending goes to `/pending`. Blocked goes to `/blocked`. An approved person opening an access page goes to `/`. The workspace and `/admin` require approved access, and `/admin` also requires the admin role. A visitor who is not signed in opening `/admin` goes to sign-in. Redirects replace the history entry. | Must | Screen SCR-02 | AUTH-FE-12..14, AUTH-FE-17, ACC-FE-05, APP-FE-03..06 |
| FR-16 | While access is being checked the gate shows grey placeholder bars in place of the page. If the check fails it shows "We couldn't confirm your access", the detail "Your session could not be checked. Retry to continue securely." and a "Try again" button; while retrying the button reads "Retrying". | Must | Screen SCR-02 | ACC-FE-06, ACC-FE-07, AUTH-FE-15, AUTH-FE-16, APP-FE-07, APP-FE-08 |
| FR-17 | The access check repeats when the browser window regains focus. A pending person who returns after approval is taken to the workspace. The access pages do not poll on a timer. | Must | | ACC-FE-08, APP-FE-25 |
| FR-18 | On narrow screens the access pages stack in one column with the side panel below the main text. | Must | Screen SCR-04, SCR-05 | ACC-FE-18 |

### 4.3 Legal documents and consent (code only)

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-19 | After a verified sign-in, a person who has not accepted the current Privacy Notice and Terms & Conditions is sent to the consent page. Accepting records the versions and the time, then the person continues to their destination. Declining shows the "Please note" dialog, which offers "Review documents" (back to the review) or "Sign out". A declined person stays on the consent page. | Must | Code only: `routes/auth.ts` (callback), `routes/legal.ts`, `pages/consent.tsx`. Session flags are described in Q-05 | Code only |
| FR-20 | The consent page shows the heading "A clear agreement for a clearer view.", two tabs ("Privacy Notice (vN)" and "Terms & Conditions (vN)"), the document content as Markdown, and the buttons "Decline" and "Accept and continue". Both documents must be current. When a returning person's accepted versions are out of date, the notice "We've updated these documents since you last accepted them." appears. The dialog cannot be dismissed with Escape or by clicking outside it. | Must | Screen SCR-03 | Code only: `pages/consent.tsx` |
| FR-21 | While consent is required, every API route except the current-user status, sign-out, reading active documents and submitting a consent decision is refused with 403 `consent_required`. | Must | Back end only | Code only: `middlewares/consent-gate.ts`, `app.ts` |
| FR-22 | An administrator publishes a new version of the Privacy Notice or the Terms & Conditions by pasting Markdown (up to 100,000 characters). After the confirmation "Publish Privacy Notice version N?" (or Terms), the new version becomes active, the previous active version becomes inactive, and members are asked to accept it. Empty content is refused with "Provide a document type and non-empty Markdown content.". Non-admins are refused with "Administrator access required.". | Must | Screen SCR-12 | Code only: `routes/legal.ts`, `admin-legal-management.tsx` |
| FR-23 | The administrator's Legal documents tab shows the active version of each document with publisher and date, a View button, and the full version history (version, status, publisher, published date). A type with no published version shows "Not published". | Must | Screen SCR-12 | Code only: `admin-legal-management.tsx` |
| FR-24 | The administrator sees consent events: one row per document per decision, with the member email, document type, version and action (`accepted` or `declined`), 20 per page. The list shows "No consent events yet" when empty. | Must | Screen SCR-12 | Code only: `routes/legal.ts`, `lib/legal-consent.ts` |
| FR-25 | The legal links "Privacy Notice vN" and "Terms & Conditions vN" appear in the footer of the access pages and on the workspace. Each opens a dialog with the document. If the viewer has accepted a different version, the dialog notes "You accepted version N on <date>." | Should | Screens SCR-04, SCR-06 | Code only: `components/legal-documents.tsx` |
| FR-26 | If the current Privacy Notice or Terms & Conditions is not active, a person who is not yet a known member is refused sign-in with `legal_unavailable`. An existing administrator can still sign in, is taken to `/admin` to publish the documents, and a stale acceptance (versions that no longer match) is refused with 409 "The legal documents changed. Review the latest versions and try again.". | Must | See Q-18 | Code only: `routes/auth.ts`, `routes/legal.ts`, `lib/legal-consent.ts` |

### 4.4 Member administration

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-27 | The Users tab lists every account with avatar or initials, name, email, role, status, AI email (read-only, or "Not assigned"), created time and last login (or "Not recorded"), newest first. The member count is shown. The table has columns Member, Role, Status, AI email (read-only), Created, Last login and Governance. Dates use "d MMM yyyy · HH:mm". | Must | Screen SCR-07 | ACC-BE-12, ACC-FE-09..11 |
| FR-28 | An administrator can approve a pending member, block a member, make a member an administrator, or make an administrator a user. Each action applies at once with no confirmation step. Success shows a notice: "Access approved", "Member blocked", "Role updated" or "Administrator granted". The list refreshes. | Must | Screen SCR-07 | ACC-BE-13, ACC-BE-14, ACC-FE-12, ACC-FE-15, ACC-FE-16, ACC-BR-06 |
| FR-29 | An administrator cannot block, set pending, or demote their own account. The row shows "(you)" and the Block and Make user buttons are unavailable with the tooltips "You cannot block your own account" and "You cannot demote your own account". Service accounts are read-only, show "Read-only" and offer no actions. The server refuses such requests with 403 "You cannot demote or block your own administrator account." and 403 "The service account is read-only.". | Must | Screen SCR-07 | ACC-BE-15, ACC-BE-16, ACC-FE-10, ACC-FE-13, ACC-BR-05, ACC-BR-07, SEC-BE-13, SEC-BR-05 |
| FR-30 | Member changes are validated: at least one of role or status is required ("Choose an access change."); the ID must be a positive whole number and the body may carry only allowed values ("Invalid user action." 400); the ID must exist ("User not found." 404); a failed save returns "The user change could not be saved." (500). While a change is being saved every row action is unavailable. | Must | Screen SCR-07 | ACC-BE-14, ACC-BE-16, ACC-BE-17, ACC-FE-14, ACC-BR-06 |
| FR-31 | Member list states: five grey loading rows; the error "Member list unavailable" with the detail "We couldn't load membership records. Your permissions have not changed." and a "Try again" button; an empty state "No members yet" with the detail "Workspace accounts will appear here after a user signs in.". | Must | Screen SCR-07 | ACC-FE-17 |
| FR-32 | The database enforces the same member rules: a person reads only their own row, an administrator reads all rows, the sign-in context reads and updates non-service rows, assigning the service role is refused, and an administrator cannot demote or block themselves. | Must | Back end only | ACC-BE-18..20, SEC-BE-12, SEC-BE-13 |
| FR-33 | The admin workspace is titled "Workspace oversight" and has a labelled tab bar "Admin sections" with six tabs in order: Users, All comparisons, AI activity, Vendor access, Settings, Legal documents. The active tab is the current page. The "Admin" link in the workspace header appears only to administrators. Choosing a tab shows that tab, returns to page one, and requests data only for the open tab. | Must | Tab count differs from the area file (Q-04) | ADM-FE-01, ADM-FE-02, ACC-FE-19, ACC-FE-20, ADM-FE-25 |

### 4.5 Competitor-count settings and allowance

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-34 | The system stores one pair of competitor limits: the maximum (default 5) and the default (default 2), with the updater's email and time. Both are created at start-up only if missing. Stored values are normalised on read (see BR-15). | Must | Back end only | SET-BE-01, SET-BE-02, SET-BR-01, SET-BR-02, SET-BR-06, SET-BR-08 |
| FR-35 | An administrator edits the maximum and default in the Settings tab. Inputs accept whole numbers from 1 to 10 and the default may not exceed the maximum. "Save settings" is disabled while the pair is invalid, while saving, and while the values equal the saved values. Both inputs are disabled while saving. Invalid input shows "Use whole numbers from 1 to 10, and keep the default at or below the maximum." Success shows "Settings saved" with "The competitor maximum and default have been updated."; failure shows "Settings were not saved" with "Check your connection and try again.", keeping the typed values. Only administrators can read or change the settings. | Must | Screen SCR-11 | SET-BE-08..11, SET-BR-03, SET-FE-01, SET-FE-03..07, SET-FE-09, SET-FE-20 |
| FR-36 | The Settings tab shows a read-only "Read-only limits" panel with "Daily limit", "AI provider" and "AI service email", and the note "Daily limits and service attribution are managed by the workspace configuration and cannot be changed here.". | Must | Screen SCR-11 | SET-FE-02, SET-BE-14 |
| FR-37 | Settings are shown to approved members: the maximum, the default, the daily allowance, comparisons used in the last 24 hours, comparisons remaining, the AI provider name and the AI service email. The workspace settings panel shows "Maximum competitors", "Available today" (or "Unlimited" for administrators), "AI service attribution". Settings are not readable by anonymous or pending users. | Must | Screen SCR-06 | SET-BE-07, SET-BE-10, SET-BE-13, AIP-BE-36, SET-FE-15 |
| FR-38 | The daily allowance is `DAILY_LIMIT` (default 10) and counts the comparisons a non-administrator created in the last 24 hours. The "remaining today" value is never below zero. Administrators are exempt. The allowance is shown as "<used> of <limit> analyses used today" with a progress bar and "<n> comparison(s) remaining today" in the sidebar, and "Available today" in the settings panel. Administrators see "Administrator accounts are exempt from the daily limit.". | Must | Downloads do not use the allowance (FR-106) | SET-BE-12, SET-BR-07, CMP-BR-01, CMP-BR-02, SET-FE-16, CMP-FE-09 |
| FR-39 | The competitor count picker is labelled "Competitors", with a "Decrease competitors" button, a numeric input, an "Increase competitors" button and the help text "Choose from 1 to N.". It steps by one and is bounded to 1 through the current maximum. The picker starts at the stored default. Out-of-range stored values display the nearest bound. The count sent is the picker value clamped to the maximum. | Must | Screen SCR-06 | SET-FE-10..13, SET-FE-21, CMP-FE-06 |
| FR-40 | The analysis headline reads "We'll find up to N similar tools…", where N is the stored maximum. Each recent analysis shows "<N> competitors" from the count recorded on it, or a dash when none was recorded. | Must | Screen SCR-06 | SET-FE-14, SET-FE-19 |
| FR-41 | When the settings cannot load on the analysis page, the page shows "Workspace unavailable", "We could not load your workspace settings. Try again shortly." and a "Retry" button. The Settings tab shows "Settings unavailable" with "Workspace settings could not be loaded. Your current configuration has not changed." when its data fails. | Must | Screens SCR-06, SCR-11 | SET-FE-08, SET-FE-18, CMP-FE-24 |

### 4.6 Comparison submission

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-42 | A signed-in, approved member submits one product as a website address. The input tab "Website URL" has the field "Product website URL" (placeholder "https://yourproduct.com") and four example chips: notion.so, hubspot.com, mailchimp.com, figma.com. | Must | Screen SCR-06 | CMP-BE-01, CMP-BE-03, CMP-BR-04, CMP-FE-03, CMP-FE-04 |
| FR-43 | A signed-in, approved member submits one product as a pasted description. The tab "Paste context" has the field "Product description" with a counter (for example "120 / 5,000") and the hint "At least 20 characters" while the trimmed text is shorter. | Must | Screen SCR-06 | CMP-BE-02, CMP-BE-04, CMP-BR-03, CMP-FE-03, CMP-FE-05 |
| FR-44 | Submission checks run in this order: input rules (including the address lookup), the daily allowance, the competitor count, then creation. A refused submission creates no record and starts no pipeline. Refusals: input outside rules ("Text must contain 20–5,000 characters." or "Enter a website to compare."); allowance ("Daily analysis limit reached (N per rolling 24 hours)."); count ("Choose between 1 and N competitors."). Two simultaneous submissions cannot pass the allowance together. | Must | Screen SCR-06 | CMP-BE-05, CMP-BE-06, CMP-BE-25, CMP-BE-26, SET-BE-03..06, CMP-BR-05, CMP-BR-06, CMP-FE-07, CMP-FE-08, CMP-FE-11 |
| FR-45 | The "Analyze market" button is disabled while the input is empty, while a description is outside 20 to 5,000 characters, while a non-administrator has no allowance left ("Daily comparison limit reached." shown beneath), and while a submission is in progress ("Starting analysis…"). A server 400 message is shown under the input and marks the field invalid. A server 429 shows the toast "Daily limit reached". Other refusals show "Analysis could not start". | Must | Screen SCR-06 | CMP-FE-07, CMP-FE-08, CMP-FE-11, SET-FE-17 |
| FR-46 | An accepted submission creates a comparison in the running state at step 0, stores the input, the competitor count, and the AI provider name, returns the new number, and starts the pipeline in the background. The page opens the new analysis, clears the input and shows the notice "Analysis started" with "We're gathering evidence for your comparison.". | Must | Screen SCR-06 | CMP-BE-07, CMP-BE-08, CMP-FE-10, CMP-BR-11 |
| FR-47 | Resubmitting the same input after a failure creates a new comparison, which uses one allowance unit. There is no separate retry route. | Must | | CMP-BR-14 |

### 4.7 Comparison pipeline

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-48 | Before the first stage the pipeline confirms that the owner has an active AI attribution mapping to the AI service identity. Otherwise the run fails. | Must | Back end | CMP-BE-09, AIP-BE-31 |
| FR-49 | Stage 1 "Finding competitors": the subject and the requested number of competitors are identified and stored on the record. | Must | Discovery detail in FR-68..73 | CMP-BE-10 |
| FR-50 | Stage 2 "Reading websites": website evidence is loaded for the subject and each competitor. The count of pages read and pages failed is stored. Unreadable sites are recorded as limited data. | Must | Reading rules in FR-74..82 | CMP-BE-11 |
| FR-51 | Stage 3 "Comparing products": the subject and competitors are compared, with an executive summary, and the result is stored. | Must | | CMP-BE-12, AIP-BE-04, AIP-BE-05 |
| FR-52 | Stage 4 "Building SWOT": a SWOT analysis is produced for each competitor relative to the subject, plus an overall block, and stored. | Must | | CMP-BE-13 |
| FR-53 | Stage 5 "Saving results": the record is marked done and its processed time is set. Progress is written before each stage starts and as each completes, so the step reads 1 to 5 while running. | Must | | CMP-BE-14, CMP-BE-15, CMP-BR-11 |
| FR-54 | When a stage fails, the record is marked failed, a readable error (cut to 1,000 characters) is stored, the processed time is set, and a failure audit entry is written. A run stopped at 280 seconds (4 minutes 40 seconds) is marked failed with "Analysis timed out after 4 minutes 40 seconds. Please retry.". | Must | Notes stale-run overwrite (Q-15) | CMP-BE-17, CMP-BE-18, CMP-BR-09, CMP-BR-12, AIP-BE-11, AIP-BR-03 |
| FR-55 | With the `mock` provider the pipeline makes no AI or search calls and uses built-in sample data, pausing about 1.5 seconds in the reading and saving stages. | Should | | CMP-BE-19, AIP-BE-03 |
| FR-56 | A stuck-run sweep runs at start-up and every five minutes. Comparisons still running more than ten minutes after creation (exactly ten is not swept) are marked failed with "Interrupted, please retry". At most 100 are swept per run. | Must | | CMP-BE-20, CMP-BR-08, SEC-BE-25, SEC-BR-07, AIP-BE-35 |
| FR-57 | Every stage writes one audit entry when it finishes, attributed to the AI service identity acting for the comparison owner. It holds the provider, model where one applies, token counts, duration, and the result. A failed stage writes a failure entry. | Must | | CMP-BE-16, CMP-BE-17, AIP-BE-32, AIP-BE-34, CMP-BR-13 |

### 4.8 History and the result view

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-58 | The sidebar lists the member's five most recent comparisons in any status, under the heading "Recent (last 5)" with a count such as "3/5". Each item shows the host name and status. Empty: "No comparisons yet". Error: "History unavailable." with "Retry". Loading shows a placeholder. | Must | Screen SCR-06 | CMP-BE-21, CMP-BR-07, CMP-FE-02, CMP-FE-12 |
| FR-59 | A member opens one comparison from the address (`?comparison=<id>`), or the most recent one by default. Only the member's five most recent comparisons can be read; anything else, including another member's record or a bad ID, shows "Comparison not found.". The error panel reads "This comparison could not load." with "Retry". | Must | Screen SCR-06 | CMP-BE-22..24, CMP-FE-13, SEC-BE-15 |
| FR-60 | While an analysis runs the result area shows the input, a live status line "Step n of 5: …", five step markers ("Finding competitors", "Reading websites", "Comparing products", "Building SWOT", "Done"), and the competitors found so far. Running lists refresh every two seconds and stop when nothing is running. | Must | Screen SCR-06 | CMP-FE-14, CMP-FE-15 |
| FR-61 | A completed analysis shows the heading "<subject>, in context.", a line with the date, competitor count and provider label, and three metric tiles (Competitors, Typical price range, Free plans, where "Not available" is shown when unknown). The tabs are Summary, Comparison, Feature matrix and SWOT analysis. Summary shows the executive summary and "Products reviewed" (subject marked "Subject"). Comparison shows a table with the columns Product, Pricing, Key features, Market position, Tone, Current offers and Evidence pages. Feature matrix shows checks labelled "Available" and crosses labelled "Not identified", each with source links. SWOT shows an overall block and a card per competitor with Strengths, Weaknesses, Opportunities and Threats; with none saved it shows "No SWOT findings were saved for this comparison.". | Must | Screen SCR-06 | CMP-FE-16..20 |
| FR-62 | A product with incomplete or unverified evidence gets a notice above the tabs: "Limited data for {names}." with an explanation. Such products are labelled "Limited data", show "No evidence pages saved" where applicable, and their features, pricing and positioning are replaced with fixed placeholders. | Must | Screen SCR-06 | CMP-FE-21, CMP-BR-10, AIP-BE-24, CMP-FE-18 |
| FR-63 | A failed analysis shows the heading "Analysis stopped before completion", the saved error text (or "The source could not be processed. You can retry the original input."), and a retry action. The first time the page sees a completed or failed analysis it shows the notice "Analysis complete" with "Your comparison results are ready.", or "Analysis failed" with the saved error (or "The comparison could not be completed."). | Must | Screen SCR-06 | CMP-FE-22, CMP-FE-23 |
| FR-64 | Each result shows "Generated with {provider label} · updated {time}. Validate material decisions against primary sources." The time appears only when a processed time exists. The provider label is "Live · OpenAI" (openai), "Demo · Gemini" (gemini), "Live · Firecrawl" (firecrawl), or "Demo · Mock" (mock or any other value). The result header shows "Analysed" with the processed date (or created date). | Must | Label set is open (Q-03) | AIP-FE-02..04, CMP-FE-27 |
| FR-65 | The workspace header shows the product wordmark, a Dashboard link, an Admin link for administrators only, and a badge naming the AI provider. The workspace layout is a sidebar with "New analysis", history and the daily research panel, with the main analysis column. On phone width the navigation moves into the page body, the sidebar sits above the content, and the daily research panel is hidden. | Must | Screen SCR-06 | CMP-FE-01, CMP-FE-02, CMP-FE-25 |
| FR-66 | The search sources panel, labelled "Competitor search sources", appears in a comparison when grounding exists, whatever its status, after the running notice and before the result. It lists each source as a link (title plus external-link arrow, new tab, no referrer), "No source links were returned." when empty, "Search queries: " joined with " · ", and "Google Search Suggestions" with a 144-pixel preview box when a suggestion block exists. Text is shown as plain text. | Must | Screen SCR-06 | DSC-FE-01..12 |
| FR-67 | The workspace settings panel shows "AI service attribution" with the service identity email. The workspace has no control that changes the AI provider, search provider or service identity. | Should | Screen SCR-06 | AIP-FE-01, AIP-FE-05 |
| FR-68 | Keyboard and assistive technology: every control is reachable by keyboard with a visible focus ring; the input-type tabs and result tabs expose their selected state; fields are labelled; errors are tied to their fields. The workspace is usable at phone width with the key action visible. | Must | Screen SCR-06 | CMP-FE-26, SET-FE-21, SET-FE-22, CMP-FE-25 |

### 4.9 Competitor discovery

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-69 | The discovery provider is chosen from the `SEARCH_PROVIDER` setting (trimmed, lower-cased). `mock` analysis creates no discovery provider and makes no search or AI call. The default discovery provider is Firecrawl in the code (Q-02). | Must | Back end | DSC-BE-01..03, DSC-BE-02, AIP-BE-02 |
| FR-70 | Retired. The search provider behaviour was removed from the project. The ID is kept so that references stay stable. | — | Retired | — |
| FR-71 | Gemini performs the competitor comparison and the SWOT analysis. Firecrawl, not Gemini, searches for alternative options (FR-69). An empty or non-JSON reply is retried under BR-31. | Must | Changed: the old Gemini grounding search is out of date (Q-23) | AIP-BE-06, AIP-BE-07, DSC-BE-11, DSC-BE-12 (out of date) |
| FR-72 | Every discovery result is validated: exactly N competitors, distinct web hosts for the subject and each competitor (leading `www.` ignored), 1 to 8 search URLs cited per product, every cited URL matching a returned source (query string and fragment ignored), and no market-share wording. Invalid results stop the run. | Must | Back end | DSC-BE-13, DSC-BR-04, DSC-BR-05, DSC-BR-08, AIP-BE-12 |
| FR-73 | Firecrawl discovery and analysis: with `SEARCH_PROVIDER=firecrawl` discovery uses Firecrawl Search (30-second timeout) and the Firecrawl Agent for competitor selection, comparison and SWOT when `AI_PROVIDER=firecrawl`. Each Agent job is capped by `FIRECRAWL_AGENT_MAX_CREDITS` (default 50). Both providers must be `firecrawl` for the full Firecrawl pipeline; a mixed setting is refused with a clear message. The connected integration is required and no Firecrawl key is stored in app secrets. | Must | Code default for both providers (Q-02). Not in any area file | Code only: `lib/analysis-provider.ts`, `lib/firecrawl-analysis-provider.ts`; `replit.md` |
| FR-74 | Retired (Q-23). The Gemini grounding suggestion block and its 30-minute in-memory cache were removed. Firecrawl provides the alternative options. The ID is kept so that references stay stable. | — | Retired | DSC-BE-15..17, DSC-BR-12 (retired) |

### 4.10 Website reading

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-75 | A website address must use http or https, carry no user name or password, have a dotted public host name, and not be `localhost`. The address is reduced to its origin before any model call. | Must | Back end | DSC-BE-18, CMP-BE-03, AIP-BE-20, DSC-BR-07 |
| FR-76 | For each product the reader looks at four pages: the homepage, `/pricing`, `/plans` and `/features`. At most four pages per site are used. | Must | Back end | DSC-BE-19, DSC-BE-25, DSC-BR-09 |
| FR-77 | Safe fetching: each host is resolved and the request is refused if any address is private or internal; the connection uses the checked address; at most three redirects, each checked the same way; only 2xx `text/html` pages are accepted; 404 is "not found" rather than an error; responses are at most 2,000,000 bytes and text at most 8,000 characters per site; idle connections are dropped after 10 seconds. | Must | Back end | DSC-BE-20..22, DSC-BR-10 |
| FR-78 | robots.txt for each site is read first and applied. A 404 or 410 allows everything. Any other non-2xx status, or a failed read, refuses page access. The longest matching rule decides; on equal length, allow wins. | Must | Back end | DSC-BE-23, DSC-BR-13 |
| FR-79 | Page text is extracted from HTML, removing script, style, navigation, footer, SVG, iframe and template content, and using the main section when present. Pages for a site are joined in priority order (pricing, plans, features, homepage), each labelled with its source URL. | Must | Back end | DSC-BE-24, DSC-BE-25, AIP-BE-21 |
| FR-80 | Sites are read independently, four at a time. A failed read (unreachable, refused by robots, refused or invalid page) is recorded as unverified evidence for that site and does not stop the comparison. A single audit note names each affected product and its URL. | Must | Back end | DSC-BE-26, DSC-BE-30, AIP-BE-37, CMP-BE-11 |
| FR-81 | Website evidence is cached per normalised site for 24 hours (one row per URL; an older row is fetched again and overwritten). Cache reads and writes run as the AI service identity for the owner. A record exactly 24 hours old is read again. Robots rules are reused for the same period. | Must | Back end | DSC-BE-27, DSC-BE-28, DSC-BR-11, SEC-BE-35, SEC-BE-16 |
| FR-82 | Website text, search results and the product input are sent to a model as labelled untrusted data, with prompts telling the model to use them only as evidence. Contact details are removed from product input before any model call. The test-only switches that force a host to be unreadable apply only in the test environment. | Must | Back end. Test-only switches kept Must (Q-22) | DSC-BE-29, DSC-BE-31, AIP-BE-22, DSC-BR-07 |

### 4.11 AI analysis providers

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-83 | The analysis provider comes from `AI_PROVIDER` (trimmed, lower-cased): `gemini`, `openai`, `mock`, or `firecrawl` (the default in code). Each key is read only when a comparison builds its provider. A missing key fails that comparison with a message naming the key only. A provider that fails is never replaced by another. | Must | Default is Q-02 | AIP-BE-01, AIP-BE-08, AIP-BE-09, AIP-BR-01 |
| FR-84 | Gemini analysis requests comparison and SWOT as JSON in the required shape, without Google Search enabled for those stages. | Must | Back end | AIP-BE-04 |
| FR-85 | OpenAI analysis uses the Responses interface with a strict JSON schema and the `OPENAI_MODEL` setting (default `gpt-4o-mini`). | Must | Back end | AIP-BE-05 |
| FR-86 | Each Gemini or OpenAI request times out after 90 seconds with the message "…timed out after 90 seconds"; the whole comparison has a 280-second deadline, after which requests are aborted and the run is failed. | Must | Back end | AIP-BE-10, AIP-BE-11, AIP-BR-03 |
| FR-87 | Retries: a call is retried once when it returns empty or invalid JSON, or times out or cannot reach the provider. Status errors and failed server checks are never retried. HTTP status errors map to one safe message each: 429 (quota or rate limit, with a free-quota note for Gemini where reported), 400 (request rejected), 401 or 403 (key rejected), and other statuses. | Must | Back end | AIP-BE-13..17, AIP-BR-02, DSC-BE-07, DSC-BE-08, DSC-BE-14 |
| FR-88 | Every provider result is checked on the server: exactly N competitors, N+1 products in the comparison, N SWOT entries, the required shape and order. Valid JSON that fails these checks fails the stage without retry. | Must | Back end | AIP-BE-12, AIP-BE-14, AIP-BR-04 |
| FR-89 | Market-share estimates and claims ("market share", "market-share", "share of the market") are rejected at every AI stage and never shown. | Must | Back end | AIP-BE-25, AIP-BR-05, DSC-BR-08 |
| FR-90 | A citation is kept only when it comes from the product's own allowed list (comparison) or the search evidence (discovery). At most four citations per claim. Other citations are dropped. | Must | Back end | AIP-BE-23, AIP-BR-06 |
| FR-91 | Products whose evidence is unverified have their features, positioning, tone, pricing, offers and free-plan and trial flags replaced with fixed placeholders. | Must | Back end | AIP-BE-24, CMP-BR-10 |
| FR-92 | Error text shown or stored is sanitised: web addresses, email addresses, phone-like numbers and key-like strings are replaced, and control characters removed. Key values never appear in responses, audit rows or messages. | Must | Back end | AIP-BE-09, AIP-BE-18, AIP-BE-34 |
| FR-93 | Token counts are the sum of every attempt in a stage, including retries; they reset at the start of each stage and are recorded on that stage's audit entry. | Must | Back end | AIP-BE-19, AIP-BE-32 |
| FR-94 | Text sent to models is capped: 8,000 characters of vendor page text per product for comparison, and 1,000 characters of each search snippet for discovery. A web address is sent as its origin only. | Must | Back end | AIP-BE-20, AIP-BE-21, DSC-BR-07 |

### 4.12 AI attribution and audit

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-95 | Every AI stage is attributed to one fixed AI service identity (name "AI Service", role `service`, approved, not a Google account). Its email comes from `AI_SERVICE_EMAIL`, or the built-in default. At start-up it is created or updated. If the address belongs to a human account, start-up is refused and the human is not converted. The identity cannot sign in. | Must | Back end | AIP-BE-26..28, AUTH-BE-33, ACC-BE-06, ACC-BE-07, SEC-BE-23, SEC-BR-06, AIP-BE-27 |
| FR-96 | At each human sign-in, if the person has no active mapping to the service identity, one is created (source `system:google_login`). Mapping history is append-only: a changed mapping deactivates the old row and inserts a new one. Start-up deactivates any active mapping for a human that points elsewhere. Before any AI stage the comparison checks the owner's mapping. | Must | Back end | AUTH-BE-18, AUTH-BE-34, AIP-BE-29, AIP-BE-30, AUTH-BR-11, AIP-BR-08, SEC-BR-04, SEC-BE-24 |
| FR-97 | The audit log is append-only. Only the AI service context can insert rows, and only for the acting person and the configured identity. Administrators read the log. No route writes, changes or deletes audit rows. The AI activity ledger shows the heading "AI activity ledger", the note "Auditable records of automated work, attribution, and execution metadata." and the marker "Read-only · newest first". Each record shows actor email, user acted for, action (underscores shown as spaces), provider / model, tokens "in / out", pages read, duration, result ("Success" or "Failed" with any error) and time. | Must | Screen SCR-09 | AIP-BE-33, SEC-BE-18, SEC-BR-03, ADM-BE-12..14, ADM-FE-15..17 |

### 4.13 Reports

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-98 | A signed-in, approved member downloads a CSV or PDF report of their own comparison, only when it is among their five most recent. Other comparisons, and unknown ones, return "Comparison not found.". | Must | Screen SCR-06 | RPT-BE-01, RPT-BE-02, RPT-BE-06, RPT-BR-02, RPT-BR-03, RPT-BR-04 |
| FR-99 | An administrator downloads a CSV or PDF report of any comparison, with no ownership or five-comparison limit. | Must | Screen SCR-08 | RPT-BE-03, RPT-BE-04, RPT-BR-04, ADM-BE-22 |
| FR-100 | A report is built only when the comparison status is "done" and both its comparison data and SWOT data are present. Running comparisons return "The report is available after the comparison is complete.". Done comparisons missing data return "The completed comparison is missing report data.". Access failures return "Sign in required." or the access reason first. | Must | | RPT-BE-05, RPT-BE-07, RPT-BE-08, RPT-BR-01 |
| FR-101 | The CSV has a report header block (report name, comparison ID, competitor count, products reviewed, created and processed times), then sections for the executive summary, comparison, features, SWOT and sources. The competitor count is the one the comparison used; claims use the columns "Claim", "Supporting vendor" and "Source". | Must | | RPT-BE-10, RPT-BE-14, RPT-BE-15, RPT-BR-06 |
| FR-102 | The PDF has the title "COMPETITOR LENS - COMPARISON REPORT", the header lines, "EXECUTIVE SUMMARY", "COMPARISON TABLE", "FEATURE" sections and the rest of the content. It uses US Letter pages, 50 lines per page, wraps at 92 characters and uses plain ASCII only (dashes and quotes converted). | Must | | RPT-BE-11, RPT-BE-17, RPT-BR-10 |
| FR-103 | Every evidence URL is shown beside the vendor, pricing tier, feature or claim it supports, in square brackets as "[Sources: ...]". Each vendor shows its evidence status as "Complete: verified", "Partial: incomplete", "No readable evidence: unverified", or "Not recorded" when no status was saved. | Must | | RPT-BE-12, RPT-BE-13, RPT-BR-07, RPT-BR-08 |
| FR-104 | In CSV, a cell whose text starts with `=`, `+`, `-` or `@` (after optional spaces) is prefixed with an apostrophe. | Must | | RPT-BE-16, RPT-BR-07 |
| FR-105 | Downloads are sent as attachments with `text/csv` or `application/pdf` and the name `competitor-lens-comparison-<id>.csv` or `.pdf`. Each file is built from the stored record at request time and is not kept. Downloads do not count toward the daily allowance. | Must | | RPT-BE-09, RPT-BE-18, RPT-BR-05, RPT-BR-09, RPT-BR-11 |
| FR-106 | Dashboard export: "Export PDF" and "Export CSV" sit beside the comparison heading (below it on phones). They are enabled only when the status is "done" and no download is running. While one runs, its button reads "Preparing PDF…" or "Preparing CSV…" and both are disabled. A failed download shows "Report download failed" with the server text or "The report could not be downloaded.". | Must | Screen SCR-06 | RPT-FE-01..05, RPT-FE-09, RPT-FE-10 |
| FR-107 | Admin export: the comparison detail dialog shows "PDF" and "CSV" buttons only when the comparison is done, with the same busy and failure behaviour. The dialog header reads "Read-only record · #<id>". | Must | Screen SCR-08 | RPT-FE-06..08, ADM-FE-12 |

### 4.14 Admin oversight

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-108 | Every oversight view requires a signed-in, approved administrator. Others see "Sign in required.", the access reason "pending" or "blocked", or "Administrator access required.". Access is re-read on each request. | Must | Screens SCR-07..12 | ADM-BE-01..04, ADM-BE-11, ADM-BR-01 |
| FR-109 | The All comparisons tab (heading "All comparisons", note "Read-only records across every approved workspace member.") lists comparisons across owners, newest first, 20 per page, with columns Input, Owner, Type, Provider, Status, Created and an action. Search "Search comparisons" (placeholder "Filter by company or input…", at most 200 characters, case-insensitive match on input or owner email) and the member filter "Filter comparisons by user" ("All members" first). Status pills: `done` green, `failed` red, other statuses amber. Paging footer "first–last of total", "No records" or "Page n / pages". | Must | Screen SCR-08 | ADM-BE-05..07, ADM-BE-08, ADM-BR-03, ADM-BR-04, ADM-FE-03..07, ADM-FE-09 |
| FR-110 | The comparison detail dialog ("Comparison detail", closes by the close control or outside click) lists Owner, Input type, Provider, Status, Created, Processed by, Processed at and Progress step (missing values "Not recorded"), the input value, the summary, and the footer "Admin inspection is read-only. No controls can modify or delete comparison records.". Unknown IDs return "Comparison not found."; bad IDs "Invalid comparison id.". | Must | Screen SCR-08 | ADM-BE-09, ADM-BE-10, ADM-FE-08, ADM-FE-10, ADM-FE-11, ADM-FE-14 |
| FR-111 | Vendor access tab: heading "Repeated vendor access failures", note "Vendor sites ranked by the number of comparisons where their pages could not be fully read.", "Time period" selector ("Filter vendor failures by period"; all time, 7, 30 or 90 days). Table columns Vendor site, Affected comparisons, Latest failure reason and Latest failure, ranked by affected comparisons, then latest failure, then site. At most 100 vendors. Summary "N vendor sites with recorded read failures · all time" (or "· last N days"). Empty: "No vendor read failures recorded". | Must | Screen SCR-10 | ADM-BE-15..20, ADM-BR-06..09, ADM-FE-18, ADM-FE-20, ADM-FE-21 |
| FR-112 | The vendor alert: with 5 or more qualifying failures in the last 24 hours (rolling, ignoring the period), a red banner "Vendor access failures are elevated" shows; otherwise "Vendor access failures are below the alert threshold". | Must | Screen SCR-10 | ADM-BE-21, ADM-BR-05, ADM-FE-19 |
| FR-113 | The vendor failure record comes only from scrape audit rows whose error begins "Vendor website evidence unavailable or incomplete: ". Entries are keyed by site (`https://` plus the lower-cased host without `www.`). Missing reasons read "No page-level failure reason was recorded.". | Must | Back end | ADM-BE-16..19, ADM-BR-08, ADM-BR-09 |
| FR-114 | The AI activity and oversight views are read-only. Nothing viewed through them is created, changed or deleted. | Must | | ADM-BE-14, ADM-BR-02 |
| FR-115 | Each oversight section has a loading state, an empty state with its own title and detail, and an error state with a "Try again" control that reloads only that section. The tab bar scrolls sideways on narrow screens and tables scroll within their own areas. | Must | Screens SCR-07..10 | ADM-FE-22..24, ACC-FE-17 |

### 4.15 Frontend shell, errors and notices

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-116 | The app recognises `/login`, `/consent`, `/pending`, `/blocked`, `/admin` and `/` (the workspace). Any other address shows the not-found page. Addresses are resolved relative to the build base. | Must | Screen SCR-13 | APP-FE-01, APP-FE-02, APP-FE-12, APP-FE-04, APP-FE-05 |
| FR-117 | The not-found page shows a warning icon, the heading "404 Page Not Found", and the line "Did you forget to add the page to the router?" in a white card on a light grey page. It has no link or button. | Must | Screen SCR-13. Developer wording is Q-13 | APP-FE-13, APP-FE-14 |
| FR-118 | A crash in a page shows the fallback "Something went wrong", "This part of the app hit an error. The rest of the app is still running." and a "Try again" button. Technical detail is shown only in development builds. The fallback clears when the address changes. Caught errors go to the browser console only. | Must | Screen SCR-14 | APP-FE-15..19 |
| FR-119 | Page titles and descriptions are set on open: "Sign in — Competitor Lens", "Dashboard — Competitor Lens", "Administration — Competitor Lens" (and the consent title "Review legal documents — Competitor Lens"). Values persist after leaving a page. | Should | | APP-FE-09, APP-FE-10, APP-FE-11 |
| FR-120 | A single notification area shows one notification at a time: at the top on narrow screens, bottom right on wider screens (maximum 420 px). Each has an optional title and description and a close control with an X icon. Notifications leave automatically after the library's default time. Wording is fixed in code. | Must | Used by FR-28, FR-35, FR-44, FR-45, FR-63, FR-106 | APP-FE-20..24, CMP-FE-10, CMP-FE-11, SET-FE-06, SET-FE-07, RPT-FE-05, ADM-FE-13 |
| FR-121 | Shared data requests retry once on failure and refetch when the window regains focus. Loading shows grey shimmer placeholders in the page layout. | Should | | APP-FE-07, APP-FE-25 |
| FR-122 | Accessibility is verified in automated scans (axe-core at WCAG 2.0 A/AA, 2.1 AA and 2.2 AA) on the dashboard and admin views, and the frontend lint check fails on any warning. The scans are a release check, not a user feature. | Should | | APP-FE-26, APP-FE-27 |

### 4.16 Backend shell and logging

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-123 | The health route returns HTTP 200 with `{ "status": "ok" }`, needs no sign-in or access check, and its body is checked against the shared health schema before sending. It is the start-up health check target. | Must | Route defined in `routes/health.ts` | APP-BE-01, APP-BE-02, APP-BE-03, APP-BE-04 |
| FR-124 | Each request is logged on completion with a request ID, method, path (query string removed) and status code. Credential headers and set-cookie headers are never logged. The level comes from `LOG_LEVEL` (default info). Production logs are one JSON record per line; other environments use a readable format. | Must (format and level: Should) | | APP-BE-05..09 |
| FR-125 | Any request that fails returns HTTP 500 with `{ "error": "Something went wrong. Please try again." }`, and logs "Request failed" at error level without the error object, message or stack. The frontend shows the server's `error` text in notifications when present. | Must | | APP-BE-10..12 |

### 4.17 Data security

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| FR-126 | The application uses two database logins. The owner login (`DATABASE_URL`) runs only migrations, provisioning and start-up seeds, never requests. The restricted runtime login (`APP_DATABASE_URL`) runs every request. Missing URLs stop the process. | Must | Back end | SEC-BE-01, SEC-BE-02, SEC-BR-10 |
| FR-127 | At start-up the restricted login is refused if it is a superuser, has BYPASSRLS, can create roles or databases, is not named `app_runtime`, owns any application table, lacks any of the six protected tables, has row-level security not enabled and forced on any of them, or has DELETE on any application table. A failed check stops start-up before seeds, sweeps or the listener start. | Must | Back end | SEC-BE-03..09, SEC-BR-01 |
| FR-128 | The six protected tables (`users`, `comparisons`, `scrape_cache`, `ai_actor_mappings`, `ai_audit_log`, `app_settings`) have forced row-level security. Each request sets transaction-local identity values first. A context-free query sees no protected rows and changes nothing. | Must | Back end | SEC-BE-10, SEC-BE-11, SEC-BR-02 |
| FR-129 | Table rules: a person reads and changes only their own comparisons, and can create one only for themselves (administrators: reads all); the shared website cache is readable by any signed-in context and written only by the service context; mappings are read by their owner and administrators; audit rows are readable by administrators and written only by the service context; settings are readable by signed-in contexts and changed only by administrators, with no insert or delete. Stored values are limited (for example competitor count used 1 to 10). The AI service context is refused unless its IDs and email are valid. | Must | Back end | SEC-BE-15..22, SEC-BE-20, ACC-BE-18, ACC-BE-19 |
| FR-130 | Application data is never deleted by the application. Sessions are marked expired. Comparisons, audit rows, mapping rows and cache rows are kept. | Must | Back end | SEC-BR-09, SEC-BE-27 |
| FR-131 | The application makes no schema changes at start-up. Tables, policies and migrations come from the migration files and the managed publish process. Provisioning creates the restricted login without superuser, BYPASSRLS, or role/database rights; the policy script applies every generated policy in one transaction; the isolation test prints a PASS or FAIL line per check and fails on the first failure. | Must | Back end (operator process) | SEC-BE-31..34, SEC-BE-33, PLN-BE-02, PLN-BE-03 |
| FR-132 | Operator steps for each environment: provision the restricted login and grants in each production database before the published API starts; restart the running app after saving secrets, and republish the published app with updated secrets; register the Google redirect URI exactly as the HTTPS origin plus `/auth/google/callback`; exclude `/api` from the preview. | Should | Planned area; the source lists these as manual steps, not roadmap items | PLN-BE-01, PLN-BE-04, PLN-BE-05, PLN-BE-06 |

---

## 5. Business rules

- **BR-01 – Approved access only.** Only an approved account passes the approved guard. Pending and blocked accounts are sent to their waiting or blocked page. Admin status does not bypass approval. A pending admin is refused admin screens until approved. (ACC-BR-02, ACC-BR-03, AUTH-BR-06, AUTH-BR-07, ADM-BR-01)
- **BR-02 – New accounts.** Every new human account starts as role `user`, status `pending`. Nothing grants access except an administrator's action or the admin email list. (ACC-BR-01, AUTH-BR-02)
- **BR-03 – Admin email list.** An email in `ADMIN_EMAILS` (case-insensitive, trimmed) becomes admin and approved at every successful sign-in, even if it was previously pending or blocked. Conflict with the admin's own blocking is Q-01. (ACC-BR-04, AUTH-BR-03, ACC-BE-02)
- **BR-04 – Administrator self-protection.** An administrator cannot block, set pending, or demote their own account. This is enforced by the API and the database rules. (ACC-BR-05, SEC-BR-05)
- **BR-05 – Service identities.** The AI service account is read-only in user administration, cannot sign in, and is always approved with role `service`. A human's email cannot be used for it. (ACC-BR-07, AUTH-BR-04, SEC-BR-06)
- **BR-06 – Allowed member changes.** Role may be `admin` or `user`; status may be `pending`, `approved` or `blocked`. Role `service` cannot be assigned. A change must carry at least one of role or status. (ACC-BR-06)
- **BR-07 – Immediate effect.** Access changes apply on the next guarded request, without a new sign-in. (ACC-BR-08, ACC-BE-21)
- **BR-08 – Email handling.** Email is unique regardless of letter case, lower-cased before matching and storing. A stored email matching the service identity is treated as anonymous. (ACC-BR-09, AUTH-BR-05)
- **BR-09 – Verified email.** Only Google identities with a verified email are accepted. An unverified email is a failed sign-in (`oauth_failed`). (AUTH-BR-01)
- **BR-10 – Sign-in attempt and sign-in availability.** A sign-in attempt is valid for 10 minutes from creation (inclusive) and only once. Sign-in is available only when the Google client ID, client secret and session secret are all set. (AUTH-BR-08, AUTH-BR-10)
- **BR-11 – Session lifetime.** A session lasts 7 days from its expiry being set. An expired session is anonymous. (AUTH-BR-09, SEC-BR-08)
- **BR-12 – Cross-site sign-out.** Sign-out from a cross-site origin is refused. Sign-out without a session still reports success. (AUTH-BR-12)
- **BR-13 – Attribution mapping.** Each user has at most one active AI attribution mapping. A new mapping is added only when none is active, and old rows are deactivated, never deleted. (AUTH-BR-11, AIP-BR-08, SEC-BR-04)
- **BR-14 – Consent versions.** Consent is recorded against the versions shown. Both documents must be active. A decision with stale versions is refused (409). A consent event is recorded for each accept or decline, per document and version. (Code only: `lib/legal-consent.ts`)
- **BR-15 – Competitor limits.** The maximum is a whole number from 1 to 10 (not numeric reads as 5; below 1 reads as 1; above 10 reads as 10). The default is 2 when missing, is at least 1, and never exceeds the maximum. A save needs both values valid: "Maximum and default competitors must be whole numbers from 1 to 10." or "Default competitors cannot exceed the maximum.". A default equal to the maximum is accepted. (SET-BR-01, SET-BR-02, SET-BR-03)
- **BR-16 – Count for a new comparison.** The requested count is a whole number from 1 to the stored maximum. Outside that range: "Choose between 1 and N competitors.". No count uses the default. A saved change applies to later comparisons only; each comparison keeps the count it recorded. Each save overwrites the pair and the updater. (SET-BR-04, SET-BR-05, SET-BR-06, SET-BR-08)
- **BR-17 – Daily allowance.** The allowance is `DAILY_LIMIT` (positive whole number, else 10), counted over a rolling 24 hours of creations. Administrators are exempt. Only creating a comparison counts. (CMP-BR-01, CMP-BR-02, SET-BR-07, RPT-BR-11)
- **BR-18 – Description length.** The description is trimmed. After trimming it has at least 20 characters; untrimmed it has at most 5,000. The stored text is the trimmed text. Refusal: "Text must contain 20–5,000 characters.". (CMP-BR-03, DSC-BR-01)
- **BR-19 – Website address rules.** The address must be http or https, have no credentials, a dotted public host and not be `localhost`. (CMP-BR-04, DSC-BE-18)
- **BR-20 – Check order.** Input rules, then daily allowance, then competitor count, then creation. A refused submission creates nothing. (CMP-BR-06)
- **BR-21 – History window.** A member's "recent" set is their five most recent comparisons by creation time, in any status. Older ones are kept but not readable through the member routes. Reports use the same window. (CMP-BR-07, RPT-BR-02)
- **BR-22 – Stuck-run window.** A comparison is swept only when it is running and created more than ten minutes earlier. (CMP-BR-08, SEC-BR-07, AIP-BE-35)
- **BR-23 – Time limit.** A run is stopped 280 seconds after it starts, and each provider call is limited to 90 seconds. (CMP-BR-09, AIP-BR-03)
- **BR-24 – Evidence limitation.** A product whose website could not be read is labelled "Limited data" and its unverified content is replaced by placeholders. (CMP-BR-10, AIP-BE-24)
- **BR-25 – Status and progress.** A new record is running at step 0. While running, the step is 1 to 5. It becomes done only after stage 5 and failed on any stage error. (CMP-BR-11)
- **BR-26 – Stored error length.** A stored error message is cut to 1,000 characters. (CMP-BR-12)
- **BR-27 – AI attribution.** The record's provider is the configured one at submission. Each audit entry names the AI service identity as the actor and the owner as the person acted for. The AI identity never gains a sign-in and the owner's email is never the AI actor. (CMP-BR-13, AIP-BR-07)
- **BR-28 – Resubmission.** A failed input can be resubmitted; each resubmission is a new comparison and uses one allowance unit. (CMP-BR-14)
- **BR-29 – Exact counts.** A comparison for N competitors has N competitors in discovery, N+1 products in the comparison and N SWOT entries. (AIP-BR-04, DSC-BR-04)
- **BR-30 – No provider fallback.** A failed provider is never replaced by another provider. Missing credentials fail clearly. (AIP-BR-01, AIP-BE-08)
- **BR-31 – Retry limits.** At most two attempts per provider call, and a second attempt only for empty or invalid output, a timeout, or an unreachable provider. (AIP-BR-02, DSC-BR-14)
- **BR-32 – No market-share claims.** Market-share wording is rejected at every AI and discovery stage and never shown. (AIP-BR-05, DSC-BR-08)
- **BR-33 – Citations from the product's own evidence.** A citation must come from the product's own evidence, with at most four per claim. Discovery needs 1 to 8 cited URLs per product, each matching a returned source. (AIP-BR-06, DSC-BR-05)
- **BR-34 – Retired.** The discovery result-count rule belonged to a search provider that has been removed. The ID is kept so that references stay stable.
- **BR-35 – Reading limits.** At most four pages per site; website responses at most 2,000,000 bytes; text at most 8,000 characters per site; at most three redirects; a site connection idle for 10 seconds is dropped. (DSC-BR-09, DSC-BR-10)
- **BR-36 – Cache and robots reuse.** Website evidence and robots rules are reused for 24 hours; a record exactly 24 hours old is read again. Suggestion blocks are held for 30 minutes, at most 256 (the oldest dropped when full), and only if at most 100,000 characters long. (DSC-BR-11, DSC-BR-12)
- **BR-37 – Robots rule.** A 404 or 410 allows everything; any other non-2xx or failed read refuses page access. Longest matching rule decides; equal length, allow wins. (DSC-BR-13)
- **BR-38 – Reports only when complete.** A report is built only when status is done and both the comparison and SWOT data exist. (RPT-BR-01)
- **BR-39 – One refusal for unavailable comparisons.** A comparison that is someone else's, outside the owner's window, or missing gets the same "Comparison not found.". (RPT-BR-03, CMP-BE-22)
- **BR-40 – Report naming and no stored copy.** Reports are built per request and not kept; file names follow `competitor-lens-comparison-<id>`. (RPT-BR-05, RPT-BR-09)
- **BR-41 – Competitor count on reports.** The count shown is the stored count the comparison used. If none is stored, it is the number of competitors in the saved list. If that is also missing, it is the number of products in the feature matrix minus one, never below zero. (RPT-BR-06)
- **BR-42 – Vendor alert and ranking.** The alert triggers at 5 or more qualifying records in 24 hours (4 does not). Ranking is capped at 100 vendors. Period filters look back a fixed 7, 30 or 90 days; "all" has no lower bound. A vendor that fails more than once in one comparison counts once. Site identity ignores scheme, case and `www.`. (ADM-BR-05..09)
- **BR-43 – Oversight paging and search.** Page size 1 to 100, default 25 on the API (the admin screens request 20). Search text at most 200 characters; empty search applies no filter. (ADM-BR-03, ADM-BR-04)
- **BR-44 – Oversight is read-only.** Viewing never alters a record. (ADM-BR-02)
- **BR-45 – Legal documents are versioned.** Publishing creates the next version for that document type, makes it active, and makes the previous active version inactive. Each document type has its own version sequence. Both types must be active before members can sign in and accept. (Code only: `routes/legal.ts`, `lib/legal-consent.ts`)
- **BR-46 – Database rules are not bypassable.** Row-level security is forced, so even table owners are bound by the rules. (SEC-BR-02)

---

## 6. Screens

Each screen is one mockup file under `mockups/`. States are sections of that file, except where noted in the mockup index.

| Screen ID | Name | Purpose | Requirements covered |
|---|---|---|---|
| SCR-01 | Sign in | Lets a visitor start Google sign-in and see sign-in errors | FR-01, FR-02, FR-06 |
| SCR-02 | Access check | Shows the placeholder, and the retry state, while the gate confirms access | FR-15, FR-16, FR-17 |
| SCR-03 | Legal review (consent) | Lets a person read both current documents and accept or decline | FR-19, FR-20, FR-21, FR-25 |
| SCR-04 | Pending approval | Explains that approval is waiting, with sign-out | FR-10, FR-13, FR-18, FR-25 |
| SCR-05 | Access blocked | Explains the account is blocked, with sign-out | FR-10, FR-14, FR-18 |
| SCR-06 | Analysis workspace | Submit an analysis, view history, progress and results, export, settings and allowance | FR-07, FR-08, FR-37..FR-47, FR-58..FR-68, FR-98, FR-106, FR-120 |
| SCR-07 | Admin: Users | Approve, block and change roles of members | FR-27..FR-33, FR-115 |
| SCR-08 | Admin: All comparisons | Read-only list and detail of every comparison, with export | FR-99, FR-107, FR-109, FR-110, FR-114 |
| SCR-09 | Admin: AI activity | Read-only AI audit ledger | FR-97, FR-114, FR-115 |
| SCR-10 | Admin: Vendor access | Vendor read failures, alert and period filter | FR-111, FR-112, FR-113, FR-114 |
| SCR-11 | Admin: Settings | Competitor count limits and read-only limits | FR-35, FR-36, FR-41 |
| SCR-12 | Admin: Legal documents | Publish versions, view history and consent events | FR-22, FR-23, FR-24 |
| SCR-13 | Page not found | Shown for any unknown address | FR-116, FR-117 |
| SCR-14 | Page error fallback | Shown when a page crashes | FR-118 |

## 7. Assumptions

- A-01: The code is the source of truth for behaviour. Where an area file and the code differ, the code is recorded and the difference is an open question.
- A-02: Priorities follow the area files. Items added from code (FR-19..FR-26, FR-73) are Must because the frontend renders them and the API enforces them.
- A-03: The package is as built. No new behaviour is proposed. Items in planned work are recorded as operator steps, not roadmap items, because the source has no roadmap.
- A-04: Consolidated IDs (FR, BR, SCR and AC) are new in this package. Area IDs are kept in the Source column so the original package can still be traced.
- A-05: The legal-consent feature has no area file, so it is specified here from code. It is listed as a gap in acceptance-criteria.md until an owner confirms it.
- A-06: Mockups use sample data that is not real. Email samples use the `example.com` domain, and company names are the examples the app itself shows (notion.so, hubspot.com).
- A-07: "Workspace" means the `/` analysis page. "Admin" means `/admin`.
- A-08: Screens are the pages and gate states the frontend renders. The test-only sign-in route and the health route are back end only and have no screen.

## 8. Open questions

- Q-01: **Decided (product owner):** a block or demotion by an administrator stands. A listed admin who was blocked or demoted is not re-approved at sign-in; the admin list only grants admin on first sign-in. The code still re-approves at every sign-in, so the code and AUTH-BR-03 / ACC-BR-04 must change. Owner: product owner.
- Q-02: Code defaults both `AI_PROVIDER` and `SEARCH_PROVIDER` to `firecrawl` (`lib/analysis-provider.ts`). The area files and `replit.md` say `gemini` for `AI_PROVIDER` and name a removed search provider for `SEARCH_PROVIDER` (AIP-BE-01, AIP-BE-02, DSC-BE-01). **Decided (owner):** both `SEARCH_PROVIDER` and `AI_PROVIDER` default to `firecrawl`, as in the code. Gemini or OpenAI does the comparison and SWOT only when `AI_PROVIDER` is set to `gemini` or `openai`. Update the area files and replit.md to match (AIP-BE-01, AIP-BE-02, DSC-BE-01). Owner: owner.
- Q-03: The dashboard labels providers 'Live · OpenAI', 'Demo · Gemini', 'Live · Firecrawl' and 'Demo · Mock'. **Decided (product owner):** keep the current labels. AIP-FE-04 must drop its label for the removed search provider. Owner: product owner.
- Q-04: **Decided (product owner):** the admin tab bar keeps six tabs, including "Legal documents". Update ADM-FE-01 to describe six.
- Q-05: **Parked (owner asked for more detail first).** The consent flow stores a pending identity and the consent flags in the session (`routes/auth.ts`, `routes/legal.ts`). AUTH-BE-19 and the README say the session holds only the user ID. Confirm which is intended and update the security description. Owner: security owner.
- Q-06: **Decided (product owner):** the legal-consent feature (FR-19..FR-26) is accepted as specified in this package. No separate area package is needed. Owner: product owner.
- Q-07: **Decided (owner):** mock mode makes no external calls at all: no AI, no search and no website reads. The code still reads vendor sites in mock mode, so it must change. Matches `replit.md`. Owner: owner.
- Q-08: **Decided (owner):** one retry for malformed output, a timeout, or an unreachable provider (BR-31). Update the memory note to match. Owner: owner.
- Q-09: **Decided (product owner):** the allowance is a rolling 24-hour window. The dashboard wording changes to say so, in place of "resets with the daily allowance". Owner: product owner.
- Q-10: **Decided (owner):** the API contract is updated to the code's messages, including the message for a default above the maximum. Owner: owner.
- Q-11: **Decided (owner):** logout marks the session row expired; it does not delete it. Update `replit.md` to say so. Expired rows are never deleted, so a retention task is needed (see risk R-09 in the solution design). Owner: owner.
- Q-12: **Decided (owner):** the API contract documents HTTP 409 for both CSV and PDF export, as the code does. Owner: owner.
- Q-13: **Decided (product owner):** the not-found page uses plain user wording, with no developer text, and links to the home page. The exact sentence is still to be written. Owner: product owner.
- Q-14: **Decided (owner):** accepted as is. The owner database role must bypass RLS for start-up seeds to work. Document this in the deployment notes. The code does not check it. Owner: owner.
- Q-15: **Decided (owner):** no fix. A live run may overwrite the sweeper's "Interrupted, please retry" result. Accepted as a known limitation (see risk R-09 in the solution design). Owner: owner.
- Q-16: **Decided (owner):** the search timeout message says 4 minutes 40 seconds. Fix the area file, which says five minutes. Owner: owner.
- Q-17: **Decided (owner):** correct the code comment. Without `SESSION_SECRET` the app starts with sessions disabled, as `replit.md` describes; the comment must not say it fails closed. Owner: owner.
- Q-18: **Decided (product owner):** the bootstrap rule stays. While no legal document is active, only an existing administrator can sign in, and is sent to `/admin` to publish. Everyone else sees "Sign-in is not open yet".
- Q-19: **Decided (owner):** no planned features are in scope now. FR-132 (operator steps) covers the remaining production database work. Owner: owner.
- Q-20: **Decided (product owner):** keep the label "Done" for stage 5 and the "Step n of 5" status line. Owner: product owner.
- Q-21: **Decided (owner):** admin list pages show 25 rows per page, matching the API default. The admin pages change from 20 to 25 (ADM-BR-03). Owner: owner.
- Q-22: **Decided (owner):** test-only items stay Must, as in the area files. FR-12 and FR-82 are now Must. Owner: owner.
- Q-23: **Decided (owner):** (a) the Gemini grounding search and its suggestion block are removed; Firecrawl alone provides alternative options. This removes FR-74, C-21 and D-17 and changes FR-71. (b) Website reading moves to Firecrawl scraping; the direct fetch and its SSRF guard (FR-75 to FR-81, C-20) must be rewritten. Both need code changes and updates to the area files and the solution design. Owner: owner.
