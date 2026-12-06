# Competitor Lens – Planned Work Source Check

This file lists every source item checked for planned work, and the status found for it.

**Status values**
- **Planned – to confirm**: the source describes work still to be done. It is written up in `requirements-backend.md` with a PLN-BE ID.
- **Already built**: the code or script implements the item. The file that builds it is given.
- **Stale**: the source calls the item deferred or not yet done, but the code already implements it.
- **Guidance**: a rule or lesson for future work, not a planned item. No requirement is written for it.
- **Not planned**: a code comment or label that does not describe planned work.

**Result:** the repository has no roadmap file. Six items are planned, all backend or per-environment steps. There is no planned frontend work, so no frontend files were written. Five "deferred" or "not yet" notes are stale.

| # | Source file | Item (quoted or summarised) | Status | Built in, or planned ID |
|---|---|---|---|---|
| S-01 | replit.md, Run & operate | `pnpm run typecheck` | Already built | Root package.json, "typecheck" script |
| S-02 | replit.md, Run & operate | `test:phase4` (provider, validation, competitor-count, reader tests) | Already built | artifacts/api-server/package.json, "test:phase4" |
| S-03 | replit.md, Run & operate | `test:phase3:integration` (API integration through the restricted login) | Already built | artifacts/api-server/package.json; artifacts/api-server/src/integration/phase3-api.test.ts |
| S-04 | replit.md, Run & operate | Frontend `lint`, `typecheck`, `test` (component tests and axe scans) | Already built | artifacts/competitor-lens/package.json |
| S-05 | replit.md, Run & operate | `codegen` to regenerate hooks and validators | Already built | lib/api-spec/package.json, "codegen" script |
| S-06 | replit.md, Run & operate | `db run push`: "apply schema to development only" | Already built (development). Production part is PLN-BE-02. | lib/db/package.json, "push" script |
| S-07 | replit.md, Run & operate | `provision-runtime.mjs`: "create/verify the restricted development role" | Already built (development). Production gap is PLN-BE-01. | lib/db/scripts/provision-runtime.mjs |
| S-08 | replit.md, Run & operate | `test-rls.mjs`: isolation suite using the restricted login | Already built | lib/db/scripts/test-rls.mjs |
| S-09 | replit.md, Run & operate | Managed workflows: `artifacts/api-server: API Server` and `artifacts/competitor-lens: web` | Already built (platform setting; not verifiable in the repo) | Replit workflow configuration |
| S-10 | replit.md, Run & operate | "Production schema changes use the managed Publish schema-diff process, not startup DDL." | **Planned – to confirm** | PLN-BE-02 |
| S-11 | replit.md, Run & operate | "PostgreSQL roles and grants are not included in Replit's schema publication. Provision the equivalent restricted role and grants separately in each production database before starting the published API." | **Planned – to confirm** | PLN-BE-01 |
| S-12 | replit.md, Configuration | Secrets `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `ADMIN_EMAILS` | Already built | artifacts/api-server/src/lib/auth-config.ts |
| S-13 | replit.md, Configuration | `AI_SERVICE_EMAIL`: "defaults to the service address specified in the product requirements" | Already built. The default is hard-coded; see Q-03 in requirements-backend.md. | artifacts/api-server/src/lib/auth-config.ts, serviceEmail() |
| S-14 | replit.md, Configuration | `TAVILY_API_KEY`, `SEARCH_PROVIDER` (tavily or gemini) | Already built | artifacts/api-server/src/lib/analysis-provider.ts; artifacts/api-server/src/lib/tavily-search-provider.ts |
| S-15 | replit.md, Configuration | `AI_PROVIDER` (gemini, openai, mock), `GEMINI_API_KEY`, `GEMINI_MODEL` (default gemini-3.8-flash) | Already built | artifacts/api-server/src/lib/provider-adapters.ts (default at line 17); analysis-provider.ts |
| S-16 | replit.md, Configuration | `OPENAI_API_KEY`, `OPENAI_MODEL` (default gpt-4o-mini) | Already built | artifacts/api-server/src/lib/provider-adapters.ts (default at line 18) |
| S-17 | replit.md, Configuration | "Google's authorized redirect URI must exactly match the app's HTTPS origin + `/auth/google/callback`. Register the development and published origins separately as needed." | **Planned – to confirm** | PLN-BE-05 |
| S-18 | replit.md, Configuration | "Missing Google credentials render a friendly login notice; they do not stop startup." | Already built. The configuration check is in place; the notice display was not separately checked. | artifacts/api-server/src/lib/auth-config.ts (configuration check) |
| S-19 | replit.md, Configuration | "After saving Secrets, restart the running app ... a published app needs updated deployment secrets and republishing. No code change is required." | **Planned – to confirm** | PLN-BE-04 |
| S-20 | replit.md, Configuration | "The startup seed creates the dedicated approved service user idempotently" | Already built. The file is present; the seed logic was not line-checked. | artifacts/api-server/src/lib/identities.ts |
| S-21 | replit.md, Configuration | "Default mappings are created transactionally at human login, only when no active mapping exists." | Already built | artifacts/api-server/src/routes/auth.ts; phase3-api.test.ts ("Google callback preserves one active AI mapping across repeat sign-ins") |
| S-22 | replit.md, Scope (lines 7–18) | Access, pipeline, provider, website-reader, and database-connection rules. Checked for deferred wording; none found. | Already built | artifacts/api-server/src (routes, lib, middlewares); lib/db/src |
| S-23 | replit.md, Structure & API (lines 54–70) | Endpoints for auth, settings, comparisons, admin settings | Already built | artifacts/api-server/src/routes/ (auth.ts, settings.ts, comparisons.ts, admin.ts) |
| S-24 | .agents/memory/product-scope.md | "Phase one was limited to the foundation ... keeping AI processing, scraping, comparison generation, and report generation deferred." | **Stale** | artifacts/api-server/src/lib/analysis-provider.ts, website-fetcher.ts, comparison-pipeline.ts, comparison-report.ts; PDF report route in routes/admin.ts |
| S-25 | .agents/memory/product-scope.md | "Add a later-phase capability only when requested; do not fill placeholder areas with simulated analyses." | Guidance | No requirement written |
| S-26 | .agents/memory/product-scope.md | "AI actions must use the dedicated AI service identity, with a retained mapping back to the logged-in human" | Already built | artifacts/api-server/src/lib/identities.ts; stuck-comparisons.ts (uses the service identity) |
| S-27 | .agents/memory/product-scope.md | "Future AI workers must resolve the actor mapping and preserve attribution/history" | Guidance | No requirement written |
| S-28 | .agents/memory/rls-policy-provisioning.md | "drizzle-kit push created the named policies but did not reliably apply their predicate expressions or force RLS." | Already built (remedy in place) | lib/db/scripts/provision-runtime.mjs (reports "RLS enabled and forced on six protected tables") |
| S-29 | .agents/memory/rls-policy-provisioning.md | "Policy expression changes must be captured in generated migration SQL" | Already built | lib/db/drizzle/0001_rls-conditions.sql; lib/db/drizzle/0003_curious_toad_men.sql |
| S-30 | .agents/memory/rls-policy-provisioning.md | "the provisioner must also treat generated policy drops as idempotent" | Already built | lib/db/scripts/apply-rls-policies.mjs (DROP POLICY IF EXISTS) |
| S-31 | .agents/memory/rls-policy-provisioning.md | "In Google callback transactions, start in callback-only scope, resolve the user, narrow scope to that user, then read or create their mapping." | Already built | artifacts/api-server/src/routes/auth.ts; phase3-api.test.ts (repeat sign-in test) |
| S-32 | .agents/memory/rls-policy-provisioning.md | "After policy changes, generate migration SQL, then run the schema push, runtime-role provisioner, and `test-rls.mjs`." | **Planned – to confirm** | PLN-BE-03 |
| S-33 | .agents/memory/rls-policy-provisioning.md | "Do not treat successful schema push or policy names alone as evidence that RLS is enforcing tenant isolation." | Guidance | No requirement written |
| S-34 | .agents/memory/api-auth-regression-tests.md | "Keep at least one approved non-admin API request in integration coverage whenever admin routes or router middleware change." | Guidance. Coverage exists: phase3-api.test.ts checks a 403 for non-admin access to the admin report route and an approved-user status check. | No requirement written |
| S-35 | artifacts/api-server/.replit-artifact/artifact.toml, line 2 | `previewPath = "/api" # TODO - should be excluded from preview in the first place` | **Planned – to confirm** | PLN-BE-06 |
| S-36 | artifacts/api-server/src/lib/mock-analysis-provider.ts, line 208 | "Website scraping is deferred; pricing and positioning are illustrative sample data" | **Stale.** The website reader is built and loaded by the pipeline. This is sample text in the mock only. | artifacts/api-server/src/lib/website-fetcher.ts; comparison-pipeline.ts (imports loadCachedWebsiteEvidence) |
| S-37 | artifacts/api-server/src/lib/mock-analysis-provider.ts, line 185 | "Not yet researched from website copy." | **Stale** (same reason as S-36). Mock sample text. | website-fetcher.ts |
| S-38 | artifacts/api-server/src/lib/mock-analysis-provider.ts, line 222 | "Website and feature evidence has not yet been scraped." | **Stale** (same reason as S-36). Mock sample text. | website-fetcher.ts |
| S-39 | artifacts/competitor-lens/.replit-artifact/artifact.toml, line 4 | "Phase one provides secure sessions ... and the foundation for future AI reports." | **Stale.** AI reports are built. | artifacts/api-server/src/lib/comparison-report.ts; comparison-pipeline.ts |
| S-40 | lib/db/scripts/provision-runtime.mjs, line 66 | "unrelated future objects" | Not planned (code comment about what the script ignores) | No requirement written |
| S-41 | artifacts/competitor-lens/src/pages/admin.tsx, line 179 | Label "Governance / Phase 03" | Not planned (label) | No requirement written |

## Not checked
- Excluded by instruction: UI primitive files (artifacts/competitor-lens/src/components/ui/) and generated code. Their "placeholder" hits are styling, not planned work.
- lib/db/drizzle/meta/_journal.json matched "phase". It is generated migration metadata, so it was not treated as a source.
- Outside the listed sources and not reviewed: .agents/memory/ai-provider-failures.md, .replit, and scripts/post-merge.sh. Add them to the source list if they should be checked.

## Counts
- Planned – to confirm: 6 rows (S-10, S-11, S-17, S-19, S-32, S-35), giving PLN-BE-01 to PLN-BE-06.
- Already built: 24 rows.
- Stale: 5 rows (S-24, S-36, S-37, S-38, S-39).
- Guidance or not planned: 6 rows (S-25, S-27, S-33, S-34, S-40, S-41).
- Total source items checked: 41.
