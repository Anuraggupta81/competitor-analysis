import { Router, type IRouter, type Response } from "express";
import { and, count, desc, eq, gte, sql } from "drizzle-orm";
import {
  CreateComparisonBody,
  CreateComparisonResponse,
  GetAdminComparisonParams,
  GetMyComparisonParams,
  GetMyComparisonResponse,
  ListMyComparisonsResponse,
} from "@workspace/api-zod";
import { comparisonsTable, withUserContext } from "@workspace/db";
import { logger } from "../lib/logger";
import { dailyLimit, InvalidCompetitorCount, readRequestedCompetitorCount } from "../lib/application-settings";
import { getProviderName } from "../lib/analysis-provider";
import { validateComparisonInput } from "../lib/comparison-input";
import { runComparisonPipeline } from "../lib/comparison-pipeline";
import { getSearchSuggestion } from "../lib/search-suggestion-cache";
import { buildCsvReport, buildPdfReport, type ComparisonReportData } from "../lib/comparison-report";
import {
  authenticatedUser,
  requireAdmin,
  requireApprovedUser,
  requireSignedIn,
} from "../middlewares/authorization";

const router: IRouter = Router();
const HISTORY_LIMIT = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

function objectRecord(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

class DailyLimitReached extends Error {}

async function sendComparisonReport(
  comparisonId: number,
  actorId: number,
  administrator: boolean,
  format: "csv" | "pdf",
  res: Response,
): Promise<void> {
  const report = await withUserContext(actorId, async (tx) => {
    if (!administrator) {
      const recent = await tx.select({ id: comparisonsTable.id }).from(comparisonsTable)
        .where(eq(comparisonsTable.ownerUserId, actorId))
        .orderBy(desc(comparisonsTable.createdAt)).limit(HISTORY_LIMIT);
      if (!recent.some((row: { id: number }) => row.id === comparisonId)) return null;
    }
    const [row] = await tx.select().from(comparisonsTable)
      .where(and(
        eq(comparisonsTable.id, comparisonId),
        ...(administrator ? [] : [eq(comparisonsTable.ownerUserId, actorId)]),
      )).limit(1);
    return row ?? null;
  });

  if (!report) {
    res.status(404).json({ error: "Comparison not found." });
    return;
  }
  if (report.status !== "done") {
    res.status(409).json({ error: "The report is available after the comparison is complete." });
    return;
  }
  if (!report.comparison || !report.swot) {
    res.status(409).json({ error: "The completed comparison is missing report data." });
    return;
  }

  const data = {
    ...report,
    comparison: report.comparison,
    swot: report.swot,
  } as unknown as ComparisonReportData;
  const filename = `competitor-lens-comparison-${comparisonId}.${format}`;
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  if (format === "csv") {
    res.type("text/csv").send(buildCsvReport(data));
    return;
  }
  res.type("application/pdf").send(buildPdfReport(data));
}

router.get("/comparisons", requireSignedIn, requireApprovedUser, async (_req, res): Promise<void> => {
  const actor = authenticatedUser(res);
  const items = await withUserContext(actor.id, async (tx) => {
    const rows = await tx.select({
      id: comparisonsTable.id,
      inputType: comparisonsTable.inputType,
      inputValue: comparisonsTable.inputValue,
      status: comparisonsTable.status,
      progressStep: comparisonsTable.progressStep,
      competitorCountUsed: comparisonsTable.competitorCountUsed,
      createdAt: comparisonsTable.createdAt,
      error: comparisonsTable.error,
    }).from(comparisonsTable).where(eq(comparisonsTable.ownerUserId, actor.id))
      .orderBy(desc(comparisonsTable.createdAt)).limit(HISTORY_LIMIT);
    return rows.map((row: typeof rows[number]) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
    }));
  });
  res.json(ListMyComparisonsResponse.parse({ items }));
});

router.post("/comparisons", requireSignedIn, requireApprovedUser, async (req, res): Promise<void> => {
  const parsed = CreateComparisonBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Provide a valid URL or text description." });
    return;
  }
  let input: Awaited<ReturnType<typeof validateComparisonInput>>;
  try {
    input = await validateComparisonInput(parsed.data.inputType, parsed.data.inputValue);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : "Invalid comparison input." });
    return;
  }
  const actor = authenticatedUser(res);
  let comparison;
  try {
    comparison = await withUserContext(actor.id, async (tx, currentUser) => {
      if (currentUser.role !== "admin") {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${String(actor.id)}, 4319))`);
        const [usage] = await tx.select({ value: count() }).from(comparisonsTable)
          .where(and(
            eq(comparisonsTable.ownerUserId, actor.id),
            gte(comparisonsTable.createdAt, new Date(Date.now() - DAY_MS)),
          ));
        if (Number(usage?.value ?? 0) >= dailyLimit()) throw new DailyLimitReached();
      }
      // Read the maximum and default inside every create transaction so an
      // administrator's change applies to the next comparison without rebuild.
      const competitorCount = await readRequestedCompetitorCount(tx, parsed.data.competitorCount);
      const [created] = await tx.insert(comparisonsTable).values({
        ownerUserId: actor.id,
        inputType: input.inputType,
        inputValue: input.inputValue,
        aiProvider: getProviderName(),
        status: "running",
        progressStep: 0,
        competitorCountUsed: competitorCount,
      }).returning({ id: comparisonsTable.id });
      if (!created) throw new Error("Comparison could not be created.");
      return { id: created.id, competitorCount };
    });
  } catch (error) {
    if (error instanceof DailyLimitReached) {
      res.status(429).json({ error: `Daily analysis limit reached (${dailyLimit()} per rolling 24 hours).` });
      return;
    }
    if (error instanceof InvalidCompetitorCount) {
      res.status(400).json({ error: error.message });
      return;
    }
    throw error;
  }

  const task = {
    comparisonId: comparison.id,
    ownerUserId: actor.id,
  };
  setImmediate(() => {
    void runComparisonPipeline(task).catch((error: unknown) => {
      logger.error({ comparisonId: comparison.id, error: error instanceof Error ? error.message : "unknown error" }, "Unexpected background comparison error");
    });
  });
  res.status(202).json(CreateComparisonResponse.parse({ id: comparison.id }));
});

router.get("/comparisons/:comparisonId", requireSignedIn, requireApprovedUser, async (req, res): Promise<void> => {
  const parsed = GetMyComparisonParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(404).json({ error: "Comparison not found." });
    return;
  }
  const actor = authenticatedUser(res);
  const record = await withUserContext(actor.id, async (tx) => {
    const recent = await tx.select({ id: comparisonsTable.id }).from(comparisonsTable)
      .where(eq(comparisonsTable.ownerUserId, actor.id))
      .orderBy(desc(comparisonsTable.createdAt)).limit(HISTORY_LIMIT);
    if (!recent.some((row: { id: number }) => row.id === parsed.data.comparisonId)) return null;
    const [row] = await tx.select().from(comparisonsTable)
      .where(and(
        eq(comparisonsTable.id, parsed.data.comparisonId),
        eq(comparisonsTable.ownerUserId, actor.id),
      )).limit(1);
    if (!row) return null;
    return {
      ...row,
      createdAt: row.createdAt.toISOString(),
      processedAt: row.processedAt?.toISOString() ?? null,
    };
  });
  if (!record) {
    res.status(404).json({ error: "Comparison not found." });
    return;
  }
  const suggestionHtml = getSearchSuggestion(record.id);
  if (!suggestionHtml) {
    res.json(GetMyComparisonResponse.parse(record));
    return;
  }
  const savedCompetitors = objectRecord(record.competitors) ?? {};
  const savedGrounding = objectRecord(savedCompetitors.grounding) ?? {};
  res.json(GetMyComparisonResponse.parse({
    ...record,
    competitors: {
      ...savedCompetitors,
      grounding: {
        ...savedGrounding,
        sources: Array.isArray(savedGrounding.sources) ? savedGrounding.sources : [],
        searchQueries: Array.isArray(savedGrounding.searchQueries) ? savedGrounding.searchQueries : [],
        searchSuggestionHtml: suggestionHtml,
      },
    },
  }));
});

router.get("/comparisons/:comparisonId/report.csv", requireSignedIn, requireApprovedUser, async (req, res): Promise<void> => {
  const params = GetMyComparisonParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Comparison not found." }); return; }
  await sendComparisonReport(params.data.comparisonId, authenticatedUser(res).id, false, "csv", res);
});

router.get("/comparisons/:comparisonId/report.pdf", requireSignedIn, requireApprovedUser, async (req, res): Promise<void> => {
  const params = GetMyComparisonParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Comparison not found." }); return; }
  await sendComparisonReport(params.data.comparisonId, authenticatedUser(res).id, false, "pdf", res);
});

router.get("/admin/comparisons/:comparisonId/report.csv", requireSignedIn, requireApprovedUser, requireAdmin, async (req, res): Promise<void> => {
  const params = GetAdminComparisonParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Comparison not found." }); return; }
  await sendComparisonReport(params.data.comparisonId, authenticatedUser(res).id, true, "csv", res);
});

router.get("/admin/comparisons/:comparisonId/report.pdf", requireSignedIn, requireApprovedUser, requireAdmin, async (req, res): Promise<void> => {
  const params = GetAdminComparisonParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Comparison not found." }); return; }
  await sendComparisonReport(params.data.comparisonId, authenticatedUser(res).id, true, "pdf", res);
});

export default router;
