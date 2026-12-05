---
name: Product scope and AI identity
description: User's phased scope and separation of human and AI identities.
---

Build Competitor Lens in phases. Phase one was limited to the foundation; the user later authorized phase two access controls and admin screens while keeping AI processing, scraping, comparison generation, and report generation deferred.

**Why:** The user explicitly requested phased delivery rather than the full portal at once.

**How to apply:** Add a later-phase capability only when requested; do not fill placeholder areas with simulated analyses.

AI actions must use the dedicated AI service identity, with a retained mapping back to the logged-in human on whose behalf the action occurs. Human authorization remains backend-managed. The AI identity must never become an interactive UI login.

**Why:** The user explicitly requires a consistent AI actor while retaining human attribution and backend control over access.

**How to apply:** Future AI workers must resolve the actor mapping and preserve attribution/history rather than using the human's email as the AI actor. This is not permission to impersonate a Google account.
