# Competitor Lens

A Google-authenticated competitor research portal for marketers. Phases one through four implement identity, backend authorization, PostgreSQL row-level security, admin controls, safe website reading, pluggable AI providers, and a comparison pipeline.

## Scope

- All authorization is managed in the backend `users` table. A session stores only the human user's ID; the API reads current role/status from PostgreSQL.
- New human users are pending. `ADMIN_EMAILS` entries are promoted to approved admins at each successful Google login. Existing backend role/status otherwise remain unchanged.
- Roles are `admin`, `user`, and `service`; service identities cannot sign in. Access guards re-read the user row on each request. Admins cannot block or demote themselves.
- AI actions use the fixed AI service identity and are attributed to the logged-in human they act for. This is attribution, not Google impersonation or authorization to Gmail/other Google APIs.
- Mapping history must never be deleted: deactivate an old assignment and insert a new row. AI actions use the fixed service identity, and audit rows are append-only.
- The admin workspace includes Users, All comparisons, AI activity, and Settings. Its maximum and default competitor counts are stored in `app_settings` and read afresh for every comparison.
- The pipeline has five audited stages and records result JSON, progress, provider/model attribution, Firecrawl search citations, and the competitor count used. Grounded search sources are normalized before display; Google grounding HTML is never stored in PostgreSQL. A stuck-run sweeper marks runs older than ten minutes as failed.
- `SEARCH_PROVIDER` defaults to `firecrawl`; it is used for competitor discovery. `AI_PROVIDER=firecrawl` uses Firecrawl Agent for competitor selection, comparison, and SWOT. Firecrawl Search results are supplied to the discovery Agent, and analysis Agents are constrained to public vendor pages allowed by the safe reader. Each Agent job has a configurable `FIRECRAWL_AGENT_MAX_CREDITS` cap (default 50). The connected Firecrawl integration is required; no Firecrawl API key is stored in app secrets.
- `AI_PROVIDER` defaults to `firecrawl`; both `AI_PROVIDER` and `SEARCH_PROVIDER` must be `firecrawl` for the Firecrawl analysis pipeline. `AI_PROVIDER=gemini` can be paired with `SEARCH_PROVIDER=firecrawl` to keep Firecrawl competitor discovery and public-page reading while Gemini performs comparison and SWOT. Gemini or OpenAI analysis can also be paired with Tavily or Gemini discovery when explicitly selected. `mock` makes no AI or web-search calls and bypasses both providers. Missing credentials or integration access fail clearly without fallback. Provider requests time out after 90 seconds and Firecrawl Search after 30 seconds; the full pipeline fails within 4 minutes 40 seconds. `DAILY_LIMIT` defaults to 10 comparisons per rolling 24 hours; admins are exempt.
- The website reader checks robots.txt, limits content and redirects, pins each resolved public IP during the fetch, caches pages for 24 hours, and marks unreadable sites as limited data. Website text is untrusted prompt input. Do not generate or display market-share claims.
- `APP_DATABASE_URL` is the only connection for normal application queries and must authenticate as `app_runtime`. Startup refuses superuser, `BYPASSRLS`, role/database creation, table ownership, missing forced RLS, or table DELETE access. `DATABASE_URL` is owner-only for schema migrations, provisioning, and idempotent startup seeds.
- Every application SQL transaction sets transaction-local RLS context. The context helpers are mandatory; do not issue direct unscoped queries against RLS-protected tables.

## Run & operate

- `pnpm run typecheck` — check the whole workspace.
- `pnpm --filter @workspace/api-server run test:phase4` — run mocked Firecrawl/Tavily/Gemini/OpenAI provider, output-validation, competitor-count, and safe-reader unit tests.
- `pnpm --filter @workspace/api-server run test:phase3:integration` — run the API integration suite through the restricted runtime login; test fixtures use `example.invalid` identities and are owner-cleaned.
- `pnpm --filter @workspace/competitor-lens run lint`, `typecheck`, and `test` — run strict frontend checks, component tests, and axe scans.
- `pnpm --filter @workspace/api-spec run codegen` — regenerate hooks and validators after API contract changes.
- `pnpm --filter @workspace/db run push` — apply schema to development only.
- `pnpm --filter @workspace/db exec node ./scripts/provision-runtime.mjs` — create/verify the restricted development role, grants, generated policies, and forced RLS. It reads database URLs without printing credentials.
- `pnpm --filter @workspace/db exec node ./scripts/test-rls.mjs` — run the isolation suite using `APP_DATABASE_URL`; all fixtures roll back.
- Managed workflows: `artifacts/api-server: API Server` and `artifacts/competitor-lens: web`.
- Production schema changes use the managed Publish schema-diff process, not startup DDL.
- PostgreSQL roles and grants are not included in Replit's schema publication. Provision the equivalent restricted role and grants separately in each production database before starting the published API.

## Configuration

Secrets (never commit values):
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: Google **Web application** OAuth client.
- `SESSION_SECRET`: strong session-signing secret.
- `ADMIN_EMAILS`: comma-separated human admin email addresses, matched case-insensitively.
- `AI_SERVICE_EMAIL`: optional AI service identity email; defaults to the service address specified in the product requirements (see `auth-config.ts`).
- `SEARCH_PROVIDER`: optional `firecrawl`, `tavily`, or `gemini`; defaults to `firecrawl`. Firecrawl Search is used only for finding competitors.
- `AI_PROVIDER`: optional `firecrawl`, `gemini`, `openai`, or `mock`; defaults to `firecrawl`. Mock performs no external AI or search calls.
- Firecrawl integration: connect the Firecrawl API integration in Replit. The app accesses it through the managed connector; do not add or hard-code a Firecrawl API key.
- `FIRECRAWL_AGENT_MAX_CREDITS`: optional non-secret maximum credits per Firecrawl Agent job; defaults to `50`.
- `TAVILY_API_KEY`: required only when `SEARCH_PROVIDER=tavily` and the pipeline is not mock.
- `GEMINI_API_KEY`: owner's Google AI Studio key; required for Gemini analysis, Gemini Search grounding, or Tavily-result structuring.
- `GEMINI_MODEL`: optional Gemini text-generation model override; defaults to `gemini-3.8-flash`.
- `OPENAI_API_KEY`: required only when `AI_PROVIDER=openai`; `OPENAI_MODEL` optionally selects the Responses API model and defaults to `gpt-4o-mini`.

Google's authorized redirect URI must exactly match the app's **HTTPS origin + `/auth/google/callback`**. Register the development and published origins separately as needed. OAuth must open in a top-level browser tab, not Google's login embedded in an iframe.

Missing Google credentials render a friendly login notice; they do not stop startup. Configuration is checked on each request and polled by the login page. After saving Secrets, restart the running app so its process receives them; a published app needs updated deployment secrets and republishing. No code change is required.

The startup seed creates the dedicated approved service user idempotently; it never invents a Google account ID. Configuring an existing human's email as the service identity is refused rather than silently converting that person. Every service identity (including previous service identities) is denied interactive login. Default mappings are created transactionally at human login, only when no active mapping exists.

## Structure & API

- Frontend: `artifacts/competitor-lens` — Google login, access-state pages, dynamic `/` analysis workspace, and `/admin` management/settings, React/Vite/TypeScript/Tailwind.
- Express backend: `artifacts/api-server/src`.
- Database: `lib/db/src/schema` — users, comparisons, scrape cache, sessions, AI actor mappings, AI audit log, and `app_settings`.
- Contract: `lib/api-spec/openapi.yaml`.
- `GET /auth/google` — begin OAuth with state, PKCE and nonce.
- `GET /auth/google/callback` — verify identity, update user, ensure mapping and regenerate session.
- `GET /api/auth/status` — whether sign-in is configured; never returns credentials.
- `GET /api/auth/me` — current profile and backend access status; anonymous is `user: null`.
- `POST /api/auth/logout` — destroy PostgreSQL session and clear secure cookie.
- `GET /api/settings` and `GET /api/comparisons` — approved-user settings/history.
- `POST /api/comparisons` and `GET /api/comparisons/:comparisonId` — create and read a user's latest five analyses.
- `GET/PATCH /api/admin/settings` — read/update the database-backed maximum/default competitor counts.

Sessions use PostgreSQL and an httpOnly, Secure, SameSite=Lax, host-only cookie. Only verified Google email addresses are accepted. OAuth tokens are not retained and codes/query strings are not logged. `requireSignedIn`, `requireApprovedUser`, and `requireAdmin` are separate backend guards. `/pending` and `/blocked` explain access states; the dashboard and `/admin` require approved access, and `/admin` requires the admin role.
