---
name: API authorization regression tests
description: A durable testing lesson for shared Express API routers with separate admin endpoints.
---

Keep at least one approved non-admin API request in integration coverage whenever admin routes or router middleware change. A broad guard attached to a shared API subrouter can block ordinary user endpoints while admin-only flows continue to pass.

**Why:** Phase 3 end-to-end testing found that an admin guard applied to the shared API router, causing regular approved users to receive 403 responses from settings and comparison routes.

**How to apply:** When adding or changing route-level authorization, test both an admin-only endpoint and a normal approved-user endpoint through the real API.
