import { pgPolicy, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

export const scrapeCacheTable = pgTable("scrape_cache", {
  url: text("url").primaryKey(),
  pageText: text("page_text").notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
}, () => [
  pgPolicy("scrape_cache_signed_in_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) IN ('user','admin','service')`,
  }),
  pgPolicy("scrape_cache_service_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'service'`,
  }),
  pgPolicy("scrape_cache_service_update", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'service'`,
    withCheck: sql`current_setting('app.context_set', true) = 'true' AND current_setting('app.current_role', true) = 'service'`,
  }),
]).enableRLS();
export const insertScrapeCacheSchema = createInsertSchema(scrapeCacheTable);
export type ScrapeCache = typeof scrapeCacheTable.$inferSelect;
