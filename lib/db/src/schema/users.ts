import { sql } from "drizzle-orm";
import { boolean, check, integer, pgEnum, pgPolicy, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const userRole = pgEnum("user_role", ["admin", "user", "service"]);
export const userStatus = pgEnum("user_status", ["pending", "approved", "blocked"]);

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  // A service identity has no Google account and can never authenticate.
  googleId: text("google_id").unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  role: userRole("role").notNull().default("user"),
  status: userStatus("status").notNull().default("pending"),
  isServiceAccount: boolean("is_service_account").notNull().default(false),
  pnVersion: integer("pn_version"),
  pnAcceptedAt: timestamp("pn_accepted_at", { withTimezone: true }),
  tcVersion: integer("tc_version"),
  tcAcceptedAt: timestamp("tc_accepted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
}, (t) => [
  uniqueIndex("users_email_case_insensitive").on(sql`lower(${t.email})`),
  check("users_service_identity", sql`(${t.role} = 'service') = ${t.isServiceAccount}`),
  pgPolicy("users_context_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true' AND (
      ${t.id}::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR current_setting('app.auth_callback', true) = 'true'
    )`,
  }),
  pgPolicy("users_google_callback_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.auth_callback', true) = 'true'
      AND ${t.role} <> 'service' AND ${t.isServiceAccount} = false`,
  }),
  pgPolicy("users_google_callback_update", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.auth_callback', true) = 'true'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND ${t.isServiceAccount} = false`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.auth_callback', true) = 'true'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND ${t.isServiceAccount} = false AND ${t.role} <> 'service'`,
  }),
  pgPolicy("users_admin_update", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND ${t.isServiceAccount} = false`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND current_setting('app.consent_write', true) IS DISTINCT FROM 'true'
      AND ${t.isServiceAccount} = false AND ${t.role} <> 'service'
      AND NOT (${t.id}::text = current_setting('app.current_user_id', true)
        AND (${t.role} <> 'admin' OR ${t.status} = 'blocked'))`,
  }),
  pgPolicy("users_self_consent_update", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND ${t.id}::text = current_setting('app.current_user_id', true)
      AND current_setting('app.current_role', true) IN ('user', 'admin')
      AND current_setting('app.consent_write', true) = 'true'
      AND ${t.isServiceAccount} = false`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND ${t.id}::text = current_setting('app.current_user_id', true)
      AND current_setting('app.current_role', true) IN ('user', 'admin')
      AND current_setting('app.consent_write', true) = 'true'
      AND ${t.isServiceAccount} = false AND ${t.role} <> 'service'`,
  }),
]).enableRLS();

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true, createdAt: true, pnVersion: true, pnAcceptedAt: true, tcVersion: true, tcAcceptedAt: true,
});
export type User = typeof usersTable.$inferSelect;
export type InsertUser = typeof usersTable.$inferInsert;
