# Competitor Lens – Solution Design (whole project)

Status: AS-BUILT design, with planned work listed separately. It describes the code in this worktree as read on 2026-12-06. It does not change application code.

## 1. Overview

### 1.1 Purpose

Competitor Lens is a Google-authenticated research portal for marketers. A user submits one product, as a public website address or a pasted description, and the system finds competitors, reads public vendor websites, compares the products, builds a SWOT analysis for each competitor, and stores the result. Approved users read their last five analyses and export them as CSV or PDF. Administrators run a workspace that manages users, reads every comparison and the AI audit ledger, reviews vendor read failures, and sets the competitor-count limits.

### 1.2 Scope

- Built areas (10): AUTH, ACC, SET, CMP, DSC, AIP, ADM, RPT, SEC, APP.
- Planned work (PLN): six manual per-environment steps, all from `replit.md` and the memory notes. No planned product feature was found.
- Out of scope for this document: the content of the product notes in `replit.md` beyond what the design depends on, and any change to application code.

### 1.3 How the spec folder maps to this design

| Spec input | Design section |
|---|---|
| `docs/specs/competitor-lens/README.md` | 1.2, 8 (the conflicts it lists are in the issues register) |
| `built/auth/`, `built/access/` | 3.1 (C-02, C-03, C-08 to C-12), 3.3, 4.1, 4.8, 4.10 |
| `built/settings/` | 3.1 (C-25, C-26), 3.3, 4.2, 4.10 |
| `built/comparison/` | 3.1 (C-14 to C-17), 3.3, 4.2, 4.3, 4.4, 4.9 |
| `built/discovery/` | 3.1 (C-18, C-21 to C-24), 4.3, 4.5 |
| `built/ai-providers/` | 3.1 (C-18 to C-20, C-22), 4.3, 4.6 |
| `built/admin-oversight/` | 3.1 (C-13), 3.3 admin rows, 4.7, 4.8 |
| `built/reports/` | 3.1 (C-14, C-27), 3.3 report rows, 4.7 |
| `built/data-security/` | 3.1 (C-30 to C-32), 3.2, 3.4, 3.6, 4.10 |
| `built/app-shell/` | 3.1 (C-06, C-07, C-28), 4.10 |
| `planned/` | 3.5 (deployment), 7 (risks), 10 (next steps) |
| Acceptance criteria and test cases | Not designed here. Referenced only to settle questions. |

Every requirement ID is listed in section 9 with the components, interfaces and sequence diagrams that carry it.

## 2. Architecture at a glance

The system is one Express API and one React single-page app, backed by one PostgreSQL database that is accessed through two logins. The API is the only component that talks to Google, Gemini, OpenAI, Tavily and the public vendor websites. The browser never calls an AI or search provider. Normal requests use the restricted `app_runtime` login, and every transaction first sets row-level security (RLS) context. The owner login is used only for migrations, provisioning and startup seeds.

### 2.1 Containers

```mermaid
flowchart TB
  Browser["Browser SPA (React, Vite, Tailwind)"]
  API["Express API (artifacts/api-server, paths /api and /auth)"]
  PG[("PostgreSQL: owner login for seeds, app_runtime login for requests")]
  GOOG["Google OAuth (sign-in identity only)"]
  GEM["Gemini API (structuring, grounding, analysis)"]
  OAI["OpenAI API (analysis, when AI_PROVIDER=openai)"]
  TAV["Tavily Search API (discovery, when SEARCH_PROVIDER=tavily)"]
  WEB["Public vendor websites (HTTP on ports 80 and 443)"]
  Browser -->|"HTTPS, session cookie"| API
  Browser -->|"top-level redirect to sign-in"| GOOG
  GOOG -->|"redirect with code"| Browser
  API -->|"code exchange and ID token check"| GOOG
  API -->|"SQL via APP_DATABASE_URL, owner seeds via DATABASE_URL"| PG
  API -->|"API key from environment"| GEM
  API -->|"API key from environment"| OAI
  API -->|"API key from environment"| TAV
  API -->|"GET robots.txt and pages, pinned to checked IP"| WEB
```

### 2.2 Internal modules of the API

```mermaid
flowchart LR
  subgraph Entry
    APP["app.ts: pino-http, JSON parsing, session, error handler"]
    IDX["index.ts: startup order"]
  end
  subgraph Middleware
    SESS["session.ts: PostgreSQL session store"]
    AUTHZ["authorization.ts: signed-in, approved, admin guards"]
  end
  subgraph Routes
    AUTHR["auth.ts: /auth and /api/auth"]
    CMPR["comparisons.ts: comparisons and reports"]
    ADMR["admin.ts: /api/admin users, oversight, vendor failures"]
    SETR["settings.ts: /api/settings and /api/admin/settings"]
    HLTH["health.ts: /api/healthz"]
    TESTR["test-auth.ts: test environment only"]
  end
  subgraph Services
    IDS["identities.ts: Google login, service identity seed"]
    CFG["auth-config.ts: configuration reads"]
    CINP["comparison-input.ts: URL and text checks"]
    PIPE["comparison-pipeline.ts: five stages"]
    STUCK["stuck-comparisons.ts: sweeper"]
    ANP["analysis-provider.ts: provider choice and output checks"]
    PADP["provider-adapters.ts: Gemini and OpenAI calls"]
    PERR["provider-errors.ts: safe error text"]
    TAVP["tavily-search-provider.ts: Tavily Search"]
    MOCK["mock-analysis-provider.ts: sample output"]
    SUGG["search-suggestion-cache.ts: in-memory, 30 minutes"]
    WEBF["website-fetcher.ts: robots, pinning, cache"]
    APPS["application-settings.ts: competitor counts, allowance"]
    RPTB["comparison-report.ts: CSV and PDF builders"]
    LOG["logger.ts: pino"]
  end
  subgraph Data
    DBL["lib/db index.ts: two pools, context helpers, startup check"]
    SCH["lib/db schema: tables and RLS policies"]
  end
  APP --> SESS
  APP --> AUTHR
  APP --> TESTR
  APP --> CMPR
  APP --> ADMR
  APP --> SETR
  APP --> HLTH
  APP --> LOG
  AUTHR --> IDS
  AUTHR --> CFG
  AUTHZ --> DBL
  IDS --> DBL
  CMPR --> AUTHZ
  CMPR --> CINP
  CMPR --> APPS
  CMPR --> PIPE
  CMPR --> RPTB
  CMPR --> SUGG
  ADMR --> AUTHZ
  SETR --> APPS
  SETR --> AUTHZ
  PIPE --> ANP
  PIPE --> WEBF
  PIPE --> DBL
  ANP --> PADP
  ANP --> MOCK
  ANP --> TAVP
  PADP --> PERR
  TAVP --> PERR
  WEBF --> DBL
  WEBF --> CINP
  STUCK --> DBL
  IDX --> IDS
  IDX --> APPS
  IDX --> STUCK
  IDX --> DBL
  DBL --> SCH
```

## 3. Static design

### 3.1 Components

Each component is an existing module of the project. All rows are "Existing (as built)". No new component is proposed. Component IDs (C-nn) are used in the sequence diagrams and traceability tables.

#### 3.1.1 Frontend (artifacts/competitor-lens)

| ID | Component | Responsibility | Reuses / New | Covers |
|---|---|---|---|---|
| C-01 | Browser | Runs the SPA, holds the session cookie, sends API requests with credentials | Existing (as built) | AUTH-FE-10, AUTH-FE-20, RPT-FE-04 |
| C-02 | Frontend app shell and access gate | Routes, access gate (`auth-gate.tsx`), error boundaries, notifications, page titles, not-found page | Existing (as built) | APP-FE-01 to APP-FE-27, AUTH-FE-13 to AUTH-FE-17, ACC-FE-05 to ACC-FE-08 |
| C-03 | Sign-in and access-state pages | `/login` with status polling, `/pending`, `/blocked`, sign-out controls | Existing (as built) | AUTH-FE-01 to AUTH-FE-12, AUTH-FE-18 to AUTH-FE-20, ACC-FE-01 to ACC-FE-04, ACC-FE-18 |
| C-04 | Analysis workspace | Home page: analysis form, competitor picker, daily panel, history, result tabs, search-sources panel, export buttons, attribution line | Existing (as built) | CMP-FE-01 to CMP-FE-27, DSC-FE-01 to DSC-FE-12, AIP-FE-01 to AIP-FE-05, RPT-FE-01 to RPT-FE-03, RPT-FE-09, RPT-FE-10, SET-FE-10 to SET-FE-19, SET-FE-21, SET-FE-22, SET-SCR-02, DSC-SCR-01 |
| C-05 | Admin workspace | `/admin` tabs: Users, All comparisons, AI activity, Vendor access, Settings; admin detail dialog | Existing (as built) | ACC-FE-09 to ACC-FE-17, ACC-FE-19, ACC-FE-20, ADM-FE-01 to ADM-FE-25, RPT-FE-06 to RPT-FE-08, SET-FE-01 to SET-FE-09, SET-FE-20, SET-SCR-01 |

#### 3.1.2 API (artifacts/api-server/src)

| ID | Component | Responsibility | Reuses / New | Covers |
|---|---|---|---|---|
| C-06 | API bootstrap and error handler | `app.ts` middleware order, trust proxy, test-route mount, final error handler that returns one generic 500; `index.ts` startup order and listen | Existing (as built) | APP-BE-10 to APP-BE-12, SEC-BE-09, APP-BR-03 |
| C-07 | Health route | `GET /api/healthz` with shared-schema check; no database check | Existing (as built) | APP-BE-01 to APP-BE-04, APP-BR-04 |
| C-08 | Session store | `express-session` with PostgreSQL store, cookie settings, 7-day expiry, expire-not-delete | Existing (as built) | AUTH-BE-21 to AUTH-BE-24, SEC-BE-26 to SEC-BE-30, AUTH-BR-09 |
| C-09 | Access guards | `requireSignedIn`, `requireApprovedUser`, `requireAdmin`; per-request user lookup in `getSessionUser` | Existing (as built) | AUTH-BE-25 to AUTH-BE-29, AUTH-BR-06, AUTH-BR-07, ACC-BE-08 to ACC-BE-10, ACC-BE-21, ACC-BR-02, ACC-BR-03, ADM-BE-01 to ADM-BE-04, SEC-BE-14, RPT-BE-05 |
| C-10 | Auth routes | `/auth/google` start, `/auth/google/callback`, `/api/auth/status`, `/api/auth/me`, `/api/auth/logout`; PKCE, state, nonce, ID-token checks | Existing (as built) | AUTH-BE-01 to AUTH-BE-11, AUTH-BE-19, AUTH-BE-20, AUTH-BE-30 to AUTH-BE-32, AUTH-BR-01, AUTH-BR-08, AUTH-BR-12, SEC-BE-29 |
| C-11 | Identity service | `recordGoogleLogin` (user upsert, admin promotion, default mapping), `seedServiceAccount` and mapping migration | Existing (as built) | AUTH-BE-12 to AUTH-BE-18, AUTH-BE-33, AUTH-BE-34, AUTH-BR-02 to AUTH-BR-04, AUTH-BR-11, ACC-BE-01 to ACC-BE-07, ACC-BR-01, ACC-BR-07, ACC-BR-09, AIP-BE-27 to AIP-BE-29, SEC-BE-22 to SEC-BE-24, SEC-BR-06 |
| C-12 | Auth config | Reads `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `ADMIN_EMAILS`, `AI_SERVICE_EMAIL` on each call; builds the redirect origin | Existing (as built) | AUTH-BE-02, AUTH-BE-06, AUTH-BR-10, AIP-BE-26, PLN-BE-05 |
| C-13 | Admin routes | `/api/admin/users` list and change; `/api/admin/comparisons`, detail, `/api/admin/ai-activity`, `/api/admin/vendor-failures` | Existing (as built) | ACC-BE-12 to ACC-BE-17, ADM-BE-05 to ADM-BE-21, ACC-BR-05, ACC-BR-06, ADM-BR-01 to ADM-BR-09 |
| C-14 | Comparison routes | Create, list, read comparisons; owner and admin report routes; daily allowance; competitor-count check at create | Existing (as built) | CMP-BE-01 to CMP-BE-07, CMP-BE-21 to CMP-BE-26, CMP-BR-01, CMP-BR-02, CMP-BR-06, CMP-BR-07, CMP-BR-14, DSC-BE-17, SET-BE-03 to SET-BE-06, AIP-BE-01, RPT-BE-01 to RPT-BE-09, RPT-BR-01 to RPT-BR-05, RPT-BR-09, RPT-BR-11, ADM-BE-22 |
| C-15 | Comparison input validator | URL rules (scheme, credentials, dotted host, reserved suffixes, DNS check for private addresses) and description length | Existing (as built) | CMP-BE-03, CMP-BE-04, CMP-BR-03, CMP-BR-04, DSC-BE-18, DSC-BR-01 |
| C-16 | Comparison pipeline | Five stages (find, scrape, compare, SWOT, save), progress and audit writes, mapping check, 280-second deadline, failure recording | Existing (as built) | CMP-BE-08 to CMP-BE-18, CMP-BR-09 to CMP-BR-13, AIP-BE-31, AIP-BE-32, AIP-BE-37, DSC-BE-15, DSC-BE-30, AIP-BR-08 |
| C-17 | Stuck-run sweeper | Startup and 5-minute sweep of running comparisons older than 10 minutes, at most 100 per sweep | Existing (as built) | CMP-BE-20, CMP-BR-08, SEC-BE-25, SEC-BR-07, AIP-BE-35 |
| C-18 | Analysis provider selector | Reads `AI_PROVIDER` and `SEARCH_PROVIDER`; discovery structuring and grounding; server-side output checks (counts, hosts, citations, market-share wording); retries on invalid output | Existing (as built) | AIP-BE-01, AIP-BE-02, AIP-BE-06, AIP-BE-07, AIP-BE-12 to AIP-BE-14, AIP-BE-23 to AIP-BE-25, DSC-BE-01, DSC-BE-11, DSC-BE-13, DSC-BE-14, AIP-BR-01, AIP-BR-02, AIP-BR-04 to AIP-BR-06, DSC-BR-04, DSC-BR-05, DSC-BR-08, DSC-BR-14 |
| C-19 | Provider adapters | Gemini and OpenAI calls with 90-second timeout and one transport retry; Gemini grounding; prompt framing of untrusted text; input redaction and caps | Existing (as built) | AIP-BE-04, AIP-BE-05, AIP-BE-08 to AIP-BE-10, AIP-BE-13, AIP-BE-15, AIP-BE-19 to AIP-BE-22, DSC-BE-12, DSC-BE-29, AIP-BR-03 |
| C-20 | Provider error classifier | Maps HTTP status errors to safe messages, sanitises text, builds the audit error summary | Existing (as built) | AIP-BE-09, AIP-BE-16 to AIP-BE-18, AIP-BE-34, DSC-BE-08 |
| C-21 | Tavily Search adapter | Single POST to Tavily Search (basic depth), 30-second timeout, one retry on network failure or timeout, result normalisation | Existing (as built) | DSC-BE-03 to DSC-BE-10, DSC-BR-02, DSC-BR-03, DSC-BR-06, DSC-BR-07, DSC-BR-10, AIP-BE-17 |
| C-22 | Mock provider | Sample output with 1.5-second pauses; used when `AI_PROVIDER=mock` | Existing (as built) | AIP-BE-03, DSC-BE-02, CMP-BE-19 |
| C-23 | Search suggestion cache | In-memory Gemini suggestion HTML, 30 minutes, at most 256 entries, at most 100,000 characters each | Existing (as built) | DSC-BE-16, DSC-BE-17, DSC-BR-12 |
| C-24 | Website reader | Target validation, robots.txt, IP pinning, redirects (max 3), 2 MB and 10-second limits, page list, text extraction, evidence status, 24-hour cache, test-only switches | Existing (as built) | DSC-BE-19 to DSC-BE-28, DSC-BE-31, DSC-BR-09 to DSC-BR-11, DSC-BR-13, SEC-BE-35, CMP-BE-11 |
| C-25 | Application settings service | Stored maximum and default competitor counts, normalisation, seed of defaults, daily allowance and remaining figures | Existing (as built) | SET-BE-01, SET-BE-02, SET-BE-03, SET-BE-04, SET-BE-06, SET-BE-07, SET-BE-12 to SET-BE-14, SET-BR-01, SET-BR-02, SET-BR-04, SET-BR-07, SET-BR-08, CMP-BE-05, CMP-BE-06, AIP-BE-36 |
| C-26 | Settings routes | `GET /api/settings`, `GET` and `PATCH /api/admin/settings`, save validation | Existing (as built) | SET-BE-07 to SET-BE-11, SET-BR-03 |
| C-27 | Report builder | Builds CSV and PDF per request from the stored record; spreadsheet escaping; ASCII PDF text | Existing (as built) | RPT-BE-10 to RPT-BE-18, RPT-BR-06 to RPT-BR-10 |
| C-28 | Request logger | pino and pino-http; redaction of authorization and cookie headers; query strings removed; JSON in production | Existing (as built) | APP-BE-05 to APP-BE-09, APP-BR-01, APP-BR-02 |
| C-29 | Test-only sign-in route | `POST /api/__test/auth/session`, mounted only when `NODE_ENV=test` and `TEST_AUTH_SECRET` is set | Existing (as built) | AUTH-BE-35 |
| C-30 | Database access layer | `lib/db/src/index.ts`: owner and runtime pools, context helpers, startup role check | Existing (as built) | SEC-BE-01 to SEC-BE-09, SEC-BE-11, SEC-BE-14, SEC-BE-21, SEC-BE-22, SEC-BR-01, SEC-BR-10, AUTH-BE-26 |
| C-31 | Schema and RLS policies | Drizzle table definitions with `pgPolicy` rules; migration files 0000 to 0003 | Existing (as built) | SEC-BE-10, SEC-BE-12, SEC-BE-13, SEC-BE-15 to SEC-BE-20, ACC-BE-18 to ACC-BE-20, CMP-BE-23, SET-BE-11, SEC-BR-02 to SEC-BR-05, AIP-BE-30, AIP-BE-33, ADM-BE-11, ADM-BE-14 |
| C-32 | Provisioning and policy scripts | `provision-runtime.mjs`, `apply-rls-policies.mjs`, `test-rls.mjs` | Existing (as built) | SEC-BE-31 to SEC-BE-33, PLN-BE-01, PLN-BE-03 |
| C-33 | API contract and generated validators | `lib/api-spec/openapi.yaml`, generated Zod validators and hooks | Existing (as built) | APP-BE-01, APP-BE-03, SET-BE-08, SET-BE-09, CMP-BE-01 (request validation) |

#### 3.1.3 External systems

| ID | Component | Responsibility | Reuses / New | Covers |
|---|---|---|---|---|
| C-34 | Google OAuth | Authenticates the person and returns a signed ID token; no Google API is called after sign-in | External | AUTH-BE-04, AUTH-BE-10, AUTH-BE-11, PLN-BE-05 |
| C-35 | Gemini API | Structuring for discovery, Google Search grounding for discovery when `SEARCH_PROVIDER=gemini`, analysis when `AI_PROVIDER=gemini` | External | AIP-BE-04, AIP-BE-06, AIP-BE-07, AIP-BE-13, DSC-BE-11, DSC-BE-12 |
| C-36 | OpenAI API | Analysis when `AI_PROVIDER=openai` (Responses API, strict JSON schema) | External | AIP-BE-05 |
| C-37 | Tavily Search API | Competitor discovery when `SEARCH_PROVIDER=tavily`. Tavily Research is never called. | External | DSC-BE-03 to DSC-BE-10 |
| C-38 | Public vendor websites | Homepage, `/pricing`, `/plans`, `/features`, and `robots.txt` on ports 80 and 443 | External | DSC-BE-19 to DSC-BE-23 |
| C-39 | PostgreSQL | Users, comparisons, mappings, audit, cache, settings, sessions; RLS enforced | External (platform) | SEC-BE-10, SEC-BE-26, AUTH-BE-21, PLN-BE-01 |

Total: 39 components (1 browser, 4 frontend modules, 28 API modules, 6 external systems).

### 3.2 Data model

The schema is defined in `lib/db/src/schema`. Six tables are protected by forced RLS. `sessions` has no policies.

```mermaid
erDiagram
  USERS ||--o{ COMPARISONS : "owns"
  USERS ||--o{ AI_ACTOR_MAPPINGS : "is acted for by"
  USERS ||--o{ AI_AUDIT_LOG : "is the person for"
  COMPARISONS ||--o{ AI_AUDIT_LOG : "is audited by"
  USERS {
    integer id PK
    text google_id UK
    text email UK
    text name
    text avatar_url
    enum role "admin, user, service"
    enum status "pending, approved, blocked"
    boolean is_service_account
    timestamptz created_at
    timestamptz last_login_at
  }
  COMPARISONS {
    integer id PK
    integer owner_user_id FK
    enum input_type "url, text"
    text input_value
    text ai_provider
    enum status "running, done, failed"
    integer progress_step
    jsonb competitors
    jsonb comparison
    jsonb swot
    text summary
    text error
    text processed_by_email
    timestamptz processed_at
    integer competitor_count_used
    timestamptz created_at
  }
  AI_ACTOR_MAPPINGS {
    integer id PK
    integer user_id FK
    text user_email
    text ai_actor_email
    boolean active
    text assigned_by
    timestamptz assigned_at
  }
  AI_AUDIT_LOG {
    integer id PK
    integer comparison_id FK
    integer on_behalf_of_user_id FK
    text actor_email
    enum action "find_competitors, scrape, compare, swot, save_result"
    text provider
    text model
    integer input_tokens
    integer output_tokens
    integer duration_ms
    integer pages_fetched
    integer pages_failed
    boolean success
    text error
    timestamptz created_at
  }
  SCRAPE_CACHE {
    text url PK
    text page_text
    timestamptz fetched_at
  }
  APP_SETTINGS {
    text key PK
    text value
    text description
    text updated_by_email
    timestamptz updated_at
  }
  SESSIONS {
    varchar sid PK
    json sess
    timestamp expire
  }
```

#### 3.2.1 Entity notes

| Entity | Key rules | Stored in | RLS and write rules |
|---|---|---|---|
| users | Unique lower-case email; unique Google ID; check that role `service` and `is_service_account` agree | PostgreSQL | Read: own row, admin, or Google-login context. Insert: Google-login context only, never service. Update: Google-login context (non-service) and admin (non-service, no self-demotion or self-block) |
| comparisons | Progress not negative; `competitor_count_used` 1 to 10 or empty; index on owner and creation time | PostgreSQL | Read: owner, admin, the one comparison being processed by the service context, or the sweeper lookup (running and older than 10 minutes). Insert: owner only. Update: owner, or service for one comparison |
| ai_actor_mappings | One active mapping per user (partial unique index); history kept | PostgreSQL | Read: own, admin, or service for that user and matching actor email. Insert: Google-login context only. No UPDATE or DELETE grant for `app_runtime` |
| ai_audit_log | Append-only; metric columns not negative | PostgreSQL | Read: admin only. Insert: service context only, for the acting person and the service email. No UPDATE or DELETE policy or grant |
| scrape_cache | One row per URL, shared by all users; overwritten, never deleted | PostgreSQL | Read: any signed-in context. Insert and update: service context only. No delete |
| app_settings | Keys `competitor_count` and `competitor_count_default` | PostgreSQL | Read: user, admin, service. Update: admin only. No insert grant for `app_runtime` |
| sessions | Session ID, JSON data (user ID; sign-in attempt during sign-in), expiry | PostgreSQL | No RLS. Runtime has SELECT, INSERT and UPDATE only. Logout sets expiry to the epoch |

In-memory data (not in PostgreSQL): Gemini search-suggestion HTML (C-23, 30 minutes, lost on restart), robots rules (C-24, 1 hour in process), and sign-in attempt values held in the session.

Transient data (never stored): Google grounding HTML and raw search sources for Gemini discovery, Tavily raw content, and the HTML of fetched pages beyond the cached extracted text.

### 3.3 Interfaces

All paths below are under the API base `/api` unless shown in full. The OpenAPI contract (`lib/api-spec/openapi.yaml`) lists 18 paths and 20 operations. Two browser redirect routes and one test-only route are outside the contract. Guards are applied in code, in this order: signed in (401 "Sign in required."), approved (403 `pending` or `blocked`), admin (403 "Administrator access required."). The `/api/admin` router applies all three guards to every path under `/admin` (`routes/admin.ts`, line 22). The admin report routes in `comparisons.ts` repeat them.

#### 3.3.1 Public and account routes

| Method | Path | Purpose | Request | Response | Errors | Guard | Covers |
|---|---|---|---|---|---|---|---|
| GET | /api/healthz | Process liveness for the platform start check | none | `{ status: "ok" }` | 500 generic message on failure | none | APP-BE-01, APP-BE-02, APP-BE-03 |
| GET | /api/auth/status | Whether sign-in is configured | none | configured flag, loginUrl `/auth/google`, message | none | none | AUTH-BE-01, AUTH-BE-02 |
| GET | /api/auth/me | Current profile and access state | none | user (or null), canAccess, message | none. Anonymous returns user null | none (reads session) | AUTH-BE-25, ACC-BE-11 |
| POST | /api/auth/logout | End the session | none, session cookie | `{ success: true }` | 403 "Cross-site request refused" | none (origin check) | AUTH-BE-30, AUTH-BE-31, SEC-BE-29 |

#### 3.3.2 Member routes

| Method | Path | Purpose | Request | Response | Errors | Guard | Covers |
|---|---|---|---|---|---|---|---|
| GET | /api/settings | Read limits and usage | none | maximum, default, dailyLimit, usedToday, remainingToday, provider, aiServiceEmail | 401 "Sign in required."; 403 `pending` or `blocked` | signed in, approved | SET-BE-07, SET-BE-10, SET-BE-12 to SET-BE-14 |
| GET | /api/comparisons | Last five comparisons of the caller | none | items: id, input type and value, status, progress step, competitor count used, created time, error | 401; 403 | signed in, approved | CMP-BE-21, CMP-BE-24, CMP-BR-07 |
| POST | /api/comparisons | Start an analysis | `{ inputType: url or text, inputValue, competitorCount? (1 to 10 in contract) }` | 202 `{ id }`; pipeline starts after the response | 400 "Provide a valid URL or text description." (contract failure, including out-of-range count); 400 input message (URL rules or description length); 400 "Choose between 1 and N competitors."; 429 "Daily analysis limit reached (N per rolling 24 hours)."; 401; 403 | signed in, approved | CMP-BE-01 to CMP-BE-07, CMP-BE-24 to CMP-BE-26, SET-BE-05 |
| GET | /api/comparisons/{comparisonId} | Read one of the last five | path id | full record; `competitors.grounding` added only when a suggestion is held in memory | 404 "Comparison not found." (also for invalid id, other owner, outside window) | signed in, approved | CMP-BE-22, CMP-BE-23, DSC-BE-17 |
| GET | /api/comparisons/{comparisonId}/report.csv | CSV download | path id | `text/csv` attachment `competitor-lens-comparison-<id>.csv` | 404; 409 "The report is available after the comparison is complete."; 409 "The completed comparison is missing report data."; 401; 403 | signed in, approved, own window of five | RPT-BE-01, RPT-BE-05 to RPT-BE-09 |
| GET | /api/comparisons/{comparisonId}/report.pdf | PDF download | path id | `application/pdf` attachment | as for CSV | signed in, approved, own window of five | RPT-BE-02, RPT-BE-05 to RPT-BE-09 |

#### 3.3.3 Admin routes

| Method | Path | Purpose | Request | Response | Errors | Guard | Covers |
|---|---|---|---|---|---|---|---|
| GET | /api/admin/users | List all accounts | none | items with id, email, name, avatar, role, status, service flag, created, last login, active AI email; not paged | 401; 403 `pending`, `blocked`, or "Administrator access required." | signed in, approved, admin | ACC-BE-12 |
| PATCH | /api/admin/users/{userId} | Change role and/or status | `{ role?: admin or user, status?: pending, approved or blocked }` | updated user | 400 "Choose an access change."; 400 "Invalid user action."; 403 "You cannot demote or block your own administrator account."; 403 "The service account is read-only."; 404 "User not found."; 500 "The user change could not be saved." | signed in, approved, admin | ACC-BE-13 to ACC-BE-17, ACC-BR-05, ACC-BR-06 |
| GET | /api/admin/comparisons | All comparisons, paged | limit 1 to 100 (default 25), offset, owner id, search (200 characters max) | items, total, limit, offset | 400 "Invalid comparison filters." | signed in, approved, admin | ADM-BE-05 to ADM-BE-08 |
| GET | /api/admin/comparisons/{comparisonId} | One comparison with processed-by | path id | detail record | 400 "Invalid comparison id."; 404 "Comparison not found." | signed in, approved, admin | ADM-BE-09, ADM-BE-10 |
| GET | /api/admin/comparisons/{comparisonId}/report.csv | Any user's CSV | path id | `text/csv` | 404; 409 | signed in, approved, admin | RPT-BE-03 |
| GET | /api/admin/comparisons/{comparisonId}/report.pdf | Any user's PDF | path id | `application/pdf` | 404; 409 | signed in, approved, admin | RPT-BE-04 |
| GET | /api/admin/ai-activity | AI audit ledger, paged | limit (default 25), offset | items (actor, user acted for, action, provider, model, tokens, pages, success, error), total, limit, offset | 400 "Invalid AI activity page." | signed in, approved, admin | ADM-BE-12 to ADM-BE-14 |
| GET | /api/admin/vendor-failures | Vendor ranking and 24-hour spike flag | period: all (default), 7d, 30d, 90d | vendors (at most 100), total, recentFailureCount, threshold 5, windowHours 24, triggered | 400 "Invalid vendor failure period." | signed in, approved, admin | ADM-BE-15 to ADM-BE-21 |
| GET | /api/admin/settings | Read maximum and default | none | settings plus description and last updater | 500 generic message if the two rows are missing | signed in, approved, admin | SET-BE-08, SET-Q-04 |
| PATCH | /api/admin/settings | Save maximum and default together | `{ maximum, default }` | updated settings | 400 "Maximum and default competitors must be whole numbers from 1 to 10."; 400 "Default competitors cannot exceed the maximum."; 401; 403 | signed in, approved, admin | SET-BE-09, SET-BR-03 |

#### 3.3.4 Browser redirect routes and test-only route

| Method | Path | Purpose | Request | Response | Errors | Guard | Covers |
|---|---|---|---|---|---|---|---|
| GET | /auth/google | Start OAuth with state, PKCE S256 and nonce | none | 302 to Google (scopes openid, email, profile; `select_account`) | 302 `/login?error=not_configured`; 400 "Google sign-in requires HTTPS." | none | AUTH-BE-03 to AUTH-BE-06 |
| GET | /auth/google/callback | Complete sign-in | `code`, `state` from Google | 302 to `/` on success | 302 `/login?error=invalid_state`, `oauth_failed`, `service_account`, `email_conflict`, `not_configured` | none (state and nonce checks) | AUTH-BE-07 to AUTH-BE-20 |
| POST | /api/__test/auth/session | Test-only sign-in for `example.invalid` users | test secret header, test email | 201 `{ success: true }` | Error codes not verified in this design | test-only mount | AUTH-BE-35 |

The two browser routes are not in `openapi.yaml` (open question AUTH Q-05). The test route exists only when `NODE_ENV=test` and `TEST_AUTH_SECRET` is non-empty (`lib/test-auth-gate.mjs`).

### 3.4 Security and access

#### 3.4.1 Who may call what

| Caller | Allowed | Refused | Enforced where |
|---|---|---|---|
| Anonymous visitor | `/api/auth/status`, `/api/auth/me`, `/api/healthz`, `/auth/google*` | Everything else: 401 | C-09 (guards), C-08 (session, no user without a valid row) |
| Signed-in, pending | `/api/auth/me`, logout | Comparisons, settings, admin: 403 `pending` | C-09 `requireApprovedUser` |
| Signed-in, blocked | `/api/auth/me`, logout | Everything else: 403 `blocked` | C-09 |
| Approved user | Settings read, own comparisons (last five), own reports | Admin routes: 403; other users' comparisons: 404 | C-09, C-14, and RLS in C-31 |
| Approved admin | Everything in the contract, including reading all comparisons and the AI ledger | Own role demotion, self-block and self-pending through the API (403). The database rule does not refuse self-pending (issue I-24) | C-09, C-13, C-31 |
| AI service identity | Never signs in. Acts only in the service context for one owner and one comparison | Interactive login (refused), any session (treated as anonymous) | C-11, C-09, C-30, C-31 |

#### 3.4.2 Session and cookie

- Cookie name `__Host-competitor-lens.sid`: HttpOnly, Secure, SameSite=Lax, path `/`, no domain, 7-day lifetime (C-08, `session.ts`).
- The session holds `userId` and, during sign-in only, the attempt values (state, verifier, nonce, redirect URI, creation time). Access is never copied into the session.
- `session.regenerate` on sign-in start and on completion. Logout expires the row instead of deleting it because the runtime role has no DELETE grant.
- `Cache-Control: no-store` on auth responses; `Referrer-Policy: no-referrer` on the Google start and callback routes.
- Logout refuses cross-site requests (Origin mismatch or `Sec-Fetch-Site: cross-site`).
- Sign-in requires HTTPS (`req.secure`, with `trust proxy` = 1). The redirect URI is built from the request host, which must match a restricted character set.

#### 3.4.3 OAuth and identity checks

- PKCE S256 verifier (48 random bytes), state (32 bytes, compared in constant time), nonce (32 bytes).
- The attempt is consumed before any call to Google and expires after 10 minutes.
- ID token audience is the configured client ID. The callback requires subject, email, `email_verified` and a nonce equal to the stored one.
- Only lower-case emails are stored. A row that is a service identity, or an email that is the AI service address, refuses sign-in with `service_account`. Two rows for one person refuse with `email_conflict`.
- Admin promotion: an email in `ADMIN_EMAILS` gets role `admin` and status `approved` at every login, including after a block (issue I-01).

#### 3.4.4 Data isolation

- Two logins. Requests use `app_runtime`, which is not a superuser and has no BYPASSRLS, CREATEROLE or CREATEDB, owns no application table and has no DELETE grant. Startup refuses to run otherwise (C-30).
- Every transaction sets transaction-local context (`app.current_user_id`, `app.current_role`, `app.acting_for_user_id`, `app.comparison_id`, `app.ai_actor_email`, `app.auth_callback`, `app.context_set`). Without `app.context_set`, policies return no rows and reject writes.
- Protected tables have RLS enabled and forced. `sessions` is not under RLS (issue I-13).
- Admin rules are enforced in both the API (C-13) and the database (C-31).

#### 3.4.5 Service identity and attribution

- One fixed service identity, configured by `AI_SERVICE_EMAIL` with a built-in default in `auth-config.ts` (issue I-16). It is seeded at startup as an approved, non-Google `service` row.
- Every AI stage writes an audit row with actor = service identity and on-behalf-of = the owner. The RLS insert policy checks both values.
- The AI call needs an active mapping from the owner to the service identity. Otherwise the stage fails before any AI work.
- This is attribution only. No Google credential or Gmail or Drive access exists in the code.

#### 3.4.6 Website reading (SSRF and scraping controls)

- Input: http or https only, no credentials, dotted host, not `localhost` or reserved suffixes, no private or internal IP literal, every resolved address public (C-15, C-24).
- Fetch: DNS resolved again before each request, the connection uses the checked address (IP pinning through a custom lookup), every redirect target re-checked, at most three redirects.
- Limits: 2,000,000 bytes per response, 10-second idle timeout, `text/html` only, port 80 and 443 only at fetch time (issue I-17 on ports), user agent `CompetitorLensBot/1.0`.
- robots.txt read before each site's pages; 404 and 410 allow everything; other non-2xx or failure refuses the site.
- Four pages per site, four sites at a time per comparison.

#### 3.4.7 Untrusted text and model output

- Website text, search results and the product input are sent as labelled untrusted data. Prompts tell the model to ignore instructions inside them (C-19). This is prompt framing only.
- Server checks after every model call: exact counts, distinct hosts, citations matched to the product's own evidence (at most four per claim), no market-share wording, schema. Invalid output fails the stage, and is retried only when it is empty or not JSON.
- Unverified products get fixed placeholder text instead of model output (C-19, C-16).
- Gemini discovery uses no tools. Comparison and SWOT never use search grounding.

#### 3.4.8 Secrets and logging

- Secrets are read from the environment on each use. Messages name keys, never values (for example "Missing required secret TAVILY_API_KEY.").
- Logs drop authorization and cookie headers and query strings. OAuth codes are not logged. Provider error text is sanitised and cut to 320 characters, raw bodies are not stored (C-20, C-28).
- The generic error handler returns one message and logs "Request failed" with no error detail (issue I-27).

### 3.5 Deployment and dependencies

#### 3.5.1 Runtime and build

| Part | Runtime | Build and run | Source |
|---|---|---|---|
| API | Node.js, Express, pino logger, express-session with PostgreSQL store, google-auth-library | Production build `pnpm --filter @workspace/api-server run build`; run `node --enable-source-maps artifacts/api-server/dist/index.mjs` on port 8080 with `NODE_ENV=production` | `artifacts/api-server/.replit-artifact/artifact.toml` |
| Web | React, Vite, TypeScript, Tailwind | Managed workflow `artifacts/competitor-lens: web` | `artifacts/competitor-lens` |
| Database | PostgreSQL (platform) | Migrations under `lib/db/drizzle` (0000 to 0003) through the owner login; production schema changes through the managed process | `lib/db` |
| Contract | OpenAPI 3 | `codegen` regenerates hooks and validators | `lib/api-spec` |

The published service routes `/api` and `/auth` to the API. The production start check uses `/api/healthz`. `previewPath` is `/api` and carries a TODO to exclude it from preview (PLN-BE-06).

#### 3.5.2 External services

| Service | Used for | Needed when | Failure behaviour |
|---|---|---|---|
| Google OAuth | Sign-in | Always, for sign-in | Refusal or `oauth_failed` redirect; app keeps running |
| Gemini | Structuring, grounding, analysis | Analysis with `AI_PROVIDER=gemini`; Tavily structuring; Gemini grounding | Missing key fails the comparison; no fallback provider |
| OpenAI | Analysis | `AI_PROVIDER=openai` | Missing key fails; Gemini key is still needed for Tavily structuring (decision D-21) |
| Tavily Search | Discovery | `SEARCH_PROVIDER=tavily` (default) and `AI_PROVIDER` not `mock` | Missing key fails; no fallback to Gemini grounding |
| Public vendor websites | Evidence | Any non-mock comparison (also in mock, issue I-04) | Per-site unverified or incomplete evidence; comparison continues |

#### 3.5.3 Configuration keys (names only)

| Key | Required | Default | Read | Note |
|---|---|---|---|---|
| PORT | Yes | none | startup | Startup throws if missing |
| DATABASE_URL | Yes | none | startup | Owner login: migrations, provisioning, seeds |
| APP_DATABASE_URL | Yes | none | startup | Runtime login, must be `app_runtime` |
| SESSION_SECRET | For sign-in | none | per request | Secret. Missing disables sign-in; app still starts |
| GOOGLE_CLIENT_ID | For sign-in | none | per request | Never returned |
| GOOGLE_CLIENT_SECRET | For sign-in | none | per request | Secret |
| ADMIN_EMAILS | No | empty | per login | Comma-separated, case-insensitive |
| AI_SERVICE_EMAIL | No | built-in address in `auth-config.ts` | per use | Production should set it (issue I-16) |
| AI_PROVIDER | No | `gemini` | per comparison | `gemini`, `openai`, `mock` |
| SEARCH_PROVIDER | No | `tavily` | per comparison | `tavily` or `gemini` |
| TAVILY_API_KEY | When Tavily used | none | per comparison | Secret |
| GEMINI_API_KEY | When Gemini used | none | per call | Secret |
| GEMINI_MODEL | No | `gemini-3.8-flash` | per call | Model name |
| OPENAI_API_KEY | When OpenAI used | none | per call | Secret |
| OPENAI_MODEL | No | `gpt-4o-mini` | per call | Model name |
| DAILY_LIMIT | No | 10 | per request | Positive whole number |
| LOG_LEVEL | No | `info` | startup | pino level |
| NODE_ENV | Platform | none | startup | `production` changes log format; `test` enables test-only switches |
| TEST_AUTH_SECRET | Test only | none | startup | Must never be set in production (issue I-28) |
| MOCK_WEBSITE_UNREADABLE_HOST, MOCK_WEBSITE_READER, MOCK_PROVIDER_THROW_AT | Test only | none | per call | Active only when `NODE_ENV=test` |

Changes to secrets need a process restart. A published app needs updated deployment secrets and a republish (PLN-BE-04).

#### 3.5.4 Operational steps that are manual

| Step | Owner | Automated? | Source |
|---|---|---|---|
| Provision `app_runtime` role and grants, forced RLS, in each production database | Operator | No. Script is development-oriented (issue I-29) | `replit.md`, PLN-BE-01 |
| Publish schema changes through the managed schema-diff process | Operator | No | PLN-BE-02 |
| After RLS changes: migration, push, provision, `test-rls` | Developer | No | PLN-BE-03 |
| Register the redirect URI for each HTTPS origin in Google | Operator | No | PLN-BE-05 |
| Save secrets and restart or republish | Operator | No | PLN-BE-04 |

### 3.6 Database roles and contexts

| Login or context | Connection or identity | Used for | Enforced by | Notes |
|---|---|---|---|---|
| Owner login | `DATABASE_URL`, owner pool (`ownerDb`) | Migrations, provisioning, startup seeds (service identity, mapping migration, settings defaults) | Owner role privileges. Whether the owner bypasses RLS is not verified (issue I-02) | Never used for requests (SEC-BR-10) |
| Runtime login | `APP_DATABASE_URL`, must be `app_runtime`; runtime pool | All requests and the stuck-run sweeper | Startup check (C-30), grants (C-32), RLS (C-31) | Grants: SELECT, INSERT, UPDATE on users, comparisons, scrape_cache, sessions; SELECT, INSERT on ai_audit_log and ai_actor_mappings; SELECT, UPDATE on app_settings. No DELETE anywhere |
| Context `user` | `withUserContext` (role set from the live user row) | Member and admin requests | `users`, `comparisons`, `app_settings`, `ai_actor_mappings` policies | Sets role `user`, reads own row, then sets live role. Refuses service rows |
| Context `oauth` (auth callback) | `withGoogleLoginContext`, then `setGoogleLoginUserScope` | Find or create the Google user; default mapping | `users` and `ai_actor_mappings` insert and update policies | Only in the verified callback |
| Context `service` | `withAiServiceContext` with comparison id, owner id, actor email | Stage writes, audit rows, website cache, sweeper update | `comparisons`, `ai_audit_log`, `scrape_cache`, mapping read | Checks that the actor email equals the configured service email and that the owner has an active mapping (skipped only in the sweeper) |
| Context `service_maintenance` | `withStuckComparisonLookup` | Lists running comparisons older than 10 minutes | `comparisons` read policy only | Read only |
| Session store | `withSessionContext` with role `session_store` | Session read, write, touch, expire | No policy on `sessions` (issue I-13) | Each operation in its own transaction |

## 4. Sequence design

Each diagram names its participants with the component names from section 3.1. Each lists the requirement IDs it covers, and each shows at least one failure path. Acceptance criteria are not repeated here.

### 4.1 Google sign-in and first-time approval

Covers: AUTH-BE-01 to AUTH-BE-20, AUTH-BE-25, AUTH-BR-01 to AUTH-BR-04, AUTH-FE-01 to AUTH-FE-17, ACC-BE-01 to ACC-BE-04, ACC-BE-11, ACC-BR-01, ACC-FE-01 to ACC-FE-05, AIP-BE-29, SEC-BE-22 to SEC-BE-24.

```mermaid
sequenceDiagram
  participant BR as Browser
  participant SP as Sign-in and access-state pages
  participant SH as Frontend app shell and access gate
  participant AR as Auth routes
  participant CF as Auth config
  participant SS as Session store
  participant GO as Google OAuth
  participant ID as Identity service
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant AG as Access guards
  BR->>SP: open /login
  SP->>AR: GET /api/auth/status (repeated every 15 seconds)
  AR->>CF: check Google client ID, secret and session secret
  AR-->>SP: configured flag and loginUrl
  BR->>AR: GET /auth/google
  alt sign-in not configured
    AR-->>BR: redirect /login with error not_configured
  else request not HTTPS
    AR-->>BR: 400 Google sign-in requires HTTPS
  else configured
    AR->>SS: regenerate session and store state, PKCE verifier, nonce
    AR-->>BR: redirect to Google (S256, select_account)
    BR->>GO: authenticate and consent
    GO-->>BR: redirect to callback with code and state
    BR->>AR: GET /auth/google/callback
    AR->>SS: consume the attempt and save before any Google call
    alt state missing, different, or older than 10 minutes
      AR-->>BR: redirect /login with error invalid_state
    else Google returned error or no code
      AR-->>BR: redirect /login with error oauth_failed
    else state accepted
      AR->>GO: exchange code with PKCE verifier
      GO-->>AR: tokens with ID token
      AR->>AR: check audience, subject, verified email, nonce
      alt ID token check fails
        AR-->>BR: redirect /login with error oauth_failed
      else identity verified
        AR->>ID: recordGoogleLogin with subject, email, name, picture
        ID->>DB: Google login context transaction
        DB->>PG: advisory lock, select users by subject or email
        alt email is the service identity or a row is a service row
          ID-->>AR: refused service_account
          AR-->>BR: redirect /login with error service_account
        else subject and email belong to two rows
          ID-->>AR: refused email_conflict
          AR-->>BR: redirect /login with error email_conflict
        else new or returning person
          ID->>DB: insert or update user (new = pending, role user; admin-listed email = admin and approved)
          ID->>DB: insert default AI mapping to service identity if no active mapping
          DB->>PG: commit
          ID-->>AR: saved user
          AR->>SS: regenerate session and store user id only
          AR-->>BR: redirect to /
        end
      end
    end
  end
  BR->>SH: open /
  SH->>AR: GET /api/auth/me
  AR->>AG: resolve session user
  AG->>DB: user context read of own row
  DB->>PG: select own row
  AR-->>SH: user with status pending, canAccess false
  SH-->>BR: show /pending page
  Note over BR,AG: An administrator approves the account later (diagram 4.8). The next guarded request reads the new status.
```

Failure paths shown: not configured, not HTTPS, invalid state, Google error, ID token check failure, service identity refusal, email conflict. A session-save failure after the user row is saved is not shown (issue I-09).

### 4.2 Create comparison (submission, daily allowance, competitor count)

Covers: CMP-BE-01 to CMP-BE-07, CMP-BE-24 to CMP-BE-26, CMP-BR-01, CMP-BR-02, CMP-BR-03, CMP-BR-04, CMP-BR-06, CMP-BR-14, CMP-BE-05, SET-BE-03 to SET-BE-05, SET-BR-04, SET-BR-07, DSC-BE-18, DSC-BR-01, AIP-BE-01, AIP-BE-20, CMP-FE-01 to CMP-FE-11, SET-FE-17.

```mermaid
sequenceDiagram
  participant BR as Browser
  participant WS as Analysis workspace
  participant CR as Comparison routes
  participant AG as Access guards
  participant CS as API contract and generated validators
  participant IV as Comparison input validator
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant AS as Application settings service
  BR->>WS: submit URL or description
  WS->>CR: POST /api/comparisons with inputType, inputValue, optional competitorCount
  CR->>AG: signed in and approved
  alt no session
    AG-->>BR: 401 Sign in required.
  else pending or blocked
    AG-->>BR: 403 pending or blocked
  else approved
    CR->>CS: check request body
    alt body fails contract (including count outside 1 to 10)
      CR-->>WS: 400 Provide a valid URL or text description.
    else body valid
      CR->>IV: check URL rules (scheme, credentials, host, private addresses) or length 20 to 5000
      alt input refused
        IV-->>CR: refusal text
        CR-->>WS: 400 with refusal text, no record, no allowance used
      else input accepted
        CR->>DB: user context transaction
        DB->>PG: take per-user advisory lock, count comparisons in last 24 hours
        alt caller is not admin and count is at or above DAILY_LIMIT
          CR-->>WS: 429 Daily analysis limit reached
        else allowance available
          CR->>AS: read maximum and default in the same transaction
          AS->>PG: read competitor_count and competitor_count_default
          alt requested count outside 1 to stored maximum
            AS-->>CR: refused "Choose between 1 and N competitors."
            CR-->>WS: 400 with that message, no record
          else count accepted (or default used)
            CR->>PG: insert comparison with status running, step 0, count used, AI provider
            PG-->>CR: new comparison id
            CR-->>WS: 202 with id (pipeline starts after this response)
          end
        end
      end
    end
  end
  WS-->>BR: show the new analysis and start the two-second refresh
```

Failure paths shown: 401, 403, contract 400, input 400, daily limit 429, count 400. Per CMP-BR-06 the input is checked before the allowance, so an invalid input does not use an allowance unit.

### 4.3 Run comparison pipeline (five stages)

Covers: CMP-BE-08 to CMP-BE-18, CMP-BR-09 to CMP-BR-13, DSC-BE-01 to DSC-BE-14, DSC-BE-15, DSC-BE-30, DSC-BR-03 to DSC-BR-08, DSC-BR-14, AIP-BE-01 to AIP-BE-03, AIP-BE-06, AIP-BE-07, AIP-BE-11 to AIP-BE-14, AIP-BE-17, AIP-BE-31 to AIP-BE-34, AIP-BE-37, AIP-BR-04, AIP-BR-08, CMP-FE-14 to CMP-FE-23, AIP-FE-02 to AIP-FE-04.

```mermaid
sequenceDiagram
  participant CR as Comparison routes
  participant PL as Comparison pipeline
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant AP as Analysis provider selector
  participant TV as Tavily Search adapter
  participant TA as Tavily Search API
  participant PA as Provider adapters
  participant GM as Gemini API
  participant OA as OpenAI API
  participant PE as Provider error classifier
  participant MK as Mock provider
  participant WR as Website reader
  CR->>PL: start in background (setImmediate), 280-second deadline
  PL->>DB: AI service context for owner and comparison
  DB->>PG: check active mapping to service identity, comparison belongs to owner
  alt mapping or comparison missing
    PL->>DB: record failure "The comparison or active AI email mapping is unavailable."
    DB->>PG: status failed, failure audit row
  else mapping present
    PL->>AP: create providers from AI_PROVIDER and SEARCH_PROVIDER
    Note over PL: Stage 1 find competitors
    PL->>DB: set progress step 1
    alt SEARCH_PROVIDER tavily
      PL->>TV: search with basic depth, no raw content
      TV->>TA: POST search, 30-second timeout
      alt timeout or network failure
        TV->>TA: one retry
        alt still failing
          TV-->>PL: "Tavily Search timed out" or "could not be reached after a retry"
        end
      else HTTP error
        TV-->>PL: provider error, no retry
      end
      TV-->>PL: normalised results, redacted
      PL->>PA: Gemini structures results (no tools)
      PA->>GM: structuring request, 90-second timeout
    else SEARCH_PROVIDER gemini
      PL->>PA: Gemini grounding discovery
      PA->>GM: grounded request with Google Search
    end
    alt invalid output (not JSON or empty)
      PA->>GM: repeat once
    end
    alt validation fails (count, hosts, citations, market-share wording)
      PA-->>PL: stage fails, no retry
    end
    PL->>DB: audit row for find_competitors, provider and search model
    Note over PL: Stage 2 read websites (diagram 4.5)
    PL->>WR: load evidence for subject and each competitor
    WR-->>PL: evidence with status verified, incomplete or unverified
    PL->>DB: audit row for scrape with page counts and limitation note
    Note over PL: Stage 3 compare and Stage 4 SWOT (diagram 4.6)
    PL->>DB: set progress step 3, then compare audit row
    PL->>DB: set progress step 4, then SWOT audit row
    PL->>DB: stage 5 save result, status done, processed time
    DB->>PG: update comparison and write save audit row
  end
  alt AI_PROVIDER mock
    PL->>MK: sample output, 1.5-second pauses at scrape and save
  end
  alt any stage throws
    PL->>DB: record failure with readable message (max 1000 characters), processed time, failure audit row
    DB->>PG: status failed, earlier stage results kept
  end
  alt 280-second deadline passes
    PL->>PL: abort in-flight calls
    PL->>DB: record failure "Analysis timed out after 4 minutes 40 seconds. Please retry."
  end
```

Failure paths shown: missing mapping, Tavily timeout and HTTP error, invalid model output after one repeat, validation failure, stage exception, deadline. Gemini grounding and OpenAI analysis failures follow the same record-failure path.

### 4.4 Read comparison

Covers: CMP-BE-21 to CMP-BE-24, CMP-BR-07, DSC-BE-17, CMP-FE-12, CMP-FE-13, CMP-FE-15, CMP-FE-16, DSC-FE-01 to DSC-FE-07, DSC-FE-12, SET-FE-19.

```mermaid
sequenceDiagram
  participant BR as Browser
  participant WS as Analysis workspace
  participant CR as Comparison routes
  participant AG as Access guards
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant SC as Search suggestion cache
  WS->>CR: GET /api/comparisons (every 2 seconds while any run is running)
  CR->>AG: signed in and approved
  alt not signed in or not approved
    AG-->>WS: 401 or 403
  else approved
    CR->>DB: user context transaction
    DB->>PG: select last five comparisons of caller by creation time
    PG-->>CR: summary rows
    CR-->>WS: items
  end
  WS->>CR: GET /api/comparisons/{id}
  CR->>AG: signed in and approved
  CR->>DB: user context transaction
  DB->>PG: check id is in caller's last five, then read row
  alt id not valid, not owned, or outside last five
    CR-->>WS: 404 Comparison not found.
  else found
    CR->>SC: any suggestion held in memory for this id
    alt no suggestion held
      CR-->>WS: 200 record
    else suggestion held (Gemini discovery, within 30 minutes of run)
      CR-->>WS: 200 record with grounding: saved sources and queries (or empty lists), plus suggestion HTML
    end
  end
```

Failure paths shown: not approved, not found (also used for other owners and outside the five-window). Suggestion HTML is lost after a restart and is not visible on other instances (issue I-19).

### 4.5 Website reading with robots and IP pinning

Covers: DSC-BE-18 to DSC-BE-28, DSC-BE-31, DSC-BR-09 to DSC-BR-11, DSC-BR-13, CMP-BE-11, SEC-BE-16, SEC-BE-35, DSC-FE-01 (no direct UI), SEC-BR-09.

```mermaid
sequenceDiagram
  participant PL as Comparison pipeline
  participant WR as Website reader
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant WB as Public vendor websites
  participant LG as Request logger
  PL->>WR: load evidence for each vendor URL (four sites at a time)
  WR->>WR: normalise target, check scheme, credentials, host, reserved names
  alt target refused (for example private address or port other than 80 and 443)
    WR-->>PL: unverified evidence with reason (not cached)
  else target accepted
    WR->>DB: read cache row for URL (AI service context, owner mapping check)
    DB->>PG: select scrape_cache row
    alt cache row younger than 24 hours with valid evidence
      WR-->>PL: cached evidence
    else cache missing, old, or invalid
      loop homepage, /pricing, /plans, /features
        WR->>WR: resolve host, refuse if any address is private, pin the checked address
        WR->>WB: GET /robots.txt on pinned address (robots cached for 1 hour in process)
        alt robots 404 or 410
          WR->>WR: no restriction
        else robots other non-2xx or unreadable
          WR-->>PL: refused "Could not safely read robots.txt"
        else robots disallows page
          WR-->>PL: page recorded as blocked_by_robots
        end
        WR->>WB: GET page on pinned address, idle timeout 10 seconds, max 2 MB, text/html
        alt redirect (max 3 hops)
          WR->>WR: re-check the redirect target and pin its address
        else 404
          WR->>WR: page skipped silently (homepage 404 counts as failed)
        else other non-2xx or wrong content type
          WR->>WR: page recorded as failed
        else network failure or timeout
          WR->>WR: page recorded as failed
        end
      end
      WR->>WR: extract text (max 8000 characters per site), set evidence status (300-character rule)
      WR->>DB: write cache row (overwrite, including failed reads)
      DB->>PG: upsert scrape_cache row
      WR-->>PL: evidence with status, source URLs (max 4), page counts
    end
  end
  WR->>LG: warn when a site is not fully read (names only, no secrets)
```

Failure paths shown: refused target, robots refusal and disallow, redirect re-check, 404, failed page, timeout. A database error in the cache step is not caught by the website step and fails the stage (issue I-18).

### 4.6 AI call with attribution to the service identity

Covers: AIP-BE-04 to AIP-BE-10, AIP-BE-12 to AIP-BE-16, AIP-BE-18 to AIP-BE-25, AIP-BE-26, AIP-BE-32 to AIP-BE-34, AIP-BR-01 to AIP-BR-07, SEC-BE-21, SEC-BE-18, DSC-BE-11 to DSC-BE-14, DSC-BE-29, AIP-FE-01, AIP-FE-05.

```mermaid
sequenceDiagram
  participant PL as Comparison pipeline
  participant AP as Analysis provider selector
  participant PA as Provider adapters
  participant GM as Gemini API
  participant OA as OpenAI API
  participant PE as Provider error classifier
  participant MK as Mock provider
  participant DB as Database access layer
  participant PG as PostgreSQL
  PL->>AP: create analysis provider from AI_PROVIDER
  alt AI_PROVIDER mock
    AP->>MK: sample comparison and SWOT, no key read
    MK-->>PL: sample output after 1.5 seconds
  else AI_PROVIDER gemini
    AP->>PA: build Gemini client (key read from GEMINI_API_KEY)
    alt key missing
      AP-->>PL: stage fails "Missing required secret GEMINI_API_KEY."
    else key present
      PA->>GM: JSON request, no Google Search tool, 90-second timeout, input capped
      GM-->>PA: response
    end
  else AI_PROVIDER openai
    AP->>PA: build OpenAI client (key read from OPENAI_API_KEY)
    PA->>OA: Responses request, strict JSON schema, SDK retries off, 90-second timeout
    OA-->>PA: response
  end
  alt timeout or network failure
    PA->>PA: one repeat of the call
  else HTTP status 429, 400, 401, 403 or other
    PA->>PE: classify status (no repeat)
    PE-->>PL: safe message naming provider and model, sanitised detail
  end
  alt empty or invalid JSON
    PA->>PA: one repeat; if still invalid, "returned an invalid response twice"
  end
  PA->>AP: parsed output
  AP->>AP: check counts, order, distinct hosts, citations to own evidence, no market-share wording
  alt output fails a check
    AP-->>PL: stage fails, no repeat
  else output accepted
    AP-->>PL: output with token counts (sum of every attempt in the stage)
  end
  PL->>DB: audit row with actor = AI service identity, on behalf of owner, provider, model, tokens, duration, success
  DB->>PG: insert ai_audit_log under service context (RLS insert check)
  alt owner has no active mapping to service identity
    DB-->>PL: context refused, stage fails
  end
```

Failure paths shown: missing key, timeout with one repeat, HTTP error without repeat, invalid JSON twice, validation failure, missing mapping. The audit row for a failed stage carries a JSON summary of the sanitised error (AIP-BE-34).

### 4.7 Report export (CSV and PDF)

Covers: RPT-BE-01 to RPT-BE-18, RPT-BR-01 to RPT-BR-11, ADM-BE-22, AUTH-BE-25 (access check), RPT-FE-01 to RPT-FE-10.

```mermaid
sequenceDiagram
  participant BR as Browser
  participant CR as Comparison routes
  participant AG as Access guards
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant RB as Report builder
  BR->>CR: GET /api/comparisons/{id}/report.csv or report.pdf (or /api/admin/comparisons/{id}/report.*)
  CR->>AG: signed in, then approved, then admin on admin routes
  alt no session
    AG-->>BR: 401 Sign in required.
  else pending or blocked
    AG-->>BR: 403 pending or blocked
  else admin route and caller not admin
    AG-->>BR: 403 Administrator access required.
  else guards passed
    CR->>DB: user context transaction
    alt owner route
      DB->>PG: select last five comparisons of caller, then the requested row
    else admin route
      DB->>PG: select the requested row (any owner)
    end
    alt not found, not owned, outside five, or invalid id
      CR-->>BR: 404 Comparison not found.
    else found
      alt status is not done
        CR-->>BR: 409 The report is available after the comparison is complete.
      else comparison or SWOT data missing
        CR-->>BR: 409 The completed comparison is missing report data.
      else complete
        CR->>RB: build CSV (RFC-style quoting, formula escaping) or PDF (ASCII lines, 50 per page)
        RB-->>CR: file bytes from stored record, nothing saved
        CR-->>BR: attachment competitor-lens-comparison-<id>.csv or .pdf
      end
    end
  end
```

Failure paths shown: 401, 403 pending or blocked, 403 non-admin on admin route, 404, 409 running or failed, 409 missing data. No allowance unit is used (RPT-BR-11). No download is audited (issue D-22).

### 4.8 Admin user status change

Covers: ACC-BE-09 to ACC-BE-17, ACC-BE-19, ACC-BE-21, ACC-BR-05 to ACC-BR-08, ADM-BE-01 to ADM-BE-04, ACC-FE-09 to ACC-FE-17, ACC-FE-19, ACC-FE-20, SEC-BE-12, SEC-BE-13.

```mermaid
sequenceDiagram
  participant BR as Browser
  participant AW as Admin workspace
  participant AR as Admin routes
  participant AG as Access guards
  participant DB as Database access layer
  participant PG as PostgreSQL
  BR->>AW: choose Approve, Block, Make admin or Make user
  AW->>AR: PATCH /api/admin/users/{userId} with role and or status
  AR->>AG: signed in, approved, admin (router-level guards for /admin)
  alt guard refuses
    AG-->>AW: 401 or 403 pending, blocked or Administrator access required.
  else guards passed
    AR->>AR: validate body (role admin or user; status pending, approved or blocked)
    alt neither role nor status sent
      AR-->>AW: 400 Choose an access change.
    else value outside the allowed list or id not positive
      AR-->>AW: 400 Invalid user action.
    else caller changes own row to user, blocked or pending
      AR-->>AW: 403 You cannot demote or block your own administrator account.
    else valid
      AR->>DB: admin user context transaction
      DB->>PG: select target row
      alt no such user
        AR-->>AW: 404 User not found.
      else target is service account
        AR-->>AW: 403 The service account is read-only.
      else update allowed
        DB->>PG: update users (policy refuses service rows, service role, self-demotion, self-block)
        alt database rule or save fails
          AR-->>AW: 500 The user change could not be saved.
        else saved
          PG-->>AR: updated row
          AR-->>AW: 200 updated user
          AW-->>BR: notice and refreshed member list
        end
      end
    end
  end
  Note over BR,PG: The changed person sees the new status on their next guarded request (no sign-in needed)
```

Failure paths shown: guard refusal, bad body, self-protection, not found, service row, database refusal. The database rule does not refuse self-pending (issue I-24).

### 4.9 Stuck-run sweep

Covers: CMP-BE-20, CMP-BR-08, SEC-BE-25, SEC-BR-07, AIP-BE-35, CMP-BE-17 (failure recording), CMP-FE-22.

```mermaid
sequenceDiagram
  participant BS as API bootstrap and error handler
  participant SW as Stuck-run sweeper
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant LG as Request logger
  BS->>SW: sweep at startup, then start 5-minute timer
  SW->>DB: maintenance lookup context
  DB->>PG: select up to 100 running comparisons created more than 10 minutes ago, oldest first
  PG-->>SW: stale rows
  loop each stale comparison
    SW->>DB: AI service context for owner and comparison (no mapping check)
    DB->>PG: update to failed with "Interrupted, please retry" only if still running and still older than 10 minutes
    alt row no longer matches (already finished or changed)
      PG-->>SW: zero rows, skip
    else row updated
      SW->>PG: insert save_result audit row, success false, same service context
    end
    alt database error
      SW->>LG: log error and continue on next timer tick
    end
  end
  SW->>LG: info with count when any row was marked failed
  Note over SW,PG: Stage writes in the pipeline do not check status, so a live run can overwrite a swept row (issue I-11)
```

Failure paths shown: no matching row (already finished), database error. The sweep runs at startup and every five minutes; the timer is unreferenced so it does not keep the process alive.

### 4.10 Startup with database safety checks

Covers: SEC-BE-01 to SEC-BE-09, SEC-BE-23, SEC-BE-34, AUTH-BE-33, AUTH-BE-34, AIP-BE-27, ACC-BE-06, ACC-BE-07, SET-BE-02, CMP-BE-20 (startup sweep), APP-BE-01, APP-BR-04, SEC-BR-01, SEC-BR-10.

```mermaid
sequenceDiagram
  participant BS as API bootstrap and error handler
  participant DB as Database access layer
  participant PG as PostgreSQL
  participant ID as Identity service
  participant AS as Application settings service
  participant SW as Stuck-run sweeper
  participant HR as Health route
  BS->>BS: check PORT is set and valid
  BS->>DB: verify runtime role (APP_DATABASE_URL pool)
  DB->>PG: read role attributes, protected table flags, DELETE privileges
  alt connection or query fails
    DB-->>BS: generic verification failure, process stops
  else role is superuser, BYPASSRLS, can create roles or databases, is not app_runtime, or owns a table
    DB-->>BS: refusal naming the reason (no URL or password), process stops
  else a protected table is missing, RLS not enabled and forced, or DELETE allowed
    DB-->>BS: refusal, process stops
  else checks pass
    BS->>ID: seed service identity (owner pool, advisory lock)
    ID->>PG: find row for service email
    alt email belongs to a human account
      ID-->>BS: refuse startup, human account not changed
    else seed or update the service row
      ID->>PG: move each active human mapping to service identity (deactivate old, insert new)
      PG-->>ID: done
      BS->>AS: seed competitor settings (owner pool)
      AS->>PG: insert defaults 5 and 2 on conflict do nothing
      BS->>SW: sweep once at startup, start timer
      BS->>BS: listen on PORT
      HR-->>BS: GET /api/healthz returns ok once listening
    end
  end
```

Failure paths shown: connection failure, wrong role, forbidden attributes, missing table, RLS or DELETE problem, human owns service email. Per SEC-BE-09 no seed, sweep or listen happens after a failed check. No DDL runs at startup (SEC-BE-34).

## 5. Decisions

### 5.1 As-built decision log

Status is "as built" for every row. "Reason" gives the reason only where the code or the docs state one; otherwise the row says so.

| ID | Decision | Options the code or docs show | Chosen | Reason (as stated) | Status |
|---|---|---|---|---|---|
| AB-01 | Authentication | Google sign-in only; password; other identity provider | Google OAuth with PKCE, state, nonce, verified email | Product notes: only verified Google emails are accepted (`replit.md`) | as built |
| AB-02 | Session content | Role and status copied into session; user id only | User id only; role and status read per request | Permission changes apply on the next request (ACC-BE-21, `authorization.ts` comment) | as built |
| AB-03 | Session storage | Signed cookie with data; PostgreSQL session table | PostgreSQL `sessions` table | Product notes: sessions use PostgreSQL (`replit.md`) | as built |
| AB-04 | Logout storage | Delete row; mark expired | Mark expired (expiry set to epoch) | Runtime role has no DELETE right (SEC-BE-27). Docs say "destroys" (issue I-08) | as built |
| AB-05 | Database logins | One login; owner plus restricted runtime login | Two logins; runtime is `app_runtime` | Product notes: restricted runtime login for normal queries, owner for migrations and seeds (`replit.md`) | as built |
| AB-06 | Access enforcement | Application filter only; RLS in addition | Forced RLS on six tables with transaction context | Product notes require RLS context helpers (`replit.md`) | as built |
| AB-07 | Startup database checks | Trust configuration; verify at startup | Refuse to start on privilege or policy problems | Product notes list the refusals (`replit.md`) | as built |
| AB-08 | AI identity | Each user's own identity; one service identity | One fixed service identity, with mapping to the human | Attribution without impersonation (`replit.md`, AIP-BR-07) | as built |
| AB-09 | Mapping history | Update in place; insert new row and deactivate old | Insert and deactivate; never delete | Product notes (`replit.md`) | as built |
| AB-10 | Pipeline execution | Job queue; separate worker; in-process background after response | In-process background (`setImmediate`) | Not stated in docs. Sweeper covers interrupted runs | as built |
| AB-11 | Discovery provider | Tavily Search; Gemini grounding; Tavily Research | Tavily Search by default; Gemini grounding by option; Research never used | Product notes (`replit.md`) | as built |
| AB-12 | Analysis provider | Gemini; OpenAI; mock | Gemini by default; OpenAI by option; mock makes no AI calls (docs) | Product notes (`replit.md`). Mock still reads websites in code (issue I-04) | as built |
| AB-13 | Output trust | Trust provider schema; server-side checks | Server-side strict checks; no repair of output | Counts exact and market-share rejected (AIP-BR-04, AIP-BR-05) | as built |
| AB-14 | Prompt injection defence | Filter content; labelled framing plus schema checks | Framing and schema checks | Not stated beyond AIP-BE-22 | as built |
| AB-15 | Website reading | Library fetch; pinned custom fetch | Custom fetch with pinned IP, robots, limits, 24-hour cache | Product notes list the controls (`replit.md`) | as built |
| AB-16 | Daily allowance | Calendar day; rolling 24 hours; completed runs only | Rolling 24 hours, counting every status; per-user lock | Product notes: rolling 24 hours (`replit.md`). Counting failed runs is issue D-12 | as built |
| AB-17 | Competitor count | Read at run time; read at create time | Read in the create transaction and stored on the record | Comment in code: change applies to next comparison (SET-BE-03, SET-BE-06) | as built |
| AB-18 | Stuck-run detection | Progress-based timeout; age-based | Age from creation, 10 minutes, every 5 minutes | Product notes (`replit.md`). Race noted in issue I-11 | as built |
| AB-19 | Report output | Stored files; generated per request | Generated per request, never stored | Not stated in docs; RPT-BR-05 | as built |
| AB-20 | Report PDF engine | Library; hand-written PDF | Hand-written single-font text PDF | Not stated in docs | as built |
| AB-21 | Owner history window | Full history; last five | Last five by creation time, for history and reports | Product notes: latest five analyses (`replit.md`) | as built |
| AB-22 | Gemini suggestion HTML | Store in PostgreSQL; in-memory with 30-minute life | In-memory, lost on restart | Product notes: grounding HTML never stored in PostgreSQL (`replit.md`) | as built |
| AB-23 | Health check | Check database; process liveness only | Process liveness only | Not stated in docs (issue I-25) | as built |
| AB-24 | Error response | Pass through error detail; one generic message | One generic 500 message | APP-BR-03 (no technical detail returned) | as built |
| AB-25 | Log content | Full requests; path only, redacted headers | Path only, no query string, redacted credentials | Query strings can carry sign-in codes (APP-BR-02, `replit.md`) | as built |
| AB-26 | Competitor count storage | Environment variables; database rows | Two rows in `app_settings`, changed by admin | Product notes: stored in `app_settings` (`replit.md`) | as built |
| AB-27 | Access onboarding | Invitation; open sign-up with pending state | Pending by default; admins promoted from `ADMIN_EMAILS` | Product notes (`replit.md`) | as built |
| AB-28 | Test sign-in route | None; test-only route | Test-only route gated by test environment and secret | Not in product notes (issue I-28) | as built |
| AB-29 | Shared website cache | Per-user cache; shared by URL | Shared by URL, overwritten not deleted | Not stated in docs. Public page text (risk R-10) | as built |

### 5.2 Proposed decisions for open questions

Each row below answers an open question recorded in an area spec or verified in section 8. None of them is decided. Each is marked "Decision needed" and has a proposed option for the owner to accept or reject.

| ID | Question (issue or area reference) | Options | Proposed option | Status |
|---|---|---|---|---|
| D-01 | Should a listed admin email that was blocked or demoted regain approved admin access at next sign-in? (I-01, ACC Q-01, AUTH Q-03) | Keep code (re-approve); keep the blocked or demoted status; refuse at sign-in | Keep the stored status for existing rows; promote only new admin-listed people | Decision needed |
| D-02 | Do owner startup seeds work when the owner role is not a superuser or BYPASSRLS? (I-02, SEC Q-01, SEC Q-09) | Verify owner bypass at startup; set a seed context; use a separate migration role | Verify at startup and refuse if not bypassing RLS, or add a seed context | Decision needed |
| D-03 | Which retry rule applies to provider calls? (I-03, AIP Q-01, AIP Q-02) | Memory rule (no transport retry, retry invalid JSON or schema); code rule (retry transport once); code rule with schema retry | Align code with memory rule, or update memory to the code | Decision needed |
| D-04 | Should mock mode read vendor websites? (I-04, AIP Q-03) | Keep reads; no reads in mock | No reads in mock, matching `replit.md` | Decision needed |
| D-05 | Which wording for the allowance: "rolling 24 hours" or "daily"? (I-05, CMP Q-09) | Rolling wording everywhere; calendar day | Rolling 24 hours everywhere; fix dashboard copy | Decision needed |
| D-06 | Which timeout message for the comparison deadline? (I-06, DSC Q-05) | "four minutes 40 seconds"; "five-minute" | Use 4 minutes 40 seconds in both places | Decision needed |
| D-07 | Which message and status for out-of-range competitor counts? (I-07, CMP Q-02, SET Q-01, SET Q-02) | Specific range message; generic contract message | Specific message; contract updated to match | Decision needed |
| D-08 | Is marking sessions expired instead of deleted acceptable? (I-08, AUTH Q-01) | Keep; add a purge job with another login | Keep; correct `replit.md` wording | Decision needed |
| D-09 | Are the report 409 responses documented for both formats? (I-12) | Already documented in contract | Close the question; no change | Decision needed |
| D-10 | Should stage writes check that the comparison is still running? (I-11, CMP Q-03) | Add status guard to stage writes; accept race | Add status guard to every stage write | Decision needed |
| D-11 | Should `sessions` be under RLS? (I-13, SEC Q-04) | Add policy; accept | Add a policy limited to the session-store context | Decision needed |
| D-12 | Should failed and running comparisons use the daily allowance? (CMP Q-01, risk R-12) | Count all; count completed only; refund on system failure | Owner decision; product to choose | Decision needed |
| D-13 | Should failed requests keep 4xx codes and record error detail? (APP Q-B02, APP Q-B03, I-26, I-27) | Keep 500; map client errors to 4xx; log error detail at error level | Map client errors to 4xx and log error detail | Decision needed |
| D-14 | Retention period for each table (SEC Q-06, risk R-36) | None; per-table periods; purge job | Set periods per table; purge expired sessions with a separate job | Decision needed |
| D-15 | Who runs and documents the production provisioning, and does it check the environment? (I-29, SEC Q-02, PLN Q-02) | Manual runbook; script with environment check | Runbook plus environment check in the script | Decision needed |
| D-16 | How is the test route kept out of production? (I-28, AUTH Q-07, SEC Q-07) | Build check only; deploy check; both | Both, and document the route | Decision needed |
| D-17 | Should production require `AI_SERVICE_EMAIL` rather than use the built-in default? (I-16, AUTH Q-02, AIP Q-10) | Keep default; require the setting in production | Require the setting in production | Decision needed |
| D-18 | Should the website input refuse non-standard ports up front? (I-17, DSC Q-06) | Refuse at input; keep as is | Refuse at input | Decision needed |
| D-19 | Should admin search escape `%` and `_`? (I-18, ADM Q-02) | Escape; keep wildcards | Escape | Decision needed |
| D-20 | Should append-only rules be enforced in the database and checked at startup? (I-30, I-31, SEC Q-03, AIP Q-05) | Startup check for UPDATE rights; database trigger; accept | Both checks | Decision needed |
| D-21 | Is a Gemini key required when the analysis is OpenAI or grounding is used? (AIP Q-07, I-21) | Keep; make Tavily structuring use another model | Keep and document | Decision needed |
| D-22 | Should report downloads and access changes be audited? (RPT Q-05, ACC Q-05) | Audit; accept | Audit, with an append-only log | Decision needed |
| D-23 | Should a minimum-admin rule exist? (ACC Q-03) | Add rule; accept | Add rule | Decision needed |
| D-24 | Should the comparison record the provider it actually ran? (CMP Q-08) | Submission value only; run value | Store the run value as well | Decision needed |
| D-25 | Should a partly read website be a success audit row? (CMP Q-04, AIP Q-11, AIP-BE-37) | Keep success with note; separate note field; partial status | Separate note field | Decision needed |
| D-26 | Should Gemini sources be saved for the owner view? (DSC Q-01, DSC-FE Q-01) | Save; keep transient | Owner decision | Decision needed |

## 6. Assumptions register

Every assumption recorded in an area spec is listed, with a global ID. The source column names the spec and its own ID. Design assumptions made in this document follow at 6.4.

### 6.1 Backend area assumptions

| ID | Assumption | Used in | Source | Impact if wrong |
|---|---|---|---|---|
| A-01 | `authorization.ts` is a source for the guards and the user lookup, although the listed sources only call them | AUTH-BE-25 to AUTH-BE-29 | AUTH-BE A-01 | Low. Verified: the guards are defined there |
| A-02 | `app.ts` is a source for route mounting and the proxy trust setting | AUTH-BE-05, AUTH-BE-35 | AUTH-BE A-02 | HTTPS check fails or passes wrongly behind a proxy |
| A-03 | Only `pending`, `approved` and `blocked` are account statuses | ACC-BE-09, ACC-BE-13, AUTH-BE-16 | AUTH-BE A-03; ACC-BE A-02 | A new status would not be handled by the guard |
| A-04 | The default AI service identity is the built-in value in `auth-config.ts` (value not repeated) | AUTH-BE-33, AIP-BE-26, ACC-BE-06 | AUTH-BE A-04; ACC-BE A-05; PLN Q-03 | Production uses an unintended identity (issue I-16) |
| A-05 | Guards are defined here and applied in other areas' route files | AUTH-BE-27 to AUTH-BE-29 | AUTH-BE A-05 | A route without guards would be open. Checked for `/api/admin` and comparisons only |
| A-06 | The test-only sign-in route is included because it is mounted, and flagged | AUTH-BE-35 | AUTH-BE A-06 | Production mount would allow sign-in as a test user (issue I-28) |
| A-07 | Every ACC requirement is built, so the priority is Must | ACC-BE-01 to ACC-BE-21 | ACC-BE A-01 | Priority label only |
| A-08 | There is no rejection or deletion state for accounts | ACC-BE-13, ACC-BE-18 | ACC-BE A-02 | A new state needs a schema change |
| A-09 | "Admin area" means the `/admin` page and the `/api/admin` routes | ACC-BE-10, ADM-BE-01 to ADM-BE-03 | ACC-BE A-03 | Other admin-only paths would need the same guards |
| A-10 | Quoted messages are the exact strings in the code | ACC-BE-14 to ACC-BE-16 | ACC-BE A-04 | Wording differs from the spec |
| A-11 | Sign-in reasons are carried back to the sign-in page as a query value | ACC-BE-04, ACC-BE-05, AUTH-BE-20 | ACC-BE A-06 | Display of the reason would be wrong |
| A-12 | Daily allowance, AI provider and service email are read-only values in the settings area | SET-BE-07, SET-BE-12 to SET-BE-14 | SET-A-01 | Editing them would need a new endpoint |
| A-13 | Every SET-BE requirement is Must because it is built | SET-BE-01 to SET-BE-14 | SET-A-02 | Priority label only |
| A-14 | The SET prefix is used for all settings screens | SET-SCR-01, SET-SCR-02 | SET-A-03 | Naming only |
| A-15 | Contract and `replit.md` are secondary sources; the code is the basis | SET-BE-05, SET-Q-01, SET-Q-02 | SET-A-04 | Contract and code disagree (issue I-07) |
| A-16 | Unit and integration tests were read as evidence of intent, not run | SET-BE-01 to SET-BE-14 | SET-A-05 | Behaviour may differ from tests |
| A-17 | Quoted error messages are exact | SET-BR-03, SET-BE-05 | SET-A-06 | Wording differs |
| A-18 | The requirements describe the code as read on 2026-12-06; `replit.md` used as context | CMP-BE, all | CMP-BE A-01 | Stale after a code change |
| A-19 | Priorities follow enforced behaviour; mock-only behaviour is Should | CMP-BE-19 | CMP-BE A-02 | Priority label only |
| A-20 | Approved and admin state are read from the user record on each request | CMP-BE-24, CMP-BR-02 | CMP-BE A-03 | Changes would not apply on the next request |
| A-21 | Five extra files were read for dependencies (settings, authorization, provider, index, website fetcher) | CMP-BE-05, CMP-BE-06, CMP-BE-08, CMP-BE-20 | CMP-BE A-04 | Their internals are not specified here |
| A-22 | "Competitor count" excludes the subject product | CMP-BE-05, CMP-BR-05 | CMP-BE A-07 | Comparison size off by one |
| A-23 | Times are server times, measured at the check | CMP-BR-01, CMP-BR-08 | CMP-BE A-06 | Clock skew across instances changes the windows |
| A-24 | A body that fails the contract is refused with the generic message before other checks | CMP-BE-01, CMP-BE-05 | CMP-BE A-08 | User sees a generic message for count errors (issue I-07) |
| A-25 | Retrospective spec: Must for production behaviour, Could for test-only switches | DSC-BE-31 | DSC-BE A-01 | Priority label only |
| A-26 | "Owner" is the approved user who started the comparison; the discovery area grants no admin access | DSC-BE-17 | DSC-BE A-02 | Admin visibility is set in ADM, not here |
| A-27 | Tavily always needs `TAVILY_API_KEY` and `GEMINI_API_KEY` unless mock | DSC-BE-03, DSC-BE-11, AIP-BE-08 | DSC-BE A-04; `replit.md` | Missing Gemini key fails Tavily runs (risk R-19) |
| A-28 | The comparison deadline is 280 seconds | DSC-BE-07, CMP-BR-09, AIP-BE-11 | DSC-BE A-05 | Timeout behaviour changes |
| A-29 | The discovery count is passed in from the comparison record | DSC-BE-13 | DSC-BE A-06 | Count checks use the wrong value |
| A-30 | "Fixed" service identity means one per deployment; configurable, with the startup migration | AIP-BE-26, AIP-BE-30 | AIP-BE A-01 | Changing the setting leaves old mappings moved by the seed |
| A-31 | The dashboard labels the identity "AI service attribution" | AIP-FE-01 | AIP-BE A-02 | Naming only |
| A-32 | Placeholder and mock texts are the expected user-visible text | AIP-BE-24, AIP-BE-03 | AIP-BE A-03 | Placeholder wording changes |
| A-33 | The mock provider is a test and demonstration path; `MOCK_PROVIDER_THROW_AT` works only in test | AIP-BE-03, DSC-BE-31 | AIP-BE A-04 | Test hook reachable in production if the environment is wrong |
| A-34 | "Unknown value" means text other than the accepted names after trimming and lower-casing | AIP-BE-01, AIP-BE-02 | AIP-BE A-05 | Edge cases in provider selection |
| A-35 | Retry counts and timeouts are those named in the code; the delay text is as sent by the provider | AIP-BE-10, AIP-BE-13, AIP-BE-15, AIP-BE-17 | AIP-BE A-06 | Wrong user-facing wait time |
| A-36 | "Approved" and "admin" are the `status` and `role` columns of `users` | ADM-BE-02, ADM-BE-03 | ADM-BE A-01 | Guard behaviour |
| A-37 | Dates are ISO 8601 text; null means not recorded | ADM-BE-08, ADM-BE-09, ADM-BE-13 | ADM-BE A-02 | Client date parsing |
| A-38 | Oversight views read current data on every request; no caching | ADM-BE-04, ADM-BE-05, ADM-BE-16 | ADM-BE A-03 | Unbounded vendor query gets heavier (risk R-37) |
| A-39 | ADM was written from code and contract, not run | ADM-BE, all | ADM-BE A-04 | Behaviour may differ |
| A-40 | Every RPT-BE priority is "As built" | RPT-BE, all | RPT-BE A-01 | Priority label only |
| A-41 | Admin report routes are in `comparisons.ts`; `admin.ts` has none | RPT-BE-03, RPT-BE-04, ADM-BE-22 | RPT-BE A-02 | Ownership of the routes is unclear (ADM Q-05) |
| A-42 | "Most recent" means creation time, newest first | RPT-BR-02, CMP-BR-07 | RPT-BE A-03 | Window changes |
| A-43 | `replit.md` does not describe report export; no conflict found there | RPT-BE, all | RPT-BE A-04 | Doc gap only |
| A-44 | Example values in acceptance criteria are illustrative | RPT-BE, all | RPT-BE A-05 | None for design |
| A-45 | Browser download mechanics rely on the session cookie; no token handling in the UI | RPT-FE-04 | RPT-BE A-06; RPT-FE A-04 | Downloads fail if cookie rules change |
| A-46 | "Row-level security" means PostgreSQL row policies; the migration files are the source of truth | SEC-BE-10, SEC-BE-15 to SEC-BE-20 | SEC-BE A-01 | Policies applied outside migrations would be missed |
| A-47 | The AI service email comes from `AI_SERVICE_EMAIL`, with the default in `auth-config.ts` | SEC-BE-23 | SEC-BE A-02 | Identity mismatch (issue I-16) |
| A-48 | "Must" means built and required by the design | SEC-BE, all | SEC-BE A-03 | Priority label only |
| A-49 | The restricted login name `app_runtime` is part of the contract | SEC-BE-05, SEC-BE-31 | SEC-BE A-04 | Renaming needs code and script changes |
| A-50 | No DDL runs at startup; verified by reading the startup sequence, not by a test | SEC-BE-34 | SEC-BE A-05 | Hidden DDL in a module would be missed |
| A-51 | "Production" means `NODE_ENV=production` | APP-BE-09 | APP-BE A-01 | Log format |
| A-52 | Request log wording comes from library defaults | APP-BE-05, APP-BE-11 | APP-BE A-02 | Log text differs |
| A-53 | Priorities are inferred from use | APP-BE, all | APP-BE A-03 | Priority label only |
| A-54 | The test-only auth route is outside the app-shell spec | APP-BE, AUTH-BE-35 | APP-BE A-04 | Covered in AUTH instead |
| A-55 | PLN-BE-01 to PLN-BE-05 are planned because `replit.md` says they are manual | PLN-BE-01 to PLN-BE-05 | PLN-BE A-01 | If they are standing procedures, remove them from the plan |
| A-56 | The preview TODO is platform configuration | PLN-BE-06 | PLN-BE A-02 | Listed under the wrong heading |
| A-57 | No priority is set for planned items | PLN-BE, all | PLN-BE A-03 | Priority label only |
| A-58 | Deferred notes in the memory files are stale because the code builds those features | PLN-BE (status S-24, S-36 to S-39) | PLN-BE A-04 | Planned work missed if the notes are right |

### 6.2 Frontend area assumptions

| ID | Assumption | Used in | Source | Impact if wrong |
|---|---|---|---|---|
| A-59 | Screens are identified by route and name; no SCR IDs for access screens | ACC-FE, all | ACC-FE A-01 | Test references only |
| A-60 | Quoted text is exact, including curly apostrophes | ACC-FE, all | ACC-FE A-02 | Text differs |
| A-61 | Colours are described only where they carry meaning | ACC-FE-10 | ACC-FE A-03 | Visual only |
| A-62 | "Retrying" and "Try again" wording comes from the shared error component | ACC-FE-17, ADM-FE-22, ADM-FE-23 | ACC-FE A-04; ADM-FE Q-08 | Wording not verified in this design |
| A-63 | Every ACC-FE priority is Must | ACC-FE, all | ACC-FE A-05 | Priority label only |
| A-64 | The `/admin` gate is enforced by the route and by the backend | ADM-FE-01 | ADM-FE A-01 | Client-only gate would not protect data |
| A-65 | Dates show day, short month, year, then 24-hour time | ADM-FE-04, ACC-FE-11 | ADM-FE A-02 | Display only |
| A-66 | The comparison and AI activity lists use page size 20; the vendor table is not paged | ADM-FE-09, ADM-FE-21 | ADM-FE A-03 | See issue I-22 |
| A-67 | Shared components (error panel, buttons, focus defaults) are taken as they are | ADM-FE-22 to ADM-FE-25 | ADM-FE A-04 | Styling not restated |
| A-68 | The sign-in page is one screen; access-state page bodies are specified in their own area | AUTH-FE-01 to AUTH-FE-20 | AUTH-FE A-02 | Scope boundary |
| A-69 | Visual description (colours, animation) is not a requirement | AUTH-FE-02, AUTH-FE-03 | AUTH-FE A-03 | Design detail not specified |
| A-70 | Sign-in copy is as built and not checked against designer copy | AUTH-FE-03, AUTH-FE-04 | AUTH-FE A-04 | Copy may change |
| A-71 | Keyboard and accessibility requirements are limited to what the code provides; focus ring not stated | AUTH-FE-09, AUTH-FE-12 | AUTH-FE A-05 | Focus style may not meet WCAG |
| A-72 | Loading and error are the only load-time states for sign-in and the gate | AUTH-FE-06, AUTH-FE-07, AUTH-FE-15, AUTH-FE-16 | AUTH-FE A-01 | Empty state not covered |
| A-73 | The settings panel and result view are part of the existing dashboard; no new screen | AIP-FE-01 to AIP-FE-05 | AIP-FE A-01 | Screen inventory |
| A-74 | The dashboard date format applies to attribution times | AIP-FE-02, AIP-FE-03 | AIP-FE A-02 | Display only |
| A-75 | CMP-FE covers one screen, the dashboard home; the picker is a component used only there | CMP-FE, SET-FE-10 to SET-FE-13 | CMP-FE A-FE-01; A-FE-02 | Scope |
| A-76 | Sample values (for example the Notion and Acme Forms names) are illustrative | CMP-FE, all | CMP-FE A-FE-03 | Acceptance examples only |
| A-77 | Quoted text keeps its en dash and ellipsis as written | CMP-FE-05, CMP-FE-14 | CMP-FE A-FE-04 | Text differs |
| A-78 | "Recent" means the five most recent analyses | CMP-FE-02, SET-FE-19 | CMP-FE A-FE-05 | Window definition |
| A-79 | The search grounding panel and export buttons are outside the CMP-FE scope | CMP-FE, all | CMP-FE A-FE-06 | Covered in DSC-FE and RPT-FE |
| A-80 | The search-sources panel is not a separate screen; it is DSC-SCR-01 for reference | DSC-FE, DSC-SCR-01 | DSC-FE A-01 | Naming only |
| A-81 | "Disabled" does not apply to the panel, which has no controls | DSC-FE | DSC-FE A-02 | None |
| A-82 | The suggestion preview has a fixed height of 144 pixels | DSC-FE-08, DSC-FE-11 | DSC-FE A-03 | Layout |
| A-83 | Layout statements come from classes in the code and were not checked in a browser | DSC-FE-11 | DSC-FE A-04 | Layout may differ |
| A-84 | The dashboard export buttons are described for the result panel of one of the user's own comparisons | RPT-FE-01, RPT-FE-02 | RPT-FE A-02 | Other states not covered |
| A-85 | No SCR IDs for report screens; tagged by page and requirement IDs | RPT-FE, all | RPT-FE A-03 | Naming only |
| A-86 | The session cookie handles authentication for downloads (see A-45) | RPT-FE-04 | RPT-FE A-04 | See A-45 |
| A-87 | Labels, notice titles and messages are quoted as written in the source | RPT-FE, all | RPT-FE A-05 | Text differs |
| A-88 | The notification library's default display time applies (no time set in code) | APP-FE-23 | APP-FE A-01 | Display time unknown (APP-FE Q-05) |
| A-89 | `auth-gate.tsx` was not in the reviewed set; its behaviour was recorded from use | APP-FE-03 to APP-FE-08 | APP-FE A-02 | Gate behaviour not checked line by line |
| A-90 | Priorities are inferred from use | APP-FE, all | APP-FE A-03 | Priority label only |
| A-91 | Page titles use the literal em dash | APP-FE-09 | APP-FE A-04 | Text differs |
| A-92 | Fallback "Try again" re-renders the same address and does not reload the page | APP-FE-16 | APP-FE A-05 | Recovery behaviour |
| A-93 | The notification area is rendered once for the app, outside routed pages | APP-FE-20 | APP-FE A-06 | Layering |
| A-94 | The admin Settings tab and the analysis-page picker are the only screens in SET-FE | SET-FE, all | SET-FE SET-A-07 | Scope |
| A-95 | Sample copy in criteria is verbatim from the code, including typographic characters | SET-FE, all | SET-FE SET-A-08 | Text differs |
| A-96 | "Daily limit reached" and other notices are toast notices | SET-FE-07, CMP-FE-11 | SET-FE SET-A-09 | Presentation |
| A-97 | Responsive widths are about 375 pixels (phone) and 1280 pixels (desktop) | SET-FE-22, CMP-FE-25 | SET-FE SET-A-10 | Layout check widths |

### 6.3 Planned-work assumptions

Covered by A-55 to A-58 above.

### 6.4 Design assumptions made in this document

| ID | Assumption | Used in | Source | Impact if wrong |
|---|---|---|---|---|
| A-98 | The built code is the baseline. No behaviour change is proposed. | whole document | this design | Design becomes stale after a code change |
| A-99 | One API process. The pipeline runs in process, and the suggestion and robots caches are in memory. | AB-10, AB-22, C-16, C-23, C-24 | this design | Lost suggestions, duplicate or lost runs with more than one instance (risk R-32) |
| A-100 | The owner role in each environment can run the startup seeds (its privileges are not verified) | C-11, C-25, D-02 | this design | Startup fails, or seeds fail silently (issue I-02) |
| A-101 | Public vendor websites are reachable on ports 80 and 443 and serve `text/html` | C-24, DSC-BE-19 to DSC-BE-23 | this design | Evidence marked unverified |
| A-102 | The Google redirect URI is registered for each origin in use | C-34, PLN-BE-05 | this design | Sign-in fails |
| A-103 | The platform provides PostgreSQL and HTTPS termination; no other database exists | C-39, C-06 | this design | Design changes if a different host is used |
| A-104 | The provider model defaults (`gemini-3.8-flash`, `gpt-4o-mini`) remain available | C-19, C-36 | this design | Stage failures (provider error text) |
| A-105 | The SPA and the API share one host, so the same-origin checks and cookies work | C-01, AUTH-BE-30, AUTH-BE-22 | this design; `replit.md` | Sign-in and logout break with split origins |

## 7. Risk register

Likelihood (L) and impact (I) are H, M or L. The "Mitigation in current design" column lists only what the code does today.

### 7.1 Security and access

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-01 | A blocked or demoted admin-listed email regains approved admin access at next sign-in | M | H | AUTH-BE-17, ACC-BE-02, ACC-BR-04 | None in code. Removing the email from `ADMIN_EMAILS` is the only control | Decide D-01 and change the promotion rule |
| R-02 | The owner role does not bypass RLS, so seeds fail or the owner login is used for requests | L | H | SEC-BE-01, SEC-BE-23, AIP-BE-30 | Owner used only at startup; requests use the runtime login | Decide D-02; verify owner privileges at startup |
| R-03 | Session rows (including sign-in attempt values) are readable by any code on the runtime login | L | H | SEC-BE-26, AUTH-BE-21 | Session store uses its own context; no code path reads other sessions | Decide D-11 |
| R-04 | The test-only sign-in route is mounted in a non-test host that also sets the test secret | L | H | AUTH-BE-35 | Mount needs `NODE_ENV=test` and a non-empty secret; build-time assertion in `test-auth-gate.mjs` | Decide D-16; keep the test secret out of production secrets |
| R-05 | The built-in default AI service identity is used in production | M | M | AUTH-BE-33, AIP-BE-26 | None beyond the default value | Decide D-17 |
| R-06 | Production provisioning is skipped or wrong: the API refuses to start, or runs with a weaker login | M | H | PLN-BE-01, SEC-BE-31 | Startup refuses weak logins (C-30) | Write the runbook (D-15) |
| R-07 | Expired session rows accumulate with no purge | H | L | SEC-BE-27 | None | Decide D-14 |
| R-08 | A live run overwrites the sweeper's failed status | L | M | CMP-BE-17, CMP-BE-20 | The 280-second deadline is far below the 10-minute sweep age | Decide D-10 |
| R-09 | An RLS change is shipped without re-provisioning or the isolation suite | M | H | SEC-BE-32, SEC-BE-33, PLN-BE-03 | Manual four-step process in `replit.md` | Automate PLN-BE-03 in one command |
| R-10 | The shared website cache returns text fetched for one comparison to other users | L | L | DSC-BE-27, SEC-BE-35, AB-29 | Only public page text is cached; no personal data | Accept, or key the cache by owner (decision needed) |
| R-11 | Admin search with `%` or `_` matches more rows than intended | L | L | ADM-BE-06, I-20 | Admin-only route | Decide D-19 |

### 7.2 Data isolation and audit

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-12 | Failed and running comparisons use the daily allowance, so users lose access after system failures | M | M | CMP-BR-01, CMP-BR-14, CMP-BE-06 | None | Decide D-12 |
| R-13 | No audit of report downloads or access changes | M | M | RPT-BR-05, ACC-BE-21 | None | Decide D-22 |
| R-14 | Append-only audit and mapping rules are not checked at startup | L | M | SEC-BE-08, SEC-BR-03, SEC-BR-04 | Grants and policies (no UPDATE or DELETE for the runtime login) | Decide D-20 |

### 7.3 AI cost and quota

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-15 | Provider quota exhaustion (for example Gemini 429) fails comparisons | H | M | AIP-BE-16, AIP-BE-17 | Safe message to the user; no fallback provider | Monitor quota; decide on fallback |
| R-16 | Many concurrent pipelines in one process exhaust memory or provider limits | L | M | CMP-BE-08, AB-10 | Per-user lock on creation only; no global cap | Add a global concurrency cap |
| R-17 | Cost grows with user count, with admins exempt from the allowance | L | M | CMP-BR-02, CMP-BE-06 | Allowance for members | Set a budget alert per key |
| R-18 | Transport retry doubles provider calls and extends latency | L | M | AIP-BE-15, AIP-BR-02 | 90-second limit, 280-second deadline | Decide D-03 |
| R-19 | Gemini key is needed for Tavily structuring even when analysis uses OpenAI | M | M | AIP-BE-06, AIP-BE-08, DSC-BE-11 | Documented in `replit.md` | Decide D-21 |
| R-20 | Mock mode still makes web requests (outbound calls and time) | M | L | AIP-BE-03, CMP-BE-19, I-04 | None | Decide D-04 |

### 7.4 Vendor availability and timeouts

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-21 | Tavily outage stops discovery; there is no automatic fallback | M | H | DSC-BE-03, DSC-BE-07 | `SEARCH_PROVIDER=gemini` switch (manual) | Write a runbook for the switch |
| R-22 | Worst-case stage time is close to the 280-second deadline with retries | L | M | AIP-BE-10, AIP-BE-15, DSC-BE-07, CMP-BR-09 | Hard deadline aborts in-flight calls | Test the deadline path |
| R-23 | A run interrupted by a restart shows "running" for up to 10 minutes | M | L | CMP-BE-20 | Startup sweep | None |
| R-24 | The Tavily timeout message names the wrong limit | H | L | DSC-BE-07, I-06 | None | Decide D-06 |

### 7.5 Prompt injection and model output

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-25 | Website text or search results carry instructions that steer the model | M | M | DSC-BE-29, AIP-BE-22 | Labelled untrusted data; schema, count, host and citation checks; no tools in discovery | Add injection test cases and a provenance check |
| R-26 | The model invents sources or market-share claims | M | M | AIP-BE-23, AIP-BE-25, DSC-BE-13 | Citations matched to evidence; market-share wording rejected | Monitor rejections |

### 7.6 Scraping and SSRF

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-27 | SSRF through redirects or DNS changes | L | H | DSC-BE-18, DSC-BE-20, DSC-BE-21 | Address check and pinning per request; redirect re-check; ports 80 and 443 only at fetch | Keep tests; decide I-17 (ports) |
| R-28 | Vendor sites overloaded by many users | M | L | DSC-BE-19, DSC-BR-09 | robots.txt, 24-hour cache, 10-second idle timeout, four sites at a time per comparison | Add a global rate limit |
| R-29 | A transient failure blocks a site for 24 hours through the cache | M | L | DSC-BE-27, I-14 | None | Decide failed-read caching (issue I-14) |
| R-30 | robots rules are cached for 1 hour on one path and 24 hours on another | L | L | DSC-BE-23, I-15 | None | Align the lifetimes |

### 7.7 Operational steps that are manual

| ID | Risk | L | I | Area and IDs | Mitigation in current design | Recommended action |
|---|---|---|---|---|---|---|
| R-31 | Production database provisioning is manual and not documented (script is development-oriented) | H | H | PLN-BE-01, SEC-BE-31, I-29 | Startup refuses a weak login | Decide D-15; add a runbook and an environment check |
| R-32 | More than one API instance: in-process pipeline and memory caches misbehave | M | M | AB-10, AB-22, A-99 | None | Decide before scaling out |
| R-33 | Schema changes outside the managed publish process | M | H | PLN-BE-02 | Process described in `replit.md` | Document the release checklist |
| R-34 | Secret change without restart or republish leaves the app on old values | M | M | PLN-BE-04 | Process described in `replit.md` | Add a deploy checklist |
| R-35 | Redirect URI missing for an origin blocks sign-in | M | M | PLN-BE-05, AUTH-BE-06 | Redirect built from the request host | Add a per-origin checklist |
| R-36 | No retention policy; comparisons, audit rows, mapping rows and cache grow without limit | H | L | SEC-BE-35, SEC-BR-09, SEC Q-06 | None | Decide D-14 |
| R-37 | Admin vendor query and user list are not paged and grow with data | M | L | ADM-BE-16, ACC-BE-12 | None | Add paging when volume is known |
| R-38 | Operational health check passes while the database is down | M | L | APP-BE-01, I-25 | None | Add a database check to readiness (issue I-25) |
| R-39 | Failed requests give no error detail in logs, which slows diagnosis | M | M | APP-BE-11, I-27 | Request logged with status only | Decide D-13 |
| R-40 | The preview path exposes the API path | L | L | PLN-BE-06 | None | Fix the artifact configuration |

## 8. Issues register

Each issue was checked in the code or the docs. Status is one of: Confirmed (the code or doc shows what the spec says), Not reproduced (checked, the spec claim is not borne out), or Stale (the spec claim no longer matches the current file). Evidence paths are relative to the repository root. Line numbers are as read on 2026-12-06.

### 8.1 Conflicts between code and documentation or contract

| ID | Description | Evidence | Affected IDs | Severity | Status |
|---|---|---|---|---|---|
| I-01 | A listed admin email is set to role admin and status approved at every login, even after a block or demotion. `replit.md` says other values are unchanged. | `artifacts/api-server/src/lib/identities.ts` lines 79 to 82 | AUTH-BE-17, ACC-BE-02, ACC-BR-04, ACC Q-01, AUTH Q-03 | High | Confirmed |
| I-03 | Retry rule conflicts with the memory note: the code retries timeouts and network failures once, and does not retry schema failures. The note says the reverse. | `provider-adapters.ts` lines 484 to 501; `analysis-provider.ts` lines 97 to 106; `.agents/memory/ai-provider-failures.md` line 6 | AIP-BE-14, AIP-BE-15, AIP Q-01, AIP Q-02 | Medium | Confirmed |
| I-04 | Mock mode still reads vendor websites. `replit.md` says mock makes no AI or web-search calls. | `comparison-pipeline.ts` line 250 (reader called without a mock check); `visibleMockStep` at lines 175 to 177 | AIP-BE-03, AIP Q-03, CMP-BE-19 | Medium | Confirmed |
| I-05 | Dashboard copy says the allowance "reset with the daily allowance". The code uses a rolling 24-hour window. | `artifacts/competitor-lens/src/pages/dashboard.tsx` line 126; `comparisons.ts` line 131; `application-settings.ts` line 96 | CMP-BR-01, CMP-FE-11, CMP Q-09 | Low | Confirmed |
| I-06 | The aborted-by-deadline message for discovery says "five-minute time limit". The limit is 280 seconds. | `tavily-search-provider.ts` line 119; `comparison-pipeline.ts` line 22 (280000 ms) and the catch message (4 minutes 40 seconds) | DSC-BE-07, DSC Q-05, CMP-BR-09 | Low | Confirmed |
| I-07 | Competitor-count contract (1 to 10) and messages differ. Out-of-range values get the generic contract message, and the admin contract message differs from the code. | `lib/api-spec/openapi.yaml` line 314; `lib/api-zod/src/generated/api.ts` line 284; `comparisons.ts` line 112; `application-settings.ts` line 85; `settings.ts` lines 52 and 56 | CMP-BE-05, SET-BE-05, SET-BR-03, CMP Q-02, SET-Q-01, SET-Q-02 | Low | Confirmed |
| I-08 | `replit.md` says logout destroys the session. The code marks the row expired. | `middlewares/session.ts` lines 76 to 80 | AUTH-BE-31, AUTH Q-01, SEC-BE-27 | Low | Confirmed |
| I-10 | Code comment says the session layer fails closed without `SESSION_SECRET`. The code skips the middleware and starts anyway. | `session.ts` line 87 (comment) and line 91 (`next()`) | SEC-BE-30, SEC Q-05 | Low | Confirmed |
| I-12 | Report 409 response is documented only for CSV, according to the spec. The contract documents 409 on both CSV and PDF paths. | `lib/api-spec/openapi.yaml` lines 137, 154, 269, 286 | RPT-BE-07, RPT-BE-08, RPT Q-01 | Low | Stale |
| I-16 | A built-in default AI service email is in source. `replit.md` says the default is "the service address specified in the product requirements". | `artifacts/api-server/src/lib/auth-config.ts` line 5 (value not repeated here) | AUTH-BE-33, AIP-BE-26, ACC-BE-06, AUTH Q-02, PLN Q-03 | Medium | Confirmed |
| I-21 | The contract documents no 400 response for `/admin/comparisons` and `/admin/ai-activity`, but the code returns 400. The spec says the same for `/admin/vendor-failures`, which the contract does document. | `openapi.yaml` lines 82 to 104 and 155 to 171 (no 400); line 190 (400 for vendor-failures) | ADM-BE-07, ADM-BE-12, ADM Q-04 | Low | Confirmed (two paths). Stale for vendor-failures |
| I-28 | The test-only sign-in route is mounted by code and is not described in `replit.md`. | `artifacts/api-server/src/app.ts` lines 37 to 40; `lib/test-auth-gate.mjs` | AUTH-BE-35, AUTH Q-07, SEC Q-07, APP-BE A-04 | Medium | Confirmed |
| I-36 | The two browser redirect routes are not in the contract. | `openapi.yaml` (no `/auth/google` path) | AUTH Q-05 | Low | Confirmed |
| I-37 | The login page has a `blocked` error message, but no server path sends `error=blocked`. | Server source search: no `error=blocked`; `auth-gate.tsx` sends blocked users by status | AUTH-BE-03, AUTH Q-08, AUTH-FE-11 | Low | Confirmed |
| I-38 | The not-found page shows developer wording to users. | `artifacts/competitor-lens/src/pages/not-found.tsx` line 17 | APP-FE-13, APP Q-01 (README conflict 11) | Low | Confirmed |

### 8.2 Defects and risks found in the code

| ID | Description | Evidence | Affected IDs | Severity | Status |
|---|---|---|---|---|---|
| I-02 | Owner-login seeds run without RLS context: the service identity seed, the mapping migration (including a deactivation on a row that RLS does not permit to update without bypass), and the settings insert. The startup check does not verify the owner role. Whether the owner bypasses RLS is not verifiable from the code. | `identities.ts` line 22 and lines 37 to 59; `application-settings.ts` lines 47 to 56; `ai-actor-mappings.ts` lines 18 to 33 (no UPDATE policy); `lib/db/src/index.ts` lines 33 to 71 (runtime role only) | SEC-BE-01, SEC-BE-23, AIP-BE-30, AIP-BR-08, SEC Q-01, SEC Q-09, AIP Q-05 | High | Confirmed (code path). Owner privilege not verified |
| I-09 | The callback saves the user row before the session is created. If the session save fails, the user row has changed but the person is not signed in. | `artifacts/api-server/src/routes/auth.ts` lines 130 to 137 | AUTH-BE-15, AUTH-BE-19, AUTH Q-09 | Low | Confirmed |
| I-11 | The stage writes update by comparison id only, with no status check. A sweep-failed row can be set back to running or to done by a live run. | `comparison-pipeline.ts` lines 84 to 90, 107 to 114, 146 to 151; the sweeper filter is at `stuck-comparisons.ts` line 45 | CMP-BE-17, CMP-BE-20, CMP Q-03 | Medium | Confirmed |
| I-13 | The `sessions` table has no RLS and no policies. The runtime login can read all session rows, including sign-in attempt values. | `lib/db/src/schema/sessions.ts` (no policy, no `enableRLS`); `lib/db/scripts/provision-runtime.mjs` line 67 (SELECT, INSERT, UPDATE granted) | SEC-BE-10, SEC-BE-26, SEC Q-04 | Medium | Confirmed |
| I-14 | Failed website reads (robots refusal, network error, fetch error) are written to the 24-hour cache. A transient outage blocks the site for a day. Target-validation failures return before the cache write. | `website-fetcher.ts` lines 508 to 523 (write after fetch failure); lines around 455 to 460 (validation return, no write) | DSC-BE-27, DSC Q-07, R-29 | Medium | Confirmed |
| I-15 | robots.txt rules are kept in process for 1 hour, while the pipeline path caches them in the scrape cache for 24 hours. | `website-fetcher.ts` line 15 (`ROBOTS_CACHE_TTL_MS` one hour) and line 18 (`SCRAPE_CACHE_TTL_MS` 24 hours) | DSC-BE-23, DSC Q-04 | Low | Confirmed |
| I-17 | Website input accepts any port number; the reader refuses ports other than 80 and 443 at fetch time, so every page for such a site is reported unreadable. | `comparison-input.ts` (no port check); `website-fetcher.ts` line 92 | DSC-BE-18, DSC-BE-20, DSC Q-06 | Low | Confirmed |
| I-18 | A database error in the cache read during the website step is not caught by the website step and fails the stage. The user sees the message "AI actor mapping or processing comparison is unavailable." | `website-fetcher.ts` (`createDatabaseWebsiteCache`, cache `get` with mapping check); `lib/db/src/index.ts` line 153; `comparison-pipeline.ts` catch uses `readableError` | DSC-BE-28, DSC Q-08 | Medium | Confirmed |
| I-19 | The owner's sources panel shows "No source links were returned." for Gemini runs when suggestion HTML is in memory, even though sources existed but were not saved. After a restart the panel disappears. | `search-grounding.tsx` line 20; `comparisons.ts` lines 207 to 218 (grounding built with empty lists); `search-suggestion-cache.ts` (in memory) | DSC-BE-15, DSC-BE-16, DSC-BE-17, DSC-FE-06, DSC Q-01 | Low | Confirmed |
| I-20 | Admin search passes `%` and `_` unescaped into a partial-match query. | `artifacts/api-server/src/routes/admin.ts` line 129 (`ilike` with `%${search}%`) | ADM-BE-06, ADM Q-02 | Low | Confirmed |
| I-22 | Admin API default page size is 25, while the admin page always sends 20. No user-visible defect; the API default differs. | `admin.ts` lines 126 and 173 (default 25); `admin.tsx` line 41 (`PAGE_SIZE` 20), lines 119 to 124 | ADM-BE-07, ADM Q-08, ADM-FE-09 | Low | Confirmed |
| I-23 | If the two settings rows are missing, the approved-user read uses defaults silently, while the admin read fails with a generic 500. | `settings.ts` line 41 (throws "Competitor settings have not been seeded."); `application-settings.ts` lines 59 to 76 (defaults) | SET-BE-02, SET-BE-08, SET-Q-04 | Low | Confirmed |
| I-24 | The database rule for admin updates does not refuse an admin setting their own status to pending. The API does refuse it. | `lib/db/src/schema/users.ts` lines 42 to 50 (withCheck blocks only role change and blocked); `admin.ts` line 86 (API blocks pending) | ACC-BE-15, ACC-BE-19, ACC-BR-05, ACC Q-02 | Medium | Confirmed |
| I-25 | The health route returns "ok" without checking the database. | `artifacts/api-server/src/routes/health.ts` (no database call) | APP-BE-01, APP-BR-04, APP Q-B01 | Low | Confirmed (as stated) |
| I-26 | Every failed request returns HTTP 500, including malformed JSON, which is a client error. | `artifacts/api-server/src/app.ts` lines 43 to 46 | APP-BE-10, APP-BR-03, APP Q-B02 | Low | Confirmed |
| I-27 | The failed-request log entry carries no error detail. | `app.ts` line 44 (`req.log.error("Request failed")`) | APP-BE-11, APP Q-B03 | Low | Confirmed |
| I-29 | Provisioning script is development-oriented: its messages refer to the development database, it has no environment check, and no production procedure is documented in the repo. | `lib/db/scripts/provision-runtime.mjs` lines 33 and 101; `replit.md` (production step) | SEC-BE-31, PLN-BE-01, SEC Q-02, PLN Q-02 | High | Confirmed |
| I-30 | The startup check verifies DELETE rights only. It does not refuse UPDATE rights on `ai_audit_log` and `ai_actor_mappings`. Append-only behaviour relies on grants. | `lib/db/src/index.ts` lines 65 to 71; grants in `provision-runtime.mjs` lines 67 to 77 | SEC-BE-08, SEC-BR-03, SEC Q-03 | Low | Confirmed |
| I-31 | Mapping immutability (only `active` may change from true to false) is a comment, not a database rule. The owner-side seed deactivates rows. | `lib/db/src/schema/ai-actor-mappings.ts` lines 6 and 7 (comment); `identities.ts` lines 50 to 51 | AIP-BE-30, SEC-BR-04, AIP Q-05 | Medium | Confirmed |
| I-32 | The isolation test fixtures use a non-`example.invalid` address as the service identity in two lines. | `lib/db/scripts/test-rls.mjs` (two `aiActorEmail` fixture lines; address not repeated here) | SEC Q-08 | Low | Confirmed |
| I-33 | A successful scrape audit row carries the limitation note in its error field. | `comparison-pipeline.ts` `completeStep` (success set to true, note in error) | AIP-BE-37, CMP Q-04, AIP Q-11 | Low | Confirmed |
| I-34 | The provider is stored at submission and read again when the run starts, so the record can show a different provider from the one that ran. | `comparisons.ts` line 142 (stored at create); `comparison-pipeline.ts` line 183 (read at run start) | CMP-BR-13, CMP Q-08, AIP Q-12 | Low | Confirmed |
| I-35 | Mock runs include 1.5-second pauses that `replit.md` does not mention. | `comparison-pipeline.ts` lines 175 to 177 and calls at lines 260 and 338 | CMP-BE-19, CMP Q-05 | Low | Confirmed |

### 8.3 Checked and not reproduced

| ID | Claim checked | Result | Status |
|---|---|---|---|
| NR-01 | ADM Q-08 says the backend and frontend page sizes conflict for the user | The admin page always sends 20, so no user sees 25. Kept as I-22 for the API default only | Not reproduced as a user-visible defect |
| NR-02 | DSC-BE-07 says the 30-second Tavily timeout yields a message naming five minutes for the whole pipeline | The pipeline message (4 minutes 40 seconds) is correct; only the discovery abort text says five minutes (I-06) | Not reproduced for the pipeline message |

### 8.4 Issues that are open in the spec but not verifiable from code

These are recorded as open decisions in section 5.2 and are not counted as defects: the admin Vendor access label (ADM Q-03), the dashboard focus styles (several FE questions), the production procedure owner (I-29), and the retention periods (R-36).

## 9. Traceability

Each row lists the requirement IDs of one area prefix (generated from the spec tables), then the components (section 3.1), interfaces (section 3.3) and sequence diagrams (section 4) that carry them. Every FR and SCR in the spec folder appears here.

| Area and kind | Requirement IDs | Components | Interfaces | Sequence diagrams |
|---|---|---|---|---|
| AUTH backend (FR) | AUTH-BE-01, AUTH-BE-02, AUTH-BE-03, AUTH-BE-04, AUTH-BE-05, AUTH-BE-06, AUTH-BE-07, AUTH-BE-08, AUTH-BE-09, AUTH-BE-10, AUTH-BE-11, AUTH-BE-12, AUTH-BE-13, AUTH-BE-14, AUTH-BE-15, AUTH-BE-16, AUTH-BE-17, AUTH-BE-18, AUTH-BE-19, AUTH-BE-20, AUTH-BE-21, AUTH-BE-22, AUTH-BE-23, AUTH-BE-24, AUTH-BE-25, AUTH-BE-26, AUTH-BE-27, AUTH-BE-28, AUTH-BE-29, AUTH-BE-30, AUTH-BE-31, AUTH-BE-32, AUTH-BE-33, AUTH-BE-34, AUTH-BE-35 | C-08 to C-12, C-29, C-39 | /api/auth/status, /api/auth/me, /api/auth/logout, /auth/google, /auth/google/callback | 4.1, 4.10 |
| AUTH backend (BR) | AUTH-BR-01, AUTH-BR-02, AUTH-BR-03, AUTH-BR-04, AUTH-BR-05, AUTH-BR-06, AUTH-BR-07, AUTH-BR-08, AUTH-BR-09, AUTH-BR-10, AUTH-BR-11, AUTH-BR-12 | C-09, C-10, C-11 | as above | 4.1 |
| AUTH frontend | AUTH-FE-01, AUTH-FE-02, AUTH-FE-03, AUTH-FE-04, AUTH-FE-05, AUTH-FE-06, AUTH-FE-07, AUTH-FE-08, AUTH-FE-09, AUTH-FE-10, AUTH-FE-11, AUTH-FE-12, AUTH-FE-13, AUTH-FE-14, AUTH-FE-15, AUTH-FE-16, AUTH-FE-17, AUTH-FE-18, AUTH-FE-19, AUTH-FE-20 | C-01, C-02, C-03 | /api/auth/me, /api/auth/logout | 4.1 |
| ACC backend (FR) | ACC-BE-01, ACC-BE-02, ACC-BE-03, ACC-BE-04, ACC-BE-05, ACC-BE-06, ACC-BE-07, ACC-BE-08, ACC-BE-09, ACC-BE-10, ACC-BE-11, ACC-BE-12, ACC-BE-13, ACC-BE-14, ACC-BE-15, ACC-BE-16, ACC-BE-17, ACC-BE-18, ACC-BE-19, ACC-BE-20, ACC-BE-21 | C-09, C-11, C-13, C-31 | /api/admin/users, /api/admin/users/{userId}, /api/auth/me | 4.1, 4.8, 4.10 |
| ACC backend (BR) | ACC-BR-01, ACC-BR-02, ACC-BR-03, ACC-BR-04, ACC-BR-05, ACC-BR-06, ACC-BR-07, ACC-BR-08, ACC-BR-09 | C-11, C-13, C-31 | as above | 4.8 |
| ACC frontend | ACC-FE-01, ACC-FE-02, ACC-FE-03, ACC-FE-04, ACC-FE-05, ACC-FE-06, ACC-FE-07, ACC-FE-08, ACC-FE-09, ACC-FE-10, ACC-FE-11, ACC-FE-12, ACC-FE-13, ACC-FE-14, ACC-FE-15, ACC-FE-16, ACC-FE-17, ACC-FE-18, ACC-FE-19, ACC-FE-20 | C-02, C-03, C-05 | as above | 4.1, 4.8 |
| SET backend (FR) | SET-BE-01, SET-BE-02, SET-BE-03, SET-BE-04, SET-BE-05, SET-BE-06, SET-BE-07, SET-BE-08, SET-BE-09, SET-BE-10, SET-BE-11, SET-BE-12, SET-BE-13, SET-BE-14 | C-25, C-26, C-31 | /api/settings, /api/admin/settings (GET, PATCH) | 4.2, 4.10 |
| SET backend (BR) | SET-BR-01, SET-BR-02, SET-BR-03, SET-BR-04, SET-BR-05, SET-BR-06, SET-BR-07, SET-BR-08 | C-25, C-26 | as above | 4.2 |
| SET frontend | SET-FE-01, SET-FE-02, SET-FE-03, SET-FE-04, SET-FE-05, SET-FE-06, SET-FE-07, SET-FE-08, SET-FE-09, SET-FE-10, SET-FE-11, SET-FE-12, SET-FE-13, SET-FE-14, SET-FE-15, SET-FE-16, SET-FE-17, SET-FE-18, SET-FE-19, SET-FE-20, SET-FE-21, SET-FE-22, SET-SCR-01, SET-SCR-02 | C-04, C-05 | /api/settings, /api/admin/settings | 4.2, 4.8 |
| CMP backend (FR) | CMP-BE-01, CMP-BE-02, CMP-BE-03, CMP-BE-04, CMP-BE-05, CMP-BE-06, CMP-BE-07, CMP-BE-08, CMP-BE-09, CMP-BE-10, CMP-BE-11, CMP-BE-12, CMP-BE-13, CMP-BE-14, CMP-BE-15, CMP-BE-16, CMP-BE-17, CMP-BE-18, CMP-BE-19, CMP-BE-20, CMP-BE-21, CMP-BE-22, CMP-BE-23, CMP-BE-24, CMP-BE-25, CMP-BE-26 | C-14, C-15, C-16, C-17, C-22 | POST and GET /api/comparisons, GET /api/comparisons/{id} | 4.2, 4.3, 4.4, 4.9 |
| CMP backend (BR) | CMP-BR-01, CMP-BR-02, CMP-BR-03, CMP-BR-04, CMP-BR-05, CMP-BR-06, CMP-BR-07, CMP-BR-08, CMP-BR-09, CMP-BR-10, CMP-BR-11, CMP-BR-12, CMP-BR-13, CMP-BR-14 | C-14, C-15, C-16, C-25 | as above | 4.2, 4.3 |
| CMP frontend | CMP-FE-01, CMP-FE-02, CMP-FE-03, CMP-FE-04, CMP-FE-05, CMP-FE-06, CMP-FE-07, CMP-FE-08, CMP-FE-09, CMP-FE-10, CMP-FE-11, CMP-FE-12, CMP-FE-13, CMP-FE-14, CMP-FE-15, CMP-FE-16, CMP-FE-17, CMP-FE-18, CMP-FE-19, CMP-FE-20, CMP-FE-21, CMP-FE-22, CMP-FE-23, CMP-FE-24, CMP-FE-25, CMP-FE-26, CMP-FE-27 | C-04 | as above | 4.2, 4.3, 4.4 |
| DSC backend (FR) | DSC-BE-01, DSC-BE-02, DSC-BE-03, DSC-BE-04, DSC-BE-05, DSC-BE-06, DSC-BE-07, DSC-BE-08, DSC-BE-09, DSC-BE-10, DSC-BE-11, DSC-BE-12, DSC-BE-13, DSC-BE-14, DSC-BE-15, DSC-BE-16, DSC-BE-17, DSC-BE-18, DSC-BE-19, DSC-BE-20, DSC-BE-21, DSC-BE-22, DSC-BE-23, DSC-BE-24, DSC-BE-25, DSC-BE-26, DSC-BE-27, DSC-BE-28, DSC-BE-29, DSC-BE-30, DSC-BE-31 | C-15, C-18, C-19, C-21, C-22, C-23, C-24, C-37, C-38 | Through POST /api/comparisons | 4.3, 4.5 |
| DSC backend (BR) | DSC-BR-01, DSC-BR-02, DSC-BR-03, DSC-BR-04, DSC-BR-05, DSC-BR-06, DSC-BR-07, DSC-BR-08, DSC-BR-09, DSC-BR-10, DSC-BR-11, DSC-BR-12, DSC-BR-13, DSC-BR-14 | C-18, C-21, C-24 | as above | 4.3, 4.5 |
| DSC frontend | DSC-FE-01, DSC-FE-02, DSC-FE-03, DSC-FE-04, DSC-FE-05, DSC-FE-06, DSC-FE-07, DSC-FE-08, DSC-FE-09, DSC-FE-10, DSC-FE-11, DSC-FE-12, DSC-SCR-01 | C-04 | GET /api/comparisons/{id} | 4.4 |
| AIP backend (FR) | AIP-BE-01, AIP-BE-02, AIP-BE-03, AIP-BE-04, AIP-BE-05, AIP-BE-06, AIP-BE-07, AIP-BE-08, AIP-BE-09, AIP-BE-10, AIP-BE-11, AIP-BE-12, AIP-BE-13, AIP-BE-14, AIP-BE-15, AIP-BE-16, AIP-BE-17, AIP-BE-18, AIP-BE-19, AIP-BE-20, AIP-BE-21, AIP-BE-22, AIP-BE-23, AIP-BE-24, AIP-BE-25, AIP-BE-26, AIP-BE-27, AIP-BE-28, AIP-BE-29, AIP-BE-30, AIP-BE-31, AIP-BE-32, AIP-BE-33, AIP-BE-34, AIP-BE-35, AIP-BE-36, AIP-BE-37 | C-11, C-12, C-16, C-18, C-19, C-20, C-22, C-25, C-34 to C-36 | Through POST /api/comparisons and GET /api/settings | 4.1, 4.3, 4.6, 4.9 |
| AIP backend (BR) | AIP-BR-01, AIP-BR-02, AIP-BR-03, AIP-BR-04, AIP-BR-05, AIP-BR-06, AIP-BR-07, AIP-BR-08 | C-18, C-19, C-20, C-11 | as above | 4.6 |
| AIP frontend | AIP-FE-01, AIP-FE-02, AIP-FE-03, AIP-FE-04, AIP-FE-05 | C-04 | GET /api/comparisons/{id}, GET /api/settings | 4.3, 4.4 |
| ADM backend (FR) | ADM-BE-01, ADM-BE-02, ADM-BE-03, ADM-BE-04, ADM-BE-05, ADM-BE-06, ADM-BE-07, ADM-BE-08, ADM-BE-09, ADM-BE-10, ADM-BE-11, ADM-BE-12, ADM-BE-13, ADM-BE-14, ADM-BE-15, ADM-BE-16, ADM-BE-17, ADM-BE-18, ADM-BE-19, ADM-BE-20, ADM-BE-21, ADM-BE-22 | C-09, C-13, C-14, C-31 | /api/admin/comparisons, /api/admin/comparisons/{id}, /api/admin/ai-activity, /api/admin/vendor-failures | 4.7, 4.8 |
| ADM backend (BR) | ADM-BR-01, ADM-BR-02, ADM-BR-03, ADM-BR-04, ADM-BR-05, ADM-BR-06, ADM-BR-07, ADM-BR-08, ADM-BR-09 | C-13, C-31 | as above | 4.7, 4.8 |
| ADM frontend | ADM-FE-01, ADM-FE-02, ADM-FE-03, ADM-FE-04, ADM-FE-05, ADM-FE-06, ADM-FE-07, ADM-FE-08, ADM-FE-09, ADM-FE-10, ADM-FE-11, ADM-FE-12, ADM-FE-13, ADM-FE-14, ADM-FE-15, ADM-FE-16, ADM-FE-17, ADM-FE-18, ADM-FE-19, ADM-FE-20, ADM-FE-21, ADM-FE-22, ADM-FE-23, ADM-FE-24, ADM-FE-25 | C-05 | as above | 4.8 |
| RPT backend (FR and BR) | RPT-BE-01, RPT-BE-02, RPT-BE-03, RPT-BE-04, RPT-BE-05, RPT-BE-06, RPT-BE-07, RPT-BE-08, RPT-BE-09, RPT-BE-10, RPT-BE-11, RPT-BE-12, RPT-BE-13, RPT-BE-14, RPT-BE-15, RPT-BE-16, RPT-BE-17, RPT-BE-18, RPT-BR-01, RPT-BR-02, RPT-BR-03, RPT-BR-04, RPT-BR-05, RPT-BR-06, RPT-BR-07, RPT-BR-08, RPT-BR-09, RPT-BR-10, RPT-BR-11 | C-14, C-27 | /api/comparisons/{id}/report.csv and .pdf; /api/admin/comparisons/{id}/report.csv and .pdf | 4.7 |
| RPT frontend | RPT-FE-01, RPT-FE-02, RPT-FE-03, RPT-FE-04, RPT-FE-05, RPT-FE-06, RPT-FE-07, RPT-FE-08, RPT-FE-09, RPT-FE-10 | C-04, C-05 | as above | 4.7 |
| SEC backend (FR) | SEC-BE-01, SEC-BE-02, SEC-BE-03, SEC-BE-04, SEC-BE-05, SEC-BE-06, SEC-BE-07, SEC-BE-08, SEC-BE-09, SEC-BE-10, SEC-BE-11, SEC-BE-12, SEC-BE-13, SEC-BE-14, SEC-BE-15, SEC-BE-16, SEC-BE-17, SEC-BE-18, SEC-BE-19, SEC-BE-20, SEC-BE-21, SEC-BE-22, SEC-BE-23, SEC-BE-24, SEC-BE-25, SEC-BE-26, SEC-BE-27, SEC-BE-28, SEC-BE-29, SEC-BE-30, SEC-BE-31, SEC-BE-32, SEC-BE-33, SEC-BE-34, SEC-BE-35 | C-06, C-08, C-11, C-17, C-30, C-31, C-32, C-24 | Startup, session, all routes | 4.1, 4.2, 4.5, 4.8, 4.9, 4.10 |
| SEC backend (BR) | SEC-BR-01, SEC-BR-02, SEC-BR-03, SEC-BR-04, SEC-BR-05, SEC-BR-06, SEC-BR-07, SEC-BR-08, SEC-BR-09, SEC-BR-10 | C-30, C-31 | as above | 4.10 |
| APP backend (FR and BR) | APP-BE-01, APP-BE-02, APP-BE-03, APP-BE-04, APP-BE-05, APP-BE-06, APP-BE-07, APP-BE-08, APP-BE-09, APP-BE-10, APP-BE-11, APP-BE-12, APP-BR-01, APP-BR-02, APP-BR-03, APP-BR-04 | C-06, C-07, C-28 | /api/healthz | 4.10 |
| APP frontend | APP-FE-01, APP-FE-02, APP-FE-03, APP-FE-04, APP-FE-05, APP-FE-06, APP-FE-07, APP-FE-08, APP-FE-09, APP-FE-10, APP-FE-11, APP-FE-12, APP-FE-13, APP-FE-14, APP-FE-15, APP-FE-16, APP-FE-17, APP-FE-18, APP-FE-19, APP-FE-20, APP-FE-21, APP-FE-22, APP-FE-23, APP-FE-24, APP-FE-25, APP-FE-26, APP-FE-27 | C-02 | Browser routes and error boundaries | none (UI shell) |
| PLN backend | PLN-BE-01, PLN-BE-02, PLN-BE-03, PLN-BE-04, PLN-BE-05, PLN-BE-06 | C-32, C-39, section 3.5 | none (operational) | none |

Notes on the tables above:

- SET-SCR-01 is the admin Settings tab; SET-SCR-02 is the analysis-page picker; DSC-SCR-01 is the search-sources panel. All three are shown in C-04 or C-05.
- The business rules (BR) are referenced by the components that enforce them.

## 10. Gaps and next steps

### 10.1 Gaps in this design

- Database behaviour was checked by reading the policies and grants, not by running them. The owner role's privileges and the seed behaviour under RLS are unverified (I-02, A-100).
- The SPA hosting and static serving route for `/` and deep links are not in the reviewed files (APP Q-13).
- Test-route error responses (section 3.3.4) were not read in detail.
- Frontend requirements were checked by list and by targeted searches, not line by line.
- Acceptance criteria and test cases were not re-designed, as required. They were used only to settle questions where noted.
- Provider behaviour was checked from the adapters and tests as read; no live provider call was made.
- No load, concurrency or cost measurements exist, so R-15 to R-17 are judgements.
- The PLN items depend on owner confirmation (PLN Q-01).

### 10.2 Next steps

1. Owner answers decisions D-01 to D-26 (section 5.2). The decisions with High severity issues come first: D-01 (I-01), D-02 (I-02), D-15 (I-29).
2. Fix the confirmed defects in the order of severity: I-01, I-02, I-29, I-11, I-13, I-24, I-14, I-18, then the Low items.
3. Update `replit.md` and the contract where the stale or conflicting wording is found (I-05, I-06, I-08, I-12, I-21, I-28, I-36).
4. Verify the owner role's privileges in each environment with a query, and add a startup check if needed (I-02).
5. Write the production provisioning runbook and add an environment check to the provisioning script (I-29, R-31).
6. Decide the retention periods and purge jobs (D-14, R-36).
7. Decide before any multi-instance deployment (R-32).
8. Re-run this design after any change to the spec folder. The spec was read on 2026-12-06.

