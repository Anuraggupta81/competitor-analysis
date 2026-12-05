---
name: PostgreSQL RLS provisioning
description: Development database provisioning and verification for Competitor Lens row-level security.
---

In this project, `drizzle-kit push` created the named policies but did not reliably apply their predicate expressions or force RLS. Policy expression changes must be captured in generated migration SQL so the provisioner can apply them; the provisioner must also treat generated policy drops as idempotent. After Google login resolves a user, switch the transaction-local scope to that user before checking for an existing AI mapping, or RLS hides it from repeat sign-ins.

**Why:** A policy that exists by name but has a stale predicate can break isolation or background maintenance. `push` reported no changes even when a predicate was missing, generated migrations can contain a policy drop already covered by a rebuild, and repeat OAuth logins can attempt a duplicate active mapping when the callback remains scoped to user ID zero.

**How to apply:** After policy changes, generate migration SQL, then run the schema push, runtime-role provisioner, and `test-rls.mjs`. In Google callback transactions, start in callback-only scope, resolve the user, narrow scope to that user, then read or create their mapping. Do not treat successful schema push or policy names alone as evidence that RLS is enforcing tenant isolation.
