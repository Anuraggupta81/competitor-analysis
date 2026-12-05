import { sql } from "drizzle-orm";
import { pgPolicy, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const appSettingsTable = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  description: text("description").notNull(),
  updatedByEmail: text("updated_by_email"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  pgPolicy("app_settings_scoped_read", {
    for: "select",
    to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) IN ('user','admin','service')`,
  }),
  pgPolicy("app_settings_admin_update", {
    for: "update",
    to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'`,
  }),
]).enableRLS();

export type AppSetting = typeof appSettingsTable.$inferSelect;
