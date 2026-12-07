import assert from "node:assert/strict";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { randomBytes, randomUUID } from "node:crypto";
import { createServer } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { asc, count, eq, inArray, sql } from "drizzle-orm";
import {
  aiActorMappingsTable,
  aiAuditLogTable,
  appSettingsTable,
  consentEventsTable,
  comparisonsTable,
  legalDocumentsTable,
  ownerDb,
  ownerPool,
  runtimePool,
  usersTable,
  withUserContext,
} from "@workspace/db";
import { serviceEmail } from "../lib/auth-config";
import { recordGoogleLogin } from "../lib/identities";
import { assertTestAuthGate } from "../lib/test-auth-gate.mjs";
import { sweepStuckComparisons } from "../lib/stuck-comparisons";
import { legalConsentIsRequired, publishLegalDocumentInTransaction } from "../lib/legal-consent";

type ApiBody = Record<string, any>;
type TestSession = { email: string; cookie: string; sid: string };
type TestUser = { id: number; email: string; role: "admin" | "user" };
type ApiServer = { child: ChildProcess; baseUrl: string; output: string[] };
type TrackedComparison = { server: ApiServer; session: TestSession; id: number };

const here = path.dirname(fileURLToPath(import.meta.url));
const artifactDir = path.resolve(here, "../..");
const workspaceDir = path.resolve(artifactDir, "../..");
const TEST_URL = "https://1.1.1.1/";
const sleep = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function reservePort(): Promise<number> {
  const server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => resolve());
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Could not allocate a test API port.");
  const port = address.port;
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

async function startApiServer(options: {
  testSecret: string;
  dailyLimit?: string;
  mockFailureAt?: string;
  mockWebsiteFailureHost?: string;
  aiProvider?: "mock" | "gemini" | "openai" | "firecrawl";
  searchProvider?: "tavily" | "gemini" | "firecrawl";
  liveWebsiteReader?: boolean;
}): Promise<ApiServer> {
  const port = await reservePort();
  const child = spawn(process.execPath, ["--enable-source-maps", path.join(artifactDir, "dist/index.mjs")], {
    cwd: artifactDir,
    env: {
      ...process.env,
      NODE_ENV: "test",
      PORT: String(port),
      AI_PROVIDER: options.aiProvider ?? "mock",
      SEARCH_PROVIDER: options.searchProvider ?? "firecrawl",
      DAILY_LIMIT: options.dailyLimit ?? "2",
      MOCK_WEBSITE_READER: options.liveWebsiteReader ? "" : "empty",
      TEST_AUTH_SECRET: options.testSecret,
      ...(options.mockFailureAt ? { MOCK_PROVIDER_THROW_AT: options.mockFailureAt } : {}),
      ...(options.mockWebsiteFailureHost ? { MOCK_WEBSITE_UNREADABLE_HOST: options.mockWebsiteFailureHost } : {}),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const output: string[] = [];
  child.stdout.setEncoding("utf8").on("data", (data: string) => output.push(data));
  child.stderr.setEncoding("utf8").on("data", (data: string) => output.push(data));
  const server: ApiServer = { child, baseUrl: `http://127.0.0.1:${port}`, output };
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error("Test API exited before becoming ready.");
    try {
      const response = await fetch(`${server.baseUrl}/api/auth/status`, {
        headers: { "x-forwarded-proto": "https" },
      });
      if (response.status === 200) return server;
    } catch {
      // The server is still starting.
    }
    await sleep(100);
  }
  await stopApiServer(server);
  throw new Error("Test API did not become ready within 15 seconds.");
}

async function stopApiServer(server?: ApiServer): Promise<void> {
  if (!server || server.child.exitCode !== null) return;
  await new Promise<void>((resolve) => {
    const timeout = setTimeout(() => {
      server.child.kill("SIGKILL");
      resolve();
    }, 3000);
    server.child.once("exit", () => {
      clearTimeout(timeout);
      resolve();
    });
    server.child.kill("SIGTERM");
  });
}

async function jsonRequest(
  server: ApiServer,
  session: TestSession | null,
  route: string,
  options: { method?: string; body?: unknown; testSecret?: string } = {},
): Promise<{ response: Response; body: ApiBody }> {
  const headers: Record<string, string> = { "x-forwarded-proto": "https" };
  if (options.body !== undefined) headers["content-type"] = "application/json";
  if (session) headers.cookie = session.cookie;
  if (options.testSecret) headers["x-test-auth-secret"] = options.testSecret;
  const response = await fetch(`${server.baseUrl}${route}`, {
    method: options.method ?? "GET",
    headers,
    ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
  });
  const text = await response.text();
  let body: ApiBody = {};
  try {
    body = text ? JSON.parse(text) as ApiBody : {};
  } catch {
    throw new Error(`Expected a JSON response from ${route}; received HTTP ${response.status}.`);
  }
  return { response, body };
}

async function statusRequest(server: ApiServer, session: TestSession, route: string, method: string): Promise<number> {
  const response = await fetch(`${server.baseUrl}${route}`, {
    method,
    headers: { "x-forwarded-proto": "https", cookie: session.cookie },
  });
  return response.status;
}

async function createSession(server: ApiServer, email: string, testSecret: string, requireConsent = false): Promise<TestSession> {
  const { response, body } = await jsonRequest(server, null, "/api/__test/auth/session", {
    method: "POST",
    body: { email, ...(requireConsent ? { requireConsent: true } : {}) },
    testSecret,
  });
  assert.equal(response.status, 201, body.error ?? "Test session creation failed.");
  const setCookie = response.headers.get("set-cookie");
  assert.ok(setCookie, "test session did not set a PostgreSQL-backed cookie");
  const cookie = setCookie.split(";")[0]!;
  const value = decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1));
  const unsigned = value.startsWith("s:") ? value.slice(2) : value;
  const signatureSeparator = unsigned.lastIndexOf(".");
  assert.ok(signatureSeparator > 0, "test session cookie did not contain a signed session id");
  const session = { email, cookie, sid: unsigned.slice(0, signatureSeparator) };
  const current = await jsonRequest(server, session, "/api/auth/me");
  assert.equal(current.response.status, 200);
  assert.equal(current.body.user?.email, email);
  assert.equal(current.body.user?.status, "approved",
    `seeded test user resolved as ${current.body.user?.role ?? "no role"}/${current.body.user?.status ?? "no status"}`);
  return session;
}

async function createPendingConsentSession(server: ApiServer, email: string, testSecret: string): Promise<TestSession> {
  const { response, body } = await jsonRequest(server, null, "/api/__test/auth/pending-consent", {
    method: "POST",
    body: { email },
    testSecret,
  });
  assert.equal(response.status, 201, body.error ?? "Pending consent session creation failed.");
  const setCookie = response.headers.get("set-cookie");
  assert.ok(setCookie, "pending consent session did not set a PostgreSQL-backed cookie");
  const cookie = setCookie.split(";")[0]!;
  const value = decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1));
  const unsigned = value.startsWith("s:") ? value.slice(2) : value;
  const signatureSeparator = unsigned.lastIndexOf(".");
  assert.ok(signatureSeparator > 0, "pending consent cookie did not contain a signed session id");
  return { email, cookie, sid: unsigned.slice(0, signatureSeparator) };
}

async function seedTestUser(email: string, role: "admin" | "user", actorEmail: string): Promise<TestUser> {
  const [user] = await ownerDb.insert(usersTable).values({
    email,
    name: role === "admin" ? "Integration Test Admin" : "Integration Test User",
    role,
    status: "approved",
    isServiceAccount: false,
  }).returning({ id: usersTable.id, email: usersTable.email });
  assert.ok(user);
  await ownerDb.insert(aiActorMappingsTable).values({
    userId: user.id,
    userEmail: user.email,
    aiActorEmail: actorEmail,
    assignedBy: "test:phase3-integration",
  });
  return { ...user, role };
}

async function createComparison(server: ApiServer, session: TestSession, competitorCount?: number): Promise<number> {
  const { response, body } = await jsonRequest(server, session, "/api/comparisons", {
    method: "POST",
    body: {
      inputType: "url",
      inputValue: TEST_URL,
      ...(competitorCount === undefined ? {} : { competitorCount }),
    },
  });
  assert.equal(response.status, 202, body.error ?? "Comparison was not accepted.");
  assert.ok(Number.isSafeInteger(body.id) && body.id > 0, "comparison id was not returned");
  return body.id as number;
}

async function waitForTerminal(
  server: ApiServer,
  session: TestSession,
  comparisonId: number,
  allowed: string[] = ["done", "failed"],
  timeoutMs = 30000,
): Promise<ApiBody> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const { response, body } = await jsonRequest(server, session, `/api/comparisons/${comparisonId}`);
    assert.equal(response.status, 200, body.error ?? `Could not read comparison ${comparisonId}.`);
    if (allowed.includes(body.status)) return body;
    await sleep(300);
  }
  throw new Error(`Comparison ${comparisonId} did not reach a terminal state.`);
}

async function waitForOwnedComparisons(ids: number[]): Promise<void> {
  if (!ids.length) return;
  const deadline = Date.now() + 35000;
  while (Date.now() < deadline) {
    const rows = await ownerDb.select({
      id: comparisonsTable.id,
      status: comparisonsTable.status,
    }).from(comparisonsTable).where(inArray(comparisonsTable.id, ids));
    if (rows.length === ids.length && rows.every((row) => row.status !== "running")) return;
    await sleep(300);
  }
  throw new Error("One or more background comparisons remained running during test cleanup.");
}

async function scenario(t: any, label: string, run: () => Promise<void>): Promise<void> {
  await t.test(label, async () => {
    try {
      await run();
      console.log(`PASS ${label}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "unexpected test failure";
      console.log(`FAIL ${label}: ${message}`);
      throw error;
    }
  });
}

test("Phase 3 authenticated API integration on app_runtime", {
  timeout: process.env.RUN_LIVE_STRIPE_E2E === "1" ? 380000 : 180000,
}, async (t) => {
  const testSecret = randomBytes(32).toString("base64url");
  const suffix = randomUUID();
  const emailFor = (label: string) => `phase3-${label}-${suffix}@example.invalid`;
  const testEmails = ["user-a", "user-b", "admin", "history-admin", "failure-admin", "google-callback", "live-stripe", "consent-declined", "consent-accepted", "consent-existing"].map(emailFor);
  const sessions: TestSession[] = [];
  const tracked: TrackedComparison[] = [];
  const comparisonIds: number[] = [];
  const servers: ApiServer[] = [];
  let settingBefore: typeof appSettingsTable.$inferSelect | undefined;
  let testSetupStarted = false;
  let backgroundWaitError: Error | undefined;
  let primary: ApiServer | undefined;

  try {
    assert.ok(process.env.DATABASE_URL && process.env.APP_DATABASE_URL, "owner and restricted runtime database URLs are required");
    assert.ok(process.env.SESSION_SECRET, "SESSION_SECRET is required for PostgreSQL-backed test sessions");
    const actorEmail = serviceEmail().toLowerCase();
    assert.equal(actorEmail, "adminaibatch6@gmail.com", "integration tests require the requested AI service actor email");

    try {
      execFileSync("pnpm", ["--filter", "@workspace/api-server", "run", "build"], {
        cwd: workspaceDir,
        env: { ...process.env, NODE_ENV: "test" },
        stdio: "pipe",
      });
      console.log("PASS test-only route build gate");
    } catch {
      console.log("FAIL test-only route build gate");
      throw new Error("The test-mode API build or its test-route guard failed.");
    }
    await assertTestAuthGate();
    console.log("PASS test-only session route is gated to test mode with TEST_AUTH_SECRET");

    primary = await startApiServer({ testSecret, dailyLimit: "2" });
    servers.push(primary);
    testSetupStarted = true;
    const [storedSetting] = await ownerDb.select().from(appSettingsTable)
      .where(eq(appSettingsTable.key, "competitor_count")).limit(1);
    assert.ok(storedSetting, "competitor_count setting was not seeded");
    settingBefore = storedSetting;
    const activeLegalDocuments = await ownerDb.select({
      docType: legalDocumentsTable.docType,
      version: legalDocumentsTable.version,
    }).from(legalDocumentsTable).where(eq(legalDocumentsTable.status, "active"));
    assert.equal(activeLegalDocuments.length, 2, "both active legal documents must be seeded");
    const pnVersion = activeLegalDocuments.find((document) => document.docType === "privacy_notice")?.version;
    const tcVersion = activeLegalDocuments.find((document) => document.docType === "terms_conditions")?.version;
    assert.ok(pnVersion && tcVersion, "active Privacy Notice and Terms & Conditions must be available");

    const admin = await seedTestUser(testEmails[2]!, "admin", actorEmail);
    const userA = await seedTestUser(testEmails[0]!, "user", actorEmail);
    const userB = await seedTestUser(testEmails[1]!, "user", actorEmail);
    const historyAdmin = await seedTestUser(testEmails[3]!, "admin", actorEmail);
    const failureAdmin = await seedTestUser(testEmails[4]!, "admin", actorEmail);
    const consentUser = await seedTestUser(testEmails[9]!, "user", actorEmail);

    await scenario(t, "Google callback preserves one active AI mapping across repeat sign-ins", async () => {
      const identity = {
        googleId: `test-google-${suffix}`,
        email: testEmails[5]!,
        name: "Callback Integration User",
        avatarUrl: null,
      };
      const firstLogin = await recordGoogleLogin(identity);
      const secondLogin = await recordGoogleLogin({ ...identity, name: "Updated Callback User" });
      assert.equal(firstLogin.id, secondLogin.id);
      assert.equal(secondLogin.name, "Updated Callback User");
      const mappings = await ownerDb.select().from(aiActorMappingsTable)
        .where(eq(aiActorMappingsTable.userId, firstLogin.id));
      assert.equal(mappings.length, 1);
      assert.equal(mappings[0]?.active, true);
      assert.equal(mappings[0]?.aiActorEmail.toLowerCase(), actorEmail);
    });

    const adminSession = await createSession(primary, admin.email, testSecret);
    const userASession = await createSession(primary, userA.email, testSecret);
    const userBSession = await createSession(primary, userB.email, testSecret);
    const historySession = await createSession(primary, historyAdmin.email, testSecret);
    const failureSession = await createSession(primary, failureAdmin.email, testSecret);
    const consentSession = await createSession(primary, consentUser.email, testSecret, true);
    sessions.push(adminSession, userASession, userBSession, historySession, failureSession, consentSession);

    await scenario(t, "public legal endpoint returns both current Markdown documents", async () => {
      const result = await jsonRequest(primary!, null, "/api/legal/active");
      assert.equal(result.response.status, 200);
      assert.equal(result.body.documents?.length, 2);
      assert.deepEqual(
        result.body.documents.map((document: ApiBody) => document.type).sort(),
        ["privacy_notice", "terms_conditions"],
      );
      assert.ok(result.body.documents.every((document: ApiBody) => typeof document.content === "string" && document.content.length > 0));
    });

    await scenario(t, "first-time decline creates no user and keeps protected APIs blocked", async () => {
      const email = testEmails[7]!;
      const session = await createPendingConsentSession(primary!, email, testSecret);
      sessions.push(session);
      const current = await jsonRequest(primary!, session, "/api/auth/me");
      assert.equal(current.response.status, 200);
      assert.equal(current.body.user, null);
      assert.equal(current.body.consentRequired, true);

      const protectedResponse = await jsonRequest(primary!, session, "/api/comparisons");
      assert.equal(protectedResponse.response.status, 403);
      assert.equal(protectedResponse.body.error, "consent_required");

      const declined = await jsonRequest(primary!, session, "/api/legal/consent", {
        method: "POST",
        body: { decision: "decline", pnVersion, tcVersion },
      });
      assert.equal(declined.response.status, 200, declined.body.error ?? "Decline was not recorded.");
      assert.equal(declined.body.decision, "decline");

      const users = await ownerDb.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email));
      assert.equal(users.length, 0);
      const events = await ownerDb.select().from(consentEventsTable).where(eq(consentEventsTable.email, email));
      assert.equal(events.length, 2);
      assert.ok(events.every((event) => event.action === "declined" && event.userId === null));
      const stillBlocked = await jsonRequest(primary!, session, "/api/settings");
      assert.equal(stillBlocked.response.status, 403);
      assert.equal(stillBlocked.body.error, "consent_required");
    });

    await scenario(t, "first-time acceptance creates a pending user and two acceptance events", async () => {
      const email = testEmails[8]!;
      const session = await createPendingConsentSession(primary!, email, testSecret);
      sessions.push(session);
      const accepted = await jsonRequest(primary!, session, "/api/legal/consent", {
        method: "POST",
        body: { decision: "accept", pnVersion, tcVersion },
      });
      assert.equal(accepted.response.status, 200, accepted.body.error ?? "Acceptance was not recorded.");
      assert.equal(accepted.body.redirectTo, "/pending");
      const [user] = await ownerDb.select().from(usersTable).where(eq(usersTable.email, email));
      assert.ok(user);
      assert.equal(user.status, "pending");
      assert.equal(user.pnVersion, pnVersion);
      assert.equal(user.tcVersion, tcVersion);
      assert.ok(user.pnAcceptedAt && user.tcAcceptedAt);
      const events = await ownerDb.select().from(consentEventsTable).where(eq(consentEventsTable.email, email));
      assert.equal(events.length, 2);
      assert.ok(events.every((event) => event.action === "accepted" && event.userId === user.id));
    });

    await scenario(t, "returning user remains blocked until current versions are accepted", async () => {
      const blocked = await jsonRequest(primary!, consentSession, "/api/comparisons");
      assert.equal(blocked.response.status, 403);
      assert.equal(blocked.body.error, "consent_required");

      const stale = await jsonRequest(primary!, consentSession, "/api/legal/consent", {
        method: "POST",
        body: { decision: "accept", pnVersion: pnVersion + 1, tcVersion },
      });
      assert.equal(stale.response.status, 409);

      const accepted = await jsonRequest(primary!, consentSession, "/api/legal/consent", {
        method: "POST",
        body: { decision: "accept", pnVersion, tcVersion },
      });
      assert.equal(accepted.response.status, 200, accepted.body.error ?? "Current consent was not saved.");
      const [updated] = await ownerDb.select().from(usersTable).where(eq(usersTable.id, consentUser.id));
      assert.equal(updated?.pnVersion, pnVersion);
      assert.equal(updated?.tcVersion, tcVersion);
      assert.ok(updated?.pnAcceptedAt && updated.tcAcceptedAt);
      const allowed = await jsonRequest(primary!, consentSession, "/api/settings");
      assert.equal(allowed.response.status, 200);
    });

    await scenario(t, "publishing a legal version atomically replaces the active row", async () => {
      const activePn = activeLegalDocuments.find((document) => document.docType === "privacy_notice");
      assert.ok(activePn);
      const nextDocuments = activeLegalDocuments.map((document) =>
        document.docType === "privacy_notice" ? { ...document, version: document.version + 1 } : document);
      assert.equal(legalConsentIsRequired({ pnVersion, tcVersion }, activeLegalDocuments), false);
      assert.equal(legalConsentIsRequired({ pnVersion, tcVersion }, nextDocuments), true);

      await withUserContext(admin.id, async (tx) => {
        await tx.execute(sql`SAVEPOINT legal_publish_integration_test`);
        try {
          const published = await publishLegalDocumentInTransaction(
            tx, "privacy_notice", "# Temporary test version", admin.email,
          );
          assert.equal(published.version, activePn.version + 1);
          assert.equal(published.status, "active");
          const privacyHistory = await tx.select({
            version: legalDocumentsTable.version,
            status: legalDocumentsTable.status,
          }).from(legalDocumentsTable).where(eq(legalDocumentsTable.docType, "privacy_notice"));
          assert.equal(privacyHistory.filter((document: { status: string }) => document.status === "active").length, 1);
          assert.ok(privacyHistory.some((document: { version: number; status: string }) => document.version === activePn.version && document.status === "inactive"));
        } finally {
          await tx.execute(sql`ROLLBACK TO SAVEPOINT legal_publish_integration_test`);
        }
      });
      const current = await ownerDb.select({
        version: legalDocumentsTable.version,
        status: legalDocumentsTable.status,
      }).from(legalDocumentsTable).where(eq(legalDocumentsTable.docType, "privacy_notice"));
      assert.equal(current.filter((document: { status: string }) => document.status === "active").length, 1);
      assert.ok(current.some((document: { version: number; status: string }) => document.version === activePn.version && document.status === "active"));
      assert.ok(!current.some((document: { version: number; status: string }) => document.version === activePn.version + 1));
    });

    await scenario(t, "non-admin cannot publish legal documents and no update/delete API exists", async () => {
      const denied = await jsonRequest(primary!, userASession, "/api/admin/legal-documents", {
        method: "POST",
        body: { docType: "privacy_notice", content: "# Not allowed" },
      });
      assert.equal(denied.response.status, 403);
      assert.equal(await statusRequest(primary!, adminSession, "/api/admin/legal-documents/1", "PATCH"), 404);
      assert.equal(await statusRequest(primary!, adminSession, "/api/admin/legal-documents/1", "DELETE"), 404);
    });

    const seededCount = await jsonRequest(primary, adminSession, "/api/admin/settings", {
      method: "PATCH",
      body: { maxCompetitors: 5, defaultCompetitors: 2 },
    });
    assert.equal(seededCount.response.status, 200, seededCount.body.error ?? "Could not prepare the configured competitor count.");
    assert.equal(seededCount.body.maxCompetitors, 5);
    assert.equal(seededCount.body.defaultCompetitors, 2);

    await scenario(t, "1 full mock comparison uses the default two competitors and five successful audit rows", async () => {
      const settings = await jsonRequest(primary!, userASession, "/api/settings");
      assert.equal(settings.response.status, 200);
      const id = await createComparison(primary!, userASession);
      comparisonIds.push(id);
      tracked.push({ server: primary!, session: userASession, id });
      const detail = await waitForTerminal(primary!, userASession, id, ["done"]);
      assert.equal(detail.status, "done");
      assert.equal(detail.progressStep, 5);
      assert.equal(settings.body.defaultCompetitors, 2);
      assert.equal(detail.competitorCountUsed, settings.body.defaultCompetitors);
      assert.equal(detail.competitors?.competitors?.length, settings.body.defaultCompetitors);
      assert.equal(detail.processedByEmail?.toLowerCase(), actorEmail);
      assert.ok(detail.processedAt);

      const audits = await ownerDb.select().from(aiAuditLogTable)
        .where(eq(aiAuditLogTable.comparisonId, id))
        .orderBy(asc(aiAuditLogTable.createdAt), asc(aiAuditLogTable.id));
      assert.deepEqual(audits.map((row) => row.action), [
        "find_competitors", "scrape", "compare", "swot", "save_result",
      ]);
      assert.equal(audits.length, 5);
      assert.ok(audits.every((row) => row.actorEmail.toLowerCase() === actorEmail));
      assert.ok(audits.every((row) => row.onBehalfOfUserId === userA.id));
      assert.ok(audits.every((row) => row.success === true));
    });

    await scenario(t, "stuck comparison sweeper fails old runs with one service audit row", async () => {
      const createdAt = new Date(Date.now() - 11 * 60 * 1000);
      const [stale] = await ownerDb.insert(comparisonsTable).values({
        ownerUserId: userB.id,
        inputType: "text",
        inputValue: "An interrupted integration-test comparison.",
        aiProvider: "mock",
        status: "running",
        progressStep: 3,
        createdAt,
        competitorCountUsed: 2,
      }).returning({ id: comparisonsTable.id });
      assert.ok(stale);
      comparisonIds.push(stale.id);

      const failedCount = await sweepStuckComparisons(new Date());
      assert.equal(failedCount, 1);
      const [updated] = await ownerDb.select({
        status: comparisonsTable.status,
        error: comparisonsTable.error,
        processedByEmail: comparisonsTable.processedByEmail,
        processedAt: comparisonsTable.processedAt,
      }).from(comparisonsTable).where(eq(comparisonsTable.id, stale.id));
      assert.equal(updated?.status, "failed");
      assert.equal(updated?.error, "Interrupted, please retry");
      assert.equal(updated?.processedByEmail?.toLowerCase(), actorEmail);
      assert.ok(updated?.processedAt);

      const auditRows = await ownerDb.select().from(aiAuditLogTable)
        .where(eq(aiAuditLogTable.comparisonId, stale.id));
      assert.equal(auditRows.length, 1);
      assert.equal(auditRows[0]?.action, "save_result");
      assert.equal(auditRows[0]?.actorEmail.toLowerCase(), actorEmail);
      assert.equal(auditRows[0]?.onBehalfOfUserId, userB.id);
      assert.equal(auditRows[0]?.success, false);
      assert.equal(auditRows[0]?.error, "Interrupted, please retry");
    });

    await scenario(t, "2 maximum competitor count is enforced and changes apply without rebuilding", async () => {
      const tooMany = await jsonRequest(primary!, userASession, "/api/comparisons", {
        method: "POST",
        body: { inputType: "url", inputValue: TEST_URL, competitorCount: 6 },
      });
      assert.equal(tooMany.response.status, 400);
      assert.match(String(tooMany.body.error), /between 1 and 5/);

      const atMaximumId = await createComparison(primary!, adminSession, 5);
      comparisonIds.push(atMaximumId);
      tracked.push({ server: primary!, session: adminSession, id: atMaximumId });
      const atMaximum = await waitForTerminal(primary!, adminSession, atMaximumId, ["done"]);
      assert.equal(atMaximum.competitorCountUsed, 5);
      assert.equal(atMaximum.competitors?.competitors?.length, 5);

      const changed = await jsonRequest(primary!, adminSession, "/api/admin/settings", {
        method: "PATCH",
        body: { maxCompetitors: 3, defaultCompetitors: 2 },
      });
      assert.equal(changed.response.status, 200, changed.body.error ?? "Could not change competitor count.");
      assert.equal(changed.body.maxCompetitors, 3);

      const nowTooMany = await jsonRequest(primary!, userASession, "/api/comparisons", {
        method: "POST",
        body: { inputType: "url", inputValue: TEST_URL, competitorCount: 4 },
      });
      assert.equal(nowTooMany.response.status, 400);
      assert.match(String(nowTooMany.body.error), /between 1 and 3/);

      const id = await createComparison(primary!, userASession, 3);
      comparisonIds.push(id);
      tracked.push({ server: primary!, session: userASession, id });
      const detail = await waitForTerminal(primary!, userASession, id, ["done"]);
      assert.equal(detail.competitorCountUsed, 3);
      assert.equal(detail.competitors?.competitors?.length, 3);
      const earlier = await jsonRequest(primary!, userASession, `/api/comparisons/${tracked[0]!.id}`);
      assert.equal(earlier.response.status, 200);
      assert.equal(earlier.body.competitorCountUsed, 2);
      assert.equal(earlier.body.competitors?.competitors?.length, 2);
    });

    await scenario(t, "3 daily limit returns friendly 429 while admins are exempt", async () => {
      const limited = await jsonRequest(primary!, userASession, "/api/comparisons", {
        method: "POST",
        body: { inputType: "url", inputValue: TEST_URL },
      });
      assert.equal(limited.response.status, 429);
      assert.match(String(limited.body.error), /daily analysis limit/i);

      for (let index = 0; index < 3; index += 1) {
        const id = await createComparison(primary!, adminSession);
        comparisonIds.push(id);
        tracked.push({ server: primary!, session: adminSession, id });
      }
    });

    await scenario(t, "4 latest-five history is newest first and retains all six database rows", async () => {
      const historyIds: number[] = [];
      for (let index = 0; index < 6; index += 1) {
        const id = await createComparison(primary!, historySession);
        historyIds.push(id);
        comparisonIds.push(id);
        tracked.push({ server: primary!, session: historySession, id });
        await sleep(20);
      }
      const history = await jsonRequest(primary!, historySession, "/api/comparisons");
      assert.equal(history.response.status, 200);
      assert.equal(history.body.items.length, 5);
      assert.deepEqual(history.body.items.map((item: ApiBody) => item.id), historyIds.slice().reverse().slice(0, 5));
      const oldest = await jsonRequest(primary!, historySession, `/api/comparisons/${historyIds[0]}`);
      assert.equal(oldest.response.status, 404);
      const [ownerCount] = await ownerDb.select({ value: count() }).from(comparisonsTable)
        .where(eq(comparisonsTable.ownerUserId, historyAdmin.id));
      assert.equal(Number(ownerCount?.value ?? 0), 6);
    });

    await scenario(t, "5 API isolation hides another user's comparison and blocks non-admin admin access", async () => {
      const foreign = await jsonRequest(primary!, userBSession, `/api/comparisons/${tracked[0]!.id}`);
      assert.equal(foreign.response.status, 404);
      const adminEndpoint = await jsonRequest(primary!, userASession, "/api/admin/settings");
      assert.equal(adminEndpoint.response.status, 403);
      const vendorFailures = await jsonRequest(primary!, userASession, "/api/admin/vendor-failures");
      assert.equal(vendorFailures.response.status, 403);
      const invalidVendorFailurePeriod = await jsonRequest(primary!, userASession, "/api/admin/vendor-failures?period=2d");
      assert.equal(invalidVendorFailurePeriod.response.status, 403);
    });

    await scenario(t, "6 CSV and PDF reports include full results, dynamic counts, and enforce owner/admin access", async () => {
      const reportProducts = [
        {
          product: { name: "Test Subject", officialUrl: "https://subject.example", oneLiner: "The submitted product." },
          sourceUrls: ["https://subject.example/pricing", "https://subject.example/features"],
          evidenceStatus: "verified",
          pricingTiers: [{ name: "Team", price: "$12/month", description: "Per user" }],
          hasFreePlan: true, hasFreeTrial: false, keyFeatures: ["Workflow automation"],
          marketPosition: "Established workflow product.", toneOfVoice: "Direct and practical.", currentOffers: [],
        },
        {
          product: { name: "Test Rival", officialUrl: "https://rival.example", oneLiner: "A competing product." },
          sourceUrls: ["https://rival.example/pricing"],
          evidenceStatus: "incomplete",
          pricingTiers: [{ name: "Growth", price: "$18/month", description: "Per user" }],
          hasFreePlan: false, hasFreeTrial: true, keyFeatures: ["Audit history"],
          marketPosition: "A focused alternative.", toneOfVoice: "Technical and concise.", currentOffers: ["Annual discount"],
        },
        {
          product: { name: "Second Rival", officialUrl: "https://second-rival.example", oneLiner: "Another competing product." },
          sourceUrls: [],
          evidenceStatus: "unverified",
          pricingTiers: [{ name: "Business", price: "$24/month", description: "Per user" }],
          hasFreePlan: false, hasFreeTrial: false, keyFeatures: ["Team reporting"],
          marketPosition: "An enterprise option.", toneOfVoice: "Formal.", currentOffers: [],
        },
      ];
      const expectedEvidenceStatuses = [
        ["Test Subject", "https://subject.example", "Complete: verified"],
        ["Test Rival", "https://rival.example", "Partial: incomplete"],
        ["Second Rival", "https://second-rival.example", "No readable evidence: unverified"],
      ] as const;
      const block = {
        strengths: ["Clear onboarding."],
        weaknesses: ["Limited reporting."],
        opportunities: ["Add team insights."],
        threats: ["Lower-priced alternatives."],
      };
      const [reportRow] = await ownerDb.insert(comparisonsTable).values({
        ownerUserId: userA.id,
        inputType: "url",
        inputValue: "https://subject.example",
        aiProvider: "mock",
        status: "done",
        progressStep: 5,
        competitors: {
          subject: reportProducts[0]!.product,
          competitors: reportProducts.slice(1).map((product) => product.product),
        },
        comparison: {
          products: reportProducts,
          featureMatrix: {
            productNames: reportProducts.map((product) => product.product.name),
            features: [
              { name: "Workflow automation", coverage: [true, false, true] },
              { name: "Audit history", coverage: [true, true, false] },
            ],
          },
          executiveSummary: "Test Subject has balanced coverage across the category.",
          typicalPriceRange: "$12–$24 per month",
        },
        swot: {
          competitors: reportProducts.slice(1).map(({ product }) => ({
            productName: product.name,
            officialUrl: product.officialUrl,
            relativeToSubject: block,
          })),
          overall: block,
        },
        summary: "Test Subject has balanced coverage across the category.",
        processedByEmail: actorEmail,
        processedAt: new Date(),
        competitorCountUsed: 2,
      }).returning({ id: comparisonsTable.id });
      assert.ok(reportRow);
      const reportId = reportRow.id;
      comparisonIds.push(reportId);
      const requestReport = async (session: TestSession, route: string) => fetch(`${primary!.baseUrl}${route}`, {
        headers: { "x-forwarded-proto": "https", cookie: session.cookie },
      });

      const csv = await requestReport(userASession, `/api/comparisons/${reportId}/report.csv`);
      assert.equal(csv.status, 200);
      assert.match(csv.headers.get("content-type") ?? "", /text\/csv/i);
      assert.match(csv.headers.get("content-disposition") ?? "", /attachment/i);
      const csvText = await csv.text();
      assert.ok(csvText.includes('"Competitors","2"'));
      assert.ok(csvText.includes("Executive summary"));
      assert.ok(csvText.includes("Test Subject has balanced coverage"));
      assert.ok(csvText.includes("Comparison table"));
      assert.ok(csvText.includes("Test Rival"));
      assert.ok(csvText.includes("https://subject.example/pricing"));
      assert.ok(csvText.includes("https://rival.example/pricing"));
      assert.ok(csvText.includes("Feature matrix"));
      assert.ok(csvText.includes("Workflow automation"));
      assert.ok(csvText.includes("SWOT"));
      assert.ok(csvText.includes("Clear onboarding."));
      assert.ok(csvText.includes("Overall comparison"));
      for (const [productName, , status] of expectedEvidenceStatuses) {
        const row = csvText.split("\r\n").find((line) => line.startsWith(`"${productName}"`));
        assert.ok(row, `CSV should contain a row for ${productName}`);
        assert.ok(row.includes(status), `${productName}'s CSV row should include ${status}`);
      }

      const pdf = await requestReport(userASession, `/api/comparisons/${reportId}/report.pdf`);
      assert.equal(pdf.status, 200);
      assert.match(pdf.headers.get("content-type") ?? "", /application\/pdf/i);
      const pdfText = Buffer.from(await pdf.arrayBuffer()).toString("ascii");
      assert.ok(pdfText.startsWith("%PDF-1.4"));
      assert.ok(pdfText.includes("2 competitors"));
      assert.ok(pdfText.includes("Test Rival"));
      assert.ok(pdfText.includes("Evidence source: https://subject.example/pricing"));
      assert.ok(pdfText.includes("Evidence source: https://rival.example/pricing"));
      assert.ok(pdfText.includes("Evidence sources: None saved"));
      assert.ok(pdfText.includes("Clear onboarding."));
      for (const [index, [productName, officialUrl, status]] of expectedEvidenceStatuses.entries()) {
        const vendorPosition = pdfText.indexOf(`${productName} - ${officialUrl}`);
        const nextVendor = expectedEvidenceStatuses[index + 1];
        const nextVendorPosition = nextVendor
          ? pdfText.indexOf(`${nextVendor[0]} - ${nextVendor[1]}`)
          : pdfText.indexOf("FEATURE MATRIX");
        assert.notEqual(vendorPosition, -1, `PDF should contain ${productName}`);
        const statusPosition = pdfText.indexOf(`Evidence status: ${status}`, vendorPosition);
        assert.ok(statusPosition > vendorPosition && statusPosition < nextVendorPosition,
          `${productName}'s PDF section should include ${status}`);
      }

      for (const format of ["csv", "pdf"]) {
        const foreign = await requestReport(userBSession, `/api/comparisons/${reportId}/report.${format}`);
        assert.equal(foreign.status, 404, `${format} export should hide another user's report`);
      }
      const admin = await requestReport(adminSession, `/api/admin/comparisons/${reportId}/report.csv`);
      assert.equal(admin.status, 200, "administrator should be able to export a user's report");
      const adminPdf = await requestReport(adminSession, `/api/admin/comparisons/${reportId}/report.pdf`);
      assert.equal(adminPdf.status, 200, "administrator should be able to export a user's PDF report");
      assert.match(adminPdf.headers.get("content-type") ?? "", /application\/pdf/i);
      assert.match(adminPdf.headers.get("content-disposition") ?? "", /attachment/i);
      const adminPdfBytes = Buffer.from(await adminPdf.arrayBuffer());
      assert.ok(adminPdfBytes.toString("ascii").startsWith("%PDF-1.4"), "administrator should receive a valid PDF");

      const nonAdminAdminPdf = await requestReport(userASession, `/api/admin/comparisons/${reportId}/report.pdf`);
      assert.equal(nonAdminAdminPdf.status, 403, "non-admin users must not download reports through the admin route");

      const [unfinishedRow] = await ownerDb.insert(comparisonsTable).values({
        ownerUserId: userA.id,
        inputType: "url",
        inputValue: "https://unfinished.example",
        aiProvider: "mock",
        status: "running",
        progressStep: 2,
      }).returning({ id: comparisonsTable.id });
      const [missingDataRow] = await ownerDb.insert(comparisonsTable).values({
        ownerUserId: userA.id,
        inputType: "url",
        inputValue: "https://missing-report-data.example",
        aiProvider: "mock",
        status: "done",
        progressStep: 5,
      }).returning({ id: comparisonsTable.id });
      assert.ok(unfinishedRow);
      assert.ok(missingDataRow);

      const invalidReports = [
        { id: unfinishedRow.id, condition: "unfinished comparison" },
        { id: missingDataRow.id, condition: "completed comparison with missing report data" },
      ];
      const reportRouteBases = [
        { session: userASession, prefix: "/api/comparisons" },
        { session: adminSession, prefix: "/api/admin/comparisons" },
      ];
      for (const report of invalidReports) {
        for (const { session, prefix } of reportRouteBases) {
          for (const format of ["csv", "pdf"]) {
            const response = await requestReport(session, `${prefix}/${report.id}/report.${format}`);
            assert.equal(
              response.status,
              409,
              `${format.toUpperCase()} downloads should be blocked for a ${report.condition}`,
            );
            const body = await response.json() as ApiBody;
            assert.match(String(body.error), /available after the comparison is complete|missing report data/i);
          }
        }
      }
    });

    await scenario(t, "7 API rejects localhost, private IPv4 and link-local metadata URLs", async () => {
      for (const url of ["http://localhost", "http://10.0.0.1", "http://169.254.169.254"]) {
        const blocked = await jsonRequest(primary!, userASession, "/api/comparisons", {
          method: "POST",
          body: { inputType: "url", inputValue: url },
        });
        assert.equal(blocked.response.status, 400, `${url} should be rejected before quota checks`);
      }
    });

    await scenario(t, "8 one unreadable vendor is marked unverified and named in the scrape audit log", async () => {
      const partiallyAvailableServer = await startApiServer({
        testSecret,
        dailyLimit: "2",
        mockWebsiteFailureHost: "evernote.com",
      });
      servers.push(partiallyAvailableServer);
      const session = await createSession(partiallyAvailableServer, failureAdmin.email, testSecret);
      sessions.push(session);
      const baselineByPeriod = new Map<string, ApiBody>();
      for (const period of ["all", "7d", "30d", "90d"] as const) {
        const suffix = period === "all" ? "?period=all" : `?period=${period}`;
        const baseline = await jsonRequest(partiallyAvailableServer, session, `/api/admin/vendor-failures${suffix}`);
        assert.equal(baseline.response.status, 200);
        baselineByPeriod.set(period, baseline.body);
      }
      const id = await createComparison(partiallyAvailableServer, session);
      comparisonIds.push(id);
      tracked.push({ server: partiallyAvailableServer, session, id });
      const detail = await waitForTerminal(partiallyAvailableServer, session, id, ["done"]);
      assert.equal(detail.status, "done");
      const unavailable = detail.comparison?.products?.find((product: ApiBody) => product.product?.name === "Evernote");
      assert.equal(unavailable?.evidenceStatus, "unverified");
      assert.deepEqual(unavailable?.sourceUrls, []);
      const audits = await ownerDb.select().from(aiAuditLogTable)
        .where(eq(aiAuditLogTable.comparisonId, id));
      const scrape = audits.find((row) => row.action === "scrape");
      assert.ok(scrape?.success);
      assert.match(scrape?.error ?? "", /Evernote \(https:\/\/evernote\.com\).*Injected website read failure/i);

      const vendorFailures = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures");
      assert.equal(vendorFailures.response.status, 200);
      const evernote = vendorFailures.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com");
      assert.ok(evernote);
      assert.equal(evernote.vendorName, "Evernote");
      const baselineEvernoteCount = (period: string) =>
        baselineByPeriod.get(period)?.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com")?.affectedComparisonCount ?? 0;
      assert.ok(evernote.affectedComparisonCount >= baselineEvernoteCount("all") + 1);
      assert.match(evernote.latestFailureReason, /Injected website read failure/i);
      assert.ok(Number.isFinite(Date.parse(evernote.latestFailureAt)));
      const currentSevenDays = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=7d");
      const currentThirtyDays = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=30d");
      const currentNinetyDays = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=90d");
      const currentFailureCounts = {
        all: evernote.affectedComparisonCount,
        sevenDays: currentSevenDays.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com")?.affectedComparisonCount ?? 0,
        thirtyDays: currentThirtyDays.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com")?.affectedComparisonCount ?? 0,
        ninetyDays: currentNinetyDays.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com")?.affectedComparisonCount ?? 0,
      };

      const [olderComparison] = await ownerDb.insert(comparisonsTable).values({
        ownerUserId: userA.id,
        inputType: "url",
        inputValue: "https://history-fixture.example",
        aiProvider: "mock",
        status: "failed",
        error: "Historical integration fixture",
        competitorCountUsed: 2,
      }).returning({ id: comparisonsTable.id });
      assert.ok(olderComparison);
      const olderComparisonId = olderComparison.id;
      comparisonIds.push(olderComparisonId);
      await ownerDb.insert(aiAuditLogTable).values({
        comparisonId: olderComparisonId,
        onBehalfOfUserId: userA.id,
        actorEmail,
        action: "scrape",
        success: false,
        error: "Vendor website evidence unavailable or incomplete: Evernote (https://evernote.com) — Older injected failure",
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
      });

      const invalidPeriod = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=2d");
      assert.equal(invalidPeriod.response.status, 400);
      const allTime = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=all");
      const defaultPeriod = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures");
      const last7Days = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=7d");
      const last30Days = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=30d");
      const last90Days = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures?period=90d");
      const allTimeEvernote = allTime.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com");
      const defaultPeriodEvernote = defaultPeriod.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com");
      const last7DaysEvernote = last7Days.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com");
      const last30DaysEvernote = last30Days.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com");
      const last90DaysEvernote = last90Days.body.vendors.find((vendor: ApiBody) => vendor.site === "https://evernote.com");
      assert.equal(allTime.response.status, 200);
      assert.equal(defaultPeriod.response.status, 200);
      assert.equal(last7Days.response.status, 200);
      assert.equal(last30Days.response.status, 200);
      assert.equal(last90Days.response.status, 200);
      assert.ok((allTimeEvernote?.affectedComparisonCount ?? 0) >= currentFailureCounts.all + 1);
      assert.ok((defaultPeriodEvernote?.affectedComparisonCount ?? 0) >= currentFailureCounts.all);
      assert.equal(last7DaysEvernote?.affectedComparisonCount, currentFailureCounts.sevenDays);
      assert.equal(last30DaysEvernote?.affectedComparisonCount, currentFailureCounts.thirtyDays);
      assert.ok((last90DaysEvernote?.affectedComparisonCount ?? 0) >= currentFailureCounts.ninetyDays + 1);
      assert.match(last7DaysEvernote?.latestFailureReason ?? "", /Injected website read failure/i);
      assert.match(last30DaysEvernote?.latestFailureReason ?? "", /Injected website read failure/i);
      assert.match(last90DaysEvernote?.latestFailureReason ?? "", /Injected website read failure/i);
      const baselineRecentFailureCount = baselineByPeriod.get("all")?.spike.recentFailureCount ?? 0;
      const currentRecentFailureCount = defaultPeriod.body.spike.recentFailureCount;
      assert.ok(currentRecentFailureCount >= baselineRecentFailureCount + 1);
      await ownerDb.insert(aiAuditLogTable).values([
        {
          comparisonId: olderComparisonId,
          onBehalfOfUserId: userA.id,
          actorEmail,
          action: "scrape",
          success: false,
          error: "Unrelated scrape processing error",
        },
        {
          comparisonId: olderComparisonId,
          onBehalfOfUserId: userA.id,
          actorEmail,
          action: "compare",
          success: false,
          error: "Vendor website evidence unavailable or incomplete: Ignored (https://ignored.example) — Not a scrape audit",
        },
      ]);
      const unrelatedFailures = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures");
      assert.equal(unrelatedFailures.response.status, 200);
      assert.equal(unrelatedFailures.body.spike.recentFailureCount, currentRecentFailureCount);

      await ownerDb.insert(aiAuditLogTable).values(Array.from({ length: 5 }, (_, index) => ({
        comparisonId: olderComparisonId,
        onBehalfOfUserId: userA.id,
        actorEmail,
        action: "scrape" as const,
        success: false,
        error: `Vendor website evidence unavailable or incomplete: Spike Vendor ${index} (https://spike-${index}.example) — Injected spike failure`,
      })));
      const spikeResponse = await jsonRequest(partiallyAvailableServer, session, "/api/admin/vendor-failures");
      assert.equal(spikeResponse.response.status, 200);
      assert.equal(spikeResponse.body.spike.recentFailureCount, currentRecentFailureCount + 5);
      assert.equal(spikeResponse.body.spike.threshold, 5);
      assert.equal(spikeResponse.body.spike.windowHours, 24);
      assert.equal(spikeResponse.body.spike.triggered, true);
    });

    await scenario(t, "9 mock provider failure marks the comparison failed and appends a failed audit row", async () => {
      const failingServer = await startApiServer({
        testSecret,
        dailyLimit: "2",
        mockFailureAt: "find_competitors",
      });
      servers.push(failingServer);
      const failingSession = await createSession(failingServer, failureAdmin.email, testSecret);
      sessions.push(failingSession);
      const id = await createComparison(failingServer, failingSession);
      comparisonIds.push(id);
      tracked.push({ server: failingServer, session: failingSession, id });
      const detail = await waitForTerminal(failingServer, failingSession, id, ["failed"]);
      assert.equal(detail.status, "failed");
      assert.match(String(detail.error), /Injected mock provider failure for integration testing/i);
      assert.equal(detail.processedByEmail?.toLowerCase(), actorEmail);
      assert.ok(detail.processedAt);
      const audits = await ownerDb.select().from(aiAuditLogTable)
        .where(eq(aiAuditLogTable.comparisonId, id));
      assert.equal(audits.length, 1);
      assert.equal(audits[0]?.action, "find_competitors");
      assert.equal(audits[0]?.actorEmail.toLowerCase(), actorEmail);
      assert.equal(audits[0]?.onBehalfOfUserId, failureAdmin.id);
      assert.equal(audits[0]?.success, false);
      assert.match(audits[0]?.error ?? "", /Injected mock provider failure for integration testing/i);
    });

    if (process.env.RUN_LIVE_STRIPE_E2E === "1") {
      await scenario(t, "10 live Stripe analysis uses Tavily search and Gemini analysis", async () => {
        assert.ok(process.env.TAVILY_API_KEY, "TAVILY_API_KEY is required for the live check");
        assert.ok(process.env.GEMINI_API_KEY, "GEMINI_API_KEY is required for the live check");
        const liveServer = await startApiServer({
          testSecret,
          dailyLimit: "10",
          aiProvider: "gemini",
          searchProvider: "tavily",
          liveWebsiteReader: true,
        });
        servers.push(liveServer);
        const liveAdmin = await seedTestUser(testEmails[6]!, "admin", actorEmail);
        const liveSession = await createSession(liveServer, liveAdmin.email, testSecret);
        sessions.push(liveSession);
        const created = await jsonRequest(liveServer, liveSession, "/api/comparisons", {
          method: "POST",
          body: {
            inputType: "url",
            inputValue: "https://stripe.com/",
            competitorCount: 2,
          },
        });
        assert.equal(created.response.status, 202, created.body.error ?? "Live comparison was not accepted.");
        const comparisonId = created.body.id as number;
        comparisonIds.push(comparisonId);
        tracked.push({ server: liveServer, session: liveSession, id: comparisonId });

        const detail = await waitForTerminal(liveServer, liveSession, comparisonId, ["done", "failed"], 280_000);
        const auditRows = await ownerDb.select({
          action: aiAuditLogTable.action,
          actorEmail: aiAuditLogTable.actorEmail,
          onBehalfOfUserId: aiAuditLogTable.onBehalfOfUserId,
          durationMs: aiAuditLogTable.durationMs,
          success: aiAuditLogTable.success,
          provider: aiAuditLogTable.provider,
          model: aiAuditLogTable.model,
          error: aiAuditLogTable.error,
        }).from(aiAuditLogTable)
          .where(eq(aiAuditLogTable.comparisonId, comparisonId))
          .orderBy(asc(aiAuditLogTable.id));
        const competitorNames = Array.isArray(detail.competitors?.competitors)
          ? detail.competitors.competitors.map((product: ApiBody) => String(product.name))
          : [];
        console.log(`LIVE_STRIPE final_status=${String(detail.status)} competitor_count=${competitorNames.length} competitors=${competitorNames.join("|")}`);
        console.log(`LIVE_STRIPE app_error=${String(detail.error ?? "none")}`);
        for (const row of auditRows) {
          console.log(`LIVE_STRIPE step=${row.action} duration_ms=${row.durationMs} provider=${row.provider} model=${row.model ?? "none"} success=${row.success}`);
          if (row.error) console.log(`LIVE_STRIPE audit_error=${row.error}`);
        }

        assert.equal(detail.status, "done", String(detail.error ?? "Live Stripe comparison did not complete."));
        assert.equal(detail.progressStep, 5);
        assert.equal(detail.competitorCountUsed, 2);
        assert.equal(competitorNames.length, 2);
        assert.equal(detail.processedByEmail?.toLowerCase(), actorEmail);
        assert.ok(detail.processedAt);
        assert.deepEqual(auditRows.map((row) => row.action), [
          "find_competitors",
          "scrape",
          "compare",
          "swot",
          "save_result",
        ]);
        assert.ok(auditRows.every((row) =>
          row.success && row.actorEmail.toLowerCase() === actorEmail &&
          row.onBehalfOfUserId === liveAdmin.id));
      });
    }
  } finally {
    if (testSetupStarted) {
      try {
        await waitForOwnedComparisons(comparisonIds);
      } catch (error) {
        backgroundWaitError = error instanceof Error ? error : new Error("Background comparison cleanup timed out.");
      }
    }
    await Promise.all(servers.map((server) => stopApiServer(server)));

    try {
      const testUsers = await ownerDb.select({ id: usersTable.id, email: usersTable.email })
        .from(usersTable).where(inArray(usersTable.email, testEmails));
      const userIds = testUsers.map((user) => user.id);
      const owned = userIds.length
        ? await ownerDb.select({ id: comparisonsTable.id }).from(comparisonsTable).where(inArray(comparisonsTable.ownerUserId, userIds))
        : [];
      const ownedIds = owned.map((row) => row.id);
      if (ownedIds.length) {
        await ownerDb.delete(aiAuditLogTable).where(inArray(aiAuditLogTable.comparisonId, ownedIds));
        await ownerDb.delete(comparisonsTable).where(inArray(comparisonsTable.id, ownedIds));
      }
      await ownerDb.delete(consentEventsTable).where(inArray(consentEventsTable.email, testEmails));
      if (userIds.length) {
        await ownerDb.delete(aiActorMappingsTable).where(inArray(aiActorMappingsTable.userId, userIds));
      }
      await ownerPool.query(
        "DELETE FROM public.sessions WHERE sid = ANY($1::text[]) OR sess->>'userId' = ANY($2::text[])",
        [sessions.map((session) => session.sid), userIds.map(String)],
      );
      if (userIds.length) await ownerDb.delete(usersTable).where(inArray(usersTable.id, userIds));
      if (settingBefore) {
        await ownerDb.update(appSettingsTable).set({
          value: settingBefore.value,
          description: settingBefore.description,
          updatedByEmail: settingBefore.updatedByEmail,
          updatedAt: settingBefore.updatedAt,
        }).where(eq(appSettingsTable.key, settingBefore.key));
      }

      const remainingUsers = await ownerDb.select({ id: usersTable.id }).from(usersTable)
        .where(inArray(usersTable.email, testEmails));
      const remainingComparisons = userIds.length
        ? await ownerDb.select({ id: comparisonsTable.id }).from(comparisonsTable).where(inArray(comparisonsTable.ownerUserId, userIds))
        : [];
      const remainingMappings = userIds.length
        ? await ownerDb.select({ id: aiActorMappingsTable.id }).from(aiActorMappingsTable).where(inArray(aiActorMappingsTable.userId, userIds))
        : [];
      const remainingAudits = ownedIds.length
        ? await ownerDb.select({ id: aiAuditLogTable.id }).from(aiAuditLogTable).where(inArray(aiAuditLogTable.comparisonId, ownedIds))
        : [];
      const remainingSessions = await ownerPool.query(
        "SELECT count(*)::int AS value FROM public.sessions WHERE sid = ANY($1::text[]) OR sess->>'userId' = ANY($2::text[])",
        [sessions.map((session) => session.sid), userIds.map(String)],
      );
      const [restoredSetting] = settingBefore
        ? await ownerDb.select().from(appSettingsTable).where(eq(appSettingsTable.key, settingBefore.key)).limit(1)
        : [];
      assert.equal(
        remainingUsers.length + remainingComparisons.length + remainingMappings.length + remainingAudits.length
          + Number(remainingSessions.rows[0]?.value ?? 0),
        0,
      );
      if (settingBefore) {
        assert.equal(restoredSetting?.value, settingBefore.value);
        assert.equal(restoredSetting?.updatedByEmail, settingBefore.updatedByEmail);
        assert.equal(restoredSetting?.updatedAt.toISOString(), settingBefore.updatedAt.toISOString());
      }
      console.log("PASS all example.invalid test users, comparisons, mappings, sessions and audit rows cleaned through owner login");
      if (backgroundWaitError) {
        console.log(`FAIL background comparisons reached a terminal state: ${backgroundWaitError.message}`);
        throw backgroundWaitError;
      }
    } catch (error) {
      console.log(`FAIL test data cleanup through owner login: ${error instanceof Error ? error.message : "unknown error"}`);
      throw error;
    } finally {
      await runtimePool.end();
      await ownerPool.end();
    }
  }
});
