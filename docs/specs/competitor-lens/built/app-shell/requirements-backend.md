# App Shell (Backend) – Health Route and Request Logging – As-Built Requirements

Status: AS-BUILT. Covers only the backend behaviour the frontend shell depends on: the health route, request logging, and the failed-request response. Other backend behaviour is outside this file.

Source paths are relative to the project root.

## 1. Summary

The API server exposes one health route that reports the server is up, and it records every HTTP request in a structured log. When a request fails, the server returns one generic JSON message and logs that the request failed. The frontend does not call the health route, but the production deployment configuration uses it as the start-up health check. The frontend does read the `error` text from failed responses when it shows notifications (see APP-BE-10).

## 2. Users and goals

| Persona | Goal | Notes |
|---|---|---|
| Hosting platform | Confirm the API server has started before traffic is sent to it | Uses the health route as the start-up check |
| Operator or developer | See what requests were received, how they ended, and why a request failed, without seeing secrets | Reads the request log |
| Frontend application | Receive a readable error message it can show to the user | Reads the `error` text of failed responses |

## 3. Scope

**In scope**
- The health route and its response.
- Request logging: what is recorded, what is removed, and the log level and output format.
- The final error handler: the response and the log entry for failed requests.

**Out of scope**
- Business endpoints and their error cases.
- Sign-in, session storage, and cookie setup (except that cookies are redacted from logs).
- The test-only authentication route that the server can mount (see Q-B06).
- Database health: the health route does not check the database (see Q-B01).
- Frontend behaviour of the notifications and fallback screen (see `requirements-frontend.md`).

## 4. Functional requirements

| ID | Requirement | Priority | Notes | Source |
|---|---|---|---|---|
| APP-BE-01 | A request to the health address returns HTTP 200 with a JSON body whose status is "ok". The body is checked against the shared health response schema before it is sent. | Must | Address is `/api/healthz` | `artifacts/api-server/src/routes/health.ts`, `artifacts/api-server/src/routes/index.ts`, `artifacts/api-server/src/app.ts`, `lib/api-spec/openapi.yaml` |
| APP-BE-02 | The health route needs no sign-in and runs no access check. | Must | | `artifacts/api-server/src/routes/health.ts` |
| APP-BE-03 | If the health response does not match the shared schema, the request is treated as a failed request and the response is the generic failure in APP-BE-10. | Should | Derived from the code, which parses before sending | `artifacts/api-server/src/routes/health.ts`, `artifacts/api-server/src/app.ts` |
| APP-BE-04 | The production start-up health check is configured to use the health address. | Should | Configuration only; no code path | `artifacts/api-server/.replit-artifact/artifact.toml` |
| APP-BE-05 | Each HTTP request is written to the request log when it completes, with a request identifier, the method, the address path, and the final status code. | Must | Address path is logged without query string (APP-BE-06) | `artifacts/api-server/src/app.ts`, `artifacts/api-server/src/lib/logger.ts` |
| APP-BE-06 | The address written to the request log has its query string removed. | Must | | `artifacts/api-server/src/app.ts` |
| APP-BE-07 | Request headers carrying credentials (the authorization header and the cookie header) and the response header that sets cookies are not written to the log. | Must | Removed by redaction and by the request serializer, which writes only the request identifier, method, and address | `artifacts/api-server/src/lib/logger.ts`, `artifacts/api-server/src/app.ts` |
| APP-BE-08 | The log level is taken from the `LOG_LEVEL` setting and is "info" when that setting is not given. | Should | | `artifacts/api-server/src/lib/logger.ts` |
| APP-BE-09 | When the environment is production, the log is written as one JSON record per line. In any other environment it is written with a coloured, readable format. | Should | Pretty format uses a separate transport | `artifacts/api-server/src/lib/logger.ts` |
| APP-BE-10 | When a request fails, the server responds with HTTP 500 and the JSON body `{ "error": "Something went wrong. Please try again." }`. This applies to every error that reaches the final error handler, whatever its cause or its own status code. | Must | The handler does not read the error's status | `artifacts/api-server/src/app.ts` |
| APP-BE-11 | When a request fails, the server writes a log entry at error level with the message "Request failed". The entry does not include the error object, its message, or its stack. | Should | As built; see Q-B03 | `artifacts/api-server/src/app.ts` |
| APP-BE-12 | The failure response carries the text in the `error` field. The frontend shows that text in a notification when it is present (for example, in the comparison and export failure notifications). | Should | Frontend dependency; wording in `requirements-frontend.md` section 4.1 | `artifacts/api-server/src/app.ts`, `artifacts/competitor-lens/src/pages/dashboard.tsx`, `artifacts/competitor-lens/src/pages/admin.tsx` |

## 5. Business rules

- APP-BR-01: Log entries never contain credentials sent in request headers (authorization, cookies, or the response's cookie-setting header). Source: `artifacts/api-server/src/lib/logger.ts`, `artifacts/api-server/src/app.ts`. Corroborated by `replit.md`.
- APP-BR-02: Log entries never contain query strings. Query strings can carry sign-in codes, so the logged address is limited to its path. Source: `artifacts/api-server/src/app.ts`. Corroborated by `replit.md` ("codes/query strings are not logged").
- APP-BR-03: A failed request returns one generic message to the caller regardless of cause. Technical detail is not returned in the response. Source: `artifacts/api-server/src/app.ts`.
- APP-BR-04: The health route reports "ok" only for a response that passes the shared health schema. A response that fails the schema is a failed request, not a healthy one. Source: `artifacts/api-server/src/routes/health.ts`.

## 6. Assumptions

- A-01: "Production" means the environment value is set to production. Any other value, or no value, uses the readable log format.
- A-02: The wording of the per-request log message comes from the logging library's defaults; the code does not set it. This spec does not state that wording.
- A-03: Priorities are inferred from use (Must for behaviour the platform, frontend, or log readers depend on directly). Confirm before treating them as product priorities.
- A-04: The test-only authentication route, mounted in the same application file, is outside this spec.

## 7. Open questions

- Q-B01: The health route reports "ok" whenever the server process answers. It does not check the database or the session store. Confirm this is intended for the start-up check (owner: operations).
- Q-B02: Every failed request returns HTTP 500, including request bodies that are not valid JSON, which are usually a client error (400). Confirm whether client errors should keep their own status (owner: backend).
- Q-B03: The failed-request log entry records no error detail, so diagnosing a failure depends on other logs. Confirm whether the error detail should be recorded at error level (owner: backend).
- Q-B04: `replit.md` lists the API endpoints but does not list the health route. The route is in the API contract and the deployment configuration. Confirm whether `replit.md` should list it (owner: docs).
- Q-B05: No automated test for the health route or request logging was found in the reviewed files. Confirm whether one is wanted (owner: backend).
- Q-B06: The application file also mounts a test-only authentication route under a test address when the environment is test and a test secret is set. It is outside this spec. Confirm it is excluded from production builds (the build step contains an assertion for this) (owner: backend).
- Q-B07: An address under the API prefix that matches no route gets the framework's default not-found response, not the JSON format used for other errors. Confirm whether that is acceptable for the API (owner: backend).
- Q-B08: The frontend does not call the health route. Confirm no frontend use is planned, so the route is used only by the platform (owner: frontend).

No conflicts were found between `replit.md` and the reviewed backend code for request logging. Query strings and OAuth codes are not logged, which matches APP-BR-02.
