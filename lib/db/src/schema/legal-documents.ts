import { sql } from "drizzle-orm";
import { integer, pgEnum, pgPolicy, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const legalDocType = pgEnum("legal_doc_type", ["privacy_notice", "terms_conditions"]);
export const legalDocStatus = pgEnum("legal_doc_status", ["active", "inactive"]);

export const legalDocumentsTable = pgTable("legal_documents", {
  id: serial("id").primaryKey(),
  docType: legalDocType("doc_type").notNull(),
  version: integer("version").notNull(),
  content: text("content").notNull(),
  status: legalDocStatus("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  createdByEmail: text("created_by_email").notNull(),
}, (t) => [
  uniqueIndex("legal_documents_type_version_unique").on(t.docType, t.version),
  uniqueIndex("legal_documents_one_active_per_type").on(t.docType).where(sql`${t.status} = 'active'`),
  pgPolicy("legal_documents_active_or_admin_read", {
    for: "select", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND (${t.status} = 'active' OR current_setting('app.current_role', true) = 'admin')`,
  }),
  pgPolicy("legal_documents_admin_insert", {
    for: "insert", to: "public",
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'`,
  }),
  pgPolicy("legal_documents_admin_deactivate", {
    for: "update", to: "public",
    using: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND ${t.status} = 'active'`,
    withCheck: sql`current_setting('app.context_set', true) = 'true'
      AND current_setting('app.current_role', true) = 'admin'
      AND ${t.status} = 'inactive'`,
  }),
]).enableRLS();

export type LegalDocument = typeof legalDocumentsTable.$inferSelect;
export type NewLegalDocument = typeof legalDocumentsTable.$inferInsert;
