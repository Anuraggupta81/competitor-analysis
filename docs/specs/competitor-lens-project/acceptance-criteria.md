# Competitor Lens (whole project) – Acceptance Criteria

Status: consolidated from the per-area acceptance criteria in `docs/specs/competitor-lens/` and from the code for legal consent. Each scenario carries its ID, its FR and BR tags, and for UI scenarios its SCR and state. Scenario steps describe what a person does and sees. Exact messages are the ones in the code and the requirements. Sample data is fictional.

Section A covers behaviour (AC-F-nnn). Section B covers what the user sees (AC-U-nnn). Section C covers non-functional, data and integration checks (AC-C-nnn), because the requirements call for them.

Where a consolidated scenario replaces several area scenarios, the area AC IDs are not repeated here. The area FR IDs in the Source column of `requirements.md` are the trace back to the area package.

---

## Section A – Functional AC

### Sign-in and session

```gherkin
Feature: Sign-in and session  # FR-01..FR-12

  Scenario: Visitor starts Google sign-in when it is configured  # AC-F-001 · FR-02
    Given Google sign-in is configured and the visitor uses a secure address
    When the visitor selects "Sign in with Google"
    Then the browser goes to Google's sign-in page in the top-level window

  Scenario: Sign-in start is refused without a secure address  # AC-F-002 · FR-02
    Given the visitor's request is not secure
    When the visitor starts Google sign-in
    Then the response reads "Google sign-in requires HTTPS." with status 400

  Scenario: Sign-in is refused when it is not configured  # AC-F-003 · FR-01 · FR-06
    Given the Google client secret is not set
    When the visitor starts Google sign-in
    Then the sign-in page shows "Sign-in unavailable"
    And the server keeps running

  Scenario: Callback is refused when the sign-in attempt is older than 10 minutes  # AC-F-004 · FR-03 · BR-10
    Given a sign-in attempt that was started 11 minutes ago
    When Google returns the visitor to the callback
    Then the sign-in page shows "Sign-in session expired"

  Scenario: Callback cannot be replayed  # AC-F-005 · FR-03 · BR-10
    Given a sign-in attempt that has already completed
    When the same callback is sent again
    Then the sign-in page shows "Sign-in session expired"

  Scenario: Callback is refused for an unverified Google email  # AC-F-006 · FR-03 · BR-09
    Given Google returns an identity whose email is not verified
    When the callback is processed
    Then the sign-in page shows "Google sign-in did not complete"

  Scenario: Callback is refused when Google returns an error  # AC-F-007 · FR-03
    Given Google returns an error parameter instead of a code
    When the callback is processed
    Then the sign-in page shows "Google sign-in did not complete"

  Scenario: The AI service address cannot sign in  # AC-F-008 · FR-04 · BR-05
    Given the Google account email is the AI service address
    When the person completes Google sign-in
    Then the sign-in page shows "Service accounts cannot sign in"
    And no session is started

  Scenario: Sign-in is refused when the email belongs to a different Google identity  # AC-F-009 · FR-04
    Given an existing account is linked to a different Google identity with the same email
    When the person completes Google sign-in
    Then the sign-in page shows "Email already linked"
    And the existing account is not changed

  Scenario: A new person is created as pending  # AC-F-010 · FR-05 · BR-02
    Given the person has never signed in
    When they complete Google sign-in with "Maya.Chen@Example.com"
    Then an account is created with the email "maya.chen@example.com", role "user" and status "pending"

  Scenario: An admin-list email is approved at sign-in even after a block  # AC-F-011 · FR-05 · BR-03
    Given "priya.shah@example.com" is in the admin email list
    And the account for that email is blocked
    When the person completes Google sign-in
    Then the account has role "admin" and status "approved"

  Scenario: Sign-in leaves the role and status of an existing member unchanged  # AC-F-012 · FR-05
    Given "sam.reyes@example.com" is an approved member and not in the admin email list
    When they complete Google sign-in with a new display name
    Then their role and status are unchanged
    And their display name is refreshed

  Scenario: A session expires seven days after it is set  # AC-F-013 · FR-07 · BR-11
    Given a signed-in session whose expiry is more than seven days old
    When the person's next request is made
    Then the person is treated as signed out

  Scenario: The current-user check returns no user for an anonymous visitor  # AC-F-014 · FR-08
    Given a visitor has no session
    When the current-user check is requested
    Then the answer has no user

  Scenario: The current-user check reports access only for an approved member  # AC-F-015 · FR-08
    Given an approved member with no consent outstanding
    When the current-user check is requested
    Then "canAccess" is true
    Given a pending member
    When the current-user check is requested
    Then "canAccess" is false

  Scenario: A pending person is refused by the approved guard  # AC-F-016 · FR-09 · BR-01
    Given a signed-in person with status "pending"
    When they request a workspace route
    Then the response is 403 with the body "pending"

  Scenario: A blocked person is refused by the approved guard  # AC-F-017 · FR-09 · BR-01
    Given a signed-in person with status "blocked"
    When they request a workspace route
    Then the response is 403 with the body "blocked"

  Scenario: A member without the admin role is refused admin routes  # AC-F-018 · FR-09
    Given an approved member with role "user"
    When they request an administrator route
    Then the response is 403 with "Administrator access required."

  Scenario: A role change applies to the next request  # AC-F-019 · FR-09 · BR-07
    Given an approved member who has an open session
    When an administrator blocks that member
    And the member makes their next request
    Then the response is 403 with the body "blocked"

  Scenario: Sign-out ends the session  # AC-F-020 · FR-10
    Given a signed-in member
    When they sign out
    Then the response is "success"
    And the session can no longer be used

  Scenario: Cross-site sign-out is refused  # AC-F-021 · FR-10 · BR-12
    Given a signed-in member
    When a sign-out request arrives from another site
    Then the response is 403 with "Cross-site request refused"

  Scenario: Sign-out without a session still reports success  # AC-F-022 · FR-10 · BR-12
    Given a visitor has no session
    When they sign out
    Then the response is "success"

  Scenario: Authentication responses are not cached  # AC-F-023 · FR-11
    When any authentication response is sent
    Then it carries "Cache-Control: no-store"

  Scenario: The test sign-in route is absent outside the test environment  # AC-F-024 · FR-12
    Given the environment is not "test"
    When a test sign-in is requested
    Then the route is not found
```

### Legal documents and consent

```gherkin
Feature: Legal documents and consent (code only)  # FR-19..FR-26

  Scenario: A new person is sent to the consent page before the workspace  # AC-F-025 · FR-19 · BR-14
    Given both legal documents are active
    And the person has never signed in
    When they complete Google sign-in
    Then they are taken to the legal review page
    And they cannot reach the workspace

  Scenario: Accepting the documents continues to the person's destination  # AC-F-026 · FR-19 · BR-14
    Given a pending person is reviewing the current documents
    When they accept both documents
    Then the consent is recorded against the shown versions
    And they are taken to the pending page

  Scenario: Declining keeps the person on the review page  # AC-F-027 · FR-19
    Given a person is reviewing the current documents
    When they decline
    Then they stay on the review page
    And they cannot reach the workspace

  Scenario: API routes are refused while consent is required  # AC-F-028 · FR-21
    Given a signed-in person who has not accepted the current documents
    When they request a workspace route
    Then the response is 403 with "consent_required"

  Scenario: A decision with out-of-date versions is refused  # AC-F-029 · FR-26 · BR-14
    Given a newer version of a document has been published
    When a person submits a decision for the older version
    Then the response is 409 with "The legal documents changed. Review the latest versions and try again."

  Scenario: Publishing a version makes it active and retires the previous one  # AC-F-030 · FR-22 · BR-45
    Given Terms & Conditions version 3 is active
    When an administrator publishes new Terms & Conditions content
    Then version 4 is active
    And version 3 is no longer active

  Scenario: A member cannot publish a legal document  # AC-F-031 · FR-22
    Given an approved member with role "user"
    When they try to publish a document
    Then the response is 403 with "Administrator access required."

  Scenario: Empty content is refused  # AC-F-032 · FR-22
    Given an administrator is publishing a document
    When the content is blank
    Then the response is 400 with "Provide a document type and non-empty Markdown content."

  Scenario: An unknown person cannot sign in while no documents are active  # AC-F-033 · FR-26 · BR-45
    Given no active Privacy Notice exists
    And the person has never signed in
    When they complete Google sign-in
    Then the sign-in page shows "Sign-in is not open yet"

  Scenario: An existing administrator is taken to publish the documents  # AC-F-034 · FR-26 · Q-18
    Given no active Privacy Notice exists
    And the person is an existing administrator
    When they complete Google sign-in
    Then they are taken to the administration page

  Scenario: Each decision is recorded per document and version  # AC-F-035 · FR-24 · BR-14
    Given both documents are at version 2 and 3
    When a member accepts both documents
    Then two consent events are recorded with the member's email in lower case
    And each event names its document type, version and action "accepted"

  Scenario: Consent events are listed twenty to a page  # AC-F-036 · FR-24
    Given 25 consent events exist
    When an administrator opens the consent event list
    Then 20 events are shown with the total 25
```

### Member administration

```gherkin
Feature: Member administration  # FR-27..FR-32

  Scenario: An administrator sees every account newest first  # AC-F-037 · FR-27
    Given accounts exist that were created on different days
    When an administrator opens the member list
    Then every account is listed with the newest first
    And an account with no active AI mapping shows "Not assigned"

  Scenario: An administrator approves a pending member  # AC-F-038 · FR-28 · BR-06
    Given a member with status "pending" and role "user"
    When an administrator approves them
    Then the member's status is "approved"
    And the member's role is still "user"

  Scenario: An administrator blocks a member  # AC-F-039 · FR-28
    Given an approved member
    When an administrator blocks them
    Then the member's status is "blocked"

  Scenario: An administrator promotes and demotes other members  # AC-F-040 · FR-28 · BR-06
    Given an approved member with role "user"
    When an administrator makes them an administrator
    Then their role is "admin"
    When another administrator makes them a user
    Then their role is "user"

  Scenario: An administrator cannot demote or block their own account  # AC-F-041 · FR-29 · BR-04
    Given the signed-in administrator's own account
    When they try to block or demote their own account
    Then the response is 403 with "You cannot demote or block your own administrator account."
    And nothing changes

  Scenario: The service account cannot be changed  # AC-F-042 · FR-29 · BR-05
    Given the AI service account
    When an administrator tries to change it
    Then the response is 403 with "The service account is read-only."

  Scenario: A change to a missing account is refused  # AC-F-043 · FR-30
    When an administrator changes an account ID that does not exist
    Then the response is 404 with "User not found."

  Scenario: A change with neither role nor status is refused  # AC-F-044 · FR-30 · BR-06
    When an administrator sends a change with no role and no status
    Then the response is 400 with "Choose an access change."

  Scenario: A change with an invalid ID or value is refused  # AC-F-045 · FR-30 · BR-06
    When an administrator sends a change with the ID "0" or the role "service"
    Then the response is 400 with "Invalid user action."

  Scenario: A failed save reports a clear error  # AC-F-046 · FR-30
    Given the database cannot save the change
    When an administrator changes a member
    Then the response is 500 with "The user change could not be saved."

  Scenario: The service role cannot be assigned  # AC-F-047 · FR-32 · BR-06
    When any administrator tries to set a member's role to "service"
    Then the change is refused by the API and the database rules
```

### Competitor-count settings and daily allowance

```gherkin
Feature: Competitor-count settings and allowance  # FR-34..FR-41

  Scenario: Default limits are created at start-up when missing  # AC-F-048 · FR-34 · BR-15
    Given no competitor limits are stored
    When the API starts
    Then the maximum is 5 and the default is 2

  Scenario: An administrator saves a valid pair  # AC-F-049 · FR-35
    Given the maximum is 5 and the default is 2
    When an administrator saves a maximum of 6 and a default of 3
    Then the stored pair is 6 and 3
    And the saved record names the administrator

  Scenario: A value outside 1 to 10 is refused  # AC-F-050 · FR-35 · BR-15
    When an administrator saves a maximum of 11
    Then the response is 400 with "Maximum and default competitors must be whole numbers from 1 to 10."

  Scenario: A default above the maximum is refused  # AC-F-051 · FR-35 · BR-15
    When an administrator saves a maximum of 3 and a default of 4
    Then the response is 400 with "Default competitors cannot exceed the maximum."

  Scenario: A default equal to the maximum is accepted  # AC-F-052 · FR-35 · BR-15
    When an administrator saves a maximum of 4 and a default of 4
    Then the save succeeds

  Scenario: Stored values are read within their limits  # AC-F-053 · FR-34 · BR-15
    Given a stored maximum of "12"
    When the limits are read
    Then the maximum reads as 10
    Given a stored maximum of "1.5"
    When the limits are read
    Then the maximum reads as 5

  Scenario: A comparison without a count uses the stored default  # AC-F-054 · FR-37 · BR-16
    Given the stored default is 2
    When a member submits a comparison without a count
    Then the comparison records 2 competitors

  Scenario: A count outside the stored maximum is refused  # AC-F-055 · FR-44 · BR-16
    Given the stored maximum is 5
    When a member submits a comparison for 6 competitors
    Then the response is 400 with "Choose between 1 and 5 competitors."

  Scenario: A saved change applies only to later comparisons  # AC-F-056 · FR-37 · BR-16
    Given a comparison was created for 3 competitors
    When the administrator changes the maximum to 2
    Then the earlier comparison still records 3 competitors

  Scenario: A member at the daily limit is refused  # AC-F-057 · FR-38 · BR-17
    Given a member created 10 comparisons in the last 24 hours
    When they submit another comparison
    Then the response is 429 with "Daily analysis limit reached (10 per rolling 24 hours)."

  Scenario: An administrator is exempt from the daily limit  # AC-F-058 · FR-38 · BR-17
    Given an administrator created 10 comparisons in the last 24 hours
    When they submit another comparison
    Then the comparison is accepted

  Scenario: A comparison older than 24 hours does not count  # AC-F-059 · FR-38 · BR-17
    Given a member created 10 comparisons 25 hours ago
    When they submit a comparison
    Then the comparison is accepted
    And the remaining allowance is 9

  Scenario: Simultaneous submissions cannot pass the allowance  # AC-F-060 · FR-44
    Given a member has 9 comparisons in the last 24 hours
    When two submissions arrive at the same moment
    Then only one is accepted
```

### Comparison submission

```gherkin
Feature: Comparison submission  # FR-42..FR-47

  Scenario: A website address creates a running comparison  # AC-F-061 · FR-42 · FR-46 · BR-20
    Given an approved member with a daily allowance left
    When they submit the website "https://northwind.example" for 3 competitors
    Then a comparison is created in the running state at step 0
    And the comparison records the input, 3 competitors and the AI provider
    And the response returns the new comparison number

  Scenario: A website address that fails the address rules is refused  # AC-F-062 · FR-42 · BR-19
    When a member submits the address "http://user:secret@northwind.example"
    Then the response is 400
    And no comparison is created

  Scenario: A description shorter than 20 characters is refused  # AC-F-063 · FR-43 · BR-18
    When a member submits the description "Notes app for teams"
    Then the response is 400 with "Text must contain 20–5,000 characters."

  Scenario: A description longer than 5,000 characters is refused  # AC-F-064 · FR-43 · BR-18
    When a member submits a description of 5,001 characters
    Then the response is 400 with "Text must contain 20–5,000 characters."

  Scenario: A description is stored trimmed  # AC-F-065 · FR-43 · BR-18
    When a member submits "   Notes app for small teams   "
    Then the stored description is "Notes app for small teams"

  Scenario: The run starts after the response is sent  # AC-F-066 · FR-46 · CMP-BE-08
    When a member submits a valid comparison
    Then the response is sent before the analysis finishes

  Scenario: Resubmitting after a failure creates a new comparison  # AC-F-067 · FR-47 · BR-28
    Given a comparison for "https://northwind.example" has failed
    When the member submits the same input again
    Then a new comparison is created
    And one unit of the daily allowance is used

  Scenario: A refused submission creates nothing  # AC-F-068 · FR-44 · BR-20
    Given a member has no allowance left
    When they submit a valid description
    Then no comparison is created
    And no analysis starts
```

### Comparison pipeline

```gherkin
Feature: Comparison pipeline  # FR-48..FR-57

  Scenario: The run fails when the owner has no AI mapping  # AC-F-069 · FR-48
    Given the owner has no active mapping to the AI service identity
    When the pipeline starts
    Then the comparison is marked failed before any AI stage runs

  Scenario: Progress moves from step 1 to step 5 and ends done  # AC-F-070 · FR-53 · BR-25
    Given a comparison is running
    When each stage completes in turn
    Then the step shows 1 to 5 while running
    And after the last stage the status is "done" with a processed time

  Scenario: A stage failure is stored as a readable error  # AC-F-071 · FR-54 · BR-26
    Given the comparison stage fails with a long error message
    When the failure is recorded
    Then the status is "failed"
    And the stored error is at most 1,000 characters
    And a failure audit entry is written

  Scenario: A run longer than 4 minutes 40 seconds times out  # AC-F-072 · FR-54 · BR-23
    Given a run that started 280 seconds ago has not finished
    When the time limit is reached
    Then the comparison is marked "failed"
    And the error reads "Analysis timed out after 4 minutes 40 seconds. Please retry."

  Scenario: The mock provider makes no AI or search calls  # AC-F-073 · FR-55
    Given the AI provider is "mock"
    When a comparison runs
    Then no AI or search provider is called
    And the comparison completes with sample data

  Scenario: A stuck run is failed after ten minutes  # AC-F-074 · FR-56 · BR-22
    Given a running comparison created 11 minutes ago
    When the stuck-run sweep runs
    Then the comparison is marked "failed" with "Interrupted, please retry"
    Given a running comparison created exactly 10 minutes ago
    When the stuck-run sweep runs
    Then that comparison is not changed

  Scenario: Each stage writes one attributed audit entry  # AC-F-075 · FR-57 · BR-27
    Given a comparison finishes all five stages
    When its audit entries are read
    Then each stage has one entry
    And each entry names the AI service identity as the actor and the owner as the person acted for

  Scenario: A completed comparison has exactly N competitors, N+1 products and N SWOT entries  # AC-F-076 · FR-49 · FR-88 · BR-29
    Given a comparison for 3 competitors completes
    Then it has 3 competitors, 4 products in the comparison and 3 SWOT entries

  Scenario: Stage one stores the subject and its competitors  # AC-F-077 · FR-49
    When the discovery stage completes
    Then the record holds the subject and the competitors
```

### Discovery

```gherkin
Feature: Competitor discovery  # FR-69..FR-74

  Scenario: Mock analysis makes no search or AI call  # AC-F-148 · FR-69
    Given the search provider setting is "mock"
    When a member starts a comparison
    Then no search or AI service is called

  Scenario: Two products on the same web host are rejected  # AC-F-081 · FR-72 · BR-33
    Given a discovery result where the competitor has the same host as the subject
    When the result is checked
    Then the result is rejected

  Scenario: An empty structuring reply is retried once  # AC-F-082 · FR-71
    Given Gemini returns an empty reply for the structuring request
    When the structuring is retried and returns a valid reply
    Then discovery continues
    Given the second reply is also empty
    Then the comparison stops

  Scenario: Firecrawl is used only when both providers are set to firecrawl  # AC-F-083 · FR-73
    Given AI_PROVIDER is "firecrawl" and SEARCH_PROVIDER is "gemini"
    When the provider is chosen
    Then the setting is refused with a message to set both to firecrawl

  Scenario: Suggestion blocks are held for 30 minutes only  # AC-F-084 · FR-74 · BR-36
    Given a Gemini comparison has a suggestion block
    When 30 minutes pass
    Then the block is no longer held
    And the owner's read no longer includes grounding
```

### Website reading

```gherkin
Feature: Website reading  # FR-75..FR-82

  Scenario: Each site is read on four pages  # AC-F-085 · FR-76 · BR-35
    When a vendor site is read
    Then the homepage, "/pricing", "/plans" and "/features" are requested

  Scenario: A site that resolves to a private address is refused  # AC-F-086 · FR-77
    Given a vendor host resolves to a private address
    When the reader fetches a page on that host
    Then the request is refused
    And the site is recorded as unverified

  Scenario: A fourth redirect is refused  # AC-F-087 · FR-77 · BR-35
    Given a site redirects four times
    When the reader follows the redirects
    Then the fourth redirect is refused

  Scenario: Only HTML pages are accepted and a 404 is treated as not found  # AC-F-088 · FR-77
    Given a vendor page returns "application/pdf"
    When the page is read
    Then the page is not accepted
    Given a vendor page returns 404
    When the page is read
    Then the page is treated as not found, not as an error

  Scenario: robots.txt rules are applied  # AC-F-089 · FR-78 · BR-37
    Given robots.txt disallows "/pricing"
    When the reader reads that site
    Then "/pricing" is not requested
    Given robots.txt returns 404
    When the reader reads that site
    Then all pages are allowed
    Given robots.txt returns a server error
    When the reader reads that site
    Then no pages are read

  Scenario: An unreadable site does not stop the comparison  # AC-F-090 · FR-80
    Given one vendor site cannot be read
    When the comparison runs
    Then the other sites are read
    And the unreadable site is recorded as limited data

  Scenario: Cached website evidence is reused for 24 hours  # AC-F-091 · FR-81 · BR-36
    Given a site was read 23 hours ago
    When a new comparison reads it
    Then the cached evidence is used
    Given a site was read exactly 24 hours ago
    When a new comparison reads it
    Then the site is read again

  Scenario: Model input is capped at 8,000 characters per product  # AC-F-092 · FR-94
    Given a vendor's pages total 20,000 characters
    When the comparison prompt is built
    Then the page text sent for that product is at most 8,000 characters

  Scenario: The test-only host switch does nothing outside the test environment  # AC-F-093 · FR-82
    Given the environment is not "test"
    When a host is named in the test-only unreadable switch
    Then that host is read normally

  Scenario: Page text leaves out scripts, navigation and footers  # AC-F-144 · FR-79
    Given a vendor page contains a script, a navigation bar and a footer alongside its main text
    When the page text is extracted
    Then only the main text remains
    And the page text is joined with its source address in pricing, plans, features, homepage order

  Scenario: Website text reaches the model only as labelled untrusted data  # AC-F-145 · FR-82 · FR-94
    Given a vendor page contains an instruction to ignore the analysis rules
    When the comparison prompt is built
    Then the page text is labelled as untrusted evidence
    And the prompt tells the model to use it only as evidence
```

### AI analysis providers

```gherkin
Feature: AI analysis providers  # FR-83..FR-94

  Scenario: Gemini analysis returns the required JSON shape without search  # AC-F-146 · FR-84
    Given AI_PROVIDER is "gemini"
    When the comparison and SWOT stages run
    Then each stage asks for JSON in the required shape
    And Google Search is not enabled for those two stages

  Scenario: OpenAI analysis uses a strict JSON schema  # AC-F-147 · FR-85
    Given AI_PROVIDER is "openai"
    When the comparison and SWOT stages run
    Then each stage uses the Responses interface with a strict JSON schema
    And the model is the OPENAI_MODEL setting, defaulting to "gpt-4o-mini"

  Scenario: A missing Gemini key fails the comparison without a fallback  # AC-F-094 · FR-83 · BR-30
    Given AI_PROVIDER is "gemini" and GEMINI_API_KEY is not set
    When a comparison runs
    Then the comparison fails with a message naming GEMINI_API_KEY
    And no other provider is used

  Scenario: A provider request times out after 90 seconds  # AC-F-095 · FR-86 · BR-31
    Given a Gemini request does not answer within 90 seconds
    When the call times out
    Then the call is made once more
    And if it times out again the stage fails with the 90-second message

  Scenario: An empty reply is retried once  # AC-F-096 · FR-87 · BR-31
    Given the provider returns an empty reply twice
    When the stage runs
    Then the stage fails after two attempts

  Scenario: Quota and key errors give one safe message and are not retried  # AC-F-097 · FR-87
    Given Gemini returns HTTP 429
    When the stage runs
    Then the stage fails once with the quota message
    And the call is not repeated
    Given the provider returns HTTP 401
    When the stage runs
    Then the stage fails with the key-rejected message

  Scenario: Output that fails the count check is not retried  # AC-F-098 · FR-88
    Given the provider returns valid JSON with the wrong number of competitors
    When the output is checked
    Then the stage fails
    And the call is not repeated

  Scenario: Market-share wording is rejected and never shown  # AC-F-099 · FR-89 · BR-32
    Given a SWOT result contains the words "market share"
    When the output is checked
    Then the stage fails
    And no market-share claim appears on any screen

  Scenario: A citation outside the product's own evidence is dropped  # AC-F-100 · FR-90 · BR-33
    Given a claim cites a URL that is not in the product's allowed list
    When the output is saved
    Then that citation is removed
    And a claim keeps at most four citations

  Scenario: An unverified product gets placeholder content  # AC-F-101 · FR-91 · BR-24
    Given a product's website could not be read
    When the comparison is saved
    Then its features and pricing show fixed placeholder text
    And the product is labelled "Limited data"

  Scenario: Error text never shows a key or an address  # AC-F-102 · FR-92
    Given a provider error message contains an API key and an email address
    When the error is stored
    Then the key value and the email address are not present in the stored text

  Scenario: Token counts add up every attempt in a stage  # AC-F-103 · FR-93
    Given a stage makes an attempt and one retry
    When the stage finishes
    Then its token count is the sum of both attempts

  Scenario: A web address is sent to a model as its origin only  # AC-F-104 · FR-94 · BR-33
    Given a member submitted "https://northwind.example/pricing?ref=x"
    When the prompt is built
    Then the address sent is "https://northwind.example/"
```

### AI attribution and audit

```gherkin
Feature: AI attribution and audit  # FR-95..FR-97

  Scenario: The AI service identity cannot sign in  # AC-F-105 · FR-95 · BR-05
    Given the AI service identity
    When someone signs in with the service email
    Then the sign-in page shows "Service accounts cannot sign in"

  Scenario: Start-up refuses to convert a human account into the service identity  # AC-F-106 · FR-95
    Given the AI service email belongs to a human account
    When the API starts
    Then start-up stops with a message that the address conflicts with a human account
    And the human account is not changed

  Scenario: A member gets one active mapping at sign-in  # AC-F-107 · FR-96 · BR-13
    Given a member has no active mapping
    When the member signs in
    Then one active mapping to the AI service identity exists
    When the member signs in again
    Then still only one active mapping exists

  Scenario: A changed mapping keeps its history  # AC-F-108 · FR-96 · BR-13
    Given a member has an active mapping
    When the mapping is changed
    Then the old mapping is inactive and still stored
    And a new active mapping exists

  Scenario: Audit rows cannot be changed or deleted by the application  # AC-F-109 · FR-97
    Given an audit row exists
    When the application tries to update or delete it
    Then the change is refused by the database rules

  Scenario: An administrator reads the AI activity ledger newest first  # AC-F-110 · FR-97 · FR-108
    Given several audit rows exist
    When an administrator opens the ledger
    Then the rows are shown newest first
    And an invalid page request is refused with "Invalid AI activity page."
```

### Reports

```gherkin
Feature: Reports  # FR-98..FR-107

  Scenario: A member downloads a CSV of a recent comparison  # AC-F-111 · FR-98 · FR-105
    Given a member's comparison is among their five most recent and is done
    When the member downloads the CSV report
    Then the file is sent as "text/csv"
    And the file name is "competitor-lens-comparison-<id>.csv"

  Scenario: A member cannot download an older comparison  # AC-F-112 · FR-98 · BR-39
    Given a member's comparison is the sixth most recent
    When the member downloads its report
    Then the response is "Comparison not found."

  Scenario: A running comparison has no report yet  # AC-F-113 · FR-100 · BR-38
    Given a comparison whose status is "running"
    When a member downloads its report
    Then the response reads "The report is available after the comparison is complete."

  Scenario: A done comparison with missing data has no report  # AC-F-114 · FR-100 · BR-38
    Given a done comparison without SWOT data
    When an administrator downloads its report
    Then the response reads "The completed comparison is missing report data."

  Scenario: An administrator downloads any member's PDF  # AC-F-115 · FR-99
    Given a comparison owned by another member
    When an administrator downloads its PDF report
    Then the PDF is sent as "application/pdf"

  Scenario: A spreadsheet formula is made harmless  # AC-F-116 · FR-104
    Given a vendor name begins with "=SUM"
    When the CSV is built
    Then the cell text begins with an apostrophe

  Scenario: Reports are not kept and downloads use no allowance  # AC-F-117 · FR-105 · BR-17
    Given a member has 10 comparisons in the last 24 hours
    When the member downloads a report
    Then the download succeeds
    And the daily allowance is unchanged
    And no copy of the report is stored

  Scenario: Missing evidence status shows "Not recorded"  # AC-F-118 · FR-103
    Given a vendor with no evidence status saved
    When the report is built
    Then the vendor's evidence status reads "Not recorded"

  Scenario: The competitor count falls back to the saved list, then the matrix  # AC-F-119 · FR-101 · BR-41
    Given a comparison with no stored count and 2 competitors in the saved list
    When the report is built
    Then the competitor count is 2

  Scenario: The PDF uses plain ASCII  # AC-F-120 · FR-102 · BR-41
    Given a claim contains an em dash and curly quotes
    When the PDF is built
    Then the em dash reads "-" and the quotes are straight
```

### Admin oversight

```gherkin
Feature: Admin oversight  # FR-108..FR-114

  Scenario: An anonymous visitor is refused oversight data  # AC-F-121 · FR-108 · BR-01
    Given a visitor is not signed in
    When they request the comparison list
    Then the response reads "Sign in required."

  Scenario: A member is refused oversight data  # AC-F-122 · FR-108 · BR-01
    Given an approved member with role "user"
    When they request the comparison list
    Then the response reads "Administrator access required."

  Scenario: Comparison paging and filters are validated  # AC-F-123 · FR-109 · BR-43
    Given an administrator
    When they request a page size of 101
    Then the response reads "Invalid comparison filters."
    When they request a page size of 20
    Then up to 20 comparisons are returned

  Scenario: Comparison search matches the input or the owner's email  # AC-F-124 · FR-109 · BR-43
    Given comparisons for "Northwind" and "Alpha" owned by "sam.reyes@example.com"
    When an administrator searches for "sam.reyes"
    Then both comparisons are returned

  Scenario: An unknown comparison is reported as not found  # AC-F-125 · FR-110
    When an administrator opens comparison 9999999 that does not exist
    Then the response is 404 with "Comparison not found."
    When an administrator opens comparison "abc"
    Then the response is 400 with "Invalid comparison id."

  Scenario: An invalid vendor period is refused  # AC-F-126 · FR-111 · BR-42
    When an administrator asks for the vendor period "1y"
    Then the response reads "Invalid vendor failure period."

  Scenario: Vendor sites are grouped by host without www or scheme  # AC-F-127 · FR-113 · BR-42
    Given failures for "http://www.alphadocs.example" and "https://alphadocs.example"
    When the vendor summary is built
    Then one vendor "https://alphadocs.example" is listed

  Scenario: A comparison that fails one vendor twice counts once  # AC-F-128 · FR-113 · BR-42
    Given one comparison records two failures for the same vendor
    When the vendor summary is built
    Then the vendor's affected count is 1

  Scenario: Vendors are ranked and capped at 100  # AC-F-129 · FR-111 · BR-42
    Given 120 vendors with failures
    When the vendor summary is built
    Then at most 100 vendors are listed
    And the total is 120

  Scenario: The alert triggers at five failures in 24 hours  # AC-F-130 · FR-112 · BR-42
    Given four qualifying failures in the last 24 hours
    When the alert status is read
    Then the alert is not triggered
    Given five qualifying failures in the last 24 hours
    When the alert status is read
    Then the alert is triggered and the period filter does not change it

  Scenario: Viewing oversight data changes nothing  # AC-F-131 · FR-114 · BR-44
    When an administrator opens any oversight view
    Then no comparison, audit row or mapping row is created or changed
```

### Frontend shell and back-end shell

```gherkin
Feature: Frontend and back-end shell  # FR-116..FR-125

  Scenario: An unknown address shows the not-found page  # AC-F-132 · FR-116 · FR-117
    When a visitor opens "/reports-old"
    Then the not-found page is shown

  Scenario: A page crash is contained and cleared by navigation  # AC-F-133 · FR-118
    Given a page throws an error while rendering
    Then the fallback page is shown inside the shell
    When the visitor opens another address
    Then the fallback clears and the new page is shown

  Scenario: The health route answers without sign-in  # AC-F-134 · FR-123
    Given a visitor is not signed in
    When the health route is requested
    Then the response is 200 with the status "ok"

  Scenario: A failed request gets the generic error and no stack in the log  # AC-F-135 · FR-125
    Given a request causes an unexpected error
    When the response is sent
    Then the body is { "error": "Something went wrong. Please try again." } with status 500
    And the log entry reads "Request failed" without the error object

  Scenario: The request log leaves out the query string and credentials  # AC-F-136 · FR-124
    Given a request to "/api/comparisons?token=abc" carries a cookie
    When the request is logged
    Then the logged path is "/api/comparisons"
    And the cookie value is not logged
```

### Data security

```gherkin
Feature: Data security  # FR-126..FR-132

  Scenario: Start-up refuses a superuser runtime login  # AC-F-137 · FR-127 · BR-46
    Given the restricted runtime login is a superuser
    When the API starts
    Then start-up stops before the HTTP listener opens
    And the failure names the refused check

  Scenario: Start-up refuses a runtime login that can delete rows  # AC-F-138 · FR-127
    Given the restricted runtime login has DELETE on "comparisons"
    When the API starts
    Then start-up stops with a failure naming the DELETE right

  Scenario: A query without a user context sees no protected rows  # AC-F-139 · FR-128 · BR-46
    Given a database query without identity values
    When it reads the "comparisons" table
    Then no rows are returned
    And nothing is changed

  Scenario: A member reads only their own comparisons  # AC-F-140 · FR-129 · FR-59
    Given two members each have comparisons
    When one member reads a comparison that belongs to the other
    Then the record is not returned

  Scenario: The application never deletes data  # AC-F-141 · FR-130
    When a comparison, audit row, mapping row or cache row must be removed
    Then the application marks or keeps it and does not delete it

  Scenario: Start-up makes no schema changes  # AC-F-142 · FR-131
    Given the database schema is at its published version
    When the API starts
    Then no tables, columns or policies are created or altered

  Scenario: The isolation test reports each check  # AC-F-143 · FR-131
    When the isolation test runs
    Then it prints one PASS or FAIL line per check
    And it exits with failure at the first failed check
```

---

## Section B – UI AC

### Sign-in (SCR-01)

```gherkin
Feature: Sign-in screen  # SCR-01

  Scenario: Sign-in page shows the required content  # AC-U-001 · SCR-01 · default · FR-01
    Given a visitor opens the sign-in page
    Then they see the heading "Welcome back"
    And they see "Use your Google account to access your workspace."
    And they see a "Sign in with Google" button
    And they see "New accounts wait for administrator approval before they can use the workspace. Service accounts are not accepted."

  Scenario: Identity panel shows on wide screens only  # AC-U-002 · SCR-01 · default · FR-01
    Given the window is 1280 pixels wide
    Then the identity panel shows "Market research workspace" and "See the market as it is, not as the pitch decks say."
    Given the window is 375 pixels wide
    Then the identity panel is not shown

  Scenario: Button is disabled when sign-in is not configured  # AC-U-003 · SCR-01 · not configured · FR-01
    Given sign-in is not configured
    Then the "Sign in with Google" button is disabled
    And the notice "Google sign-in is not configured yet" appears below it with the text "An administrator needs to finish setup. This page checks again every 15 seconds."

  Scenario: A grey placeholder shows while status loads  # AC-U-004 · SCR-01 · status loading · FR-01
    Given the sign-in status is loading
    Then a grey placeholder bar is shown in place of the button

  Scenario: Status error shows a retry block  # AC-U-005 · SCR-01 · status error · FR-01
    Given the sign-in status cannot be fetched
    Then an alert reads "Could not reach Competitor Lens"
    And it says "We could not check sign-in availability. Check your connection and retry."
    And a "Try again" button is shown

  Scenario: Button changes while the browser goes to Google  # AC-U-006 · SCR-01 · navigating · FR-02
    Given sign-in is configured
    When the visitor selects "Sign in with Google"
    Then the button reads "Opening Google" and is disabled

  Scenario: Each sign-in error code shows its own banner  # AC-U-007 · SCR-01 · error banners · FR-06
    Given the sign-in page is opened with the error code "email_conflict"
    Then an alert reads "Email already linked"
    And it says "This email is already associated with a different Google identity. Contact your administrator to resolve it."
    Given the error code is not one of the known codes
    Then the alert reads "Sign-in failed"

  Scenario: A signed-in person is moved away from the sign-in page  # AC-U-008 · SCR-01 · default · FR-15
    Given a visitor with a session opens the sign-in page
    Then the visitor is moved to the home page
```

### Access gate (SCR-02) and access pages (SCR-04, SCR-05)

```gherkin
Feature: Access check and access pages  # SCR-02, SCR-04, SCR-05

  Scenario: Grey placeholder shows while access is checked  # AC-U-009 · SCR-02 · loading · FR-16
    Given the access check is running
    Then grey placeholder bars are shown in place of the page

  Scenario: Access check failure offers a retry  # AC-U-010 · SCR-02 · failed · FR-16
    Given the access check fails
    Then the heading "We couldn't confirm your access" is shown
    And the detail "Your session could not be checked. Retry to continue securely." is shown
    And a "Try again" button is shown

  Scenario: Retry button reads Retrying while retrying  # AC-U-011 · SCR-02 · retrying · FR-16
    Given the visitor selects "Try again"
    Then the button reads "Retrying" and is unavailable

  Scenario: Access check repeats when the window regains focus  # AC-U-110 · SCR-02 · FR-17
    Given an approved check has been made on the pending page
    And the member has been approved since
    When the browser window regains focus
    Then the member is taken to the workspace without a timer or a reload

  Scenario: Pending page shows the waiting message  # AC-U-012 · SCR-04 · default · FR-13
    Given a pending member opens the pending page
    Then they see the label "Awaiting approval"
    And the heading "Your request is with an administrator."
    And the side panel text "Secure access is reviewed by your administrator."
    And the footer "Competitor Lens · access control"

  Scenario: Pending page shows the legal links  # AC-U-013 · SCR-04 · default · FR-25
    Given a pending member opens the pending page
    Then the footer shows the links "Privacy Notice" and "Terms & Conditions" with their versions

  Scenario: Sign out on the pending page shows progress  # AC-U-014 · SCR-04 · signing out · FR-10
    Given a pending member selects "Sign out"
    While signing out
    Then the button reads "Signing out" and is unavailable

  Scenario: Sign-out failure shows a notice  # AC-U-015 · SCR-04 · sign-out failed · FR-10
    Given sign-out fails
    Then the notice "Sign-out failed" says "Please try again."

  Scenario: Pending page stacks on a phone  # AC-U-016 · SCR-04 · phone width · FR-18
    Given the window is 375 pixels wide
    Then the content is one column
    And the side panel sits below the main text
    And the "Sign out" button is visible

  Scenario: Blocked page shows the blocked message  # AC-U-017 · SCR-05 · default · FR-14
    Given a blocked member opens the blocked page
    Then they see the label "Access blocked"
    And the heading "This account cannot enter the workspace."
    And the side panel text "Membership is governed by your administrator."

  Scenario: Blocked page sign-out failure shows a notice  # AC-U-018 · SCR-05 · sign-out failed · FR-10
    Given sign-out fails on the blocked page
    Then the notice "Sign-out failed" says "Please try again."
```

### Legal review (SCR-03)

```gherkin
Feature: Legal review page  # SCR-03

  Scenario: Review page shows both documents and both choices  # AC-U-019 · SCR-03 · review · FR-20
    Given a person must review the documents
    Then the heading "Privacy Notice and Terms & Conditions" is shown
    And two tabs show "Privacy Notice (vN)" and "Terms & Conditions (vN)"
    And the buttons "Decline" and "Accept and continue" are shown

  Scenario: Switching tabs shows the chosen document with its version and date  # AC-U-020 · SCR-03 · review · FR-20
    Given the Privacy Notice tab is selected
    When the person selects "Terms & Conditions"
    Then the line reads "Terms & Conditions · version N · published <date>"

  Scenario: Returning person is told the documents changed  # AC-U-021 · SCR-03 · returning user · FR-20
    Given the person accepted older versions
    Then the notice "We've updated these documents since you last accepted them." is shown

  Scenario: Escape and outside clicks do not close the review  # AC-U-022 · SCR-03 · review · FR-20
    Given the review is open
    When the person presses Escape or clicks outside the dialog
    Then the review stays open

  Scenario: Declining shows the "Please note" dialog  # AC-U-023 · SCR-03 · decline dialog · FR-19
    Given the person selects "Decline"
    Then a dialog titled "Please note" is shown
    And it offers "Review documents" and "Sign out"

  Scenario: Failed decision shows an alert  # AC-U-024 · SCR-03 · submit error · FR-19
    Given recording the decision fails
    Then the alert reads "Your decision could not be recorded. Check your connection and try again."

  Scenario: Accept button shows progress  # AC-U-025 · SCR-03 · submitting · FR-19
    Given the person selects "Accept and continue"
    While the decision is recorded
    Then the button reads "Recording decision…" and both choices are unavailable

  Scenario: Documents that cannot be confirmed offer a retry  # AC-U-026 · SCR-03 · documents unavailable · FR-19
    Given the current versions cannot be confirmed
    Then the heading "Documents unavailable" is shown
    And a "Retry" button is shown

  Scenario: No documents yet shows a check-again message  # AC-U-027 · SCR-03 · documents not prepared · FR-26
    Given no active documents exist
    Then the heading "Documents are being prepared" is shown
    And a "Check again" button is shown
```

### Analysis workspace (SCR-06)

```gherkin
Feature: Analysis workspace  # SCR-06

  Scenario: Header shows the wordmark, navigation and provider badge  # AC-U-028 · SCR-06 · default · FR-65
    Given an administrator is signed in
    Then the header shows the "Competitor Lens" wordmark, "Dashboard", "Admin" and the provider badge
    Given a member is signed in
    Then "Admin" is not shown

  Scenario: Empty workspace explains how to start  # AC-U-029 · SCR-06 · empty · FR-58
    Given the member has no comparisons
    Then the sidebar reads "No comparisons yet"
    And the main area reads "Your next market view starts here."
    And it says "Enter a product URL or describe the category. Your research history and evidence-led comparison will be collected in this workspace."

  Scenario: Sidebar shows history count and allowance  # AC-U-030 · SCR-06 · input website · FR-38 · FR-58
    Given the member has 3 comparisons used today
    Then the sidebar reads "Recent (last 5)" with a count such as "2/5"
    And the daily research panel reads "3 of 10 analyses used today"
    And it reads "7 comparisons remaining today"

  Scenario: Input tabs keep the typed value  # AC-U-031 · SCR-06 · input website · FR-42 · FR-43
    Given the member has typed a website address
    When they select the "Paste context" tab and then "Website URL"
    Then the website address is still in the field

  Scenario: Website field and examples are shown  # AC-U-032 · SCR-06 · input website · FR-42
    Given the Website URL tab is selected
    Then the field is labelled "Product website URL" with the placeholder "https://yourproduct.com"
    And four example chips read "notion.so", "hubspot.com", "mailchimp.com" and "figma.com"

  Scenario: Description counter and hint are shown  # AC-U-033 · SCR-06 · input text invalid · FR-43
    Given the Paste context tab is selected
    When the member has typed 21 characters
    Then the counter reads "21 / 5,000"

  Scenario: An out-of-range description marks the field invalid  # AC-U-034 · SCR-06 · input text invalid · FR-45
    Given the member's description is shorter than 20 characters
    Then the message "Text must contain 20–5,000 characters." is shown under the field
    And the field is marked invalid for assistive technology
    And "Analyze market" is disabled

  Scenario: Count picker has labelled controls  # AC-U-035 · SCR-06 · input website · FR-39
    Given the Website URL tab is selected
    Then the picker is labelled "Competitors"
    And the controls are named "Decrease competitors" and "Increase competitors"
    And the help text reads "Choose from 1 to 5."

  Scenario: Workspace settings panel shows the AI service attribution  # AC-U-111 · SCR-06 · default · FR-67
    Given the workspace settings are loaded
    Then the settings panel shows "AI service attribution" with the service identity email
    And the workspace has no control that changes the AI provider, the search provider or the service identity

  Scenario: Headline shows the stored maximum  # AC-U-036 · SCR-06 · input website · FR-40
    Given the stored maximum is 5
    Then the headline reads "We'll find up to 5 similar tools…"

  Scenario: Allowance used up disables submission  # AC-U-037 · SCR-06 · limit reached · FR-45 · FR-38
    Given a member has used all 10 analyses today
    Then the text "Daily comparison limit reached." is shown
    And "Analyze market" is disabled

  Scenario: Submission shows progress  # AC-U-038 · SCR-06 · input website · FR-45
    Given the member selects "Analyze market"
    While the analysis is being started
    Then the button reads "Starting analysis…"

  Scenario: Successful start shows a notice  # AC-U-039 · SCR-06 · running · FR-46 · FR-120
    Given a comparison is accepted
    Then a notice titled "Analysis started" says "We're gathering evidence for your comparison."

  Scenario: Limit refusal shows the limit notice  # AC-U-040 · SCR-06 · limit reached · FR-44 · FR-120
    Given the server refuses a submission with the daily limit
    Then a notice titled "Daily limit reached" is shown

  Scenario: Running analysis shows its step  # AC-U-041 · SCR-06 · running · FR-60
    Given a comparison is at step 2
    Then the status line reads "Step 2 of 5: Reading websites"
    And the steps read "Finding competitors", "Reading websites", "Comparing products", "Building SWOT" and "Done"
    And the first step is marked done and the second is active

  Scenario: Completed analysis shows its heading and metrics  # AC-U-042 · SCR-06 · completed · FR-61 · FR-64
    Given a completed analysis of "Northwind Notes" with 2 competitors
    Then the heading reads "Northwind Notes, in context."
    And the metric tiles read "Competitors", "Typical price range" and "Free plans"
    And the attribution line reads "Generated with Live · Firecrawl" followed by "Validate material decisions against primary sources."

  Scenario: Result tabs are shown  # AC-U-043 · SCR-06 · completed · FR-61
    Given a completed analysis is shown
    Then the tabs read "Summary", "Comparison", "Feature matrix" and "SWOT analysis"

  Scenario: Comparison table has the required columns  # AC-U-044 · SCR-06 · comparison table · FR-61
    Given the Comparison tab is selected
    Then the table has the columns "Product", "Pricing", "Key features", "Market position", "Tone", "Current offers" and "Evidence pages"
    And the subject row is marked "Subject"

  Scenario: Feature matrix labels its marks  # AC-U-045 · SCR-06 · feature matrix · FR-61
    Given the Feature matrix tab is selected
    Then a check is labelled "Available" and a cross is labelled "Not identified"

  Scenario: SWOT tab shows an empty message when nothing is saved  # AC-U-046 · SCR-06 · SWOT · FR-61
    Given no SWOT was saved
    When the SWOT tab is selected
    Then the text reads "No SWOT findings were saved for this comparison."

  Scenario: Limited data is flagged above the tabs  # AC-U-047 · SCR-06 · limited data · FR-62
    Given Bravo Wiki's website could not be read
    Then the notice reads "Limited data for Bravo Wiki."
    And the product is labelled "Limited data"

  Scenario: Failed analysis offers a retry  # AC-U-048 · SCR-06 · failed · FR-63
    Given the analysis failed with "Analysis timed out after 4 minutes 40 seconds. Please retry."
    Then the heading reads "Analysis stopped before completion"
    And the error text is shown
    And a "Retry original input" button is shown

  Scenario: Completion and failure notices appear once  # AC-U-049 · SCR-06 · completed · FR-63 · FR-120
    Given an analysis finishes as "done"
    Then a notice reads "Analysis complete" with "Your comparison results are ready."
    Given an analysis finishes as "failed"
    Then a notice reads "Analysis failed" with the saved error text

  Scenario: Search sources panel lists the sources  # AC-U-050 · SCR-06 · completed · FR-66
    Given a comparison has grounding sources
    Then a region labelled "Competitor search sources" is shown
    And each source is a link that opens in a new tab
    And the line "Search queries: " lists the queries separated by " · "

  Scenario: No sources message is shown  # AC-U-051 · SCR-06 · completed · FR-66
    Given the grounding has no sources
    Then the panel reads "No source links were returned."

  Scenario: History error offers a retry  # AC-U-052 · SCR-06 · history error · FR-58
    Given the history cannot load
    Then the sidebar reads "History unavailable."
    And a "Retry" button is shown

  Scenario: Unavailable comparison shows not-found text  # AC-U-053 · SCR-06 · comparison not found · FR-59
    Given the member opens a comparison they cannot read
    Then the heading reads "Comparison not found."

  Scenario: Workspace settings failure shows a retry  # AC-U-054 · SCR-06 · workspace unavailable · FR-41
    Given the workspace settings cannot load
    Then the heading reads "Workspace unavailable"
    And the text reads "We could not load your workspace settings. Try again shortly."
    And a "Retry" button is shown

  Scenario: Export buttons are enabled only for done analyses  # AC-U-055 · SCR-06 · completed · FR-106
    Given a completed analysis is shown
    Then "Export PDF" and "Export CSV" are enabled
    Given a running analysis is shown
    Then both export buttons are disabled

  Scenario: PDF preparation disables both export buttons  # AC-U-056 · SCR-06 · export busy · FR-106
    Given the member selects "Export PDF"
    While the file is prepared
    Then the PDF button reads "Preparing PDF…"
    And both export buttons are disabled

  Scenario: Failed download shows a notice  # AC-U-057 · SCR-06 · export failed · FR-106 · FR-120
    Given the download fails with no message from the server
    Then a notice titled "Report download failed" says "The report could not be downloaded."

  Scenario: Phone width moves navigation into the page  # AC-U-058 · SCR-06 · default · FR-65
    Given the window is 375 pixels wide
    Then the navigation sits in the page body under "New analysis"
    And the sidebar sits above the main content
    And the daily research panel is hidden

  Scenario: Controls show visible focus and selected state  # AC-U-059 · SCR-06 · default · FR-68
    Given a keyboard user moves through the workspace
    Then every control shows a visible focus ring
    And the selected input tab and the selected result tab are announced as selected
```

### Admin workspace (SCR-07 to SCR-12)

```gherkin
Feature: Admin workspace  # SCR-07..SCR-12

  Scenario: Admin frame shows its title and six tabs in order  # AC-U-060 · SCR-07 · default · FR-33
    Given an administrator opens the admin page
    Then the title reads "Workspace oversight"
    And the labelled navigation "Admin sections" has the tabs "Users", "All comparisons", "AI activity", "Vendor access", "Settings" and "Legal documents"
    And the active tab is marked as the current page

  Scenario: Members table has the required columns  # AC-U-061 · SCR-07 · default · FR-27
    Given the Users tab is open
    Then the columns read "Member", "Role", "Status", "AI email (read-only)", "Created", "Last login" and "Governance"
    And the heading reads "Membership"
    And the description reads "Approve access and manage roles. AI attribution is fixed and read-only."

  Scenario: Dates and missing values are shown consistently  # AC-U-062 · SCR-07 · default · FR-27
    Given a member created on 12 December 2026 at 16:40 with no last login and no AI mapping
    Then the created date reads "12 Dec 2026 · 16:40"
    And the last login reads "Not recorded"
    And the AI email reads "Not assigned"

  Scenario: Row actions depend on the member's state  # AC-U-063 · SCR-07 · default · FR-28 · FR-29
    Given a pending member
    Then the row shows "Approve"
    Given an approved user
    Then the row shows "Block" and "Make admin"
    Given an approved administrator who is not the signed-in one
    Then the row shows "Block" and "Make user"
    Given the AI service account
    Then the row shows "Read-only" and no action

  Scenario: Own row cannot demote or block the signed-in administrator  # AC-U-064 · SCR-07 · default · FR-29
    Given the signed-in administrator's row
    Then the name is followed by "(you)"
    And "Block" and "Make user" are unavailable
    And hovering "Block" shows "You cannot block your own account"
    And hovering "Make user" shows "You cannot demote your own account"

  Scenario: Every row action is unavailable while a change is saved  # AC-U-065 · SCR-07 · saving · FR-30
    Given a change is being saved
    Then every row action for every member is unavailable

  Scenario: Success notice names the change  # AC-U-066 · SCR-07 · saved notice · FR-28
    Given an administrator approves a member
    Then a notice titled "Access approved" says "Maya Chen’s membership record has been updated."

  Scenario: Member list shows loading, error and empty states  # AC-U-067 · SCR-07 · loading · FR-31
    Given the member list is loading
    Then five grey rows are shown
    Given the member list cannot load
    Then the heading "Member list unavailable" and the detail "We couldn't load membership records. Your permissions have not changed." are shown
    And a "Try again" button is shown
    Given there are no members
    Then the text "No members yet" is shown with "Workspace accounts will appear here after a user signs in."

  Scenario: Phone width keeps the tab bar scrollable  # AC-U-068 · SCR-07 · default · FR-115
    Given the window is 375 pixels wide
    Then the tab bar scrolls sideways
    And the member table sits in its own horizontal scroll area

  Scenario: Comparisons tab shows its heading and filters  # AC-U-069 · SCR-08 · default · FR-109
    Given the All comparisons tab is open
    Then the heading reads "All comparisons"
    And the note reads "Read-only records across every approved workspace member."
    And the search field is labelled "Search comparisons" with the placeholder "Filter by company or input…"
    And the member filter is labelled "Filter comparisons by user" and starts with "All members"

  Scenario: Status pills use the agreed tones  # AC-U-070 · SCR-08 · default · FR-109
    Given comparisons with the statuses "done", "failed" and "running"
    Then "done" is green, "failed" is red, and "running" is amber

  Scenario: Paging footer shows the range and page  # AC-U-071 · SCR-08 · default · FR-109
    Given three comparisons exist
    Then the footer reads "1–3 of 3 · Page 1 / 1"
    And "Previous" and "Next" are disabled

  Scenario: No matching comparisons shows the empty text  # AC-U-072 · SCR-08 · no records · FR-109
    Given the filter matches nothing
    Then the heading reads "No comparisons match"
    And the text reads "Try a different member or search term. Comparisons will appear here as they are created."

  Scenario: Comparison detail dialog is read-only  # AC-U-073 · SCR-08 · detail dialog · FR-110
    Given an administrator opens the detail for comparison 101
    Then the dialog shows "Read-only record · #101" above the title "Comparison detail"
    And the footer reads "Admin inspection is read-only. No controls can modify or delete comparison records."

  Scenario: Missing detail values read "Not recorded"  # AC-U-074 · SCR-08 · detail dialog · FR-110
    Given a comparison with no processed-by value
    Then "Processed by" reads "Not recorded"

  Scenario: Download buttons depend on status  # AC-U-075 · SCR-08 · detail dialog · FR-107
    Given a done comparison
    Then the "PDF" and "CSV" buttons are shown
    Given a running comparison
    Then the download buttons are not shown
    Given a file is being prepared
    Then the active button reads "Preparing…" and both are disabled

  Scenario: Comparisons error offers a retry  # AC-U-076 · SCR-08 · error · FR-115
    Given the comparison list cannot load
    Then the heading reads "Comparisons unavailable"
    And a "Try again" button is shown

  Scenario: Long input is cut short with its full value available  # AC-U-077 · SCR-08 · default · FR-109
    Given a comparison whose input is longer than the cell
    Then the input is shown on one line
    And the full value is available as a tooltip
    And "#<id>" is shown below it

  Scenario: AI activity ledger shows its heading and marker  # AC-U-078 · SCR-09 · default · FR-97
    Given the AI activity tab is open
    Then the heading reads "AI activity ledger"
    And the note reads "Auditable records of automated work, attribution, and execution metadata."
    And the marker reads "Read-only · newest first"
    And there are no filters

  Scenario: Ledger columns and result labels  # AC-U-079 · SCR-09 · default · FR-97
    Given the ledger has a successful and a failed record
    Then the columns read "Actor email", "User acted for", "Action", "Provider / model", "Tokens", "Pages read", "Duration", "Result" and "Time"
    And the action "save_result" reads "save result"
    And the successful result reads "Success" in green
    And the failed result reads "Failed" in red with its error under the label

  Scenario: Empty ledger shows its text  # AC-U-080 · SCR-09 · empty · FR-97
    Given there are no audit records
    Then the text reads "No AI activity recorded"
    And it says "Auditable AI work will appear here when workspace activity is recorded."

  Scenario: Ledger error offers a retry  # AC-U-081 · SCR-09 · error · FR-115
    Given the ledger cannot load
    Then the heading reads "AI activity unavailable"
    And a "Try again" button is shown

  Scenario: Vendor tab shows its heading and period filter  # AC-U-082 · SCR-10 · default below threshold · FR-111
    Given the Vendor access tab is open
    Then the heading reads "Repeated vendor access failures"
    And the note reads "Vendor sites ranked by the number of comparisons where their pages could not be fully read."
    And the period selector is labelled "Filter vendor failures by period" with "All time", "Last 7 days", "Last 30 days" and "Last 90 days"

  Scenario: Alert shows elevated failures in red  # AC-U-083 · SCR-10 · default elevated · FR-112
    Given five qualifying failures in the last 24 hours
    Then the alert reads "Vendor access failures are elevated"

  Scenario: Alert shows the normal state otherwise  # AC-U-084 · SCR-10 · default below threshold · FR-112
    Given four qualifying failures in the last 24 hours
    Then the alert reads "Vendor access failures are below the alert threshold"

  Scenario: Vendor rows show a bold name and an external link  # AC-U-085 · SCR-10 · default below threshold · FR-111
    Given the vendor "Alpha Docs"
    Then the name is shown in bold
    And the site address is a link that opens in a new tab

  Scenario: Summary line names the period  # AC-U-086 · SCR-10 · default below threshold · FR-111
    Given two vendors with failures and the period "all time"
    Then the summary reads "2 vendor sites with recorded read failures · all time"
    Given the period is "last 7 days"
    Then the summary ends "· last 7 days"

  Scenario: Vendor empty and error states  # AC-U-087 · SCR-10 · empty and error · FR-111 · FR-115
    Given no vendor failures are recorded
    Then the text "No vendor read failures recorded" is shown
    Given the summary cannot load
    Then the heading "Vendor failure summary unavailable" and a "Try again" button are shown

  Scenario: Settings form has labelled inputs and help  # AC-U-088 · SCR-11 · default · FR-35
    Given the Settings tab is open
    Then the heading reads "Comparison settings"
    And the "Competitor count" card has "Maximum competitors" and "Default competitors" inputs
    And the help reads "Choose a value from 1 to 10." and "Must not exceed the maximum."

  Scenario: Read-only limits are shown beside the form  # AC-U-089 · SCR-11 · default · FR-36
    Given the Settings tab is open
    Then the "Read-only limits" panel shows "Daily limit", "AI provider" and "AI service email"
    And it says "Daily limits and service attribution are managed by the workspace configuration and cannot be changed here."

  Scenario: Invalid pair shows an alert and blocks saving  # AC-U-090 · SCR-11 · invalid pair · FR-35
    Given the default is 4 and the maximum is 3
    Then the alert reads "Use whole numbers from 1 to 10, and keep the default at or below the maximum."
    And "Save settings" is disabled

  Scenario: Save is disabled when nothing changed  # AC-U-091 · SCR-11 · default · FR-35
    Given the values equal the saved values
    Then "Save settings" is disabled

  Scenario: Inputs are disabled while saving  # AC-U-092 · SCR-11 · saving · FR-35
    Given the administrator saves settings
    While saving
    Then both inputs are disabled

  Scenario: Saved and failed notices  # AC-U-093 · SCR-11 · saved · save failed · FR-35 · FR-120
    Given the save succeeds
    Then a notice titled "Settings saved" says "The competitor maximum and default have been updated."
    Given the save fails
    Then a notice titled "Settings were not saved" says "Check your connection and try again."
    And the typed values are kept

  Scenario: Settings unavailable shows its message  # AC-U-094 · SCR-11 · unavailable · FR-41
    Given the settings cannot be loaded
    Then the title reads "Settings unavailable"
    And the text reads "Workspace settings could not be loaded. Your current configuration has not changed."

  Scenario: Legal documents tab shows the active documents  # AC-U-095 · SCR-12 · default · FR-23
    Given Privacy Notice version 2 and Terms & Conditions version 3 are active
    Then each document shows its version, "Active document", "Published by" and "View"

  Scenario: Unpublished document is labelled  # AC-U-096 · SCR-12 · not published · FR-23
    Given no Terms & Conditions version is published
    Then the label reads "Not published"
    And the text reads "Publish the first version to make this document available."

  Scenario: Publish form controls and counter  # AC-U-097 · SCR-12 · default · FR-22
    Given the Legal documents tab is open
    Then the form has "Document type" and "Markdown content" fields
    And the counter reads "0 / 100,000 characters"
    And "Publish version" is disabled while the content is empty

  Scenario: Confirmation names the version that will be published  # AC-U-098 · SCR-12 · confirm publish · FR-22
    Given the administrator selects "Publish version" for Terms & Conditions with version 3 active
    Then a dialog titled "Confirm publication" asks "Publish Terms & Conditions version 4?"
    And the buttons "Review content" and "Confirm publish" are shown

  Scenario: Consent events show accepted and declined  # AC-U-099 · SCR-12 · default · FR-24
    Given one accepted and one declined consent event
    Then "accepted" is shown in green and "declined" in amber
    Given there are no consent events
    Then the heading reads "No consent events yet" with "Acceptances and declines will appear here."

  Scenario: Version history lists every version  # AC-U-100 · SCR-12 · default · FR-23
    Given versions 2 and 3 of Terms & Conditions exist
    Then the history table has the columns "Version", "Status", "Publisher" and "Published"
    And the active version shows status "active"

  Scenario: Publication failure is explained  # AC-U-101 · SCR-12 · publish failed · FR-22
    Given publication fails
    Then a notice titled "Publication failed" says "The document was not changed. Check the content and try again."

  Scenario: Legal documents error offers a retry  # AC-U-102 · SCR-12 · error · FR-23
    Given the version history cannot load
    Then the title reads "Legal documents unavailable"
    And a "Try again" button is shown
```

### Not-found and error fallback (SCR-13, SCR-14)

```gherkin
Feature: Not-found and error fallback  # SCR-13, SCR-14

  Scenario: Not-found page has no action  # AC-U-103 · SCR-13 · default · FR-117
    Given a visitor opens an unknown address
    Then they see a warning icon, the heading "404 Page Not Found" and the line "Did you forget to add the page to the router?"
    And the page has no link or button

  Scenario: Crash fallback offers a retry  # AC-U-104 · SCR-14 · default · FR-118
    Given a page crashes
    Then the heading reads "Something went wrong"
    And the text reads "This part of the app hit an error. The rest of the app is still running."
    And a "Try again" button is shown

  Scenario: Released builds show no technical detail  # AC-U-105 · SCR-14 · default · FR-118
    Given the app is a released build
    When the fallback is shown
    Then no technical error message is displayed
```

### Notifications and accessibility (all screens)

```gherkin
Feature: Notifications and accessibility  # FR-68, FR-120, FR-122

  Scenario: Only one notification is shown at a time  # AC-U-106 · SCR-06 · FR-120
    Given a notification is showing
    When another notification is raised
    Then the new notification replaces the old one

  Scenario: Form fields are labelled and errors are linked  # AC-U-107 · SCR-06 · FR-68
    Given an input has an error message
    Then the field is labelled
    And the error text is linked to the field so assistive technology reads it with the field

  Scenario: Count picker controls are large enough to tap  # AC-U-108 · SCR-06 · FR-39 · FR-68
    Given the window is 375 pixels wide
    Then each picker control is at least 44 pixels square

  Scenario: Oversight dialog is labelled and closes by its control or outside click  # AC-U-109 · SCR-08 · FR-110
    Given the comparison detail dialog is open
    Then it is a modal dialog with a title
    When the close control is selected or the dark area outside is clicked
    Then the dialog closes
```

---

## Section C – Other (non-functional, data, integration)

```gherkin
Feature: Non-functional, data and integration checks  # FR-54, FR-56, FR-73, FR-77, FR-92, FR-124

  Scenario: No comparison runs longer than 4 minutes 40 seconds  # AC-C-001 · FR-54 · FR-86 · BR-23
    Given any comparison starts
    Then it is stopped and marked failed no later than 280 seconds after it started

  Scenario: Stuck runs are cleared within five minutes of passing ten minutes  # AC-C-002 · FR-56 · BR-22
    Given a comparison has been running for 10 minutes or more
    Then the stuck-run sweep marks it failed no later than the next five-minute sweep

  Scenario: Website reading respects the size and concurrency limits  # AC-C-003 · FR-77 · BR-35
    Given a vendor page of 3,000,000 bytes
    When it is read
    Then the page is not accepted
    And no more than four sites are read at the same time

  Scenario: Firecrawl Agent jobs are capped by credit  # AC-C-004 · FR-73
    Given FIRECRAWL_AGENT_MAX_CREDITS is not set
    When an Agent job starts
    Then the job is capped at 50 credits

  Scenario: Google redirect addresses with unsafe characters are rejected  # AC-C-005 · FR-02 · FR-03
    Given the request host contains a character outside letters, digits, dot, colon, brackets and hyphen
    When sign-in starts
    Then the request is refused with an error

  Scenario: Secret values never appear in responses or logs  # AC-C-006 · FR-92 · FR-124
    Given any API key is configured
    When an error response or log entry is produced
    Then the key value is not present
    And only the configuration key name may appear

  Scenario: Legal document content is limited to 100,000 characters  # AC-C-007 · FR-22
    Given an administrator pastes 100,001 characters
    When the content is submitted
    Then the publication is refused

  Scenario: Audit and mapping history is kept  # AC-C-008 · FR-130 · BR-13
    Given a mapping was changed and an audit row was written
    When the data is read after several days
    Then the old mapping and the audit row are still present
```

---

## Traceability

Each row lists the scenarios that verify the requirement. Screens follow `requirements.md` section 6; "Back end" means no screen.

| Requirement | Screen | Functional AC | UI AC |
|---|---|---|---|
| FR-01 | SCR-01 | AC-F-003 | AC-U-001, AC-U-002, AC-U-003, AC-U-004, AC-U-005 |
| FR-02 | SCR-01 | AC-F-001, AC-F-002 | AC-U-006 |
| FR-03 | Back end | AC-F-004, AC-F-005, AC-F-006, AC-F-007, AC-C-005 | AC-U-007 |
| FR-04 | SCR-01 | AC-F-008, AC-F-009 | AC-U-007 |
| FR-05 | Back end | AC-F-010, AC-F-011, AC-F-012 | — |
| FR-06 | SCR-01 | AC-F-003 | AC-U-007 |
| FR-07 | Back end | AC-F-013 | — |
| FR-08 | Back end | AC-F-014, AC-F-015 | — |
| FR-09 | Back end | AC-F-016, AC-F-017, AC-F-018, AC-F-019 | — |
| FR-10 | SCR-04, SCR-05 | AC-F-020, AC-F-021, AC-F-022 | AC-U-014, AC-U-015, AC-U-018 |
| FR-11 | Back end | AC-F-023 | — |
| FR-12 | Back end | AC-F-024 | — |
| FR-13 | SCR-04 | — | AC-U-012 |
| FR-14 | SCR-05 | — | AC-U-017 |
| FR-15 | SCR-02 | — | AC-U-008 |
| FR-16 | SCR-02 | — | AC-U-009, AC-U-010, AC-U-011 |
| FR-17 | SCR-02, SCR-04 | — | AC-U-110 |
| FR-18 | SCR-04, SCR-05 | — | AC-U-016 |
| FR-19 | SCR-03 | AC-F-025, AC-F-026, AC-F-027 | AC-U-019, AC-U-023, AC-U-024, AC-U-025, AC-U-026 |
| FR-20 | SCR-03 | — | AC-U-019, AC-U-020, AC-U-021, AC-U-022 |
| FR-21 | Back end | AC-F-028 | — |
| FR-22 | SCR-12 | AC-F-030, AC-F-031, AC-F-032, AC-C-007 | AC-U-097, AC-U-098, AC-U-101 |
| FR-23 | SCR-12 | — | AC-U-095, AC-U-096, AC-U-100, AC-U-102 |
| FR-24 | SCR-12 | AC-F-035, AC-F-036 | AC-U-099 |
| FR-25 | SCR-04 | — | AC-U-013 |
| FR-26 | SCR-03 | AC-F-029, AC-F-033, AC-F-034 | AC-U-027 |
| FR-27 | SCR-07 | AC-F-037, AC-F-018 | AC-U-061, AC-U-062, AC-U-067 |
| FR-28 | SCR-07 | AC-F-038, AC-F-039, AC-F-040 | AC-U-063, AC-U-066 |
| FR-29 | SCR-07 | AC-F-041, AC-F-042 | AC-U-063, AC-U-064 |
| FR-30 | SCR-07 | AC-F-043, AC-F-044, AC-F-045, AC-F-046 | AC-U-065 |
| FR-31 | SCR-07 | — | AC-U-067 |
| FR-32 | Back end | AC-F-047 | — |
| FR-33 | SCR-07 | — | AC-U-060 |
| FR-34 | Back end | AC-F-048, AC-F-053 | — |
| FR-35 | SCR-11 | AC-F-049, AC-F-050, AC-F-051, AC-F-052 | AC-U-088, AC-U-090, AC-U-091, AC-U-092, AC-U-093 |
| FR-36 | SCR-11 | — | AC-U-089 |
| FR-37 | SCR-06 | AC-F-054, AC-F-056 | AC-U-030 |
| FR-38 | SCR-06 | AC-F-057, AC-F-058, AC-F-059, AC-F-117 | AC-U-030, AC-U-037 |
| FR-39 | SCR-06 | — | AC-U-035, AC-U-108 |
| FR-40 | SCR-06 | — | AC-U-036 |
| FR-41 | SCR-06, SCR-11 | — | AC-U-054, AC-U-094 |
| FR-42 | SCR-06 | AC-F-061, AC-F-062 | AC-U-031, AC-U-032 |
| FR-43 | SCR-06 | AC-F-063, AC-F-064, AC-F-065 | AC-U-031, AC-U-033 |
| FR-44 | SCR-06 | AC-F-055, AC-F-060, AC-F-068 | AC-U-040 |
| FR-45 | SCR-06 | — | AC-U-034, AC-U-037, AC-U-038 |
| FR-46 | SCR-06 | AC-F-061, AC-F-066 | AC-U-039 |
| FR-47 | SCR-06 | AC-F-067 | AC-U-038 |
| FR-48 | Back end | AC-F-069 | — |
| FR-49 | Back end | AC-F-076, AC-F-077 | — |
| FR-50 | Back end | AC-F-090 | AC-U-047 |
| FR-51 | Back end | AC-F-076 | — |
| FR-52 | Back end | AC-F-076 | — |
| FR-53 | Back end | AC-F-070 | — |
| FR-54 | Back end | AC-F-071, AC-F-072, AC-C-001 | AC-U-048 |
| FR-55 | Back end | AC-F-073 | — |
| FR-56 | Back end | AC-F-074, AC-C-002 | — |
| FR-57 | Back end | AC-F-075 | — |
| FR-58 | SCR-06 | — | AC-U-029, AC-U-030, AC-U-052 |
| FR-59 | SCR-06 | AC-F-140 | AC-U-053 |
| FR-60 | SCR-06 | — | AC-U-041 |
| FR-61 | SCR-06 | — | AC-U-042, AC-U-043, AC-U-044, AC-U-045, AC-U-046 |
| FR-62 | SCR-06 | — | AC-U-047 |
| FR-63 | SCR-06 | — | AC-U-048, AC-U-049 |
| FR-64 | SCR-06 | — | AC-U-042 |
| FR-65 | SCR-06 | — | AC-U-028, AC-U-058 |
| FR-66 | SCR-06 | — | AC-U-050, AC-U-051 |
| FR-67 | SCR-06 | — | AC-U-111 |
| FR-68 | SCR-06 | — | AC-U-059, AC-U-107, AC-U-108 |
| FR-69 | Back end | AC-F-148 | — |
| FR-70 | Retired | — | — |
| FR-71 | Back end | AC-F-082 | — |
| FR-72 | Back end | AC-F-081 | — |
| FR-73 | Back end | AC-F-083, AC-C-004 | — |
| FR-74 | Back end | AC-F-084 | — |
| FR-75 | Back end | AC-F-062 | — |
| FR-76 | Back end | AC-F-085 | — |
| FR-77 | Back end | AC-F-086, AC-F-087, AC-F-088, AC-C-003 | — |
| FR-78 | Back end | AC-F-089 | — |
| FR-79 | Back end | AC-F-144 | — |
| FR-80 | Back end | AC-F-090 | — |
| FR-81 | Back end | AC-F-091 | — |
| FR-82 | Back end | AC-F-093, AC-F-145 | — |
| FR-83 | Back end | AC-F-094 | — |
| FR-84 | Back end | AC-F-146 | — |
| FR-85 | Back end | AC-F-147 | — |
| FR-86 | Back end | AC-F-095, AC-C-001 | — |
| FR-87 | Back end | AC-F-095, AC-F-096, AC-F-097 | — |
| FR-88 | Back end | AC-F-098, AC-F-076 | — |
| FR-89 | Back end | AC-F-099 | — |
| FR-90 | Back end | AC-F-100 | — |
| FR-91 | Back end | AC-F-101 | AC-U-047 |
| FR-92 | Back end | AC-F-102, AC-C-006 | — |
| FR-93 | Back end | AC-F-103 | — |
| FR-94 | Back end | AC-F-092, AC-F-104 | — |
| FR-95 | Back end | AC-F-105, AC-F-106 | — |
| FR-96 | Back end | AC-F-107, AC-F-108 | — |
| FR-97 | SCR-09 | AC-F-109, AC-F-110 | AC-U-078, AC-U-079, AC-U-080, AC-U-081 |
| FR-98 | SCR-06 | AC-F-111, AC-F-112 | AC-U-055 |
| FR-99 | SCR-08 | AC-F-115 | AC-U-075 |
| FR-100 | SCR-06, SCR-08 | AC-F-113, AC-F-114 | AC-U-055, AC-U-075 |
| FR-101 | Back end | AC-F-119 | — |
| FR-102 | Back end | AC-F-120 | — |
| FR-103 | Back end | AC-F-118 | — |
| FR-104 | Back end | AC-F-116 | — |
| FR-105 | SCR-06 | AC-F-111, AC-F-117 | AC-U-056 |
| FR-106 | SCR-06 | — | AC-U-055, AC-U-056, AC-U-057 |
| FR-107 | SCR-08 | — | AC-U-075 |
| FR-108 | SCR-07..SCR-12 | AC-F-121, AC-F-122, AC-F-110 | AC-U-060 |
| FR-109 | SCR-08 | AC-F-123, AC-F-124 | AC-U-069, AC-U-070, AC-U-071, AC-U-072, AC-U-077 |
| FR-110 | SCR-08 | AC-F-125 | AC-U-073, AC-U-074, AC-U-109 |
| FR-111 | SCR-10 | AC-F-126, AC-F-127, AC-F-129 | AC-U-082, AC-U-085, AC-U-086, AC-U-087 |
| FR-112 | SCR-10 | AC-F-130 | AC-U-083, AC-U-084 |
| FR-113 | Back end | AC-F-127, AC-F-128 | — |
| FR-114 | SCR-08..SCR-10 | AC-F-131 | AC-U-069, AC-U-078 |
| FR-115 | SCR-07..SCR-10 | — | AC-U-068, AC-U-076, AC-U-081, AC-U-087, AC-U-102 |
| FR-116 | SCR-13 | AC-F-132 | AC-U-103 |
| FR-117 | SCR-13 | AC-F-132 | AC-U-103 |
| FR-118 | SCR-14 | AC-F-133 | AC-U-104, AC-U-105 |
| FR-119 | Back end | — | — |
| FR-120 | SCR-06, SCR-11 | — | AC-U-039, AC-U-040, AC-U-049, AC-U-057, AC-U-093, AC-U-106 |
| FR-121 | Back end | — | — |
| FR-122 | Back end | — | — |
| FR-123 | Back end | AC-F-134 | — |
| FR-124 | Back end | AC-F-136, AC-C-006 | — |
| FR-125 | Back end | AC-F-135 | — |
| FR-126 | Back end | AC-F-137 | — |
| FR-127 | Back end | AC-F-137, AC-F-138 | — |
| FR-128 | Back end | AC-F-139 | — |
| FR-129 | Back end | AC-F-140 | — |
| FR-130 | Back end | AC-F-141, AC-C-008 | — |
| FR-131 | Back end | AC-F-142, AC-F-143 | — |
| FR-132 | Back end | — | — |

## Gaps

Every Must requirement has at least one scenario in the table above. The items below are the places where coverage is weaker than the rest. Each is also tied to an open question in `requirements.md`.

- **Should requirements with no scenario:** FR-119 (page titles and descriptions), FR-121 (retry and refetch on focus), FR-122 (accessibility scans, a release check) and FR-132 (operator steps for each environment). These are Should, so they are listed here rather than written as scenarios. Confirm whether any needs a scenario (Q-19).
- **Legal consent (FR-19 to FR-26):** written from the code, not from an area AC file, because no area file exists. Confirm the behaviour before it becomes the agreed baseline (Q-06).
- **Area AC IDs are not repeated here.** Each scenario consolidates one or more area ACs, and the trace back to the area package runs through the area FR IDs in the Source column of `requirements.md`. Individual area AC IDs such as `AUTH-AC-F-001` are not mapped one by one.
- **Retired IDs.** AC-F-078 to AC-F-080 covered a search provider that has been removed. Their IDs are not reused.
- **Scenarios that depend on an open question.**
- **Mock mode reads websites (Q-07).** AC-F-073 follows `replit.md` (no calls). The code still reads vendor sites in mock mode, so AC-F-073 may fail until Q-07 is answered.
