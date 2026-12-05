import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgEnum, pgPolicy, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { comparisonsTable } from "./comparisons";
import { usersTable } from "./users";

export const aiAction = pgEnum("ai_action", ["find_competitors", "scrape", "compare", "swot", "save_result"]);
// Append-only application contract. No update or delete API is exposed.
export const aiAuditLogTable = pgTable("ai_audit_log", {
  id: serial("id").primaryKey(),
  comparisonId: integer("comparison_id").notNull().references(() => comparisonsTable.id),
  onBehalfOfUserId: integer("on_behalf_of_user_id").notNull().references(() => usersTable.id),
  actorEmail: text("actor_email").notNull(),
  action: aiAction("action").notNull(),
  provider: text("provider"),
  model: text("model"),
  inputTokens: integer("input_tokens"),
  outputTokens: integer("output_tokens"),
  durationMs: integer("duration_ms"),
  pagesFetched: integer("pages_fetched"),
  pagesFailed: integer("pages_failed"),
  success: boolean("success").notNull(),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("ai_audit_comparison_created").on(t.comparisonId, t.createdAt.desc()),
  check("ai_audit_nonnegative_metrics", sql`(${t.inputTokens} IS NULL OR ${t.inputTokens} >= 0) AND (${t.outputTokens} IS NULL OR ${t.outputTokens} >= 0) AND (${t.durationMs} IS NULL OR ${t.durationMs} >= 0) AND (${t.pagesFetched} IS NULL OR ${t.pagesFetched} >= 0) AND (${t.pagesFailed} IS NULL OR ${t.pagesFailed} >= 0)`),
  pgPolicy("ai_audit_admin_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'admin'`,
  }),
  pgPolicy("ai_audit_service_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'service'
      AND ${t.onBehalfOfUserId}::text = current_setting('app.acting_for_user_id', true)
      AND lower(${t.actorEmail}) = lower(current_setting('app.ai_actor_email', true))`,
  }),
]).enableRLS();
export const insertAiAuditLogSchema = createInsertSchema(aiAuditLogTable).omit({ id: true, createdAt: true });
export type AiAuditLog = typeof aiAuditLogTable.$inferSelect;
