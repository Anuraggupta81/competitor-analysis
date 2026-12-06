---
name: Firecrawl Agent request limits
description: Firecrawl Agent's strict structured-output and prompt-size constraints.
---

Before sending output schemas to Firecrawl Agent, recursively remove JSON Schema `default` annotations. Keep the complete prompt below 10,000 characters; budget and trim untrusted evidence dynamically as competitor counts grow.

**Why:** Live Firecrawl requests rejected a schema containing generated defaults and later rejected a comparison prompt over 10,000 characters. Both failures appeared as HTTP 400 responses.

**How to apply:** When changing the Firecrawl Agent provider, preserve schema-normalization and prompt-budget regression tests, including maximum competitor count and long vendor-page evidence.

A failed Agent job can report `stopReason: credit_limit_reached` with `creditsUsed: 0` and "Agent reached max credits". Do not describe this as a zero-credit cap; it may reflect the per-job cap or the account balance. Raising `FIRECRAWL_AGENT_MAX_CREDITS` needs owner approval because it allows more spend.
