import { index, json, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

// connect-pg-simple's schema; created by Drizzle, never by startup DDL.
export const sessionsTable = pgTable("sessions", {
  sid: varchar("sid").primaryKey(),
  sess: json("sess").notNull(),
  expire: timestamp("expire", { precision: 6 }).notNull(),
}, (t) => [index("sessions_expire_idx").on(t.expire)]);
