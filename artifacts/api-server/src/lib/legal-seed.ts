import { sql } from "drizzle-orm";
import { legalDocumentsTable, ownerDb } from "@workspace/db";
import privacyNotice from "../legal/privacy-notice.md";
import termsConditions from "../legal/terms-conditions.md";

export async function seedInitialLegalDocuments(): Promise<void> {
  const publisherEmail = process.env.ADMIN_EMAILS?.split(",")
    .map((email) => email.trim().toLowerCase())
    .find(Boolean);
  if (!publisherEmail) return;

  await ownerDb.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(2187342)`);
    const [existing] = await tx.select({ id: legalDocumentsTable.id })
      .from(legalDocumentsTable)
      .limit(1);
    if (existing) return;
    await tx.insert(legalDocumentsTable).values([
      {
        docType: "privacy_notice",
        version: 1,
        content: privacyNotice,
        status: "active",
        createdByEmail: publisherEmail,
      },
      {
        docType: "terms_conditions",
        version: 1,
        content: termsConditions,
        status: "active",
        createdByEmail: publisherEmail,
      },
    ]);
  });
}
