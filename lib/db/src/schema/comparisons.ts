import { sql } from "drizzle-orm";
import { check, index, integer, jsonb, pgEnum, pgPolicy, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { usersTable } from "./users";

export const comparisonInputType = pgEnum("comparison_input_type", ["url", "text"]);
export const comparisonStatus = pgEnum("comparison_status", ["running", "done", "failed"]);
export const comparisonsTable = pgTable("comparisons", {
  id: serial("id").primaryKey(),
  ownerUserId: integer("owner_user_id").notNull().references(() => usersTable.id),
  inputType: comparisonInputType("input_type").notNull(),
  inputValue: text("input_value").notNull(),
  aiProvider: text("ai_provider"),
  status: comparisonStatus("status").notNull().default("running"),
  progressStep: integer("progress_step").notNull().default(0),
  competitors: jsonb("competitors"),
  comparison: jsonb("comparison"),
  swot: jsonb("swot"),
  summary: text("summary"),
  error: text("error"),
  processedByEmail: text("processed_by_email"),
  processedAt: timestamp("processed_at", { withTimezone: true }),
  competitorCountUsed: integer("competitor_count_used"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index("comparisons_owner_created_desc").on(t.ownerUserId, t.createdAt.desc()),
  check("comparisons_progress_nonnegative", sql`${t.progressStep} >= 0`),
  check("comparisons_competitor_count_used_range", sql`${t.competitorCountUsed} IS NULL OR ${t.competitorCountUsed} BETWEEN 1 AND 10`),
  pgPolicy("comparisons_scoped_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true' AND (
      ${t.ownerUserId}::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR (current_setting('app.current_role', true) = 'service'
        AND ${t.id}::text = current_setting('app.comparison_id', true)
        AND ${t.ownerUserId}::text = current_setting('app.acting_for_user_id', true))
      OR (current_setting('app.current_role', true) = 'service_maintenance'
        AND ${t.status} = 'running'
        AND ${t.createdAt} < now() - interval '10 minutes')
    )`,
  }),
  pgPolicy("comparisons_owner_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin')
      AND ${t.ownerUserId}::text = current_setting('app.current_user_id', true)`,
  }),
  pgPolicy("comparisons_owner_update", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin')
      AND ${t.ownerUserId}::text = current_setting('app.current_user_id', true)`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin')
      AND ${t.ownerUserId}::text = current_setting('app.current_user_id', true)`,
  }),
  pgPolicy("comparisons_service_process_one", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'service'
      AND ${t.id}::text = current_setting('app.comparison_id', true)
      AND ${t.ownerUserId}::text = current_setting('app.acting_for_user_id', true)`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'service'
      AND ${t.id}::text = current_setting('app.comparison_id', true)
      AND ${t.ownerUserId}::text = current_setting('app.acting_for_user_id', true)`,
  }),
]).enableRLS();
export const insertComparisonSchema = createInsertSchema(comparisonsTable).omit({ id: true, createdAt: true });
export type Comparison = typeof comparisonsTable.$inferSelect;
export type InsertComparison = typeof comparisonsTable.$inferInsert;
