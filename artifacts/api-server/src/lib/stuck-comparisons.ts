import { and, eq, lt } from "drizzle-orm";
import {
  aiAuditLogTable,
  comparisonsTable,
  withAiServiceContext,
  withStuckComparisonLookup,
} from "@workspace/db";
import { logger } from "./logger";
import { serviceEmail } from "./auth-config";

export const STUCK_COMPARISON_AGE_MS = 10 * 60 * 1000;
export const STUCK_COMPARISON_SWEEP_INTERVAL_MS = 5 * 60 * 1000;
const INTERRUPTION_MESSAGE = "Interrupted, please retry";
const SWEEP_BATCH_SIZE = 100;

export async function sweepStuckComparisons(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - STUCK_COMPARISON_AGE_MS);
  const stale = await withStuckComparisonLookup(async (tx) => tx.select({
    id: comparisonsTable.id,
    ownerUserId: comparisonsTable.ownerUserId,
    aiProvider: comparisonsTable.aiProvider,
    createdAt: comparisonsTable.createdAt,
  }).from(comparisonsTable)
    .where(and(eq(comparisonsTable.status, "running"), lt(comparisonsTable.createdAt, cutoff)))
    .orderBy(comparisonsTable.createdAt)
    .limit(SWEEP_BATCH_SIZE));

  let markedFailed = 0;
  const actorEmail = serviceEmail();
  for (const comparison of stale) {
    const changed = await withAiServiceContext({
      actingForUserId: comparison.ownerUserId,
      comparisonId: comparison.id,
      aiActorEmail: actorEmail,
      configuredServiceEmail: serviceEmail(),
      verifyActiveMapping: false,
    }, async (tx) => {
      const [updated] = await tx.update(comparisonsTable).set({
        status: "failed",
        error: INTERRUPTION_MESSAGE,
        processedByEmail: actorEmail,
        processedAt: now,
      }).where(and(
        eq(comparisonsTable.id, comparison.id),
        eq(comparisonsTable.status, "running"),
        lt(comparisonsTable.createdAt, cutoff),
      )).returning({ id: comparisonsTable.id });
      if (!updated) return false;
      await tx.insert(aiAuditLogTable).values({
        comparisonId: comparison.id,
        onBehalfOfUserId: comparison.ownerUserId,
        actorEmail,
        action: "save_result",
        provider: comparison.aiProvider,
        model: null,
        inputTokens: 0,
        outputTokens: 0,
        durationMs: Math.min(2_147_483_647, Math.max(0, now.getTime() - comparison.createdAt.getTime())),
        success: false,
        error: INTERRUPTION_MESSAGE,
      });
      return true;
    });
    if (changed) markedFailed += 1;
  }
  if (markedFailed) {
    logger.info({ markedFailed }, "Marked interrupted comparisons as failed");
  }
  return markedFailed;
}

export function startStuckComparisonSweeper(): NodeJS.Timeout {
  const timer = setInterval(() => {
    void sweepStuckComparisons().catch((error: unknown) => {
      logger.error({
        error: error instanceof Error ? error.message : "unknown error",
      }, "Stuck comparison sweep failed");
    });
  }, STUCK_COMPARISON_SWEEP_INTERVAL_MS);
  timer.unref();
  return timer;
}
