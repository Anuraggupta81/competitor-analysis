# Competitor Lens (whole project) – Solution Design

Status: AS-BUILT design, consolidated. Written from `requirements.md` (FR-01..FR-132, BR-01..BR-46, SCR-01..SCR-14, Q-01..Q-22) and `acceptance-criteria.md` (266 scenarios: 147 Functional AC, 111 UI AC, 8 Other AC). Where the code and the spec differ, the code is described and the difference is recorded in section 6. Nothing in this design adds a feature. Mitigations in section 6 are proposals for the owner to decide.

Codebase read: `replit.md`, `artifacts/api-server/src` (app, routes, middlewares, lib), `artifacts/competitor-lens/src` (pages, components, App routing), `lib/db/src/schema`, `lib/db/scripts`, `lib/api-spec/openapi.yaml`, `lib/api-zod`, `lib/api-client-react`, `pnpm-workspace.yaml`.

---

## 1. Overview

**Purpose.** Competitor Lens is a Google-signed-in research portal for marketers. An approved member submits a product website or a pasted description. The system finds competitors, reads public vendor pages, and produces a comparison, a feature matrix and a SWOT analysis, each with source links. Administrators approve members, oversee all comparisons and AI activity, set the competitor limits, and publish the Privacy Notice and Terms & Conditions.

**Scope.** All 132 functional requirements (FR-01..FR-132), all 46 business rules (BR-01..BR-46), and all 14 screens (SCR-01..SCR-14). Section 7 traces every FR and SCR to components, interfaces and sequence diagrams.

**Priority mix.** Must: most FRs. Should: FR-25, FR-67, FR-119, FR-121, FR-122, FR-132 and parts of FR-124. Could: FR-12 (test-only sign-in) and the test switches in FR-82. Priority values are taken from `requirements.md`.

---

## 2. Architecture at a glance

The project is one pnpm monorepo with two deployable artifacts and shared libraries. The SPA (`artifacts/competitor-lens`) calls the Express API (`artifacts/api-server`) under `/api`, and the browser reaches the Google sign-in routes under `/auth`. The API is the only component that talks to PostgreSQL, and it does so through a restricted login (`app_runtime`) whose queries are all scoped by row-level security (RLS). Analysis runs as a background job inside the API process. It calls Firecrawl (through the managed connector) to search for alternative options and to scrape vendor websites, and optional Gemini or OpenAI to compare the competitors and write the SWOT analysis. Every AI step is attributed to one fixed AI service identity acting for the member who asked.

```mermaid
flowchart TB
  V["Visitor or member browser"]
  subgraph SPA["Frontend artifact competitor-lens (C-01..C-08)"]
    FE["React SPA with routing, gate and pages"]
  end
  subgraph API["Backend artifact api-server (C-09..C-28)"]
    MW["Express pipeline: session, consent gate, guards"]
    RT["Routes: auth, legal, comparisons, settings, admin, health"]
    PIPE["Comparison pipeline, background, 280 s limit"]
    PROV["Provider layer: Firecrawl (search, scraping), Gemini or OpenAI (comparison, SWOT), mock"]
    WEB["Website reader: Firecrawl scraping, 24 h cache"]
    SWEEP["Stuck-run sweeper every 5 min"]
  end
  DB[("PostgreSQL: app_runtime login with forced RLS")]
  OWN[("Owner login: migrations, provisioning, seeds only")]
  GOOG["Google OAuth (E-01)"]
  FC["Firecrawl Search and Agent (E-02)"]
  LLM["Gemini or OpenAI (E-03, E-04, optional)"]
  SITES["Public vendor websites (E-05)"]
  V --> FE
  FE -->|"JSON over HTTPS under /api"| MW
  V -->|"Browser redirects under /auth"| MW
  MW --> RT
  RT --> PIPE
  PIPE --> PROV
  PIPE --> WEB
  PROV --> FC
  PROV --> LLM
  WEB -->|scrape requests| FC
  FC -->|scrapes vendor websites| SITES
  RT --> DB
  PIPE --> DB
  SWEEP --> DB
  MW -->|"session rows"| DB
  RT -->|"Google login"| GOOG
  OWN -.->|"schema, seeds, provisioning"| DB
```

---

## 3. Static design

### 3.1 Components

Each row is one component. "Reuses" means existing code that is kept as built. No new component is proposed.

| ID | Component | Responsibility | Reuses / New | Covers |
|---|---|---|---|---|
| C-01 | Sign-in page | Shows the Google sign-in button, the configuration notice, the brand panel and sign-in error alerts | Reuses `pages/login.tsx` | FR-01, FR-02, FR-06, SCR-01 |
| C-02 | Access gate | Re-checks access on load and on window focus, redirects by state, shows the placeholder and the retry state | Reuses `components/auth-gate.tsx` | FR-15, FR-16, FR-17, SCR-02 |
| C-03 | Analysis workspace | Submit form (URL or description), competitor picker, allowance, history, progress, result tabs, search sources, report downloads | Reuses `pages/dashboard.tsx`, `components/competitor-count-picker.tsx`, `components/search-grounding.tsx`, `components/legal-documents.tsx` | FR-37..FR-47, FR-58..FR-68, FR-98, FR-106, SCR-06 |
| C-04 | Admin workspace | Six tabs: Users, All comparisons, AI activity, Vendor access, Settings, Legal documents, with read-only detail dialogs and export | Reuses `pages/admin.tsx`, `components/admin-legal-management.tsx` | FR-23, FR-27..FR-36, FR-107..FR-115, SCR-07..SCR-12 |
| C-05 | Consent page | Shows both current documents in tabs, Accept and Decline, the decline dialog | Reuses `pages/consent.tsx` | FR-19, FR-20, SCR-03 |
| C-06 | Access status pages | Pending and blocked explanations with Sign out and the side panel | Reuses `pages/pending.tsx`, `pages/blocked.tsx`, `components/access-status-page.tsx` | FR-13, FR-14, FR-18, SCR-04, SCR-05 |
| C-07 | Frontend shell | Router (wouter, base path), not-found page, crash fallback, page titles, notification area, Tailwind and UI kit | Reuses `App.tsx`, `pages/not-found.tsx`, `components/error-boundary.tsx`, `lib/page-meta.ts`, `components/ui/*`, `components/brand.tsx` | FR-116..FR-120, FR-122, FR-65, SCR-13, SCR-14 |
| C-08 | Generated API client and schemas | Typed hooks and Zod schemas generated from the OpenAPI contract; shared query client with one retry and refetch on focus | Reuses `lib/api-client-react`, `lib/api-zod`, `lib/api-spec` (orval) | FR-60, FR-121 |
| C-09 | HTTP application | Express 5 app, request logging, JSON parsing, mount order, final 500 handler | Reuses `app.ts`, `routes/index.ts` | FR-123, FR-124, FR-125 |
| C-10 | Session middleware and PostgreSQL session store | Cookie session (`__Host-` name), 7-day expiry, store in `sessions` table, mark-expired on destroy | Reuses `middlewares/session.ts` | FR-07, FR-10, FR-11 |
| C-11 | Consent gate | Refuses every `/api` route except four while consent is required | Reuses `middlewares/consent-gate.ts` | FR-21 |
| C-12 | Access guards | `requireSignedIn`, `requireApprovedUser`, `requireAdmin`; re-read the user row per request | Reuses `middlewares/authorization.ts` | FR-08, FR-09, BR-01, BR-07 |
| C-13 | Google sign-in routes | Start sign-in (state, PKCE, nonce), callback checks, token exchange, ID-token checks, redirects with error codes; auth status and me endpoints | Reuses `routes/auth.ts`, `lib/auth-config.ts` | FR-01..FR-04, FR-11, FR-19, FR-26 |
| C-14 | Identity and attribution service | Find or create the member row, promote admin emails on first sign-in only (Q-01), refuse service accounts and email conflicts, create the default AI mapping, seed the service identity, confirm the active AI mapping before each run | Reuses `lib/identities.ts` | FR-04, FR-05, FR-95, FR-96 |
| C-15 | Legal documents and consent service | Active documents, publishing with versioning, recording accept and decline per document, consent history, the bootstrap rule | Reuses `routes/legal.ts`, `lib/legal-consent.ts`, `lib/legal-seed.ts`, `src/legal/*.md` | FR-19..FR-26, BR-14, BR-45 |
| C-16 | Comparison routes | Create, list history, read one, report downloads for owner and administrator | Reuses `routes/comparisons.ts` | FR-44, FR-46..FR-47, FR-58..FR-59, FR-98..FR-100, FR-105 |
| C-17 | Input validation | Body schema, URL and text rules, origin reduction, contact-detail removal | Reuses `lib/comparison-input.ts`, `lib/comparison-schemas.ts` | FR-42, FR-43, FR-75 |
| C-18 | Comparison pipeline | Five audited stages, progress writes, failure handling, 280-second deadline, attribution check | Reuses `lib/comparison-pipeline.ts` | FR-48..FR-57, FR-62, FR-80 |
| C-19 | Analysis provider layer | Selects the provider from environment settings; discovery, comparison and SWOT calls; output checks; retries; sanitising; token counts; no fallback | Reuses `lib/analysis-provider.ts`, `lib/provider-adapters.ts`, `lib/firecrawl-analysis-provider.ts`, `lib/mock-analysis-provider.ts`, `lib/provider-errors.ts` | FR-69, FR-71..FR-73, FR-82..FR-94 |
| C-20 | Website reader and evidence cache | Reads vendor pages through Firecrawl scraping (E-02); 24-hour shared cache; skipped in mock mode (Q-07, Q-23) | Reuses table `scrape_cache`; the direct-fetch module `lib/website-fetcher.ts` is replaced | FR-75..FR-81 |
| C-21 | Retired (Q-23) | The Gemini grounding suggestion cache was removed. Firecrawl provides the alternative options | None | FR-74 (retired) |
| C-22 | Stuck-run sweeper | Marks running comparisons older than ten minutes as failed, at start-up and every five minutes, at most 100 per run | Reuses `lib/stuck-comparisons.ts` | FR-56 |
| C-23 | Settings and allowance service | Stored competitor maximum and default, normalisation, daily allowance count, validation of requested counts | Reuses `routes/settings.ts`, `lib/application-settings.ts` | FR-34, FR-35, FR-37, FR-38, FR-44, FR-67 |
| C-24 | Admin oversight routes | Users list and change, all comparisons and detail, AI activity ledger, vendor failure ranking and alert | Reuses `routes/admin.ts` | FR-27..FR-30, FR-109..FR-114 |
| C-25 | Report builder | Builds the CSV and PDF for a completed comparison on each request; applies CSV formula guard | Reuses `lib/comparison-report.ts` | FR-101..FR-105 |
| C-26 | Database access layer and schema | Two connection pools; `withUserContext` and service context helpers that set transaction-local RLS values; Drizzle schema with policies; start-up role verification | Reuses `lib/db/src/index.ts`, `lib/db/src/schema/*` | FR-07, FR-32, FR-96, FR-97, FR-126..FR-130 |
| C-27 | Health route | `GET /api/healthz` with no sign-in | Reuses `routes/health.ts` | FR-123 |
| C-28 | Logger | Structured logger with `LOG_LEVEL`; one JSON record per line in production | Reuses `lib/logger.ts` | FR-124 |
| C-29 | Database provisioning and isolation scripts | Creates or verifies the restricted login and grants, applies policies in one transaction, runs the RLS isolation suite | Reuses `lib/db/scripts/provision-runtime.mjs`, `apply-rls-policies.mjs`, `test-rls.mjs`, `drizzle.config.ts` | FR-131, FR-132 |
| C-30 | Test-only sign-in routes | Mounted only when the environment is `test` and a test secret is set | Reuses `routes/test-auth.ts`, `lib/test-auth-gate.mjs` | FR-12 |

External systems (used by the components above; not built here):

| ID | System | Used by | How it is reached | Covers |
|---|---|---|---|---|
| E-01 | Google OAuth and ID token service | C-13 | Browser redirect and server calls to Google (OAuth client ID and secret, PKCE) | FR-02, FR-03 |
| E-02 | Firecrawl Search and Agent | C-19 | Managed Replit connector; no key in app secrets; alternative-option Search 30 s and website scraping; Agent capped by `FIRECRAWL_AGENT_MAX_CREDITS` | FR-49, FR-69, FR-73 |
| E-03 | Google Gemini API (optional) | C-19 | HTTPS with `GEMINI_API_KEY`; 90 s timeout; comparison and SWOT analysis | FR-71, FR-84 |
| E-04 | OpenAI Responses API (optional) | C-19 | HTTPS with `OPENAI_API_KEY`; 90 s timeout | FR-85 |
| E-05 | Public vendor websites | Reached only through Firecrawl scraping (E-02); the app does not call vendor sites directly | FR-76..FR-80 |
| E-06 | PostgreSQL | C-10, C-14..C-16, C-18, C-20, C-22..C-24, C-26 | Two pools: `APP_DATABASE_URL` (runtime) and `DATABASE_URL` (owner, start-up seeds and migrations only) | FR-126..FR-131 |

### 3.2 Data model

The database holds nine tables. Every application table except `sessions` has RLS enabled and forced. Relationships between `sessions` and `users` are logical (the session JSON holds a user ID). Consent events link to legal documents by document type and version, not by a foreign key.

```mermaid
erDiagram
  USERS {
    int id PK
    text email UK
    text name
    text role "admin, user, service"
    text status "pending, approved, blocked"
    bool is_service_account
    int pn_version
    int tc_version
    timestamp created_at
    timestamp last_login_at
  }
  AI_ACTOR_MAPPINGS {
    int id PK
    int user_id FK
    text ai_actor_email
    bool active "one active row per user"
    text assigned_by
    timestamp assigned_at
  }
  COMPARISONS {
    int id PK
    int owner_user_id FK
    text input_type "url or text"
    text input_value
    text ai_provider
    text status "running, done, failed"
    int progress_step "0 to 5"
    jsonb competitors
    jsonb comparison
    jsonb swot
    text error
    text processed_by_email
    timestamp processed_at
    int competitor_count_used "1 to 10"
    timestamp created_at
  }
  AI_AUDIT_LOG {
    int id PK
    int comparison_id FK
    int on_behalf_of_user_id FK
    text actor_email
    text action "find_competitors, scrape, compare, swot, save_result"
    text provider
    text model
    int input_tokens
    int output_tokens
    int duration_ms
    int pages_fetched
    int pages_failed
    bool success
    text error
    timestamp created_at
  }
  CONSENT_EVENTS {
    int id PK
    int user_id FK "null for a pending person"
    text email
    text doc_type
    int version
    text action "accepted, declined"
    timestamp created_at
  }
  LEGAL_DOCUMENTS {
    int id PK
    text doc_type "privacy_notice, terms_conditions"
    int version
    text content
    text status "active, inactive"
    text created_by_email
    timestamp created_at
  }
  SCRAPE_CACHE {
    text url PK
    text page_text
    timestamp fetched_at
  }
  APP_SETTINGS {
    text key PK
    text value
    text description
    text updated_by_email
    timestamp updated_at
  }
  SESSIONS {
    varchar sid PK
    json sess
    timestamp expire
  }
  USERS ||--o{ COMPARISONS : "owns"
  USERS ||--o{ AI_ACTOR_MAPPINGS : "AI email mapping"
  USERS ||--o{ AI_AUDIT_LOG : "acted for"
  COMPARISONS ||--o{ AI_AUDIT_LOG : "audit rows"
  USERS ||--o{ CONSENT_EVENTS : "consent decisions"
  LEGAL_DOCUMENTS ||--o{ CONSENT_EVENTS : "logical doc type and version"
```

| Entity | Stored in | Key fields | Rules and relationships | Covers |
|---|---|---|---|---|
| User | `users` | id, email (unique, case-insensitive), name, avatar, role, status, service flag, consent versions and times, created and last-login times | One row per person. Service identity has role `service` and cannot sign in. No row is deleted | FR-05, FR-09, FR-27, FR-32, BR-02, BR-05, BR-08 |
| AI actor mapping | `ai_actor_mappings` | user, AI email, active flag, assigned by, assigned at | At most one active row per user (unique partial index). Changes deactivate the old row and insert a new one | FR-96, BR-13 |
| Comparison | `comparisons` | owner, input type and value, provider name, status, progress step, competitors, comparison, SWOT, summary, error, processed by and at, competitor count used | Owner-only read and insert. Admin reads all. Service process updates only its own comparison for its owner. Count used between 1 and 10 | FR-44, FR-46, FR-53, FR-54, FR-59, BR-16, BR-25 |
| AI audit entry | `ai_audit_log` | comparison, acted-for user, actor email, action, provider, model, tokens, pages, duration, success, error | Append-only. Insert only by the service context for the acted-for user and the configured identity. Admin reads | FR-57, FR-93, FR-97, BR-27 |
| Consent event | `consent_events` | user (or null for a pending person), email, document type, version, action | One row per document per decision. Owner or admin reads. Insert only through the consent write context and only for an active version | FR-24, BR-14 |
| Legal document | `legal_documents` | document type, version, content, status, publisher, created time | One active version per type (partial unique index). Publishing deactivates the previous one. Admin inserts; reads active documents for everyone | FR-22, FR-23, BR-45 |
| Website cache row | `scrape_cache` | normalised URL, page text, fetch time | One row per URL. Written only by the service context. Read for 24 hours | FR-81, BR-36 |
| Application setting | `app_settings` | key, value, description, updater email, updated time | Two keys: competitor maximum and default. Read by signed-in contexts, changed only by admin, never inserted or deleted | FR-34, FR-35, BR-15 |
| Session | `sessions` | session ID, session JSON (user ID, OAuth attempt, consent flags, pending identity), expiry | Runtime login has no DELETE. Logout marks expiry in the past | FR-07, FR-10, BR-10, BR-11 |

### 3.3 Interfaces

All JSON endpoints are under `/api` and use the shared error shape `{ "error": "..." }`. The Google routes are browser redirects under `/auth`, not JSON. Error messages are the ones in `requirements.md`. The consent gate (C-11) runs before every `/api` route, so a 403 `consent_required` can come from any route.

| Method | Path or event | Purpose | Request | Response | Errors | Covers |
|---|---|---|---|---|---|---|
| GET | `/auth/google` | Start Google sign-in with state, PKCE and nonce | None | 302 to Google account chooser | 302 to `/login?error=not_configured`; plain HTTP refused | FR-02, FR-11, AC-F-001, AC-F-002 |
| GET | `/auth/google/callback` | Finish sign-in and route the browser | Query: `code`, `state` | 302 to `/`, `/consent` or `/admin` | 302 to `/login?error=` with `oauth_failed`, `invalid_state`, `service_account`, `email_conflict`, `legal_unavailable` | FR-03..FR-05, FR-11, FR-19, FR-26, FR-96 |
| GET | `/api/auth/status` | Whether sign-in is configured | None | Configured flag only, never credentials | 500 generic | FR-01 |
| GET | `/api/auth/me` | Current person, access state, consent details | None | `user: null` or profile, role, status, `canAccess`, messages, consent versions | 500 generic | FR-08, FR-13, FR-14 |
| POST | `/api/auth/logout` | End the session | None | Success; cookie cleared | 403 "Cross-site request refused" | FR-10 |
| GET | `/api/legal/active` | Read the active Privacy Notice and Terms | None | `documents`: type, version, content, created time | 500 generic | FR-20, FR-25 |
| POST | `/api/legal/consent` | Record accept or decline | `decision` (accept or decline), `pnVersion`, `tcVersion` | `success`, `decision`, `redirectTo` | 400 "Choose a valid consent decision and document versions."; 401; 403; 409 stale versions | FR-19, FR-21, FR-26, BR-14 |
| GET | `/api/settings` | Member allowance and settings | None | Maximum, default, daily allowance, used, remaining, AI provider, service attribution | 401 "Sign in required."; 403 `pending` or `blocked` | FR-37, FR-38, FR-40, FR-67 |
| GET | `/api/comparisons` | The member's five most recent comparisons | None | `items`: id, input type and value, status, progress, competitor count used, created time, error | 401; 403 | FR-58, BR-21 |
| POST | `/api/comparisons` | Create an analysis and start the pipeline | `inputType` (url or text), `inputValue` (up to 5,000), optional `competitorCount` (1..10) | 202 `{ id }` | 400 "Provide a valid URL or text description." or count and length messages; 401; 403; 429 "Daily analysis limit reached (N per rolling 24 hours)." | FR-42..FR-47, BR-16, BR-18, BR-19, BR-20 |
| GET | `/api/comparisons/{comparisonId}` | Read one of the member's five most recent | Path id | Detail: status, progress, input, competitors, comparison, SWOT, provider, times | 400 invalid id; 404 "Comparison not found."; 401; 403 | FR-59, FR-60, FR-61, BR-39 |
| GET | `/api/comparisons/{comparisonId}/report.csv` | Owner CSV download | Path id | `text/csv` attachment `competitor-lens-comparison-<id>.csv` | 404 "Comparison not found."; 409 not complete or missing data | FR-98, FR-100, FR-105 |
| GET | `/api/comparisons/{comparisonId}/report.pdf` | Owner PDF download | Path id | `application/pdf` attachment | 404; 409 (same as CSV) | FR-98, FR-100, FR-102, FR-105 |
| GET | `/api/admin/settings` | Editable limits and read-only runtime information | None | Maximum, default, updated by and at, read-only limits | 401; 403 "Administrator access required." | FR-34, FR-36, FR-41 |
| PATCH | `/api/admin/settings` | Save the maximum and default pair | `maxCompetitors`, `defaultCompetitors` (both 1..10) | Updated settings | 400 "Maximum and default competitors must be whole numbers from 1 to 10." or "Default competitors cannot exceed the maximum."; 403 | FR-34, FR-35, BR-15 |
| GET | `/api/admin/users` | All accounts with AI email | None | `users`: profile, role, status, AI email or null, created and last-login times | 401; 403 `pending`, `blocked` or admin message | FR-27, FR-31 |
| PATCH | `/api/admin/users/{userId}` | Change role or status | `role` (admin or user) and/or `status` (pending, approved, blocked) | Updated account | 400 "Choose an access change." or "Invalid user action."; 403 self-protection or service read-only; 404 "User not found."; 500 "The user change could not be saved." | FR-28..FR-30, BR-04, BR-06 |
| GET | `/api/admin/comparisons` | Every comparison, paged and filtered | Query: `search` (200 max), `userId`, `limit`, `offset` | `items` with owner, provider, status, created time; total | 401; 403 | FR-109 |
| GET | `/api/admin/comparisons/{comparisonId}` | Read-only detail for any comparison | Path id | Detail including owner, processed by and at, progress step | 400 "Invalid comparison id."; 404 "Comparison not found." | FR-110 |
| GET | `/api/admin/comparisons/{comparisonId}/report.csv` | Admin CSV of any comparison | Path id | CSV attachment | 404; 409 | FR-99, FR-107 |
| GET | `/api/admin/comparisons/{comparisonId}/report.pdf` | Admin PDF of any comparison | Path id | PDF attachment | 404; 409 | FR-99, FR-107 |
| GET | `/api/admin/ai-activity` | Read-only AI audit ledger | Paging query | Entries: actor, acted-for user, action, provider, model, tokens, pages, duration, result, time | 401; 403 | FR-97, FR-114 |
| GET | `/api/admin/vendor-failures` | Vendor read failures ranked, with alert | Query: `period` (all, 7, 30, 90) | Vendors (max 100): site, affected count, latest reason, latest time; alert flag | 401; 403 | FR-111..FR-113, BR-42 |
| GET | `/api/admin/legal-documents` | Active version and history per type | None | Active and history entries with publisher and date | 401; 403 | FR-23 |
| POST | `/api/admin/legal-documents` | Publish a new version | `docType`, `content` (1..100,000 characters) | New active document | 400 "Provide a document type and non-empty Markdown content."; 401; 403 "Administrator access required." | FR-22, BR-45 |
| GET | `/api/admin/consent-events` | Consent decisions, paged | Paging query | One row per document per decision | 401; 403 | FR-24 |
| GET | `/api/healthz` | Liveness and start-up check | None | `{ "status": "ok" }` | None (no access check) | FR-123 |
| Internal | Pipeline start (after 202) | Runs the five stages in the background | Comparison ID and owner ID (in process) | Writes status, progress, audit rows | Stage failure marks the row failed | FR-46, FR-48..FR-57 |
| Internal | Stuck-run sweep | Marks old running rows failed | None | Count of rows marked | Sweep failure logged | FR-56 |

Test-only route (C-30): `POST /api/auth/session` and `POST /api/auth/pending-consent` exist only when `NODE_ENV` is `test` and the test secret is set. They are not part of production.

### 3.4 Security and access

**Who may call what.** Guards run in this order: `requireSignedIn` (401 "Sign in required."), then `requireApprovedUser` (403 with body `pending` or `blocked`), then `requireAdmin` (403 "Administrator access required."). Each guard re-reads the user row on every request (C-12, `getSessionUser`). The session holds only the user ID, so a status or role change applies to the next request (BR-07). The consent gate (C-11) runs before the routes and refuses `/api` calls with 403 `consent_required` until consent is recorded. The four exempt routes are current user, sign-out, active documents and the consent decision.

| Access | Who | Enforced in |
|---|---|---|
| Public | Anyone: sign-in start and callback, auth status, health, active legal documents | C-13, C-27, C-15 |
| Signed in | Any non-service account with a session | C-12 (`requireSignedIn`), C-10 |
| Approved member | Status approved and consent done | C-12 (`requireApprovedUser`), C-11 |
| Administrator | Role admin, status approved | C-12 (`requireAdmin`); also the admin router-level guard in C-24 and C-15 |
| Service identity | Fixed AI identity, cannot sign in, acts only for a comparison owner inside a pipeline run | C-14, C-18, C-20 (service context), C-26 policies |

**Data-level enforcement.** Every query goes through `withUserContext` or a service context (C-26). These set transaction-local values (`app.current_user_id`, `app.current_role`, `app.acting_for_user_id`, `app.comparison_id`, `app.ai_actor_email`, `app.pending_email`) before any statement runs. RLS is forced, so even table owners are bound by the policies (BR-46). Policies, in summary: a person reads only their own comparisons and row; admins read all; the service context writes only its own comparison and audit rows for the acted-for owner; settings change only by admin; no delete is granted to the runtime login. The start-up check (`verifyRuntimeDatabaseRole`) refuses to start if the runtime login is a superuser, has BYPASSRLS, can create roles or databases, owns a table, lacks a protected table, has RLS not enabled and forced, or has DELETE on any application table.

**Authentication.** Google authorization code flow with PKCE, a single-use state, and a nonce (C-13). The callback verifies the ID token audience, a verified email, and the nonce. The state is consumed before any Google call. The attempt is valid for ten minutes. The session cookie is `__Host-` prefixed, HTTP-only, Secure, SameSite Lax, path `/`, host-only, 7 days (C-10). Auth responses send `Cache-Control: no-store`; Google routes send `Referrer-Policy: no-referrer`. The session is regenerated on sign-in and when sign-in starts.

**Input and output protection.**
- Request bodies are checked with Zod schemas generated from the contract (C-08, C-17). URL rules: http or https, no credentials, dotted public host, not localhost. The URL is reduced to its origin before any model call. Contact details are removed from descriptions.
- Website reading (C-20) goes through Firecrawl scraping (E-02). The app no longer fetches vendor sites itself, so the private-address, address-pinning and redirect checks of the direct fetch no longer apply. The protection for user-supplied URLs now depends on what Firecrawl scraping provides; confirming that is open (R-13).
- Website and search text is sent to models as labelled untrusted data (FR-82). Model output is checked on the server: exact counts, the required shape, citations limited to the product's own evidence, and market-share wording rejected (C-19).
- Error text is sanitised before it is stored or shown (FR-92). Key values never appear in responses, audit rows or logs.
- CSV cells that start with `=`, `+`, `-` or `@` are prefixed with an apostrophe (C-25).
- Logs record request ID, method, path without query, and status. Headers and cookies are never logged. The final error handler logs "Request failed" without the error object (C-09, C-28).

**Auditing.** Each AI stage writes one audit row attributed to the AI service identity acting for the owner (C-18, C-26). The audit table is append-only; no route writes, changes or deletes audit rows.

### 3.5 Deployment and dependencies

**Runtime.** Node.js with pnpm workspaces, hosted on the Replit platform (`replit.md`). Two artifacts:
- `artifacts/api-server`: Express 5 API, built with `build.mjs`, mounted under `/api`, port from the environment. Start-up order in `index.ts`: runtime role verification, service identity seed, stuck-run sweep, sweeper timer, listen.
- `artifacts/competitor-lens`: Vite 7 build of the React 19 SPA, served at the root with the wouter base path. Pages are client-side routes.

**Database.** PostgreSQL. Two logins:
- `DATABASE_URL` (owner): Drizzle migrations from `lib/db/drizzle`, provisioning and start-up seeds. Never used for requests.
- `APP_DATABASE_URL` (`app_runtime`): every request. Provisioned by `lib/db/scripts/provision-runtime.mjs` in each environment, with grants and generated policies applied by `apply-rls-policies.mjs`. The isolation suite is `test-rls.mjs`.
- Schema changes go through migrations and the managed Publish schema-diff process. The application runs no DDL at start-up (FR-131).

**External services.**
- Google OAuth: Web application client. The redirect URI must match the HTTPS origin plus `/auth/google/callback` exactly (E-01).
- Firecrawl: managed Replit connector. The app does not store a key (E-02).
- Optional: Gemini, OpenAI (E-03..E-04), each only when selected by environment.
- Vendor websites (E-05).

**Configuration (names only; values live in the platform secret store).** Secrets: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `DATABASE_URL`, `APP_DATABASE_URL`, `GEMINI_API_KEY`, `OPENAI_API_KEY`. Non-secret settings: `ADMIN_EMAILS`, `AI_SERVICE_EMAIL`, `AI_PROVIDER`, `SEARCH_PROVIDER`, `FIRECRAWL_AGENT_MAX_CREDITS`, `GEMINI_MODEL`, `OPENAI_MODEL`, `DAILY_LIMIT`, `LOG_LEVEL`, `NODE_ENV`. Test only: `TEST_AUTH_SECRET`, `MOCK_WEBSITE_READER`, `MOCK_WEBSITE_UNREADABLE_HOST`. After changing secrets the running app is restarted, and the published app needs updated deployment secrets and a republish (FR-132).

**Operator steps per environment (FR-132).** Provision the restricted login and grants in each production database before the published API starts. Register the Google redirect URI. Restart after secret changes. Exclude `/api` from the preview. The owner login must bypass row-level security for start-up seeds (Q-14).

**Tests.** Frontend: Vitest component tests, an accessibility scan of key screens (axe), and strict lint. API: unit tests for providers, output validation, competitor counts and the safe reader; integration tests through the restricted login; RLS isolation suite.

---

## 4. Sequence design

Each subsection is one user goal. The line above each diagram lists the requirement and AC IDs it covers. Participants are the components in section 3.1, and endpoints are in section 3.3.

### 4.1 Sign in with Google

Covers: FR-01..FR-06, FR-11, FR-19, FR-26, FR-96; AC-F-001..AC-F-012, AC-F-025, AC-F-026, AC-F-029, AC-F-107, AC-F-108; AC-U-001..AC-U-007, AC-U-019.

```mermaid
sequenceDiagram
  actor V as Visitor
  participant SP as C-01 Sign-in page
  participant AU as C-13 Google sign-in routes
  participant SS as C-10 Session store
  participant G as E-01 Google OAuth
  participant ID as C-14 Identity service
  participant LG as C-15 Legal consent
  participant DB as C-26 PostgreSQL
  V->>SP: Open /login
  SP->>AU: GET /api/auth/status
  AU-->>SP: Configured flag
  V->>SP: Press Sign in
  SP->>AU: GET /auth/google
  alt Not configured or plain HTTP
    AU-->>V: Redirect to /login with not_configured or refusal
  else Configured and secure
    AU->>SS: Save state, PKCE verifier and nonce on a new session ID
    AU-->>V: Redirect to Google account chooser
    V->>G: Choose account
    G-->>AU: Redirect to callback with code and state
    AU->>SS: Consume the attempt before any Google call
    alt State missing, reused or older than 10 minutes
      AU-->>V: Redirect to /login with invalid_state
    else State matches
      AU->>G: Exchange code for ID token
      alt Token error, email not verified or nonce mismatch
        AU-->>V: Redirect to /login with oauth_failed
      else Identity verified
        AU->>ID: Find account by Google ID or email
        ID->>DB: Read user row under callback context
        alt Service account or conflicting email
          ID-->>AU: Refused with service_account or email_conflict
          AU-->>V: Redirect to /login with that code
        else Accepted
          alt Both documents not active
            AU->>LG: Apply bootstrap rule
            alt Not an existing or listed admin
              AU-->>V: Redirect to /login with legal_unavailable
            else Admin
              AU->>ID: Record login, admin promotion on first sign-in only
              AU->>SS: Regenerate session with user ID
              AU-->>V: Redirect to /admin
            end
          else Both documents active
            alt New person
              AU->>SS: Store pending identity and consent flag
              AU-->>V: Redirect to /consent
            else Known person
              AU->>ID: Refresh row, promote admin email on first sign-in only, ensure AI mapping
              ID->>DB: Update row and insert mapping if none active
              AU->>LG: Check consent state
              AU->>SS: Regenerate session with user ID and consent flag
              AU-->>V: Redirect to root or /consent
            end
          end
        end
      end
    end
  end
```

Failure paths shown: plain HTTP or missing configuration, expired or reused state, token or email or nonce failure, service account, email conflict, and the legal bootstrap refusal.

### 4.2 Check access and route

Covers: FR-08, FR-09, FR-13..FR-17, FR-21; AC-F-014..AC-F-019, AC-F-028; AC-U-008..AC-U-012, AC-U-017, AC-U-110.

```mermaid
sequenceDiagram
  actor M as Member
  participant GT as C-02 Access gate
  participant API as C-09 HTTP application
  participant SS as C-10 Session store
  participant CG as C-11 Consent gate
  participant GD as C-12 Access guards
  participant DB as C-26 PostgreSQL
  participant RT as C-07 Router
  M->>GT: Open any app page
  GT->>API: GET /api/auth/me
  API->>SS: Load session by cookie
  alt No session or expired session
    SS-->>API: Nothing
    API-->>GT: user null
    GT->>RT: Go to /login
  else Session holds a user ID
    API->>CG: Check consent flag
    CG-->>API: Allowed for this route
    API->>GD: Re-read the user row
    GD->>DB: Select user under the user's own context
    alt Database check fails
      DB-->>GD: Error
      API-->>GT: 500 generic
      GT->>M: We couldn't confirm your access with Try again
    else Row found
      DB-->>GD: Role, status, consent versions
      API-->>GT: Profile, canAccess and messages
      alt Consent still required
        GT->>RT: Go to /consent
      else Status pending
        GT->>RT: Go to /pending
      else Status blocked
        GT->>RT: Go to /blocked
      else Approved
        GT->>RT: Render requested page
      end
    end
  end
  M->>GT: Return to the window after focus
  GT->>API: GET /api/auth/me again
```

Failure paths shown: no session, database check failure with retry, and the three access states. Pending people who return after approval are sent on to the workspace by the same check.

### 4.3 Sign out

Covers: FR-10, FR-11; AC-F-020..AC-F-022; AC-U-014, AC-U-015, AC-U-018.

```mermaid
sequenceDiagram
  actor M as Member
  participant SO as C-03 C-05 C-06 Sign-out control
  participant API as C-09 HTTP application
  participant SS as C-10 Session store
  participant DB as C-26 PostgreSQL
  M->>SO: Press Sign out
  SO->>API: POST /api/auth/logout
  alt Cross-site request
    API-->>SO: 403 Cross-site request refused
  else Same-site request
    alt No session
      API-->>SO: Success
    else Session present
      API->>SS: Destroy session
      SS->>DB: Set expiry to the past for this session ID
      DB-->>SS: Row updated
      API-->>SO: Success and cookie cleared
    end
  end
  SO-->>M: Move to /login
```

Failure paths shown: cross-site refusal and sign-out without a session, which still reports success.

### 4.4 Accept the legal documents

Covers: FR-19, FR-20, FR-21, FR-25, FR-26; AC-F-025..AC-F-029, AC-F-033, AC-F-034; AC-U-019..AC-U-027.

```mermaid
sequenceDiagram
  actor P as Member or new person
  participant CP as C-05 Consent page
  participant API as C-09 HTTP application
  participant CG as C-11 Consent gate
  participant LG as C-15 Legal consent service
  participant ID as C-14 Identity service
  participant SS as C-10 Session store
  participant DB as C-26 PostgreSQL
  P->>CP: Open /consent
  CP->>API: GET /api/legal/active
  API-->>CP: Active Privacy Notice and Terms with versions
  Note over CP: Two tabs. Notice shown if the versions changed since last acceptance
  P->>CP: Press Accept and continue
  CP->>API: POST /api/legal/consent accept with both versions
  API->>CG: Route is allowed while consent is required
  alt Versions no longer active
    API-->>CP: 409 The legal documents changed
    CP->>P: Ask to review the latest versions
  else Versions match
    alt New person with pending identity
      API->>ID: Create member row from verified identity
      ID->>DB: Insert user row and default AI mapping
      API->>SS: Regenerate session with user ID and clear consent flag
      API-->>CP: redirectTo by status
    else Known member
      API->>LG: Record acceptance
      LG->>DB: Update versions and times, insert consent events
      API->>SS: Clear consent flag
      API-->>CP: redirectTo by status
    end
    CP->>P: Continue to pending, blocked or workspace
  end
  P->>CP: Press Decline instead
  CP->>API: POST /api/legal/consent decline with both versions
  API->>LG: Record declined event per document
  API->>SS: Keep consent flag and declined flag
  API-->>CP: redirectTo /consent
  CP->>P: Please note dialog with Review documents or Sign out
```

Failure paths shown: stale versions (409), decline that keeps the person on the consent page, and a sign-out from the dialog (see 4.3).

### 4.5 Publish a legal document version

Covers: FR-22, FR-23, FR-24, BR-45; AC-F-030..AC-F-032, AC-F-035, AC-F-036, AC-C-007; AC-U-095..AC-U-102.

```mermaid
sequenceDiagram
  actor A as Administrator
  participant AP as C-04 Admin workspace
  participant API as C-09 HTTP application
  participant GD as C-12 Access guards
  participant LG as C-15 Legal consent service
  participant DB as C-26 PostgreSQL
  A->>AP: Open Legal documents tab
  AP->>API: GET /api/admin/legal-documents
  API->>GD: Signed in, approved, admin
  alt Guard refused
    API-->>AP: 401 or 403 with reason
  else Allowed
    API->>LG: Read active versions and history
    LG->>DB: Select documents under admin context
    API-->>AP: Active versions, publisher and dates
  end
  A->>AP: Paste Markdown and confirm Publish version N
  AP->>API: POST /api/admin/legal-documents
  API->>GD: Guards again
  alt Empty content or unknown type
    API-->>AP: 400 Provide a document type and non-empty Markdown content.
  else Valid
    API->>LG: Publish next version of that type
    LG->>DB: Deactivate the previous active version
    LG->>DB: Insert the new active version
    DB-->>LG: Stored
    API-->>AP: New active document
  end
  AP->>API: GET /api/admin/consent-events
  API-->>AP: One row per document per decision
```

Note: publishing does not write consent events. Members are asked to accept the new version by the consent gate at their next sign-in or request.

### 4.6 Manage members

Covers: FR-27..FR-31, FR-33; AC-F-037..AC-F-047; AC-U-060..AC-U-067.

```mermaid
sequenceDiagram
  actor A as Administrator
  participant AP as C-04 Admin Users tab
  participant API as C-09 HTTP application
  participant GD as C-12 Access guards
  participant AD as C-24 Admin routes
  participant DB as C-26 PostgreSQL
  A->>AP: Open Users tab
  AP->>API: GET /api/admin/users
  API->>GD: Guards
  alt Guard refused
    API-->>AP: 401 or 403
  else Allowed
    API->>AD: List accounts with AI email
    AD->>DB: Select under admin context
    API-->>AP: Rows newest first
  end
  A->>AP: Press Approve, Block, Make admin or Make user
  AP->>API: PATCH /api/admin/users/userId with one change
  API->>GD: Guards
  alt Body empty or has other fields
    API-->>AP: 400 Choose an access change or Invalid user action
  else Own account, demote or block
    API-->>AP: 403 You cannot demote or block your own administrator account
  else Service account target
    API-->>AP: 403 The service account is read-only
  else Unknown user
    API-->>AP: 404 User not found
  else Valid change
    AD->>DB: Update role or status under admin context
    alt Save fails
      API-->>AP: 500 The user change could not be saved
    else Saved
      API-->>AP: Updated user
      AP->>A: Access approved, Member blocked, Role updated or Administrator granted notice
    end
  end
```

Note: a change applies to the next guarded request of that person, with no new sign-in (BR-07).

### 4.7 Change competitor limits

Covers: FR-34, FR-35, FR-36, FR-41; AC-F-048..AC-F-053; AC-U-088..AC-U-094.

```mermaid
sequenceDiagram
  actor A as Administrator
  participant SP as C-04 Settings tab
  participant API as C-09 HTTP application
  participant GD as C-12 Access guards
  participant ST as C-23 Settings service
  participant DB as C-26 PostgreSQL
  A->>SP: Open Settings tab
  SP->>API: GET /api/admin/settings
  API->>GD: Guards
  alt Guard refused
    API-->>SP: 401 or 403
  else Allowed
    API->>ST: Read maximum and default
    ST->>DB: Select settings under admin context
    alt Read fails
      API-->>SP: 500 generic
      SP->>A: Settings unavailable panel
    else Read succeeds
      API-->>SP: Values and read-only limits
    end
  end
  A->>SP: Change values and press Save settings
  alt Pair invalid in the form
    SP->>A: Use whole numbers from 1 to 10 and keep the default at or below the maximum
  else Pair valid
    SP->>API: PATCH /api/admin/settings
    API->>GD: Guards
    API->>ST: Validate both values
    alt Server rejects
      API-->>SP: 400 message
      SP->>A: Typed values kept
    else Network or server failure
      SP->>A: Settings were not saved, typed values kept
    else Accepted
      ST->>DB: Update pair and updater email
      API-->>SP: Updated settings
      SP->>A: Settings saved notice
    end
  end
```

Note: later comparisons read the new pair inside their create transaction. Each comparison keeps the count it recorded (BR-16).

### 4.8 Start a comparison

Covers: FR-37..FR-47, FR-67, FR-75; AC-F-054..AC-F-068; AC-U-028..AC-U-040.

```mermaid
sequenceDiagram
  actor M as Approved member
  participant UI as C-03 Analysis workspace
  participant API as C-09 HTTP application
  participant GD as C-12 Access guards
  participant CR as C-16 Comparison routes
  participant IN as C-17 Input validation
  participant ST as C-23 Settings service
  participant DB as C-26 PostgreSQL
  participant PL as C-18 Comparison pipeline
  M->>UI: Enter URL or description and press Analyze market
  UI->>UI: Button disabled when empty, outside 20 to 5000 characters, or no allowance
  UI->>API: POST /api/comparisons
  API->>GD: Signed in and approved
  alt Guard refused
    API-->>UI: 401 or 403 with pending or blocked
  else Allowed
    API->>CR: Parse body
    alt Body not valid
      CR-->>UI: 400 Provide a valid URL or text description.
    else Body valid
      CR->>IN: Check URL or text rules and reduce URL to origin
      alt Input outside rules
        IN-->>UI: 400 Text must contain 20 to 5000 characters or Enter a website to compare.
      else Input accepted
        CR->>DB: Open transaction with user context and take the per-user lock
        CR->>DB: Count own comparisons in the last 24 hours, admins skipped
        alt Allowance used up
          CR-->>UI: 429 Daily analysis limit reached
        else Allowance left
          CR->>ST: Read stored maximum and default in the same transaction
          alt Requested count outside 1 to maximum
            CR-->>UI: 400 Choose between 1 and N competitors.
          else Count accepted
            CR->>DB: Insert comparison as running at step 0 with provider name and count
            CR-->>API: New comparison ID
            API-->>UI: 202 with id
            CR->>PL: Start pipeline in the background
            UI->>M: Open the new analysis and show Analysis started
          end
        end
      end
    end
  end
```

Failure paths shown: guard refusal, invalid body, invalid input, daily limit (429), and count outside the stored maximum. A refused submission creates no row and starts no pipeline (BR-20).

### 4.9 Run the comparison pipeline

Covers: FR-48..FR-57, FR-69..FR-94; AC-F-069..AC-F-104, AC-F-145..AC-F-147, AC-C-001, AC-C-003, AC-C-004, AC-C-005, AC-C-006.

```mermaid
sequenceDiagram
  participant PL as C-18 Comparison pipeline
  participant AI as C-14 Identity service
  participant DB as C-26 PostgreSQL
  participant PV as C-19 Provider layer
  participant FC as E-02 Firecrawl
  participant WS as C-20 Website reader, Firecrawl scrape
  participant SITE as E-05 Vendor websites
  participant LLM as E-03 or E-04 analysis model
  PL->>DB: Set progress 1 under the service context
  PL->>AI: Confirm owner has an active mapping to the AI identity
  alt Mapping missing or mismatched
    PL->>DB: Mark failed with readable error and write failure audit
  else Mapping confirmed
    PL->>PV: Build provider from AI_PROVIDER and SEARCH_PROVIDER
    alt Missing key or mixed Firecrawl settings
      PL->>DB: Mark failed, message names the key only
    else Provider ready
      PL->>PV: Find subject and N competitors
      PV->>FC: Search, then Agent job capped by credits
      alt Provider error or timeout after one retry
        PV-->>PL: Safe message
        PL->>DB: Mark failed and write failure audit
      else Result received
        PV->>PV: Check exact count, distinct hosts, citations and market-share wording
        PV-->>PL: Validated result
        PL->>DB: Save competitors and write stage audit
        PL->>DB: Set progress 2
        loop Each product, four sites at a time
          PL->>WS: Read evidence for the origin
          WS->>DB: Look for cache row younger than 24 hours
          alt Cache hit
            WS-->>PL: Cached text
          else Cache miss
            WS->>FC: Scrape pricing, plans, features and homepage
            alt Refused, unreachable or invalid page
              FC-->>WS: Error or refusal
              WS-->>PL: Unverified evidence for this product
            else Readable page
              FC-->>WS: Page text
              WS->>DB: Write cache row as the service context
              WS-->>PL: Text for product
            end
          end
        end
        PL->>DB: Write one audit note naming unreadable products
        PL->>DB: Set progress 3
        PL->>PV: Compare subject and competitors
        PV->>LLM: Comparison request as JSON
        alt Empty, invalid or timed out output after one retry
          LLM-->>PV: Failed twice
          PV-->>PL: Stage failed
          PL->>DB: Mark failed and write failure audit
        else Valid output
          LLM-->>PV: Comparison JSON
          PV->>PV: Drop citations outside product evidence, reject market-share wording
          PV-->>PL: Checked comparison
          PL->>DB: Save comparison and write stage audit
          PL->>DB: Set progress 4
          PL->>PV: Build SWOT for each competitor and an overall block
          PV->>LLM: SWOT request as JSON
          PV-->>PL: Checked SWOT
          PL->>DB: Save SWOT and write stage audit
          PL->>DB: Set progress 5, status done and processed time
        end
      end
    end
  end
  Note over PL: A 280 second deadline aborts every call and marks the row failed with the timeout message
  Note over PL,WS: Mock provider skips AI and search calls but still reads vendor websites (Q-07)
```

Failure paths shown: mapping missing, missing key, provider error or timeout, unreadable vendor sites (limited data, not a failure), invalid model output, and the overall deadline (described in the note).

### 4.10 Recover a stuck comparison

Covers: FR-56, BR-22, BR-23; AC-C-002, AC-F-074; AC-F-071.

```mermaid
sequenceDiagram
  participant SW as C-22 Stuck-run sweeper
  participant DB as C-26 PostgreSQL
  Note over SW: Runs at start-up and every 5 minutes
  SW->>DB: Select running rows created more than 10 minutes ago, at most 100
  alt Database unavailable
    DB-->>SW: Error, logged, next run tries again
  else Rows found
    DB-->>SW: Stuck rows
    loop Each stuck row
      SW->>DB: Mark failed with Interrupted, please retry
    end
  end
  Note over SW,DB: A row exactly ten minutes old is not swept
  Note over SW,DB: A live run that writes later can overwrite the swept message (Q-15)
```

### 4.11 View history and a result

Covers: FR-58..FR-66, FR-74; AC-F-140; AC-U-029..AC-U-058.

```mermaid
sequenceDiagram
  actor M as Approved member
  participant UI as C-03 Analysis workspace
  participant API as C-09 HTTP application
  participant CR as C-16 Comparison routes
  participant DB as C-26 PostgreSQL
  M->>UI: Open workspace
  UI->>API: GET /api/comparisons
  API->>CR: Five most recent for this member
  CR->>DB: Select own rows under user context
  alt History fails
    API-->>UI: Error
    UI->>M: History unavailable with Retry
  else Rows returned
    API-->>UI: Items
    UI->>M: Sidebar list newest first
  end
  M->>UI: Open a comparison from the address or the most recent
  UI->>API: GET /api/comparisons/comparisonId
  API->>CR: Look up the row
  CR->>DB: Read row only if it is among the member five
  alt Other member, outside five, or bad id
    API-->>UI: 404 Comparison not found.
    UI->>M: Comparison not found
  else Found
    API-->>UI: Detail with status, progress, competitors and search sources
    alt Running
      UI->>M: Step n of 5 with step markers
      loop Every 2 seconds while running
        UI->>API: Refresh comparison list and detail
      end
    else Done
      UI->>M: Heading, metric tiles and tabs with limited-data notices where evidence is unverified
    else Failed
      UI->>M: Analysis stopped before completion with saved error and retry
    end
  end
```

Failure paths shown: history error with retry, comparison outside the member window, and failed analysis.

### 4.12 Download a report

Covers: FR-98..FR-100, FR-105..FR-107; AC-F-111..AC-F-120; AC-U-055..AC-U-057, AC-U-075.

```mermaid
sequenceDiagram
  actor U as Member or administrator
  participant UI as C-03 Workspace or C-04 admin detail
  participant API as C-09 HTTP application
  participant GD as C-12 Access guards
  participant CR as C-16 Comparison routes
  participant RB as C-25 Report builder
  participant DB as C-26 PostgreSQL
  U->>UI: Press Export PDF or Export CSV
  UI->>UI: Disable both buttons and show Preparing
  UI->>API: GET report.pdf or report.csv
  API->>GD: Guards, admin guard on admin route
  alt Guard refused
    API-->>UI: 401 or 403
    UI->>U: Report download failed with server text
  else Allowed
    CR->>DB: Read comparison under owner or admin context
    alt Unknown, other member, or outside the member five
      CR-->>UI: 404 Comparison not found.
      UI->>U: Report download failed
    else Not done or missing report data
      CR-->>UI: 409 message
      UI->>U: Report download failed with server text
    else Done with data
      CR->>RB: Build CSV or PDF from stored record
      RB-->>CR: File bytes, not stored
      CR-->>UI: Attachment competitor-lens-comparison-id
      UI->>U: File saved and buttons enabled again
    end
  end
```

Note: downloads do not count toward the daily allowance (BR-17).

### 4.13 Review administrator oversight

Covers: FR-33, FR-97, FR-108..FR-115; AC-F-109..AC-F-131; AC-U-060, AC-U-068..AC-U-087, AC-U-109.

```mermaid
sequenceDiagram
  actor A as Administrator
  participant AP as C-04 Admin workspace
  participant API as C-09 HTTP application
  participant GD as C-12 Access guards
  participant AD as C-24 Admin routes
  participant DB as C-26 PostgreSQL
  A->>AP: Open Admin or choose a tab
  AP->>API: Request data for the open tab only
  API->>GD: Signed in, approved, admin
  alt Guard refused
    API-->>AP: 401 or 403 with reason
    AP->>A: Access message for that reason
  else Allowed
    alt All comparisons
      AD->>DB: Read rows across owners, 25 per page
    else AI activity
      AD->>DB: Read audit rows, newest first
    else Vendor access
      AD->>DB: Read scrape audit rows with the vendor prefix
      AD->>AD: Group by site, rank, at most 100, apply period filter
      AD->>AD: Alert when 5 or more qualifying records in 24 hours
    end
    alt Section read fails
      API-->>AP: Error
      AP->>A: Section error with Try again for that section only
    else Section read succeeds
      API-->>AP: Rows or empty state
      AP->>A: Read-only table
    end
  end
  Note over AD,DB: Viewing never changes a record (BR-44)
```

Failure paths shown: guard refusal with the access reason, and a section read failure that reloads only that section.

---

## 5. Decisions

Decisions are as built unless the "Chosen" column says otherwise. A decision marked "as built, open" is confirmed by the code but is contested by a spec or area document; it is also listed in section 6.

| ID | Decision | Options considered | Chosen | Reason |
|---|---|---|---|---|
| D-01 | Technology stack | Keep the existing pnpm monorepo (Express 5, React 19 with Vite, Drizzle with PostgreSQL, OpenAPI with generated client); or a new full-stack framework | Keep the existing stack (reuse) | The product is built and tested on it. The spec is as-built (A-03), so a rewrite would add risk and no requirement |
| D-02 | Sign-in method | Google OAuth authorization code with PKCE, state and nonce; password login; other identity providers | Google OAuth, as built | Out of scope list excludes all other providers (FR-02, FR-03). PKCE, state and nonce protect the callback |
| D-03 | Session store | connect-pg-simple; in-memory store; signed token in cookie; custom PostgreSQL store | Custom minimal PostgreSQL store on express-session, sessions marked expired on destroy | Sessions must be revocable on the server (FR-10). The runtime login has no DELETE right (FR-130), so the store only updates rows, inside the RLS context |
| D-04 | Where the access state comes from | Role and status in the session or a token; re-read from the database on each request | Re-read per request. Session holds the user ID only | Changes apply to the next request without sign-in (BR-07). Open question on consent fields in the session (Q-05, R-02) |
| D-05 | Enforcement layers | Guards in the API only; RLS in the database only; both | Both: API guards for the response and forced RLS for every query | A missed guard cannot leak rows, and a bypassed API cannot change protected rows (BR-46) |
| D-06 | Database logins | One owner login for everything; owner plus restricted runtime login | Two logins. Owner for migrations, provisioning and seeds. Restricted `app_runtime` for requests, checked at start-up | Limits the damage of a request-path bug. Start-up refuses weak roles (FR-126, FR-127) |
| D-07 | Deletion and history | Hard delete; soft-delete flag on rows | Append-only. Mappings deactivated and replaced; audit and comparisons kept; sessions marked expired | FR-130 and BR-13. Keeps the audit trail intact |
| D-08 | AI attribution | Run AI under the member's Google account; anonymous service calls; a fixed service identity with a per-member mapping | Fixed AI service identity with a mapping row per member, checked before each run | Attribution without Google impersonation (replit.md). Every audit row names the identity and the person acted for (BR-27) |
| D-09 | Running the analysis | External queue or worker service; cron job; in-process background task with client polling | In-process background task started after the 202 response, with polling every 2 seconds | One deployable service and a single 280-second budget. Trade-off recorded in R-07 |
| D-10 | Time limits | No limits; limits per requirement | Pipeline 280 s abort; provider call 90 s; Firecrawl search 30 s; website idle 10 s | FR-86, FR-77 and BR-23 require them. Keeps the user's wait bounded |
| D-11 | Provider failure handling | Fall back to another provider; fail and report | Fail and report, never fall back (BR-30). Missing credentials fail clearly | Predictable cost and attribution. Matches FR-83 and BR-30 |
| D-12 | Default providers | `firecrawl` in code; `gemini` in the area files and replit.md | Code default `firecrawl` for both kept, as built | Code is the source of truth (A-01). Conflict recorded as Q-02 and R-01 |
| D-13 | Daily allowance | Counter column; cache; count of rows in a rolling 24 hours under a per-user lock | Count rows under a per-user transaction lock | Race-free for simultaneous submissions (FR-44). The count is the same data as the history, so it cannot drift |
| D-14 | Competitor limits at creation | Read once at start-up; read on each request; read inside the create transaction | Read inside the create transaction | Administrator changes apply to the next comparison without restart (BR-16) |
| D-15 | Reports | Stored files; a PDF library; build on each request with hand-written CSV and PDF | Build on each request from the stored record, hand-written CSV and PDF | No stored copy (BR-40), no new dependency, plain ASCII PDF (FR-102) |
| D-16 | Website reading and cache | Per-member cache; no cache; shared 24-hour cache keyed by normalised origin | Shared 24-hour cache in `scrape_cache`, written only by the service context | Fewer vendor requests. Entries hold public page text only (FR-81, BR-36) |
| D-17 | Search grounding suggestion block | Keep in memory; remove it | Removed (Q-23). Firecrawl provides alternative options, so the Gemini grounding search and its block are not used | Removes the in-memory block and its single-process limit (R-07) |
| D-18 | Consent enforcement | Per-route checks; global gate with an allow-list | Global gate (C-11) with four allowed routes | Every `/api` route must be covered (FR-21) and new routes are covered by default |
| D-19 | Frontend data layer | Hand-written fetch calls; generated hooks from the contract | Generated hooks from `openapi.yaml` through orval, shared query client with one retry and refetch on focus | Contract and client stay in step. Reuses existing code (FR-121) |
| D-20 | Access gate placement | Gate in the browser only; gate on the server only; both | Both. The browser gate routes the person, and the server guards decide | The browser gate is for experience. The server is authoritative (BR-01) |
| D-21 | Schema changes | Start-up DDL; migrations only | Migrations and the managed publish process only | FR-131. Start-up is refused if roles are wrong, never fixed silently |
| D-22 | Mock provider | Mock makes no calls at all (`replit.md`); mock reads vendor sites (code, as built) | Mock makes no AI, search or website calls (Q-07, decided). The code change is still to be made | Matches `replit.md`. R-03 tracks the change |
| D-23 | Test-only sign-in | Always mounted; mounted only in test with a secret | Mounted only in test with a secret | FR-12. Keeps production free of a sign-in shortcut |
| D-24 | Legal documents storage | Files in the repository; database versions | Database versions, with the first version seeded from files in `src/legal` | Admins publish new versions without a deploy (FR-22). Each version is kept (BR-45) |

---

## 6. Risks and technical open questions

### 6.1 Risks

| ID | Risk | Impact | Mitigation or owner |
|---|---|---|---|
| R-01 | Default providers: `AI_PROVIDER` and `SEARCH_PROVIDER` both default to `firecrawl` in the code (Q-02, decided). The area files and `replit.md` disagree | A deployment that does not set these values runs Firecrawl and needs the connector | Update the area files to match the decided defaults |
| R-02 | Session content is wider than the spec says (Q-05). The session stores the verified pending identity (Google ID, email, name, avatar) and consent flags. replit.md and AUTH-BE-19 say it holds only the user ID | Personal data is at rest in the sessions table for up to seven days, and in expired rows after that (see R-06). The security description is wrong | Security owner decides. Either keep and document, or move pending identity out of the session. Update AUTH-BE-19 and replit.md |
| R-03 | Mock mode reads vendor websites in the code (Q-07, decided: it must not) | Outbound requests and cache rows in mock or test runs | Code change: skip the website read in mock mode. Acceptance criteria that describe the old mock behaviour must follow |
| R-04 | A live run can overwrite the sweeper's 'Interrupted, please retry' result (Q-15, decided: accepted). Stage writes do not check status | The status can show a result the sweeper had already closed | Accepted limitation; no code change |
| R-05 | Start-up seeds run under the owner login (Q-14, decided: accepted). Row-level security is forced, so table owners are bound by it (BR-46) | If the owner login lacks BYPASSRLS, the service identity seed fails | Owner login must bypass RLS, documented in the operator steps (FR-132). The code does not check it |
| R-06 | Sessions and other data are never deleted (FR-130). The runtime login cannot delete sessions (FR-127). Expired session rows accumulate | Storage grows without limit. Personal data is kept longer than needed (see R-02) | Owner decides on a retention rule. A cleanup job would need the owner login, so it is a new operator task |
| R-07 | Single-process assumptions: the pipeline runs in the API process and the sweeper runs in each instance | A restart drops running analyses until the sweeper marks them (up to 10 minutes) | Keep one instance, or move the pipeline to a queue. Owner decides |
| R-08 | No rate limiting beyond the daily allowance (FR-38). Sign-in start, sign-in callback and the public health route have no limit. Website reads are limited per run only | Abuse, and provider spend on Firecrawl, Gemini or OpenAI credits | Owner decides whether limits are needed and at what level |
| R-09 | The default AI service identity address is written in the source file `auth-config.ts`, used when `AI_SERVICE_EMAIL` is not set | An external address is in the repository. The identity is not a secret, but it is an operational detail | Require `AI_SERVICE_EMAIL` in production and remove the source default. Owner decides |
| R-10 | Spec and code differ on protected tables. FR-128 and replit.md list six tables. The start-up check verifies eight, adding `legal_documents` and `consent_events` | Traceability drift. A reviewer relying on FR-128 would miss two protected tables | Update FR-128 and replit.md. Code is correct for the check |
| R-11 | A block or demotion by an administrator is undone at the next sign-in, because the admin list re-approves each time (Q-01, decided: it must stand). The code does not do this yet | An administrator's block can be overridden by the list | Code change: promote from the admin list on first sign-in only. Update AUTH-BR-03 and ACC-BR-04 |
| R-12 | Bootstrap: while either legal document is not active, only an existing or listed administrator can sign in, and only to publish (Q-18, decided: keep). Other people see 'Sign-in is not open yet' | A new deployment with no documents cannot onboard members until an administrator publishes | Operator publishes both documents before inviting members |
| R-13 | Website reads now go through Firecrawl scraping (Q-23). The app's own private-address, address-pinning and redirect checks no longer apply to vendor-site reads | Scraping of user-supplied URLs depends on Firecrawl's protections | Confirm Firecrawl's protections for user-supplied URLs before release. Owner: security owner |
| R-13 | Retention is undefined for comparisons, audit rows, mappings and cache rows, which hold member input and vendor text | Personal data kept indefinitely | Owner sets a retention policy (see question TQ-08) |
| R-14 | Production set-up steps are manual. PostgreSQL roles and grants are not in Replit's schema publication. The app must be restarted after secret changes and the published app redeployed | Production starts refused, or runs with the wrong database login | Runbook per environment (FR-132). Start-up refusals catch most mistakes |
| R-15 | The legal-consent feature has no area package (Q-06). It is specified from the code | Behaviour may change once product owners review it | Product owner confirms (Q-06) |
| R-16 | The test-only sign-in route is compiled in (C-30) | Misconfiguration in a non-test environment could expose it | Keep both checks (environment `test` and a secret). Do not relax either |
| R-17 | Contract and wording differences: competitor-count messages (Q-10), CSV and PDF 409 (Q-12), admin tab count (Q-04), dashboard label (Q-03), the search timeout wording (Q-16), the retry rule (Q-08), the allowance wording (Q-09), the not-found text (Q-13), the session comment (Q-17), the stage label (Q-20), the page size (Q-21) | Users and reviewers see different text from the spec. No design change needed | Owner confirms each wording, then the contract and area files are updated (see section 6.2) |

### 6.2 Technical open questions the owner must answer

| ID | Question | Source | Owner |
|---|---|---|---|
| TQ-01 | Which provider defaults are intended: Firecrawl (code) or Gemini (area files and replit.md)? | Q-02, R-01 | Owner |
| TQ-02 | Should the session keep the pending identity and consent flags, or should they move out of the session? | Q-05, R-02 | Security owner |
| TQ-03 | Should mock mode read vendor websites? | Q-07, R-03 | Decided (Q-07): no. The code change is still open |
| TQ-04 | Does the owner login have BYPASSRLS? | Q-14, R-05 | Decided (Q-14): accepted as is; the owner login must bypass RLS. Documented in the operator steps |
| TQ-05 | Should stage writes be guarded so they cannot overwrite a swept run? | Q-15, R-04 | Owner |
| TQ-06 | Is marking sessions expired acceptable, and should a cleanup job be added? | Q-11, R-06 | Decided (Q-11): marking expired is accepted. A cleanup job is still open |
| TQ-07 | Are rate limits needed on sign-in, comparison creation and website reads? | R-08 | Owner |
| TQ-08 | What is the retention period for comparisons, audit rows, mappings, cache rows and sessions? | R-13, FR-130 | Owner and legal |
| TQ-09 | Is a single API instance acceptable for production, or is a queue needed before scaling? | R-07, D-09 | Owner |
| TQ-10 | Should the built-in default AI service address be removed, so that `AI_SERVICE_EMAIL` is required? | R-09 | Owner |
| TQ-11 | Should a blocked administrator stay blocked at sign-in? | Q-01, R-11 | Product owner |
| TQ-12 | Is the bootstrap rule for legal documents intended? | Q-18, R-12 | Product owner |
| TQ-13 | Should FR-128 and replit.md be updated to eight protected tables? | R-10 | Owner |
| TQ-14 | Should the consent contract and competitor-count messages be updated to the code's wording? | Q-10, Q-12 | Owner |
| TQ-15 | Wording for the dashboard label, not-found page, retry rule, stage label, allowance and session comment | Q-03, Q-08, Q-09, Q-13, Q-16, Q-17, Q-20 | Decided in `requirements.md`. The code and area files must be updated to match |
| TQ-16 | Is the admin page size of 20 intended, and are the admin tab count and legal-consent scope final? | Q-04, Q-06, Q-21 | Product owner |
| TQ-17 | Is any planned feature beyond the operator steps in FR-132? The source has no roadmap | Q-19 | Product owner |
| TQ-18 | Are test-only items (FR-12, the FR-82 switches) excluded from release scope? | Q-22 | Product owner |
| TQ-19 | Gemini grounding search and direct website fetching | FR-71, FR-74, FR-75..FR-81, C-20, C-21, D-17 | Decided (Q-23): the grounding search is removed and website reading moves to Firecrawl. The FR-75..FR-81 text and the code must be updated |

---

## 7. Traceability

### 7.1 Requirements to design

| Requirement | Components | Interfaces | Sequence diagrams |
|---|---|---|---|
| FR-01 | C-01, C-13 | GET /api/auth/status | 4.1 |
| FR-02 | C-01, C-13, C-10 | GET /auth/google | 4.1 |
| FR-03 | C-13, C-10, C-14 | GET /auth/google/callback | 4.1 |
| FR-04 | C-13, C-14 | GET /auth/google/callback | 4.1 |
| FR-05 | C-14, C-15, C-26 | GET /auth/google/callback, users table | 4.1 |
| FR-06 | C-01 | Error codes on /login | 4.1 |
| FR-07 | C-10, C-26 | Session store and cookie | 4.1, 4.3 |
| FR-08 | C-10, C-11, C-12 | GET /api/auth/me | 4.2 |
| FR-09 | C-12 | Guards on every route | 4.2, 4.6, 4.13 |
| FR-10 | C-03, C-05, C-06, C-10 | POST /api/auth/logout | 4.3 |
| FR-11 | C-13 | Auth response headers | 4.1 |
| FR-12 | C-30 | Test-only sign-in (test environment only) | None, test only |
| FR-13 | C-06, C-02 | GET /api/auth/me | 4.2 |
| FR-14 | C-06, C-02 | GET /api/auth/me | 4.2 |
| FR-15 | C-02, C-07 | GET /api/auth/me | 4.2 |
| FR-16 | C-02 | GET /api/auth/me | 4.2 |
| FR-17 | C-02, C-08 | GET /api/auth/me on focus | 4.2 |
| FR-18 | C-06 | Layout only | None, UI only |
| FR-19 | C-13, C-15, C-05, C-10 | GET /auth/google/callback, POST /api/legal/consent | 4.1, 4.4 |
| FR-20 | C-05, C-15 | GET /api/legal/active | 4.4 |
| FR-21 | C-11 | All /api routes | 4.4 |
| FR-22 | C-04, C-15 | POST /api/admin/legal-documents | 4.5 |
| FR-23 | C-04, C-15 | GET /api/admin/legal-documents | 4.5 |
| FR-24 | C-04, C-15 | GET /api/admin/consent-events | 4.5 |
| FR-25 | C-03, C-05, C-06 | GET /api/legal/active | 4.4 |
| FR-26 | C-13, C-15 | GET /auth/google/callback, POST /api/legal/consent | 4.1, 4.4 |
| FR-27 | C-04, C-24 | GET /api/admin/users | 4.6 |
| FR-28 | C-04, C-24, C-14 | PATCH /api/admin/users/{userId} | 4.6 |
| FR-29 | C-24, C-26 | PATCH /api/admin/users/{userId} | 4.6 |
| FR-30 | C-24 | PATCH /api/admin/users/{userId} | 4.6 |
| FR-31 | C-04 | GET /api/admin/users | 4.6 |
| FR-32 | C-26 | All routes under RLS | None, data layer |
| FR-33 | C-04 | Tab bar with six tabs | 4.13 |
| FR-34 | C-23, C-26 | GET and PATCH /api/admin/settings | 4.7 |
| FR-35 | C-04, C-23 | GET and PATCH /api/admin/settings | 4.7 |
| FR-36 | C-04 | GET /api/admin/settings | 4.7 |
| FR-37 | C-03, C-23 | GET /api/settings | 4.8 |
| FR-38 | C-23, C-16, C-03 | GET /api/settings, POST /api/comparisons (429) | 4.8 |
| FR-39 | C-03 | POST /api/comparisons | 4.8 |
| FR-40 | C-03 | GET /api/settings | 4.8 |
| FR-41 | C-03, C-04 | GET /api/settings, GET /api/admin/settings | 4.7, 4.8 |
| FR-42 | C-03, C-17 | POST /api/comparisons | 4.8 |
| FR-43 | C-03, C-17 | POST /api/comparisons | 4.8 |
| FR-44 | C-16, C-17, C-23, C-26 | POST /api/comparisons | 4.8 |
| FR-45 | C-03 | POST /api/comparisons | 4.8 |
| FR-46 | C-16, C-18, C-26 | POST /api/comparisons (202) | 4.8, 4.9 |
| FR-47 | C-16 | POST /api/comparisons | 4.8 |
| FR-48 | C-18, C-14, C-26 | Pipeline attribution check | 4.9 |
| FR-49 | C-18, C-19 | E-02 Firecrawl Search and Agent | 4.9 |
| FR-50 | C-18, C-20 | Website reader | 4.9 |
| FR-51 | C-18, C-19 | Comparison stage | 4.9 |
| FR-52 | C-18, C-19 | SWOT stage | 4.9 |
| FR-53 | C-18, C-26 | Progress writes, GET /api/comparisons/{id} | 4.9, 4.11 |
| FR-54 | C-18, C-26 | Failure write and audit | 4.9 |
| FR-55 | C-19, C-18 | Mock branch | 4.9 |
| FR-56 | C-22 | Sweeper | 4.10 |
| FR-57 | C-18, C-26 | ai_audit_log rows | 4.9 |
| FR-58 | C-03, C-16 | GET /api/comparisons | 4.11 |
| FR-59 | C-03, C-16 | GET /api/comparisons/{comparisonId} | 4.11 |
| FR-60 | C-03, C-08 | GET /api/comparisons and detail, polled every 2 s | 4.11 |
| FR-61 | C-03 | GET /api/comparisons/{comparisonId} | 4.11 |
| FR-62 | C-03, C-18 | Detail, limited-data placeholders | 4.9, 4.11 |
| FR-63 | C-03 | Detail, failed status | 4.11 |
| FR-64 | C-03 | Detail, provider label | 4.11 |
| FR-65 | C-03, C-07 | Layout | None, UI only |
| FR-66 | C-03 | Detail, search sources list | 4.11 |
| FR-67 | C-03, C-23 | GET /api/settings | 4.8 |
| FR-68 | C-03, C-04, C-06 | Focus styles, labels, keyboard | None, UI only |
| FR-69 | C-19 | E-02 search | 4.9 |
| FR-71 | C-19 | E-03 Gemini comparison and SWOT | 4.9 |
| FR-72 | C-19 | Discovery output checks | 4.9 |
| FR-73 | C-19 | E-02 Firecrawl Agent | 4.9 |
| FR-74 | C-16, C-21, C-26 | Detail includes grounding while held | 4.11 |
| FR-75 | C-17, C-19 | POST /api/comparisons | 4.8 |
| FR-76 | C-20 | E-05 page list | 4.9 |
| FR-77 | C-20 | E-05 safe fetch | 4.9 |
| FR-78 | C-20 | E-05 robots.txt | 4.9 |
| FR-79 | C-20 | Text extraction | 4.9 |
| FR-80 | C-20, C-18 | Unverified evidence, audit note | 4.9 |
| FR-81 | C-20, C-26 | scrape_cache | 4.9 |
| FR-82 | C-19, C-20 | Untrusted-input labelling | 4.9 |
| FR-83 | C-19 | Provider factory | 4.9 |
| FR-84 | C-19 | E-03 analysis request | 4.9 |
| FR-85 | C-19 | E-04 analysis request | 4.9 |
| FR-86 | C-19, C-18 | 90 s and 280 s timeouts | 4.9 |
| FR-87 | C-19 | Retry and error mapping | 4.9 |
| FR-88 | C-19 | Output checks | 4.9 |
| FR-89 | C-19 | Market-share rejection | 4.9 |
| FR-90 | C-19 | Citation filter | 4.9 |
| FR-91 | C-19 | Unverified product placeholders | 4.9 |
| FR-92 | C-19, C-18 | Error sanitising | 4.9 |
| FR-93 | C-19, C-18 | Token counts on audit | 4.9 |
| FR-94 | C-19 | Text caps | 4.9 |
| FR-95 | C-14, C-26 | Service identity seed at start-up | Start-up (section 3.5) |
| FR-96 | C-14, C-26 | Mapping rows | 4.1, 4.9 |
| FR-97 | C-26, C-24 | GET /api/admin/ai-activity | 4.13 |
| FR-98 | C-16, C-25 | GET report.csv and report.pdf | 4.12 |
| FR-99 | C-16, C-25 | GET /api/admin/comparisons/{id}/report | 4.12 |
| FR-100 | C-16, C-25 | Report status check | 4.12 |
| FR-101 | C-25 | CSV content | 4.12 |
| FR-102 | C-25 | PDF content | 4.12 |
| FR-103 | C-25 | Source links | 4.12 |
| FR-104 | C-25 | CSV formula guard | 4.12 |
| FR-105 | C-16, C-25 | Attachment headers | 4.12 |
| FR-106 | C-03, C-16 | Export buttons | 4.12 |
| FR-107 | C-04, C-16 | Admin export buttons | 4.12 |
| FR-108 | C-12, C-24, C-04 | All /api/admin routes | 4.13 |
| FR-109 | C-04, C-24 | GET /api/admin/comparisons | 4.13 |
| FR-110 | C-04, C-24 | GET /api/admin/comparisons/{id} | 4.13 |
| FR-111 | C-04, C-24 | GET /api/admin/vendor-failures | 4.13 |
| FR-112 | C-24 | Vendor alert | 4.13 |
| FR-113 | C-24, C-18 | Scrape audit prefix | 4.13 |
| FR-114 | C-24, C-26 | Read-only routes | 4.13 |
| FR-115 | C-04 | Section error and retry | 4.13 |
| FR-116 | C-07 | Router | None, UI only |
| FR-117 | C-07 | Not-found page | None, UI only |
| FR-118 | C-07 | Error boundary | None, UI only |
| FR-119 | C-07 | Page titles (page-meta.ts) | None, UI only |
| FR-120 | C-07 | Notification area | None, UI only |
| FR-121 | C-08 | Query client settings | None, UI only |
| FR-122 | C-07, C-08 | Accessibility scans and lint | None, release check |
| FR-123 | C-27, C-09 | GET /api/healthz | None |
| FR-124 | C-28, C-09 | Request logging | None |
| FR-125 | C-09 | Final error handler | None |
| FR-126 | C-26, C-29 | Two logins | Start-up (section 3.5) |
| FR-127 | C-26 | Start-up role verification | Start-up (section 3.5) |
| FR-128 | C-26 | RLS policies | None, data layer |
| FR-129 | C-26 | Table policies | None, data layer |
| FR-130 | C-26, C-10 | No delete grant; expired sessions | 4.3 |
| FR-131 | C-29 | Migrations and provisioning | Section 3.5 |
| FR-132 | C-29 | Operator steps | Section 3.5 |

### 7.2 Screens to design

| Screen | Components | Interfaces | Sequence diagrams |
|---|---|---|---|
| SCR-01 Sign in | C-01, C-13 | GET /api/auth/status, GET /auth/google | 4.1 |
| SCR-02 Access check | C-02, C-07, C-12 | GET /api/auth/me | 4.2 |
| SCR-03 Legal review | C-05, C-15 | GET /api/legal/active, POST /api/legal/consent | 4.4 |
| SCR-04 Pending approval | C-06, C-02 | GET /api/auth/me, POST /api/auth/logout | 4.2, 4.3 |
| SCR-05 Access blocked | C-06, C-02 | GET /api/auth/me, POST /api/auth/logout | 4.2, 4.3 |
| SCR-06 Analysis workspace | C-03, C-16, C-23 | GET /api/settings, GET and POST /api/comparisons, GET /api/comparisons/{id}, report routes | 4.8, 4.9, 4.11, 4.12 |
| SCR-07 Admin: Users | C-04, C-24 | GET /api/admin/users, PATCH /api/admin/users/{userId} | 4.6 |
| SCR-08 Admin: All comparisons | C-04, C-16, C-24, C-25 | GET /api/admin/comparisons, detail, report routes | 4.12, 4.13 |
| SCR-09 Admin: AI activity | C-04, C-24 | GET /api/admin/ai-activity | 4.13 |
| SCR-10 Admin: Vendor access | C-04, C-24 | GET /api/admin/vendor-failures | 4.13 |
| SCR-11 Admin: Settings | C-04, C-23 | GET and PATCH /api/admin/settings | 4.7 |
| SCR-12 Admin: Legal documents | C-04, C-15 | GET and POST /api/admin/legal-documents, GET /api/admin/consent-events | 4.5 |
| SCR-13 Page not found | C-07 | None | None, UI only |
| SCR-14 Page error fallback | C-07 | None | None, UI only |

### 7.3 Coverage summary

- Functional requirements: 132 of 132 appear in table 7.1. Must requirements have at least one component and one interface or diagram. FR-12 is test-only and has no diagram by design.
- Screens: 14 of 14 appear in table 7.2.
- Requirements not covered by the design: none.
- Requirements with no sequence diagram: UI-only and data-layer items (for example FR-18, FR-32, FR-65, FR-116..FR-122, FR-126..FR-129). Each is covered by a component and an interface row above.

### 7.3 Business rules to design

| Rule | Enforced in | Sequence diagram |
|---|---|---|
| BR-01 Approved access only | C-12, C-02 | 4.2 |
| BR-02 New accounts start pending | C-14, C-26 | 4.1 |
| BR-03 Admin email list promotes at sign-in | C-14, C-13 | 4.1 |
| BR-04 Administrator self-protection | C-24, C-26 | 4.6 |
| BR-05 Service identities read-only and cannot sign in | C-12, C-14, C-26 | 4.6 |
| BR-06 Allowed member changes | C-24 | 4.6 |
| BR-07 Immediate effect of access changes | C-12 | 4.2, 4.6 |
| BR-08 Email handling, case-insensitive | C-14, C-26 | 4.1 |
| BR-09 Verified email only | C-13 | 4.1 |
| BR-10 Sign-in attempt valid 10 minutes, once | C-13, C-10 | 4.1 |
| BR-11 Session lasts 7 days | C-10 | 4.2 |
| BR-12 Cross-site sign-out refused | C-10, C-09 | 4.3 |
| BR-13 One active mapping per user, append-only | C-14, C-26 | 4.1 |
| BR-14 Consent versions recorded and checked | C-15 | 4.4 |
| BR-15 Competitor limit range and default | C-23 | 4.7 |
| BR-16 Count for a new comparison | C-23, C-16 | 4.7, 4.8 |
| BR-17 Daily allowance, administrators exempt | C-16, C-23 | 4.8, 4.12 |
| BR-18 Description length | C-17 | 4.8 |
| BR-19 Website address rules | C-17 | 4.8 |
| BR-20 Check order | C-16 | 4.8 |
| BR-21 History window of five | C-16 | 4.11 |
| BR-22 Stuck-run window | C-22 | 4.10 |
| BR-23 Time limit 280 seconds, provider 90 seconds | C-18, C-19 | 4.9, 4.10 |
| BR-24 Limited data for unreadable sites | C-20, C-19 | 4.9 |
| BR-25 Status and progress | C-18 | 4.9 |
| BR-26 Stored error at most 1,000 characters | C-18 | 4.9 |
| BR-27 AI attribution on every audit row | C-18, C-26 | 4.9 |
| BR-28 Resubmission is a new comparison | C-16 | 4.8 |
| BR-29 Exact counts of competitors and entries | C-19 | 4.9 |
| BR-30 No provider fallback | C-19 | 4.9 |
| BR-31 Retry limits, two attempts | C-19 | 4.9 |
| BR-32 No market-share claims | C-19 | 4.9 |
| BR-33 Citations from the product's own evidence | C-19 | 4.9 |
| BR-34 Retired | — | — |
| BR-35 Reading limits | C-20 | 4.9 |
| BR-36 Cache and robots reuse for 24 hours, suggestions for 30 minutes | C-20, C-21 | 4.9, 4.11 |
| BR-37 Robots rule | C-20 | 4.9 |
| BR-38 Reports only when complete | C-16, C-25 | 4.12 |
| BR-39 One refusal for unavailable comparisons | C-16 | 4.11, 4.12 |
| BR-40 Reports built per request and not kept | C-25 | 4.12 |
| BR-41 Competitor count on reports | C-25 | 4.12 |
| BR-42 Vendor alert and ranking | C-24 | 4.13 |
| BR-43 Oversight paging and search limits | C-24 | 4.13 |
| BR-44 Oversight is read-only | C-24, C-26 | 4.13 |
| BR-45 Legal documents are versioned | C-15, C-26 | 4.5 |
| BR-46 Database rules are not bypassable | C-26 | None, data layer |
