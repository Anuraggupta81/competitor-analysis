import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../drizzle");
const journal = JSON.parse(await readFile(path.join(root, "meta/_journal.json"), "utf8"));
const legacyEntries = journal.entries.slice(0, -1);

if (!process.env.DATABASE_URL || !process.env.APP_DATABASE_URL) {
  throw new Error("Set the development DATABASE_URL and APP_DATABASE_URL before baselining.");
}
const runtimeUrl = new URL(process.env.APP_DATABASE_URL);
const ownerUrl = new URL(process.env.DATABASE_URL);
if (decodeURIComponent(runtimeUrl.username) !== "app_runtime" ||
    runtimeUrl.hostname !== ownerUrl.hostname ||
    runtimeUrl.port !== ownerUrl.port ||
    runtimeUrl.pathname !== ownerUrl.pathname) {
  throw new Error("Refusing to baseline: the restricted runtime and owner URLs must target the same database.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
try {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(2187343)");
    const history = await client.query("SELECT count(*)::int AS total FROM drizzle.__drizzle_migrations");
    if (history.rows[0]?.total !== 0) {
      throw new Error("Migration history is not empty; baseline was not applied.");
    }
    const existingTables = await client.query(
      "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename = ANY($1::text[])",
      [["users", "comparisons", "scrape_cache", "ai_actor_mappings", "ai_audit_log", "app_settings", "sessions"]],
    );
    if (existingTables.rowCount !== 7) {
      throw new Error("The existing application schema is incomplete; refusing to mark older migrations as applied.");
    }
    const newTables = await client.query(
      "SELECT tablename FROM pg_tables WHERE schemaname='public' AND tablename = ANY($1::text[])",
      [["legal_documents", "consent_events"]],
    );
    if (newTables.rowCount) {
      throw new Error("Legal tables already exist; refusing to baseline a partially migrated database.");
    }
    for (const entry of legacyEntries) {
      const sqlFile = await readFile(path.join(root, `${entry.tag}.sql`));
      const hash = createHash("sha256").update(sqlFile).digest("hex");
      await client.query(
        "INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES ($1, $2)",
        [hash, entry.when],
      );
    }
    await client.query("COMMIT");
    process.stdout.write(`Recorded ${legacyEntries.length} existing development migrations as a baseline; no application tables were changed.\n`);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
