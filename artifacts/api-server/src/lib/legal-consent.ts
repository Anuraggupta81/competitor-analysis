import { and, count, desc, eq, max, sql } from "drizzle-orm";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import type { NodePgTransaction } from "drizzle-orm/node-postgres";
import {
  consentEventsTable,
  legalDocumentsTable,
  usersTable,
  withPendingConsentContext,
  withPublicLegalContext,
  withUserContext,
} from "@workspace/db";
import * as schema from "@workspace/db/schema";
import type { ConsentEvent } from "@workspace/db";

type LegalTransaction = NodePgTransaction<
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;
export type ConsentVersions = { pnVersion: number; tcVersion: number };
type LegalType = "privacy_notice" | "terms_conditions";
type ConsentDecision = "accept" | "decline";

export class StaleLegalVersionsError extends Error {
  constructor() {
    super("The legal documents changed. Review the latest versions and try again.");
  }
}

export async function activeLegalDocuments(tx: LegalTransaction) {
  return tx.select({
    id: legalDocumentsTable.id,
    docType: legalDocumentsTable.docType,
    version: legalDocumentsTable.version,
    content: legalDocumentsTable.content,
    status: legalDocumentsTable.status,
    createdAt: legalDocumentsTable.createdAt,
    createdByEmail: legalDocumentsTable.createdByEmail,
  }).from(legalDocumentsTable)
    .where(eq(legalDocumentsTable.status, "active"))
    .orderBy(legalDocumentsTable.docType);
}

export async function getActiveLegalDocuments() {
  return withPublicLegalContext((tx) => activeLegalDocuments(tx));
}

export function hasBothActiveLegalDocuments(
  documents: Array<{ docType: LegalType; version: number }>,
): boolean {
  return documents.some((document) => document.docType === "privacy_notice") &&
    documents.some((document) => document.docType === "terms_conditions");
}

export function legalVersionsMatch(
  documents: Array<{ docType: LegalType; version: number }>,
  versions: ConsentVersions,
): boolean {
  const privacy = documents.find((document) => document.docType === "privacy_notice");
  const terms = documents.find((document) => document.docType === "terms_conditions");
  return Boolean(privacy && terms && privacy.version === versions.pnVersion && terms.version === versions.tcVersion);
}

export function legalConsentIsRequired(
  user: { pnVersion: number | null; tcVersion: number | null },
  documents: Array<{ docType: LegalType; version: number }>,
): boolean {
  const privacyVersion = documents.find((document) => document.docType === "privacy_notice")?.version;
  const termsVersion = documents.find((document) => document.docType === "terms_conditions")?.version;
  if (privacyVersion === undefined || termsVersion === undefined) return false;
  return user.pnVersion !== privacyVersion || user.tcVersion !== termsVersion;
}

export function consentEventsFor(
  documents: Array<{ docType: LegalType; version: number }>,
  email: string,
  action: "accepted" | "declined",
  userId: number | null,
) {
  return documents.map((document) => ({
    userId,
    email: email.trim().toLowerCase(),
    docType: document.docType,
    version: document.version,
    action,
  }));
}

export async function recordSignedInConsent(
  userId: number,
  decision: ConsentDecision,
  versions: ConsentVersions,
): Promise<void> {
  await withUserContext(userId, async (tx, user) => {
    const documents = await activeLegalDocuments(tx);
    if (!hasBothActiveLegalDocuments(documents) || !legalVersionsMatch(documents, versions)) {
      throw new StaleLegalVersionsError();
    }
    if (decision === "accept") {
      const acceptedAt = new Date();
      const updated = await tx.update(usersTable).set({
        pnVersion: versions.pnVersion,
        pnAcceptedAt: acceptedAt,
        tcVersion: versions.tcVersion,
        tcAcceptedAt: acceptedAt,
      }).where(eq(usersTable.id, user.id)).returning({ id: usersTable.id });
      if (!updated.length) throw new Error("Consent could not be saved for this account.");
    }
    await tx.insert(consentEventsTable).values(
      consentEventsFor(documents, user.email, decision === "accept" ? "accepted" : "declined", user.id),
    );
  }, { consentWrite: true });
}

export async function recordPendingDecline(
  email: string,
  versions: ConsentVersions,
): Promise<void> {
  await withPendingConsentContext(email, async (tx) => {
    const documents = await activeLegalDocuments(tx);
    if (!hasBothActiveLegalDocuments(documents) || !legalVersionsMatch(documents, versions)) {
      throw new StaleLegalVersionsError();
    }
    await tx.insert(consentEventsTable).values(consentEventsFor(documents, email, "declined", null));
  });
}

export async function publishLegalDocumentInTransaction(
  tx: LegalTransaction,
  docType: LegalType,
  content: string,
  publisherEmail: string,
) {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('legal_documents'), hashtext(${docType}))`);
  const [latest] = await tx.select({ version: max(legalDocumentsTable.version) })
    .from(legalDocumentsTable)
    .where(eq(legalDocumentsTable.docType, docType));
  const [active] = await tx.select({ id: legalDocumentsTable.id })
    .from(legalDocumentsTable)
    .where(and(
      eq(legalDocumentsTable.docType, docType),
      eq(legalDocumentsTable.status, "active"),
    ))
    .limit(1);
  if (active) {
    await tx.update(legalDocumentsTable)
      .set({ status: "inactive" })
      .where(eq(legalDocumentsTable.id, active.id));
  }
  const [document] = await tx.insert(legalDocumentsTable).values({
    docType,
    version: Number(latest?.version ?? 0) + 1,
    content,
    status: "active",
    createdByEmail: publisherEmail.toLowerCase(),
  }).returning();
  if (!document) throw new Error("Legal document version could not be published.");
  return document;
}

export async function publishLegalDocument(
  adminId: number,
  docType: LegalType,
  content: string,
  publisherEmail: string,
) {
  return withUserContext(adminId, (tx) =>
    publishLegalDocumentInTransaction(tx, docType, content, publisherEmail));
}

export async function listLegalDocumentHistory(adminId: number) {
  return withUserContext(adminId, async (tx) => tx.select().from(legalDocumentsTable)
    .orderBy(legalDocumentsTable.docType, desc(legalDocumentsTable.version)));
}

export async function listConsentEvents(
  adminId: number,
  options: { userId?: number; limit: number; offset: number },
): Promise<{ items: ConsentEvent[]; total: number }> {
  return withUserContext(adminId, async (tx) => {
    const where = options.userId ? eq(consentEventsTable.userId, options.userId) : undefined;
    const [total] = await tx.select({ value: count() }).from(consentEventsTable).where(where);
    const items = await tx.select().from(consentEventsTable).where(where)
      .orderBy(desc(consentEventsTable.createdAt), desc(consentEventsTable.id))
      .limit(options.limit).offset(options.offset);
    return { items, total: Number(total?.value ?? 0) };
  });
}

export function parseLegalDocType(value: unknown): LegalType | undefined {
  return value === "privacy_notice" || value === "terms_conditions" ? value : undefined;
}

