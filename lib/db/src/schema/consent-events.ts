import { sql } from "drizzle-orm";
import { integer, pgEnum, pgPolicy, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { legalDocType, legalDocumentsTable } from "./legal-documents";
import { usersTable } from "./users";

export const consentAction = pgEnum("consent_action", ["accepted", "declined"]);

export const consentEventsTable = pgTable("consent_events", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => usersTable.id),
  email: text("email").notNull(),
  docType: legalDocType("doc_type").notNull(),
  version: integer("version").notNull(),
  action: consentAction("action").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  pgPolicy("consent_events_owner_or_admin_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND (
        current_setting('app.current_role', true) = 'admin'
        OR (${t.userId}::text = current_setting('app.current_user_id', true))
        OR (${t.userId} IS NULL
          AND lower(${t.email}) = lower(current_setting('app.pending_email', true)))
      )`,
  }),
  pgPolicy("consent_events_scoped_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.consent_write', true) = 'true'
      AND EXISTS (
        SELECT 1 FROM ${legalDocumentsTable} AS active_doc
        WHERE active_doc.doc_type = ${t.docType}
          AND active_doc.version = ${t.version}
          AND active_doc.status = 'active'
      )
      AND (
        (
          ${t.userId} IS NOT NULL
          AND ${t.userId}::text = current_setting('app.current_user_id', true)
          AND lower(${t.email}) = lower(current_setting('app.current_user_email', true))
          AND current_setting('app.current_role', true) IN ('user', 'admin')
        )
        OR (
          ${t.userId} IS NULL
          AND ${t.action} = 'declined'
          AND current_setting('app.current_role', true) = 'legal_consent'
          AND lower(${t.email}) = lower(current_setting('app.pending_email', true))
        )
      )`,
  }),
]).enableRLS();

export type ConsentEvent = typeof consentEventsTable.$inferSelect;
