import { timingSafeEqual } from "node:crypto";
import { Router, type IRouter } from "express";
import { sql } from "drizzle-orm";
import { usersTable, withGoogleLoginContext } from "@workspace/db";
import { testAuthEnabled } from "../lib/test-auth-gate.mjs";

const router: IRouter = Router();

function matchesSecret(provided: string, expected: string): boolean {
  const providedBytes = Buffer.from(provided);
  const expectedBytes = Buffer.from(expected);
  return providedBytes.length === expectedBytes.length && timingSafeEqual(providedBytes, expectedBytes);
}

router.post("/auth/session", async (req, res, next): Promise<void> => {
  const environment = { NODE_ENV: process.env.NODE_ENV, TEST_AUTH_SECRET: process.env.TEST_AUTH_SECRET };
  if (!testAuthEnabled(environment)) {
    res.status(404).json({ error: "Not found." });
    return;
  }
  const expected = environment.TEST_AUTH_SECRET!;
  if (!matchesSecret(req.get("x-test-auth-secret") ?? "", expected)) {
    res.status(401).json({ error: "Test authorization failed." });
    return;
  }
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^@\s]+@example\.invalid$/.test(email)) {
    res.status(400).json({ error: "A seeded example.invalid test email is required." });
    return;
  }
  if (!req.session) {
    res.status(503).json({ error: "A PostgreSQL test session could not be initialized." });
    return;
  }

  try {
    type TestIdentity = { id: number; status: string; role: string; isServiceAccount: boolean };
    const user = await withGoogleLoginContext<TestIdentity | undefined>(async (tx) => {
      const [row] = await tx.select({
        id: usersTable.id,
        status: usersTable.status,
        role: usersTable.role,
        isServiceAccount: usersTable.isServiceAccount,
      }).from(usersTable).where(sql`lower(${usersTable.email}) = ${email}`).limit(1);
      return row as TestIdentity | undefined;
    });
    if (!user || user.status !== "approved" || user.isServiceAccount || user.role === "service") {
      res.status(404).json({ error: "Approved test user not found." });
      return;
    }
    await new Promise<void>((resolve, reject) => req.session!.regenerate((error) => error ? reject(error) : resolve()));
    req.session.userId = user.id;
    if (req.body?.requireConsent === true) req.session.consentRequired = true;
    await new Promise<void>((resolve, reject) => req.session!.save((error) => error ? reject(error) : resolve()));
    res.setHeader("Cache-Control", "no-store");
    res.status(201).json({ success: true });
  } catch (error) {
    next(error);
  }
});

router.post("/auth/pending-consent", async (req, res, next): Promise<void> => {
  const environment = { NODE_ENV: process.env.NODE_ENV, TEST_AUTH_SECRET: process.env.TEST_AUTH_SECRET };
  if (!testAuthEnabled(environment)) {
    res.status(404).json({ error: "Not found." });
    return;
  }
  if (!matchesSecret(req.get("x-test-auth-secret") ?? "", environment.TEST_AUTH_SECRET!)) {
    res.status(401).json({ error: "Test authorization failed." });
    return;
  }
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!/^[^@\s]+@example\.invalid$/.test(email)) {
    res.status(400).json({ error: "A seeded example.invalid test email is required." });
    return;
  }
  if (!req.session) {
    res.status(503).json({ error: "A PostgreSQL test session could not be initialized." });
    return;
  }
  try {
    const existing = await withGoogleLoginContext(async (tx) =>
      tx.select({ id: usersTable.id }).from(usersTable)
        .where(sql`lower(${usersTable.email}) = ${email}`).limit(1));
    if (existing.length) {
      res.status(409).json({ error: "The test identity already has a user row." });
      return;
    }
    await new Promise<void>((resolve, reject) => req.session!.regenerate((error) => error ? reject(error) : resolve()));
    req.session.pendingIdentity = {
      googleId: `test-google:${email}`,
      email,
      name: "First-time Consent Test",
      avatarUrl: null,
      createdAt: Date.now(),
    };
    req.session.consentRequired = true;
    await new Promise<void>((resolve, reject) => req.session!.save((error) => error ? reject(error) : resolve()));
    res.setHeader("Cache-Control", "no-store");
    res.status(201).json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;
