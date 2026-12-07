import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";
import type { User } from "./schema/users";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set for schema migration and seed operations.");
}

if (!process.env.APP_DATABASE_URL) {
  throw new Error("APP_DATABASE_URL is required. Configure the restricted app_runtime database login.");
}

// DATABASE_URL is owner-only: Drizzle migrations and the startup service seed.
export const ownerPool = new Pool({ connectionString: process.env.DATABASE_URL });
export const ownerDb = drizzle(ownerPool, { schema });

// All ordinary application queries use this restricted, forced-RLS connection.
export const runtimePool = new Pool({ connectionString: process.env.APP_DATABASE_URL });
export const runtimeDb = drizzle(runtimePool, { schema });
// Backwards-compatible name deliberately points at the restricted pool.
export const pool = runtimePool;
export const db = runtimeDb;

export class DbContextError extends Error {}

const protectedTableNames = [
  "users", "comparisons", "scrape_cache", "ai_actor_mappings", "ai_audit_log",
  "app_settings", "legal_documents", "consent_events",
];
const applicationTableNames = [...protectedTableNames, "sessions"];

export async function verifyRuntimeDatabaseRole(): Promise<void> {
  let roleResult: pg.QueryResult | undefined;
  let tableResult: pg.QueryResult | undefined;
  try {
    roleResult = await runtimePool.query(
      "SELECT current_user AS role, r.rolsuper, r.rolbypassrls, r.rolcreaterole, r.rolcreatedb FROM pg_roles r WHERE r.rolname = current_user",
    );
    tableResult = await runtimePool.query(
      "SELECT c.relname, r.rolname AS owner, c.relrowsecurity, c.relforcerowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_roles r ON r.oid=c.relowner WHERE n.nspname='public' AND c.relname = ANY($1::text[])",
      [applicationTableNames],
    );
  } catch {
    throw new Error("Runtime database verification failed; check APP_DATABASE_URL and its database grants.");
  }
  const role = roleResult.rows[0];
  if (!role) throw new Error("Runtime database role could not be verified.");
  if (role.rolsuper || role.rolbypassrls) {
    throw new Error("Refusing to start: APP_DATABASE_URL must use a non-superuser role without BYPASSRLS.");
  }
  if (role.rolcreaterole || role.rolcreatedb) {
    throw new Error("Refusing to start: app_runtime must not be able to create roles or databases.");
  }
  if (role.role !== "app_runtime" || tableResult.rows.some((table) => table.owner === role.role)) {
    throw new Error("Refusing to start: app_runtime must not own protected application tables.");
  }
  const found = new Set(tableResult.rows.map((table) => table.relname));
  const missing = protectedTableNames.filter((table) => !found.has(table));
  if (missing.length) throw new Error(`Refusing to start: missing protected tables: ${missing.join(", ")}.`);
  if (tableResult.rows.some((table) =>
    protectedTableNames.includes(table.relname) && (!table.relrowsecurity || !table.relforcerowsecurity))) {
    throw new Error("Refusing to start: row-level security must be enabled and forced on every protected table.");
  }
  const deletePrivileges = await runtimePool.query(
    "SELECT tablename, has_table_privilege(current_user, format('public.%I', tablename), 'DELETE') AS allowed FROM unnest($1::text[]) AS t(tablename)",
    [applicationTableNames],
  );
  if (deletePrivileges.rows.some((table) => table.allowed)) {
    throw new Error("Refusing to start: app_runtime must not have DELETE privilege on any application table.");
  }
}

async function setContext(tx: any, options: {
  userId: number;
  role: string;
  authCallback?: boolean;
  actingForUserId?: number;
  comparisonId?: number;
  aiActorEmail?: string;
  consentWrite?: boolean;
  currentUserEmail?: string;
  pendingEmail?: string;
}): Promise<void> {
  await tx.execute(sql`
    SELECT
      set_config('app.context_set', 'true', true),
      set_config('app.current_user_id', ${String(options.userId)}, true),
      set_config('app.current_role', ${options.role}, true),
      set_config('app.auth_callback', ${options.authCallback ? "true" : "false"}, true),
      set_config('app.acting_for_user_id', ${options.actingForUserId == null ? "" : String(options.actingForUserId)}, true),
      set_config('app.comparison_id', ${options.comparisonId == null ? "" : String(options.comparisonId)}, true),
      set_config('app.ai_actor_email', ${options.aiActorEmail ?? ""}, true),
      set_config('app.consent_write', ${options.consentWrite ? "true" : "false"}, true),
      set_config('app.current_user_email', ${options.currentUserEmail ?? ""}, true),
      set_config('app.pending_email', ${options.pendingEmail ?? ""}, true)
  `);
}

// Start with a user-only scope, fetch the live role/status from that user's own
// protected row, then set the verified role before running the request query.
export async function withUserContext<T>(
  userId: number,
  work: (tx: any, user: User) => Promise<T>,
  options: { consentWrite?: boolean } = {},
): Promise<T> {
  if (!Number.isSafeInteger(userId) || userId <= 0) throw new DbContextError("Invalid signed-in user.");
  return runtimeDb.transaction(async (tx) => {
    await setContext(tx, { userId, role: "user" });
    const { usersTable } = await import("./schema/users");
    const [user] = await tx.select().from(usersTable).where(sql`${usersTable.id} = ${userId}`).limit(1);
    if (!user || user.isServiceAccount || user.role === "service") {
      throw new DbContextError("Signed-in account is unavailable.");
    }
    await setContext(tx, {
      userId, role: user.role, consentWrite: options.consentWrite,
      currentUserEmail: user.email,
    });
    return work(tx, user as User);
  });
}

// Only the verified OAuth callback uses this context to find/create the
// Google identity and the first default actor mapping.
export async function withGoogleLoginContext<T>(work: (tx: any) => Promise<T>): Promise<T> {
  return runtimeDb.transaction(async (tx) => {
    await setContext(tx, { userId: 0, role: "oauth", authCallback: true });
    return work(tx);
  });
}

export async function setGoogleLoginUserScope(
  tx: any,
  userId: number,
  options: { role?: string; authCallback?: boolean; consentWrite?: boolean; currentUserEmail?: string } = {},
): Promise<void> {
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new DbContextError("Invalid Google login user scope.");
  }
  await setContext(tx, {
    userId, role: options.role ?? "oauth",
    authCallback: options.authCallback ?? true,
    consentWrite: options.consentWrite,
    currentUserEmail: options.currentUserEmail,
  });
}

export async function withPublicLegalContext<T>(work: (tx: any) => Promise<T>): Promise<T> {
  return runtimeDb.transaction(async (tx) => {
    await setContext(tx, { userId: 0, role: "public" });
    return work(tx);
  });
}

export async function withPendingConsentContext<T>(
  email: string,
  work: (tx: any) => Promise<T>,
): Promise<T> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) throw new DbContextError("Pending consent requires a verified email.");
  return runtimeDb.transaction(async (tx) => {
    await setContext(tx, {
      userId: 0, role: "legal_consent", consentWrite: true, pendingEmail: normalizedEmail,
    });
    return work(tx);
  });
}

export async function withAiServiceContext<T>(
  options: { actingForUserId: number; comparisonId: number; aiActorEmail: string; configuredServiceEmail: string; verifyActiveMapping?: boolean },
  work: (tx: any) => Promise<T>,
): Promise<T> {
  const actor = options.aiActorEmail.trim().toLowerCase();
  if (!Number.isSafeInteger(options.actingForUserId) || options.actingForUserId <= 0 ||
      !Number.isSafeInteger(options.comparisonId) || options.comparisonId <= 0 ||
      actor !== options.configuredServiceEmail.trim().toLowerCase()) {
    throw new DbContextError("Invalid AI service context.");
  }
  return runtimeDb.transaction(async (tx) => {
    await setContext(tx, {
      userId: 0, role: "service", actingForUserId: options.actingForUserId,
      comparisonId: options.comparisonId, aiActorEmail: actor,
    });
    const { aiActorMappingsTable, comparisonsTable } = await import("./schema");
    const [mapping] = options.verifyActiveMapping === false ? [true] : await tx.select({ id: aiActorMappingsTable.id })
      .from(aiActorMappingsTable)
      .where(sql`${aiActorMappingsTable.userId} = ${options.actingForUserId} AND ${aiActorMappingsTable.active} = true AND lower(${aiActorMappingsTable.aiActorEmail}) = ${actor}`)
      .limit(1);
    const [comparison] = await tx.select({ id: comparisonsTable.id })
      .from(comparisonsTable)
      .where(sql`${comparisonsTable.id} = ${options.comparisonId} AND ${comparisonsTable.ownerUserId} = ${options.actingForUserId}`)
      .limit(1);
    if (!mapping || !comparison) throw new DbContextError("AI actor mapping or processing comparison is unavailable.");
    return work(tx);
  });
}

// This narrowly scoped maintenance context can discover only old, still-running
// rows. Each mutation must switch to withAiServiceContext for one comparison.
export async function withStuckComparisonLookup<T>(
  work: (tx: any) => Promise<T>,
): Promise<T> {
  return runtimeDb.transaction(async (tx) => {
    await setContext(tx, { userId: 0, role: "service_maintenance" });
    return work(tx);
  });
}

export * from "./schema";
