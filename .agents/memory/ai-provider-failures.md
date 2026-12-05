---
name: AI provider failure handling
description: Distinguish malformed model output from API request failures in the analysis pipeline.
---

Retry a provider response once only when returned content is empty, invalid JSON, or fails the response schema. Do not retry transport, authentication, model-selection, or quota errors as if they were malformed output. Surface sanitized status and actionable configuration guidance without retaining raw provider request or response bodies.

**Why:** A live grounded-search request failed before producing token usage, but broad retry handling mislabeled the API error as a schema mismatch and repeated the external request.

**How to apply:** At each provider boundary, classify request errors separately from output validation errors. Keep automated tests mocked, and require an owner-triggered live call to verify credentials or model availability.
