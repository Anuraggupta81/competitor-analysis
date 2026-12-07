import pg from "pg";
import { applyRlsPolicies } from "./apply-rls-policies.mjs";

const { Pool } = pg;
const ownerUrl = process.env.DATABASE_URL;
const runtimeUrl = process.env.APP_DATABASE_URL;

function parseUrl(value, label) {
  try {
    return new URL(value);
  } catch {
    throw new Error(`${label} is not a valid PostgreSQL connection URL.`);
  }
}

function quoteLiteral(value) {
  return `'${value.replaceAll("'", "''")}'`;
}

if (!ownerUrl || !runtimeUrl) {
  throw new Error("Both DATABASE_URL and APP_DATABASE_URL must be configured.");
}

const owner = parseUrl(ownerUrl, "DATABASE_URL");
const app = parseUrl(runtimeUrl, "APP_DATABASE_URL");
if (app.protocol !== "postgres:" && app.protocol !== "postgresql:") {
  throw new Error("APP_DATABASE_URL must use PostgreSQL.");
}
if (decodeURIComponent(app.username) !== "app_runtime") {
  throw new Error("APP_DATABASE_URL must use the app_runtime database role.");
}
if (owner.hostname !== app.hostname || owner.port !== app.port || owner.pathname !== app.pathname) {
  throw new Error("APP_DATABASE_URL must target the same development database as DATABASE_URL.");
}
const password = decodeURIComponent(app.password);
if (password.length < 24 || password.includes("\0")) {
  throw new Error("APP_DATABASE_URL must contain a strong password of at least 24 characters.");
}

const ownerPool = new Pool({ connectionString: ownerUrl, max: 1 });
try {
  const existing = await ownerPool.query("SELECT 1 FROM pg_roles WHERE rolname = 'app_runtime'");
  const roleClause = `LOGIN PASSWORD ${quoteLiteral(password)} NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS`;
  if (existing.rowCount) {
    await ownerPool.query(`ALTER ROLE app_runtime ${roleClause}`);
  } else {
    await ownerPool.query(`CREATE ROLE app_runtime ${roleClause}`);
  }

  const memberships = await ownerPool.query(
    "SELECT r.rolname FROM pg_auth_members m JOIN pg_roles r ON r.oid=m.roleid JOIN pg_roles u ON u.oid=m.member WHERE u.rolname='app_runtime'",
  );
  for (const { rolname } of memberships.rows) {
    const quotedName = `"${rolname.replaceAll('"', '""')}"`;
    await ownerPool.query(`REVOKE ${quotedName} FROM app_runtime`);
  }

  const databaseName = decodeURIComponent(owner.pathname.slice(1));
  await ownerPool.query(`GRANT CONNECT ON DATABASE "${databaseName.replaceAll('"', '""')}" TO app_runtime`);
  await ownerPool.query("REVOKE CREATE ON SCHEMA public FROM app_runtime");
  await ownerPool.query("REVOKE ALL ON ALL TABLES IN SCHEMA public FROM app_runtime");
  await ownerPool.query("REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM app_runtime");
  await ownerPool.query("GRANT USAGE ON SCHEMA public TO app_runtime");

  // Explicit object allowlist: no table-wide deletes and no privileges on
  // unrelated future objects. Audit log update/delete are intentionally absent.
  await ownerPool.query("GRANT SELECT, INSERT ON TABLE public.users TO app_runtime");
  await ownerPool.query(`GRANT UPDATE (
    email, name, avatar_url, role, status, last_login_at,
    pn_version, pn_accepted_at, tc_version, tc_accepted_at
  ) ON TABLE public.users TO app_runtime`);
  for (const table of ["comparisons", "scrape_cache", "sessions"]) {
    await ownerPool.query(`GRANT SELECT, INSERT, UPDATE ON TABLE public."${table}" TO app_runtime`);
  }
  await ownerPool.query("GRANT SELECT, INSERT ON TABLE public.ai_audit_log TO app_runtime");
  await ownerPool.query("GRANT SELECT, INSERT ON TABLE public.ai_actor_mappings TO app_runtime");
  await ownerPool.query("GRANT SELECT, UPDATE ON TABLE public.app_settings TO app_runtime");
  await ownerPool.query("GRANT SELECT, INSERT, UPDATE ON TABLE public.legal_documents TO app_runtime");
  await ownerPool.query("GRANT SELECT, INSERT ON TABLE public.consent_events TO app_runtime");
  for (const sequence of [
    "users_id_seq", "comparisons_id_seq", "ai_actor_mappings_id_seq", "ai_audit_log_id_seq",
    "legal_documents_id_seq", "consent_events_id_seq",
  ]) {
    await ownerPool.query(`GRANT USAGE, SELECT ON SEQUENCE public."${sequence}" TO app_runtime`);
  }

  const protectedTables = [
    "users", "comparisons", "scrape_cache", "ai_actor_mappings", "ai_audit_log",
    "app_settings", "legal_documents", "consent_events",
  ];
  await applyRlsPolicies(ownerPool);

  const role = await ownerPool.query(
    "SELECT rolsuper, rolbypassrls, rolcreaterole, rolcreatedb FROM pg_roles WHERE rolname='app_runtime'",
  );
  const tableOwners = await ownerPool.query(
    "SELECT c.relname, r.rolname AS owner FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_roles r ON r.oid=c.relowner WHERE n.nspname='public' AND c.relname = ANY($1::text[])",
    [protectedTables],
  );
  if (!role.rows.length || role.rows[0].rolsuper || role.rows[0].rolbypassrls ||
      role.rows[0].rolcreaterole || role.rows[0].rolcreatedb ||
      tableOwners.rows.some((row) => row.owner === "app_runtime")) {
    throw new Error("Runtime role privilege verification failed.");
  }
  const deletes = await ownerPool.query(
    "SELECT has_table_privilege('app_runtime', format('public.%I', tablename), 'DELETE') AS allowed FROM unnest($1::text[]) AS t(tablename)",
    [[
      "users", "comparisons", "scrape_cache", "sessions", "ai_actor_mappings",
      "ai_audit_log", "app_settings", "legal_documents", "consent_events",
    ]],
  );
  if (deletes.rows.some((row) => row.allowed)) {
    throw new Error("Runtime role unexpectedly has DELETE privileges.");
  }
  process.stdout.write(`Restricted app_runtime role provisioned; RLS enabled and forced on ${protectedTables.length} protected tables. Credentials were not displayed.\n`);
} catch {
  throw new Error("Runtime role provisioning failed. Check the configured development database and schema; credential values were not displayed.");
} finally {
  await ownerPool.end();
}
