import { and, count, eq, gte } from "drizzle-orm";
import { appSettingsTable, comparisonsTable, ownerDb } from "@workspace/db";
import type * as schema from "@workspace/db/schema";
import type { NodePgTransaction } from "drizzle-orm/node-postgres";
import type { ExtractTablesWithRelations } from "drizzle-orm";
import { getProviderName } from "./analysis-provider";
import { serviceEmail } from "./auth-config";

type SettingsTransaction = NodePgTransaction<
  typeof schema,
  ExtractTablesWithRelations<typeof schema>
>;

export const DEFAULT_MAX_COMPETITOR_COUNT = 5;
export const DEFAULT_COMPETITOR_COUNT = 2;
export const COMPETITOR_COUNT_KEY = "competitor_count";
export const COMPETITOR_COUNT_DEFAULT_KEY = "competitor_count_default";
export const COMPETITOR_COUNT_DESCRIPTION = "How many competitors the AI searches for and compares, 1-10";
export const COMPETITOR_COUNT_DEFAULT_DESCRIPTION = "Default competitors selected for new analyses, from 1 to the configured maximum";

export class InvalidCompetitorCount extends Error {}

export function normalizeMaximumCompetitorCount(value: unknown): number {
  if (typeof value !== "string" || !/^-?\d+$/.test(value.trim())) return DEFAULT_MAX_COMPETITOR_COUNT;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) return DEFAULT_MAX_COMPETITOR_COUNT;
  return Math.min(10, Math.max(1, parsed));
}

export function normalizeDefaultCompetitorCount(value: unknown, maximum: number): number {
  if (typeof value !== "string" || !/^-?\d+$/.test(value.trim())) {
    return Math.min(DEFAULT_COMPETITOR_COUNT, maximum);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) return Math.min(DEFAULT_COMPETITOR_COUNT, maximum);
  return Math.min(maximum, Math.max(1, parsed));
}

export function dailyLimit(): number {
  const configured = process.env.DAILY_LIMIT?.trim();
  if (!configured) return 10;
  if (!/^\d+$/.test(configured)) return 10;
  const parsed = Number(configured);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : 10;
}

export async function seedApplicationSettings(): Promise<void> {
  await ownerDb.insert(appSettingsTable).values([{
    key: COMPETITOR_COUNT_KEY,
    value: String(DEFAULT_MAX_COMPETITOR_COUNT),
    description: COMPETITOR_COUNT_DESCRIPTION,
  }, {
    key: COMPETITOR_COUNT_DEFAULT_KEY,
    value: String(DEFAULT_COMPETITOR_COUNT),
    description: COMPETITOR_COUNT_DEFAULT_DESCRIPTION,
  }]).onConflictDoNothing({ target: appSettingsTable.key });
}

export async function readCompetitorSettings(tx: SettingsTransaction): Promise<{
  maxCompetitors: number;
  defaultCompetitors: number;
}> {
  const settings = await tx.select({
    key: appSettingsTable.key,
    value: appSettingsTable.value,
  }).from(appSettingsTable).where(eq(appSettingsTable.key, COMPETITOR_COUNT_KEY));
  const defaults = await tx.select({ value: appSettingsTable.value })
    .from(appSettingsTable)
    .where(eq(appSettingsTable.key, COMPETITOR_COUNT_DEFAULT_KEY))
    .limit(1);
  const maxCompetitors = normalizeMaximumCompetitorCount(settings.find((item) => item.key === COMPETITOR_COUNT_KEY)?.value);
  return {
    maxCompetitors,
    defaultCompetitors: normalizeDefaultCompetitorCount(defaults[0]?.value, maxCompetitors),
  };
}

export async function readRequestedCompetitorCount(
  tx: SettingsTransaction,
  requestedCount?: number,
): Promise<number> {
  const settings = await readCompetitorSettings(tx);
  if (requestedCount === undefined) return settings.defaultCompetitors;
  if (!Number.isSafeInteger(requestedCount) || requestedCount < 1 || requestedCount > settings.maxCompetitors) {
    throw new InvalidCompetitorCount(`Choose between 1 and ${settings.maxCompetitors} competitors.`);
  }
  return requestedCount;
}

export async function publicSettingsSnapshot(tx: SettingsTransaction, userId: number) {
  const settings = await readCompetitorSettings(tx);
  const [usage] = await tx.select({ value: count() })
    .from(comparisonsTable)
    .where(and(
      eq(comparisonsTable.ownerUserId, userId),
      gte(comparisonsTable.createdAt, new Date(Date.now() - 24 * 60 * 60 * 1000)),
    ));
  const usedToday = Number(usage?.value ?? 0);
  const limit = dailyLimit();
  const provider = getProviderName();
  return {
    ...settings,
    dailyLimit: limit,
    usedToday,
    remainingToday: Math.max(0, limit - usedToday),
    provider,
    aiServiceEmail: serviceEmail(),
  };
}
