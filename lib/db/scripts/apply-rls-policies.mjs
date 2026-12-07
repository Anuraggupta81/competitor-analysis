import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const migrationDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../drizzle");
const protectedTables = [
  "users", "comparisons", "scrape_cache", "ai_actor_mappings", "ai_audit_log",
  "app_settings", "legal_documents", "consent_events",
];

export async function applyRlsPolicies(pool) {
  const migrationFiles = (await readdir(migrationDir))
    .filter((file) => /^\d+_.*\.sql$/.test(file))
    .sort();
  if (!migrationFiles.length) throw new Error("No generated database schema migrations were found.");

  const rawCreates = [];
  const drops = [];
  const alters = [];
  for (const file of migrationFiles) {
    const source = await readFile(path.join(migrationDir, file), "utf8");
    for (const raw of source.split("--> statement-breakpoint")) {
      const statement = raw.trim();
      if (/^CREATE POLICY\b/i.test(statement)) rawCreates.push(statement);
      else if (/^DROP POLICY\b/i.test(statement)) drops.push(statement);
      else if (/^ALTER POLICY\b/i.test(statement)) alters.push(statement);
    }
  }
  if (!rawCreates.length) throw new Error("No generated row-security policies were found.");

  const droppedPolicyNames = new Set();
  for (const statement of drops) {
    const match = /^DROP POLICY(?: IF EXISTS)? "([^"]+)" ON "?([^"]+)"?/i.exec(statement);
    if (!match) throw new Error("Unexpected generated policy drop statement.");
    const [, policyName, tableName] = match;
    if (!protectedTables.includes(tableName)) throw new Error("Generated policy drop targets an unexpected table.");
    droppedPolicyNames.add(policyName);
  }
  const creates = rawCreates.filter((statement) => {
    const match = /^CREATE POLICY "([^"]+)" ON "([^"]+)"/i.exec(statement);
    if (!match) throw new Error("Unexpected generated policy statement.");
    return !droppedPolicyNames.has(match[1]);
  });

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const statement of rawCreates) {
      const match = /^CREATE POLICY "([^"]+)" ON "([^"]+)"/i.exec(statement);
      if (!match) throw new Error("Unexpected generated policy statement.");
      const [, policyName, tableName] = match;
      if (!protectedTables.includes(tableName)) throw new Error("Generated policy targets an unexpected table.");
      await client.query(`DROP POLICY IF EXISTS "${policyName.replaceAll('"', '""')}" ON public."${tableName}"`);
    }
    for (const statement of drops) {
      await client.query(statement.replace(/^DROP POLICY(?: IF EXISTS)?\s+/i, "DROP POLICY IF EXISTS "));
    }
    for (const statement of creates) await client.query(statement);
    for (const statement of alters) await client.query(statement);
    for (const table of protectedTables) {
      await client.query(`ALTER TABLE public."${table}" ENABLE ROW LEVEL SECURITY`);
      await client.query(`ALTER TABLE public."${table}" FORCE ROW LEVEL SECURITY`);
    }
    const result = await client.query(
      "SELECT count(*)::int AS total, count(*) FILTER (WHERE p.polqual IS NULL AND p.polwithcheck IS NULL)::int AS unrestricted FROM pg_policy p JOIN pg_class c ON p.polrelid=c.oid JOIN pg_namespace n ON c.relnamespace=n.oid WHERE n.nspname='public' AND c.relname = ANY($1::text[])",
      [protectedTables],
    );
    if (result.rows[0]?.total !== creates.length || result.rows[0]?.unrestricted !== 0) {
      throw new Error("Generated row-security policy verification failed.");
    }
    await client.query("COMMIT");
    process.stdout.write(`Applied and verified ${creates.length} generated RLS policies; ${protectedTables.length} tables now force RLS.\n`);
  } catch {
    await client.query("ROLLBACK").catch(() => undefined);
    throw new Error("Could not apply generated RLS policies; the transaction was rolled back.");
  } finally {
    client.release();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required for development schema setup.");
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  try {
    await applyRlsPolicies(pool);
  } finally {
    await pool.end();
  }
}
