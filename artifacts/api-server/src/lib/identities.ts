import { and, eq, or, sql } from "drizzle-orm";
import {
  aiActorMappingsTable,
  ownerDb,
  setGoogleLoginUserScope,
  usersTable,
  withGoogleLoginContext,
  type User,
} from "@workspace/db";
import { isAdminEmail, serviceEmail } from "./auth-config";

export class LoginRefused extends Error {
  constructor(public readonly reason: "service_account" | "email_conflict") {
    super(reason);
  }
}

export async function seedServiceAccount(): Promise<void> {
  const email = serviceEmail();
  await ownerDb.transaction(async (tx) => {
    await tx.execute(sql`SELECT pg_advisory_xact_lock(2187341)`);
    const [existing] = await tx.select().from(usersTable).where(eq(usersTable.email, email));
    if (existing && (!existing.isServiceAccount || existing.role !== "service")) {
      throw new Error("AI service email conflicts with a human account. Configure a dedicated service email.");
    }
    if (!existing) {
      await tx.insert(usersTable).values({
        email, name: "AI Service", role: "service", status: "approved", isServiceAccount: true,
      });
    } else {
      await tx.update(usersTable).set({ name: "AI Service", status: "approved" })
        .where(eq(usersTable.id, existing.id));
    }

    // The owner-only startup seed migrates any prior editable attribution to
    // the fixed service identity without deleting historical mapping rows.
    const activeMappings = await tx.select({
      id: aiActorMappingsTable.id,
      userId: aiActorMappingsTable.userId,
      userEmail: aiActorMappingsTable.userEmail,
      aiActorEmail: aiActorMappingsTable.aiActorEmail,
    }).from(aiActorMappingsTable)
      .innerJoin(usersTable, eq(aiActorMappingsTable.userId, usersTable.id))
      .where(and(
        eq(aiActorMappingsTable.active, true),
        sql`${usersTable.isServiceAccount} = false`,
      ));
    for (const mapping of activeMappings) {
      if (mapping.aiActorEmail.toLowerCase() === email) continue;
      await tx.update(aiActorMappingsTable).set({ active: false })
        .where(and(eq(aiActorMappingsTable.id, mapping.id), eq(aiActorMappingsTable.active, true)));
      await tx.insert(aiActorMappingsTable).values({
        userId: mapping.userId,
        userEmail: mapping.userEmail,
        aiActorEmail: email,
        active: true,
        assignedBy: "system:fixed_ai_identity",
      });
    }
  });
}

type GoogleIdentity = { googleId: string; email: string; name: string; avatarUrl: string | null };

export async function recordGoogleLogin(identity: GoogleIdentity) {
  const email = identity.email.toLowerCase().trim();
  if (email === serviceEmail()) throw new LoginRefused("service_account");
  return withGoogleLoginContext(async (tx) => {
    // Serialize login upserts + default mapping creation, including callbacks
    // arriving simultaneously from separate instances.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(2187341)`);
    const existing: User[] = await tx.select().from(usersTable)
      .where(or(eq(usersTable.googleId, identity.googleId), eq(usersTable.email, email)));
    if (existing.some((u) => u.isServiceAccount || u.role === "service")) {
      throw new LoginRefused("service_account");
    }
    const user = existing.find((u) => u.googleId === identity.googleId);
    if (existing.some((u) => u.id !== user?.id)) throw new LoginRefused("email_conflict");
    const admin = isAdminEmail(email);
    const profile = {
      email, name: identity.name, avatarUrl: identity.avatarUrl, lastLoginAt: new Date(),
      ...(admin ? { role: "admin" as const, status: "approved" as const } : {}),
    };
    const [saved] = user
      ? await tx.update(usersTable).set(profile).where(eq(usersTable.id, user.id)).returning()
      : await tx.insert(usersTable).values({ ...profile, googleId: identity.googleId }).returning();
    if (!saved) throw new Error("User could not be saved");
    await setGoogleLoginUserScope(tx, saved.id);
    const [mapping] = await tx.select({ id: aiActorMappingsTable.id }).from(aiActorMappingsTable)
      .where(and(eq(aiActorMappingsTable.userId, saved.id), eq(aiActorMappingsTable.active, true))).limit(1);
    if (!mapping) {
      await tx.insert(aiActorMappingsTable).values({
        userId: saved.id, userEmail: saved.email, aiActorEmail: serviceEmail(), assignedBy: "system:google_login",
      });
    }
    return saved;
  });
}
