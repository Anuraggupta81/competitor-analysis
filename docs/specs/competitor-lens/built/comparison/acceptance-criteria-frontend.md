# Competitor Lens – Comparison (Frontend) – Acceptance Criteria (as built)

These criteria describe what the interface shows and how it responds today. Scenario IDs are `CMP-AC-U-nnn`. The trailing comment on each scenario line gives the frontend requirement (`CMP-FE`), any backend rule (`CMP-BR`), and the state it covers where that applies. Requirements are in `requirements-frontend.md`.

The screen is the dashboard workspace on the home page. Sample names (Notion, Acme Forms, Lumen Notes) and sample figures are illustrative.

## Section B – UI AC

### Workspace layout

```gherkin
Feature: Workspace layout  # CMP-FE-01 · CMP-FE-02

  Scenario: Home page shows the header, the navigation and the provider badge  # CMP-AC-U-001 · CMP-FE-01
    Given Sam is an approved user
    When Sam opens the home page
    Then the browser tab is titled "Dashboard — Competitor Lens"
    And the header shows the product name and a "Dashboard" link marked as the current page
    And the header shows the badge "Demo · Gemini" when the provider is Gemini
    And no "Admin" link is shown to Sam

  Scenario: Administrator sees the Admin link in the navigation  # CMP-AC-U-002 · CMP-FE-01 · state: admin
    Given Priya is an administrator
    When Priya opens the home page
    Then the header shows an "Admin" link next to the "Dashboard" link
    And the page below the header shows an "Admin" link in the narrow navigation too

  Scenario Outline: Provider badge names the provider in use  # CMP-AC-U-003 · CMP-FE-01 · CMP-FE-27 · Q-FE-05
    Given the AI provider is set to "<provider>"
    When Sam opens the home page
    Then the badge reads "<badge>"

    Examples:
      | provider | badge         |
      | openai   | Live · OpenAI |
      | gemini   | Demo · Gemini |
      | mock     | Demo · Mock   |

  Scenario: Sidebar shows the new-analysis button, the recent list count and the daily panel  # CMP-AC-U-004 · CMP-FE-02
    Given Sam has 3 comparisons
    When Sam opens the home page
    Then the sidebar shows a "New analysis" button at the top
    And below it a heading "Recent (last 5)" with the count "3/5"
    And below the list a "Daily research" panel
```

### Analysis form

```gherkin
Feature: Analysis form  # CMP-FE-03 · CMP-FE-04 · CMP-FE-05

  Scenario: Form shows the heading, the input choice and the submit button  # CMP-AC-U-005 · CMP-FE-03
    Given Sam is on the home page
    Then the form shows the small label "Start with a source" and the heading "What should we compare?"
    And two choices side by side: "Website URL" and "Paste context"
    And the note "Analysis uses your available daily allowance. No unsupported claims are invented."
    And an "Analyze market" button at the bottom right of the form

  Scenario: Website URL choice shows the address field and the example addresses  # CMP-AC-U-006 · CMP-FE-04
    Given Sam has the "Website URL" choice selected
    Then the field is labelled "Product website URL" and is empty
    And the field shows the placeholder "https://yourproduct.com"
    And four example addresses follow the field in this order: "notion.so", "hubspot.com", "mailchimp.com", "figma.com"

  Scenario: Example address fills the field with a full web address  # CMP-AC-U-007 · CMP-FE-04
    Given Sam has the "Website URL" choice selected and the field is empty
    When Sam selects the example "notion.so"
    Then the field shows "https://notion.so"
    And no message appears under the field

  Scenario: Paste context choice shows the description field and its counter  # CMP-AC-U-008 · CMP-FE-05 · CMP-BR-03
    Given Sam selects the "Paste context" choice
    Then the field is labelled "Product description" and is empty
    And the counter reads "0 / 5,000"
    And the hint reads "20–5,000 characters"
    And the example addresses are not shown

  Scenario: Short description shows the minimum-length hint in amber  # CMP-AC-U-009 · CMP-FE-05 · CMP-BR-03
    Given Sam has the "Paste context" choice selected
    When Sam types 12 characters
    Then the hint changes to "At least 20 characters" in amber
    And the counter reads "12 / 5,000"

  Scenario: Description of 20 characters or more shows the normal hint  # CMP-AC-U-010 · CMP-FE-05 · CMP-BR-03
    Given Sam has the "Paste context" choice selected
    When Sam types 20 characters
    Then the hint reads "20–5,000 characters" in the normal colour
    And the counter reads "20 / 5,000"

  Scenario: Description field stops at 5,000 characters  # CMP-AC-U-011 · CMP-FE-05 · CMP-BR-03
    Given Sam has the "Paste context" choice selected and has typed 4,999 characters
    When Sam types 5 more characters
    Then the counter reads "5,000 / 5,000"
    And the field accepts no further characters

  Scenario: Switching choices keeps the text already typed  # CMP-AC-U-012 · CMP-FE-03 · Q-FE-07
    Given Sam has typed "https://notion.so" in the website field
    When Sam selects the "Paste context" choice
    Then the field shows "https://notion.so" as the description text
    And the counter reads "17 / 5,000"
```

### Competitor count picker

```gherkin
Feature: Competitor count picker  # CMP-FE-06 · CMP-FE-26

  Scenario: Picker shows the label, the stepper and the range hint  # CMP-AC-U-013 · CMP-FE-06
    Given the administrator's maximum is 5 and default is 2
    When Sam opens the home page
    Then the picker is labelled "Competitors"
    And it shows a decrease button, the number 2, and an increase button
    And the hint reads "Choose from 1 to 5."

  Scenario: Decrease button is unavailable at one competitor  # CMP-AC-U-014 · CMP-FE-06
    Given Sam has set the competitor count to 1
    Then the decrease button cannot be used

  Scenario: Increase button is unavailable at the maximum  # CMP-AC-U-015 · CMP-FE-06
    Given the administrator's maximum is 5 and Sam has set the count to 5
    Then the increase button cannot be used

  Scenario: Typed count outside the range is ignored  # CMP-AC-U-016 · CMP-FE-06
    Given Sam has set the count to 2
    When Sam types "9" in the count field
    Then the count stays at 2
    When Sam types "4"
    Then the count reads 4

  Scenario: Picker is disabled while an analysis is starting  # CMP-AC-U-017 · CMP-FE-06 · CMP-FE-07 · state: submitting
    Given Sam has entered a website address
    When Sam selects "Analyze market" and the start is still in progress
    Then the decrease, increase and count controls cannot be used
```

### Submit button and limit states

```gherkin
Feature: Submit button  # CMP-FE-07 · CMP-FE-09

  Scenario: Analyze market is disabled while the input is empty  # CMP-AC-U-018 · CMP-FE-07 · state: disabled
    Given Sam has the "Website URL" choice selected and the field is empty
    Then the "Analyze market" button cannot be used

  Scenario Outline: Analyze market follows the description length  # CMP-AC-U-019 · CMP-FE-07 · CMP-BR-03 · state: disabled
    Given Sam has the "Paste context" choice selected
    When Sam types <length> characters
    Then the "Analyze market" button <availability>

    Examples:
      | length | availability       |
      | 19     | cannot be used     |
      | 20     | can be used        |

  Scenario: Analyze market is disabled and a note shows when the daily allowance is used up  # CMP-AC-U-020 · CMP-FE-07 · CMP-FE-09 · CMP-BR-01 · state: disabled
    Given Sam has used all 10 of the 10 analyses allowed today
    And Sam has entered a website address
    Then the "Analyze market" button cannot be used
    And the note "Daily comparison limit reached." appears under the button

  Scenario: Administrator is never blocked by the daily allowance  # CMP-AC-U-021 · CMP-FE-07 · CMP-FE-09 · CMP-BR-02
    Given Priya is an administrator and has entered a website address
    Then the "Analyze market" button can be used
    And the settings panel shows "Available today" as "Unlimited"
    And the sidebar note reads "Administrator accounts are exempt from the daily limit."

  Scenario: Button shows progress while the analysis is starting  # CMP-AC-U-022 · CMP-FE-07 · state: loading
    Given Sam has entered "https://notion.so"
    When Sam selects "Analyze market"
    Then the button reads "Starting analysis…" with a spinning icon
    And the button cannot be used again until the start completes
```

### Input messages

```gherkin
Feature: Input messages  # CMP-FE-08 · CMP-BR-03 · CMP-BR-04

  Scenario: Refused website address shows its message under the field  # CMP-AC-U-023 · CMP-FE-08 · CMP-BR-04 · state: error
    Given Sam has entered "ftp://notion.so" in the website field
    When Sam selects "Analyze market"
    Then the message "Enter a valid public http(s) URL." appears under the field in red
    And the field is marked as invalid for screen readers
    And the message is read out together with the field

  Scenario: Private address shows its message under the field  # CMP-AC-U-024 · CMP-FE-08 · CMP-BR-04 · state: error
    Given Sam has entered "http://10.0.0.5" in the website field
    When Sam selects "Analyze market"
    Then the message "Private and internal IP addresses are not allowed." appears under the field

  Scenario: Typing again clears the message  # CMP-AC-U-025 · CMP-FE-08 · state: error
    Given the message "Enter a valid public http(s) URL." is showing under the website field
    When Sam changes the text in the field
    Then the message disappears
    And the field is no longer marked as invalid

  Scenario: Address without a web scheme is stopped by the browser  # CMP-AC-U-026 · CMP-FE-08 · Q-FE-02 · state: error
    Given Sam has entered "notion.so" in the website field
    When Sam selects "Analyze market"
    Then the browser shows its own message on the field
    And the app's message does not appear
    And no analysis is started

  Scenario Outline: Refused description shows its message under the field  # CMP-AC-U-027 · CMP-FE-08 · CMP-BR-03 · state: error
    Given the server refuses the description with the message "<message>"
    When Sam submits the description
    Then "<message>" appears under the description field

    Examples:
      | message                                                    |
      | Description must be between 20 and 5000 characters.        |
```

### Daily allowance panel

```gherkin
Feature: Daily allowance  # CMP-FE-09 · CMP-BR-01

  Scenario: Sidebar shows usage, the bar and the remaining count  # CMP-AC-U-028 · CMP-FE-09 · state: success
    Given Sam has used 4 of the 10 analyses allowed today
    Then the sidebar panel "Daily research" reads "4 of 10 analyses used today"
    And the usage bar is 40% full
    And the text reads "6 comparisons remaining today"

  Scenario: Singular wording when one analysis remains  # CMP-AC-U-029 · CMP-FE-09
    Given Sam has used 9 of the 10 analyses allowed today
    Then the text reads "1 comparison remaining today"

  Scenario: Settings panel shows the maximum, the remaining count and the research note  # CMP-AC-U-030 · CMP-FE-09
    Given Sam has 6 analyses remaining today and the maximum is 5
    Then the settings panel shows "Maximum competitors" with the value 5
    And "Available today" with the value 6
    And the "AI service attribution" line with the service email address
    And the research note "Comparisons summarize publicly available product information, not private customer data."

  Scenario: Remaining count reaches zero  # CMP-AC-U-031 · CMP-FE-09 · state: disabled
    Given Sam has used all 10 analyses allowed today
    Then the settings panel shows "Available today" with the value 0
    And the note "Daily comparison limit reached." appears under the submit button
```

### Submission outcomes

```gherkin
Feature: Submission outcomes  # CMP-FE-10 · CMP-FE-11

  Scenario: Successful submission opens the new analysis and clears the field  # CMP-AC-U-032 · CMP-FE-10 · state: success
    Given Sam has entered "https://notion.so" and chosen 2 competitors
    When Sam selects "Analyze market" and the analysis starts
    Then the page shows the new analysis in the running state
    And the address in the page shows the new analysis number
    And the field is empty again
    And a notice titled "Analysis started" appears with the text "We’re gathering evidence for your comparison."

  Scenario: Submission refused for the daily allowance shows a notice  # CMP-AC-U-033 · CMP-FE-11 · CMP-BR-01 · state: error
    Given the server refuses the submission with "Daily analysis limit reached (10 per rolling 24 hours)."
    When Sam submits the analysis
    Then a notice titled "Daily limit reached" appears with the text "Daily analysis limit reached (10 per rolling 24 hours)."
    And the field keeps what Sam typed

  Scenario: Other failed submission shows a notice  # CMP-AC-U-034 · CMP-FE-11 · state: error
    Given the analysis cannot be started because the service is unreachable
    When Sam submits the analysis
    Then a notice titled "Analysis could not start" appears with a description of the problem
    And the field keeps what Sam typed
```

### Recent analyses list

```gherkin
Feature: Recent analyses list  # CMP-FE-12 · CMP-BR-07

  Scenario: List shows placeholders while it loads  # CMP-AC-U-035 · CMP-FE-12 · state: loading
    Given the list of recent analyses is loading
    Then three grey placeholder bars appear in the sidebar list

  Scenario: List error offers a retry  # CMP-AC-U-036 · CMP-FE-12 · state: error
    Given the list of recent analyses cannot be loaded
    Then the text "History unavailable." appears with a "Retry" button
    When Sam selects "Retry"
    Then the placeholders appear again while the list loads

  Scenario: Empty list says so  # CMP-AC-U-037 · CMP-FE-12 · state: empty
    Given Maya has no comparisons
    Then the sidebar shows a dashed box with the text "No comparisons yet"
    And the count reads "0/5"

  Scenario: Each item shows the host, status, competitor count and age  # CMP-AC-U-038 · CMP-FE-12 · state: success
    Given Sam has a completed analysis of "https://notion.so" that used 2 competitors 5 minutes ago
    Then the list item shows "notion.so"
    And a status pill reading "done"
    And "2 competitors"
    And a time such as "5 minutes ago"

  Scenario: List shows no more than five items  # CMP-AC-U-039 · CMP-FE-12 · CMP-BR-07
    Given Sam has 7 comparisons
    Then the list shows 5 items, the newest first
    And the count reads "5/5"

  Scenario: Selected item is marked as current  # CMP-AC-U-040 · CMP-FE-12 · CMP-FE-13
    Given Sam is viewing comparison 1042
    Then the item for comparison 1042 is highlighted
    And it is marked as the current item for screen readers
```

### Choosing which analysis is shown

```gherkin
Feature: Choosing which analysis is shown  # CMP-FE-13 · Q-FE-08

  Scenario: Most recent analysis is shown when none is named in the address  # CMP-AC-U-041 · CMP-FE-13
    Given Sam has comparisons 1042 and 1040, with 1042 the newer
    When Sam opens the home page with no comparison named
    Then the result area shows comparison 1042

  Scenario: Selecting an item in the list opens it  # CMP-AC-U-042 · CMP-FE-13
    Given Sam is viewing comparison 1042
    When Sam selects the list item for comparison 1040
    Then the result area shows comparison 1040
    And the address in the page names comparison 1040

  Scenario: Result area shows a placeholder while one analysis loads  # CMP-AC-U-043 · CMP-FE-13 · state: loading
    Given Sam selects comparison 1040 and its details are still loading
    Then the text "Loading comparison details" appears with grey placeholder blocks

  Scenario: Analysis that cannot be loaded offers a retry  # CMP-AC-U-044 · CMP-FE-13 · state: error
    Given comparison 1040 cannot be loaded
    Then the text "This comparison could not load." appears
    And the text "Your history is still safe. Retry loading the comparison." appears
    And a "Retry" button is shown
    When Sam selects "Retry" and the details load
    Then the result of comparison 1040 is shown

  Scenario: New analysis view shows the empty prompt when there is no history  # CMP-AC-U-045 · CMP-FE-13 · state: empty
    Given Maya has no comparisons
    When Maya opens the home page
    Then the result area heading reads "No comparisons yet"
    And the text reads "Enter a product URL or describe the category. Your research history and evidence-led comparison will be collected in this workspace."

  Scenario: New analysis view prompts for a first analysis when there is history  # CMP-AC-U-046 · CMP-FE-13 · state: empty
    Given Sam has comparisons and has selected "New analysis"
    Then the result area heading reads "Your next market view starts here."
    And no result is shown

  Scenario: New analysis button clears the field and opens the form  # CMP-AC-U-047 · CMP-FE-02 · CMP-FE-13
    Given Sam has typed "https://notion.so" and is viewing comparison 1042
    When Sam selects "New analysis"
    Then the address in the page changes to show no comparison
    And the field is empty
```

### Running analysis

```gherkin
Feature: Running analysis  # CMP-FE-14 · CMP-FE-15

  Scenario: Running view shows the analysed input, the status line and the five steps  # CMP-AC-U-048 · CMP-FE-14 · state: running
    Given comparison 1042 for "https://notion.so" is at step 2
    When Sam views comparison 1042
    Then a panel reads "Analysing notion.so" with a "Running" badge
    And the line reads "Step 2 of 5: Reading public homepages and pricing pages."
    And five step markers show "Finding competitors", "Reading websites", "Comparing products", "Building SWOT" and "Done"
    And step 1 shows a tick and step 2 is the highlighted step

  Scenario: Step line changes with each stage  # CMP-AC-U-049 · CMP-FE-14 · state: running
    Given comparison 1042 is running at step 1 with 2 competitors
    Then the line reads "Step 1 of 5: Finding 2 similar tools."
    When the analysis reaches step 3
    Then the line reads "Step 3 of 5: Comparing prices, features, position, tone and offers."

  Scenario: Competitors appear once they are found  # CMP-AC-U-050 · CMP-FE-14
    Given comparison 1042 has saved 2 competitors and is at step 2
    Then the panel shows "Competitors found (2)" with a card for each competitor

  Scenario: Running view does not show result tabs  # CMP-AC-U-051 · CMP-FE-14
    Given comparison 1042 is running
    Then no result tabs and no attribution line are shown

  Scenario: Running analysis refreshes by itself  # CMP-AC-U-052 · CMP-FE-15 · state: running
    Given comparison 1042 is running at step 2
    When the analysis moves to step 3 on the server
    Then within about two seconds the step line shows step 3 without Sam reloading the page

  Scenario: Refresh stops once the analysis has finished  # CMP-AC-U-053 · CMP-FE-15
    Given comparison 1042 has just become done
    Then the page stops checking for changes until another analysis is running
```

### Completed result

```gherkin
Feature: Completed result  # CMP-FE-16 · CMP-FE-27

  Scenario: Result heading, meta line and metric tiles  # CMP-AC-U-054 · CMP-FE-16 · state: success
    Given comparison 1042 is done for "Notion" with 2 competitors, using the provider Live · OpenAI
    When Sam views comparison 1042
    Then the small label reads "Comparison / #1042"
    And the heading reads "Notion, in context."
    And the line reads "Analysed 5 minutes ago · 2 competitors · Live · OpenAI"
    And three tiles show "Competitors" with 2, "Typical price range" with "$10–$25 per user per month", and "Free plans" with the count and "of 3 reviewed products"

  Scenario: Typical price range shows a fallback when none is available  # CMP-AC-U-055 · CMP-FE-16 · state: empty
    Given comparison 1042 is done without a typical price range
    Then the "Typical price range" tile reads "Not available"

  Scenario: Four result tabs are shown in order with Summary selected  # CMP-AC-U-056 · CMP-FE-16
    Given comparison 1042 is done
    Then four tabs appear in this order: "Summary", "Comparison", "Feature matrix", "SWOT"
    And "Summary" is the selected tab

  Scenario: Choosing a tab shows only its content  # CMP-AC-U-057 · CMP-FE-16
    Given comparison 1042 is done and Sam is on the Summary tab
    When Sam selects "SWOT"
    Then the SWOT content is shown
    And the Summary content is hidden
    And "SWOT" is the selected tab

  Scenario: Attribution line closes the completed result  # CMP-AC-U-058 · CMP-FE-27
    Given comparison 1042 is done and was processed 5 minutes ago with the provider Live · OpenAI
    Then the line at the bottom reads "Generated with Live · OpenAI · updated 5 minutes ago. Validate material decisions against primary sources."
```

### Summary tab

```gherkin
Feature: Summary tab  # CMP-FE-17

  Scenario: Executive summary shows claims with their source links  # CMP-AC-U-059 · CMP-FE-17
    Given comparison 1042 has an executive summary with the claim "Notion leads on documents."
    And the claim cites the page "notion.so/pricing" for "Notion"
    When Sam opens the Summary tab
    Then under the heading "Executive summary" the claim text is shown
    And beneath it "Notion" and a link reading "notion.so/pricing"

  Scenario: Executive summary without claims shows its text  # CMP-AC-U-060 · CMP-FE-17
    Given comparison 1042 has an executive summary but no claim list
    When Sam opens the Summary tab
    Then the summary text is shown as one block of plain text

  Scenario: Products reviewed show the subject first and each competitor after it  # CMP-AC-U-061 · CMP-FE-17
    Given comparison 1042 has the subject "Notion" and the competitors "Acme Forms" and "Lumen Notes"
    When Sam opens the Summary tab
    Then the section "Products reviewed" reads "2 competitors · 3 products"
    And the subject card is tagged "Subject" and is shown first
    And each competitor card shows its name, its one-line description and its address

  Scenario: Product without a description says so  # CMP-AC-U-062 · CMP-FE-17 · state: empty
    Given the competitor "Lumen Notes" has no one-line description
    When Sam opens the Summary tab
    Then its card reads "No positioning summary recorded."
```

### Comparison tab

```gherkin
Feature: Comparison tab  # CMP-FE-18

  Scenario: Comparison table has the seven columns in order  # CMP-AC-U-063 · CMP-FE-18
    Given comparison 1042 is done
    When Sam opens the Comparison tab
    Then the table has the columns "Product", "Pricing", "Key features", "Market position", "Tone", "Current offers" and "Evidence pages"

  Scenario: Subject row is highlighted and tagged  # CMP-AC-U-064 · CMP-FE-18
    Given comparison 1042 is done with the subject "Notion"
    When Sam opens the Comparison tab
    Then the "Notion" row is shaded and shows the tag "Subject"
    And the competitor rows are not shaded

  Scenario: Missing details show plain fallbacks  # CMP-AC-U-065 · CMP-FE-18 · state: empty
    Given a product has no pricing tiers, no current offers and no evidence pages
    When Sam opens the Comparison tab
    Then its pricing cell reads "Not found"
    And its offers cell reads "No current offer identified"
    And its evidence cell reads "No evidence pages saved"

  Scenario Outline: Free option is described for each product  # CMP-AC-U-066 · CMP-FE-18
    Given a product has "<option>"
    When Sam opens the Comparison tab
    Then its pricing cell reads "<label>"

    Examples:
      | option          | label                        |
      | a free plan     | Free plan                    |
      | a free trial    | Free trial                   |
      | neither         | No free option identified    |
```

### Feature matrix tab

```gherkin
Feature: Feature matrix tab  # CMP-FE-19

  Scenario: Feature matrix shows a mark for each product  # CMP-AC-U-067 · CMP-FE-19
    Given comparison 1042 has the feature "Shared docs" that Notion has and Acme Forms does not have
    When Sam opens the Feature matrix tab
    Then the table lists "Shared docs" as a row with a tick under "Notion" labelled "Available"
    And a cross under "Acme Forms" labelled "Not identified"
    And the sources for the tick appear as links beneath it
```

### SWOT tab

```gherkin
Feature: SWOT tab  # CMP-FE-20 · CMP-BR-10

  Scenario: SWOT shows the overall block and one card per competitor  # CMP-AC-U-068 · CMP-FE-20 · state: success
    Given comparison 1042 has a SWOT analysis with 2 competitors
    When Sam opens the SWOT tab
    Then the first block reads "Overall comparison"
    And a heading reads "Each competitor relative to Notion"
    And each competitor has a card with the four headings "Strengths", "Weaknesses", "Opportunities" and "Threats" in that order

  Scenario: Unverified competitor shows the not-assessed text  # CMP-AC-U-069 · CMP-FE-20 · CMP-BR-10 · state: limited data
    Given "Acme Forms" had no readable website evidence
    When Sam opens the SWOT tab
    Then each of the four categories for "Acme Forms" reads "Not assessed: no readable vendor evidence was available."

  Scenario: No saved SWOT says so  # CMP-AC-U-070 · CMP-FE-20 · state: empty
    Given comparison 1042 is done without a SWOT analysis
    When Sam opens the SWOT tab
    Then the panel reads "SWOT analysis" with the text "No SWOT findings were saved for this comparison."
```

### Evidence limitations

```gherkin
Feature: Evidence limitations  # CMP-FE-21 · CMP-BR-10

  Scenario: Notice lists the products with limited data  # CMP-AC-U-071 · CMP-FE-21 · state: limited data
    Given comparison 1042 is done and "Acme Forms" and "Lumen Notes" have limited data
    Then above the tabs a notice reads "Limited data for Acme Forms, Lumen Notes."
    And below it "Some vendor pages could not be read or contained too little text. Their comparison details are marked below; verify them directly before relying on them."
    And the notice is announced to screen readers when it appears

  Scenario: Products with limited data are labelled in the Comparison tab  # CMP-AC-U-072 · CMP-FE-21 · state: limited data
    Given "Acme Forms" has limited data
    When Sam opens the Comparison tab
    Then the "Acme Forms" name cell carries the label "Limited data"

  Scenario: No notice when every product was read  # CMP-AC-U-073 · CMP-FE-21
    Given comparison 1042 is done and every product was read in full
    Then no "Limited data" notice is shown above the tabs
```

### Failed analysis

```gherkin
Feature: Failed analysis  # CMP-FE-22 · CMP-BR-14

  Scenario: Failed analysis explains the stop and shows the saved error  # CMP-AC-U-074 · CMP-FE-22 · state: error
    Given comparison 1043 for "https://notion.so" has failed with the error "Analysis timed out after 4 minutes 40 seconds. Please retry."
    When Sam views comparison 1043
    Then the panel heading reads "Analysis stopped before completion"
    And the text shows "Analysis timed out after 4 minutes 40 seconds. Please retry."
    And a "Retry original input" button is shown

  Scenario: Failed analysis without a saved error uses the default sentence  # CMP-AC-U-075 · CMP-FE-22 · state: error
    Given comparison 1043 has failed without an error message
    When Sam views comparison 1043
    Then the text reads "The source could not be processed. You can retry the original input."

  Scenario: Retry sends the same input and count as a new analysis  # CMP-AC-U-076 · CMP-FE-22 · CMP-BR-14 · state: loading
    Given comparison 1043 for "https://notion.so" failed after using 3 competitors
    When Sam selects "Retry original input"
    Then the button shows a spinning icon and cannot be used while the retry is sent
    And a new analysis for "https://notion.so" with 3 competitors appears at the top of the list in the running state
    And the page opens the new analysis
```

### Notices

```gherkin
Feature: Notices  # CMP-FE-23

  Scenario: Completion notice appears once while the page stays open  # CMP-AC-U-077 · CMP-FE-23 · state: success
    Given Sam is watching comparison 1042 run
    When the analysis finishes successfully
    Then a notice titled "Analysis complete" appears with the text "Your comparison results are ready."
    And the notice does not repeat while the page stays open

  Scenario: Failure notice shows the saved error  # CMP-AC-U-078 · CMP-FE-23 · state: error
    Given Sam is watching comparison 1042 run
    When the analysis fails with the error "Interrupted, please retry"
    Then a notice titled "Analysis failed" appears with the text "Interrupted, please retry"

  Scenario: Failure notice falls back to a default sentence  # CMP-AC-U-079 · CMP-FE-23 · state: error
    Given Sam is watching comparison 1042 run
    When the analysis fails without an error message
    Then the notice text reads "The comparison could not be completed."

  Scenario: Opening an older completed analysis also shows the completion notice  # CMP-AC-U-080 · CMP-FE-23 · Q-FE-06
    Given Sam opens the page and the most recent comparison 1040 was completed earlier
    Then a notice titled "Analysis complete" appears when comparison 1040 first loads
```

### Workspace loading and unavailable states

```gherkin
Feature: Workspace loading and unavailable states  # CMP-FE-24

  Scenario: Workspace shows placeholders while it loads  # CMP-AC-U-081 · CMP-FE-24 · state: loading
    Given the workspace settings and the signed-in details are still loading
    Then grey placeholder blocks take the place of the sidebar and the form
    And no form fields are shown

  Scenario: Workspace unavailable offers a retry  # CMP-AC-U-082 · CMP-FE-24 · state: error
    Given the workspace settings cannot be loaded
    Then the heading "Workspace unavailable" is shown
    And the text "We could not load your workspace settings. Try again shortly." is shown
    And a "Retry" button is shown
    When Sam selects "Retry" and the settings load
    Then the workspace appears
```

### Responsive behaviour

```gherkin
Feature: Responsive behaviour  # CMP-FE-25

  Scenario: Phone width puts the navigation under the new-analysis button  # CMP-AC-U-083 · CMP-FE-25 · responsive
    Given Sam opens the home page on a phone-width screen
    Then the top navigation links are hidden
    And a "Dashboard" link sits under the "New analysis" button in the sidebar
    And an "Admin" link is also shown there for administrators
    And the provider badge is hidden in the header

  Scenario: Phone width hides the daily research panel but keeps the remaining count  # CMP-AC-U-084 · CMP-FE-25 · CMP-FE-09 · Q-FE-10 · responsive
    Given Sam opens the home page on a phone-width screen
    Then the "Daily research" panel with its usage bar is not shown
    And the "Available today" value is still shown in the settings panel
    And the "Analyze market" button remains visible below the form

  Scenario: Phone width stacks the form, the settings and the result in one column  # CMP-AC-U-085 · CMP-FE-25 · responsive
    Given Sam opens a completed comparison on a phone-width screen
    Then the recent list appears above the form
    And the workspace settings appear below the form
    And the result tabs remain visible and can be used

  Scenario: Wide tables scroll sideways inside their own box  # CMP-AC-U-086 · CMP-FE-25 · responsive
    Given Sam views the Comparison tab on a phone-width screen
    Then the table can be scrolled sideways inside its own box
    And the rest of the page does not scroll sideways

  Scenario: Progress step names hide on the narrowest screens  # CMP-AC-U-087 · CMP-FE-25 · responsive
    Given Sam views a running analysis on a phone-width screen
    Then the five step numbers remain visible
    And the step names under them are hidden
```

### Keyboard and screen reader basics

```gherkin
Feature: Keyboard and screen reader basics  # CMP-FE-26

  Scenario: Keyboard reaches every control in the form in order  # CMP-AC-U-088 · CMP-FE-26
    Given Sam uses only the keyboard on the home page
    When Sam moves forward through the page
    Then each control receives a visible focus ring in this order: the New analysis button, the recent items, the input choices, the field, the example addresses, the count controls, and the Analyze market button

  Scenario: Enter in the website field starts the analysis  # CMP-AC-U-089 · CMP-FE-26 · CMP-FE-07
    Given Sam has entered "https://notion.so" in the website field
    When Sam presses Enter in the field
    Then the analysis starts as if Analyze market had been selected

  Scenario: Input choices announce which one is selected  # CMP-AC-U-090 · CMP-FE-26 · CMP-FE-03
    Given Sam is using a screen reader on the input choices
    Then "Website URL" is announced as selected
    When Sam moves to "Paste context" and selects it
    Then "Paste context" is announced as selected

  Scenario: Field label and message are read together  # CMP-AC-U-091 · CMP-FE-26 · CMP-FE-08
    Given the website field shows the message "Enter a valid public http(s) URL."
    When a screen reader user moves to the field
    Then the field label, its invalid state and the message are all read

  Scenario: Competitor controls have names  # CMP-AC-U-092 · CMP-FE-26 · CMP-FE-06
    Given Sam is using a screen reader on the competitor picker
    Then the controls are named "Decrease competitors", "Competitors" and "Increase competitors"

  Scenario: Step changes are announced without moving focus  # CMP-AC-U-093 · CMP-FE-26 · CMP-FE-14
    Given Sam is using a screen reader while comparison 1042 runs
    When the analysis moves to the next step
    Then the new step line is announced politely
    And keyboard focus stays where Sam left it

  Scenario: Source links say where they go  # CMP-AC-U-094 · CMP-FE-26 · CMP-FE-17
    Given the Summary tab shows a source link "notion.so/pricing" for "Notion"
    Then the link is announced with its destination, for example "Open Notion source for summary claim" followed by the claim and the page name
    And the link opens in a new tab
```

### Traceability (UI)

| Requirement | Screen | UI AC |
|---|---|---|
| CMP-FE-01 | Dashboard workspace | CMP-AC-U-001, CMP-AC-U-002, CMP-AC-U-003 |
| CMP-FE-02 | Dashboard workspace | CMP-AC-U-004, CMP-AC-U-047 |
| CMP-FE-03 | Dashboard workspace | CMP-AC-U-005, CMP-AC-U-012, CMP-AC-U-090 |
| CMP-FE-04 | Dashboard workspace | CMP-AC-U-006, CMP-AC-U-007 |
| CMP-FE-05 | Dashboard workspace | CMP-AC-U-008, CMP-AC-U-009, CMP-AC-U-010, CMP-AC-U-011 |
| CMP-FE-06 | Dashboard workspace | CMP-AC-U-013, CMP-AC-U-014, CMP-AC-U-015, CMP-AC-U-016, CMP-AC-U-017, CMP-AC-U-092 |
| CMP-FE-07 | Dashboard workspace | CMP-AC-U-017, CMP-AC-U-018, CMP-AC-U-019, CMP-AC-U-020, CMP-AC-U-021, CMP-AC-U-022 |
| CMP-FE-08 | Dashboard workspace | CMP-AC-U-023, CMP-AC-U-024, CMP-AC-U-025, CMP-AC-U-026, CMP-AC-U-027, CMP-AC-U-091 |
| CMP-FE-09 | Dashboard workspace | CMP-AC-U-020, CMP-AC-U-021, CMP-AC-U-028, CMP-AC-U-029, CMP-AC-U-030, CMP-AC-U-031, CMP-AC-U-084 |
| CMP-FE-10 | Dashboard workspace | CMP-AC-U-032 |
| CMP-FE-11 | Dashboard workspace | CMP-AC-U-033, CMP-AC-U-034 |
| CMP-FE-12 | Dashboard workspace | CMP-AC-U-035, CMP-AC-U-036, CMP-AC-U-037, CMP-AC-U-038, CMP-AC-U-039, CMP-AC-U-040 |
| CMP-FE-13 | Dashboard workspace | CMP-AC-U-040, CMP-AC-U-041, CMP-AC-U-042, CMP-AC-U-043, CMP-AC-U-044, CMP-AC-U-045, CMP-AC-U-046, CMP-AC-U-047 |
| CMP-FE-14 | Dashboard workspace | CMP-AC-U-048, CMP-AC-U-049, CMP-AC-U-050, CMP-AC-U-051, CMP-AC-U-093 |
| CMP-FE-15 | Dashboard workspace | CMP-AC-U-052, CMP-AC-U-053 |
| CMP-FE-16 | Dashboard workspace | CMP-AC-U-054, CMP-AC-U-055, CMP-AC-U-056, CMP-AC-U-057 |
| CMP-FE-17 | Dashboard workspace | CMP-AC-U-059, CMP-AC-U-060, CMP-AC-U-061, CMP-AC-U-062, CMP-AC-U-094 |
| CMP-FE-18 | Dashboard workspace | CMP-AC-U-063, CMP-AC-U-064, CMP-AC-U-065, CMP-AC-U-066 |
| CMP-FE-19 | Dashboard workspace | CMP-AC-U-067 |
| CMP-FE-20 | Dashboard workspace | CMP-AC-U-068, CMP-AC-U-069, CMP-AC-U-070 |
| CMP-FE-21 | Dashboard workspace | CMP-AC-U-071, CMP-AC-U-072, CMP-AC-U-073 |
| CMP-FE-22 | Dashboard workspace | CMP-AC-U-074, CMP-AC-U-075, CMP-AC-U-076 |
| CMP-FE-23 | Dashboard workspace | CMP-AC-U-077, CMP-AC-U-078, CMP-AC-U-079, CMP-AC-U-080 |
| CMP-FE-24 | Dashboard workspace | CMP-AC-U-081, CMP-AC-U-082 |
| CMP-FE-25 | Dashboard workspace | CMP-AC-U-083, CMP-AC-U-084, CMP-AC-U-085, CMP-AC-U-086, CMP-AC-U-087 |
| CMP-FE-26 | Dashboard workspace | CMP-AC-U-088, CMP-AC-U-089, CMP-AC-U-090, CMP-AC-U-091, CMP-AC-U-092, CMP-AC-U-093, CMP-AC-U-094 |
| CMP-FE-27 | Dashboard workspace | CMP-AC-U-003, CMP-AC-U-058 |

### Gaps

- None for CMP-FE-01 to CMP-FE-27. Each has at least one UI scenario.
- Responsive scenarios (CMP-AC-U-083 to CMP-AC-U-087) describe the layout at phone width. They must be checked on a real or emulated phone-width screen.
- CMP-AC-U-026 and CMP-AC-U-080 describe behaviour that is open for review (Q-FE-02 and Q-FE-06). They describe the build as it is today.
