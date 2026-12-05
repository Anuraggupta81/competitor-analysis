import { sql } from "drizzle-orm";
import { boolean, integer, pgPolicy, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { usersTable } from "./users";

// History is retained: only active may transition from true to false.
// Reassignment inserts a new row; no delete operation is exposed.
export const aiActorMappingsTable = pgTable("ai_actor_mappings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  userEmail: text("user_email").notNull(),
  aiActorEmail: text("ai_actor_email").notNull(),
  active: boolean("active").notNull().default(true),
  assignedBy: text("assigned_by").notNull().default("system:google_login"),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("ai_actor_mappings_one_active_per_user").on(t.userId).where(sql`${t.active} = true`),
  pgPolicy("ai_mappings_scoped_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true' AND (
      ${t.userId}::text = current_setting('app.current_user_id', true)
      OR current_setting('app.current_role', true) = 'admin'
      OR (current_setting('app.current_role', true) = 'service'
        AND ${t.userId}::text = current_setting('app.acting_for_user_id', true)
        AND lower(${t.aiActorEmail}) = lower(current_setting('app.ai_actor_email', true)))
    )`,
  }),
  pgPolicy("ai_mappings_login_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true' AND (
      current_setting('app.auth_callback', true) = 'true'
    )`,
  }),
]).enableRLS();
export const insertAiActorMappingSchema = createInsertSchema(aiActorMappingsTable).omit({ id: true, assignedAt: true });
export type AiActorMapping = typeof aiActorMappingsTable.$inferSelect;
