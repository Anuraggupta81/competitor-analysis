# Competitor Lens – Planned Backend Requirements

## 1. Summary
This file lists planned backend and operations work for Competitor Lens. The repository has no roadmap file, so every item here is quoted from a source in the repository that describes work still to be done. Six items qualify. Each one is a per-environment step or a step that replit.md says is not automated. No planned product feature was found. Items that the sources describe as deferred were checked against the code, and the code already builds them, so they are not listed here. See `status.md` for every source item checked.

## 2. Users and goals
| Persona | Goal | Notes |
|---|---|---|
| Release owner (operator) | Publish the app to production with the database and sign-in configured correctly | Inferred from the "Run & operate" and "Configuration" steps in replit.md |
| Developer | Change an access rule without weakening data isolation | From .agents/memory/rls-policy-provisioning.md |

## 3. Scope
**In scope:** the six planned items in section 4, all of which are backend or deployment steps.

**Out of scope:** any product feature, any frontend work (no planned UI work was found in the sources), and any item not quoted from a source. Built and stale items are recorded in `status.md` and are not repeated here.

## 4. Functional requirements
| ID | Requirement | Priority | Source | Status | Notes |
|---|---|---|---|---|---|
| PLN-BE-01 | Before the published API starts, the restricted application login, its grants and its forced data-isolation rules are provisioned in each production database. | Not set (see Q-01) | replit.md, "Run & operate": "PostgreSQL roles and grants are not included in Replit's schema publication. Provision the equivalent restricted role and grants separately in each production database before starting the published API." | Planned – to confirm | The provisioning script (lib/db/scripts/provision-runtime.mjs) is documented only for development ("create/verify the restricted development role"). The repo has no documented production run. See Q-02. |
| PLN-BE-02 | Schema changes to production are applied only through the platform's managed schema-diff publish process, never through startup changes to the database. | Not set (see Q-01) | replit.md, "Run & operate": "Production schema changes use the managed Publish schema-diff process, not startup DDL." | Planned – to confirm | A manual process step. Development uses the push command, which replit.md limits to "development only". |
| PLN-BE-03 | After any change to a row-level access rule, the change is captured as a database migration, applied to development, the restricted login is re-provisioned, and the data-isolation suite is run before release. | Not set (see Q-01) | .agents/memory/rls-policy-provisioning.md, "How to apply": "After policy changes, generate migration SQL, then run the schema push, runtime-role provisioner, and `test-rls.mjs`." | Planned – to confirm | Four separate manual commands. Not automated. The memory note also says a successful schema push is not evidence of isolation. |
| PLN-BE-04 | After the owner saves a secret, the running app is restarted to receive it. The published app receives updated deployment secrets and is republished. No code change is needed. | Not set (see Q-01) | replit.md, "Configuration": "After saving Secrets, restart the running app so its process receives them; a published app needs updated deployment secrets and republishing. No code change is required." | Planned – to confirm | Manual step in each environment. |
| PLN-BE-05 | The sign-in return address registered with Google matches the app's HTTPS origin plus `/auth/google/callback` exactly. The development origin and the published origin are registered separately. | Not set (see Q-01) | replit.md, "Configuration": "Google's authorized redirect URI must exactly match the app's **HTTPS origin + `/auth/google/callback`**. Register the development and published origins separately as needed." | Planned – to confirm | Manual step in the Google OAuth client settings for each origin. |
| PLN-BE-06 | The API path (`/api`) is excluded from the Replit app preview. | Not set (see Q-01) | artifacts/api-server/.replit-artifact/artifact.toml, line 2: `previewPath = "/api" # TODO - should be excluded from preview in the first place` | Planned – to confirm | Platform preview configuration, not runtime code. This TODO is the only planned-work marker found in artifacts/ and lib/ outside generated and UI primitive files. |

## 5. Business rules
No planned business rules. The existing rules in replit.md (for example, mapping history is never deleted, and the daily comparison limit) are built, so they are not restated here. See `status.md`.

## 6. Screens
None. No planned UI work was found in the sources, so there are no screens and no `requirements-frontend.md`.

## 7. Assumptions
- A-01: PLN-BE-01 to PLN-BE-05 are treated as planned work because replit.md says they must be done by hand in each environment and are not automated. If the owner regards them as standing procedures rather than planned work, remove them from this list.
- A-02: The preview TODO (PLN-BE-06) is platform configuration, so it is listed under backend. Its only acceptance behaviour is that the API path is not shown in the preview.
- A-03: No priority is set for any item. All six carry the status "Planned – to confirm" until the owner confirms them (Q-01).
- A-04: Items in .agents/memory/product-scope.md described as "deferred" are treated as stale because the code already builds them (see `status.md`). They are not planned work.

## 8. Open questions
- Q-01: Which of these items are real plans, and what is the priority of each? (Owner: not known. Needed to set the Priority column for all six.)
- Q-02: Is the production database step (PLN-BE-01) meant to run the existing provisioning script against the production database, or is a separate production procedure intended? The repo documents only the development run.
- Q-03: The config code sets a default AI service identity when `AI_SERVICE_EMAIL` is not set (artifacts/api-server/src/lib/auth-config.ts). Confirm that this default is the intended identity for production. The address is not repeated in this file.
- Q-04: For PLN-BE-06, should the API path be fully excluded from the preview, or should the preview show a placeholder for it? The TODO says only "excluded from preview".
