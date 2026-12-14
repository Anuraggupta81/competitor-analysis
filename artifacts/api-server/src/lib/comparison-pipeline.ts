import { and, eq, sql } from "drizzle-orm";
import {
  aiActorMappingsTable,
  aiAuditLogTable,
  comparisonsTable,
  withAiServiceContext,
} from "@workspace/db";
import { logger } from "./logger";
import { serviceEmail } from "./auth-config";
import { createAnalysisProvider, createSwot, findCompetitors, getProviderName, compareProducts } from "./analysis-provider";
import type { AnalysisProvider, ProviderUsage } from "./analysis-provider";
import type { FindCompetitorsResult, Product, SearchGrounding } from "./comparison-schemas";
import { loadCachedWebsiteEvidence } from "./website-fetcher";
import { storeSearchSuggestion } from "./search-suggestion-cache";
import { providerAuditError } from "./provider-errors";

type PipelineRequest = {
  comparisonId: number;
  ownerUserId: number;
};
type AuditAction = "find_competitors" | "scrape" | "compare" | "swot" | "save_result";
const PIPELINE_HARD_TIMEOUT_MS = 280_000;

export function formatScrapeAuditNote(
  products: Product[],
  evidenceByUrl: Record<string, {
    evidenceStatus: "verified" | "incomplete" | "unverified";
    limitationReason?: "blocked_by_robots" | "insufficient_text" | "unavailable";
    unavailablePages: Array<{ url: string; error: string }>;
    pagesFetched: number;
    pagesFailed: number;
  }>,
): string | undefined {
  const unavailableEvidence = products.flatMap((product) => {
    const evidence = evidenceByUrl[product.officialUrl];
    if (!evidence || (evidence.evidenceStatus === "verified" && evidence.unavailablePages.length === 0)) return [];
    const details = evidence.unavailablePages.map(({ url, error }) => `${url}: ${error}`).join("; ");
    const limitation = evidence.limitationReason === "blocked_by_robots"
      ? "Limited data (blocked by robots.txt)"
      : evidence.evidenceStatus === "verified" ? "" : "Limited data";
    const counts = `${evidence.pagesFetched} fetched, ${evidence.pagesFailed} failed`;
    const note = [limitation, counts, details].filter(Boolean).join("; ");
    return [`${product.name} (${product.officialUrl})${note ? ` — ${note}` : ""}`];
  });
  return unavailableEvidence.length
    ? `Vendor website evidence unavailable or incomplete: ${unavailableEvidence.join(" | ")}`.slice(0, 4000)
    : undefined;
}

export function persistedCompetitorsResult(
  found: FindCompetitorsResult,
  searchProviderName: string | undefined,
  grounding: SearchGrounding | undefined,
): unknown {
  if (searchProviderName === "gemini") {
    return {
      subject: {
        name: found.subject.name,
        officialUrl: found.subject.officialUrl,
        oneLiner: found.subject.oneLiner,
      },
      competitors: found.competitors.map(({ name, officialUrl, oneLiner }) => ({
        name,
        officialUrl,
        oneLiner,
      })),
    };
  }
  return grounding ? { ...found, grounding } : found;
}

type AuditMetrics = Partial<ProviderUsage> & { pagesFetched?: number; pagesFailed?: number };

function serviceContext(ownerUserId: number, comparisonId: number, actorEmail: string, verifyActiveMapping = true) {
  return {
    actingForUserId: ownerUserId,
    comparisonId,
    aiActorEmail: actorEmail,
    configuredServiceEmail: serviceEmail(),
    verifyActiveMapping,
  };
}

async function setProgress(ownerUserId: number, comparisonId: number, actorEmail: string, progressStep: number): Promise<void> {
  await withAiServiceContext(serviceContext(ownerUserId, comparisonId, actorEmail), async (tx) => {
    await tx.update(comparisonsTable).set({
      status: "running",
      progressStep,
      processedByEmail: actorEmail,
    }).where(eq(comparisonsTable.id, comparisonId));
  });
}

async function completeStep(
  ownerUserId: number,
  comparisonId: number,
  actorEmail: string,
  provider: string,
  model: string | null,
  step: number,
  action: AuditAction,
  startedAt: number,
  values: Partial<typeof comparisonsTable.$inferInsert> = {},
  auditError?: string,
  metrics: AuditMetrics = {},
): Promise<void> {
  await withAiServiceContext(serviceContext(ownerUserId, comparisonId, actorEmail), async (tx) => {
    await tx.update(comparisonsTable).set({
      ...values,
      progressStep: step,
      processedByEmail: actorEmail,
      processedAt: step === 5 ? new Date() : undefined,
      status: step === 5 ? "done" : "running",
    }).where(eq(comparisonsTable.id, comparisonId));
    await tx.insert(aiAuditLogTable).values({
      comparisonId,
      onBehalfOfUserId: ownerUserId,
      actorEmail,
      action,
      provider,
      model,
      inputTokens: metrics.inputTokens ?? 0,
      outputTokens: metrics.outputTokens ?? 0,
      durationMs: Math.max(0, Date.now() - startedAt),
      pagesFetched: metrics.pagesFetched ?? null,
      pagesFailed: metrics.pagesFailed ?? null,
      success: true,
      error: auditError,
    });
  });
}

async function recordFailure(
  ownerUserId: number,
  comparisonId: number,
  actorEmail: string,
  provider: string,
  model: string | null,
  action: AuditAction,
  startedAt: number,
  error: string,
  metrics: AuditMetrics = {},
  auditError = error,
): Promise<void> {
  await withAiServiceContext(serviceContext(ownerUserId, comparisonId, actorEmail, false), async (tx) => {
    await tx.update(comparisonsTable).set({
      status: "failed",
      error,
      processedByEmail: actorEmail,
      processedAt: new Date(),
    }).where(eq(comparisonsTable.id, comparisonId));
    await tx.insert(aiAuditLogTable).values({
      comparisonId,
      onBehalfOfUserId: ownerUserId,
      actorEmail,
      action,
      provider,
      model,
      inputTokens: metrics.inputTokens ?? 0,
      outputTokens: metrics.outputTokens ?? 0,
      durationMs: Math.max(0, Date.now() - startedAt),
      pagesFetched: metrics.pagesFetched ?? null,
      pagesFailed: metrics.pagesFailed ?? null,
      success: false,
      error: auditError,
    });
  });
}

function readableError(error: unknown): string {
  const message = error instanceof Error ? error.message : "The comparison could not be completed.";
  return message.slice(0, 1000);
}

async function visibleMockStep(provider: string, signal: AbortSignal): Promise<void> {
  if (provider === "mock") {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    if (signal.aborted) throw new Error("The comparison exceeded its time limit.");
  }
}

export async function runComparisonPipeline(request: PipelineRequest): Promise<void> {
  const actorEmail = serviceEmail();
  let providerName = process.env.AI_PROVIDER?.trim().toLowerCase() || "firecrawl";
  let model: string | null = null;
  let provider: AnalysisProvider | undefined;
  let action: AuditAction = "find_competitors";
  let stageStartedAt = Date.now();
  let activeStep = 1;
  const controller = new AbortController();
  const deadlineTimer = setTimeout(() => controller.abort(), PIPELINE_HARD_TIMEOUT_MS);

  try {
    const initial = await withAiServiceContext(serviceContext(request.ownerUserId, request.comparisonId, actorEmail), async (tx) => {
      const [mapping] = await tx.select({ actorEmail: aiActorMappingsTable.aiActorEmail })
        .from(aiActorMappingsTable)
        .where(and(
          eq(aiActorMappingsTable.userId, request.ownerUserId),
          eq(aiActorMappingsTable.active, true),
          sql`lower(${aiActorMappingsTable.aiActorEmail}) = lower(${actorEmail})`,
        ))
        .limit(1);
      const [comparison] = await tx.select({
        inputType: comparisonsTable.inputType,
        inputValue: comparisonsTable.inputValue,
        competitorCountUsed: comparisonsTable.competitorCountUsed,
      }).from(comparisonsTable).where(eq(comparisonsTable.id, request.comparisonId)).limit(1);
      if (!mapping || !comparison || !comparison.competitorCountUsed) {
        throw new Error("The comparison or active AI email mapping is unavailable.");
      }
      return { actorEmail: mapping.actorEmail, comparison };
    });
    if (initial.actorEmail.toLowerCase() !== actorEmail.toLowerCase()) {
      throw new Error("The active AI email mapping does not match the configured service account.");
    }

    provider = createAnalysisProvider(getProviderName(), { signal: controller.signal });
    providerName = provider.name;
    model = provider.model;
    const count = initial.comparison.competitorCountUsed;
    const inputType = initial.comparison.inputType;
    const inputValue = initial.comparison.inputValue;

    activeStep = 1;
    action = "find_competitors";
    providerName = provider.searchProviderName ?? provider.name;
    model = provider.searchModel ?? provider.model;
    await setProgress(request.ownerUserId, request.comparisonId, actorEmail, activeStep);
    stageStartedAt = Date.now();
    provider.resetUsage?.();
    if (controller.signal.aborted) throw new Error("The comparison exceeded its time limit.");
    const found = await findCompetitors(provider, inputType, inputValue, count);
    const products: Product[] = [found.subject, ...found.competitors];
    const grounding = found.grounding ?? provider.getGroundingInfo?.();
    const competitorsResult = persistedCompetitorsResult(found, provider.searchProviderName, grounding);
    if (provider.searchProviderName === "gemini") {
      storeSearchSuggestion(request.comparisonId, grounding?.searchSuggestionHtml);
    }
    const findingUsage = provider.getUsage?.() ?? { inputTokens: 0, outputTokens: 0 };
    await completeStep(request.ownerUserId, request.comparisonId, actorEmail, providerName, model, activeStep, action, stageStartedAt, {
      competitors: competitorsResult,
    }, undefined, findingUsage);

    activeStep = 2;
    action = "scrape";
    // Website retrieval uses the app's safe reader, not the analysis provider.
    providerName = "safe_reader";
    model = null;
    await setProgress(request.ownerUserId, request.comparisonId, actorEmail, activeStep);
    stageStartedAt = Date.now();
    const websiteEvidenceByUrl = await loadCachedWebsiteEvidence(
      products.map((product) => product.officialUrl),
      {
        actingForUserId: request.ownerUserId,
        comparisonId: request.comparisonId,
        aiActorEmail: actorEmail,
        configuredServiceEmail: serviceEmail(),
        signal: controller.signal,
      },
    );
    await visibleMockStep(providerName, controller.signal);
    const scrapeAuditNote = formatScrapeAuditNote(products, websiteEvidenceByUrl);
    if (scrapeAuditNote) logger.warn({ comparisonId: request.comparisonId, detail: scrapeAuditNote }, "Some vendor websites could not be fully read");
    const pagesFetched = Object.values(websiteEvidenceByUrl).reduce((total, evidence) => total + evidence.pagesFetched, 0);
    const pagesFailed = Object.values(websiteEvidenceByUrl).reduce((total, evidence) => total + evidence.pagesFailed, 0);
    await completeStep(request.ownerUserId, request.comparisonId, actorEmail, providerName, model, activeStep, action, stageStartedAt, {}, scrapeAuditNote, {
      pagesFetched,
      pagesFailed,
    });
    const pageTextByUrl = Object.fromEntries(
      Object.entries(websiteEvidenceByUrl).map(([url, evidence]) => [url, evidence.pageText]),
    );
    const sourceUrlsByUrl = Object.fromEntries(
      Object.entries(websiteEvidenceByUrl).map(([url, evidence]) => [url, evidence.sourceUrls]),
    );
    const evidenceStatusByUrl = Object.fromEntries(
      Object.entries(websiteEvidenceByUrl).map(([url, evidence]) => [url, evidence.evidenceStatus]),
    );
    const evidenceNoteByUrl = Object.fromEntries(
      Object.entries(websiteEvidenceByUrl).flatMap(([url, evidence]) => evidence.evidenceStatus === "verified"
        ? []
        : [[url, evidence.limitationReason === "blocked_by_robots"
            ? "Limited data (blocked by robots.txt)"
            : "Limited data"]]),
    );

    activeStep = 3;
    action = "compare";
    await setProgress(request.ownerUserId, request.comparisonId, actorEmail, activeStep);
    stageStartedAt = Date.now();
    if (controller.signal.aborted) throw new Error("The comparison exceeded its time limit.");
    provider.resetUsage?.();
    const compared = await compareProducts(provider, products, pageTextByUrl, count, sourceUrlsByUrl, evidenceStatusByUrl, evidenceNoteByUrl);
    const comparisonUsage = provider.getUsage?.() ?? { inputTokens: 0, outputTokens: 0 };
    const sourcePageTitles = Object.assign(
      {},
      ...Object.values(websiteEvidenceByUrl).map((evidence) => evidence.sourcePageTitles ?? {}),
    );
    const comparison = { ...compared, sourcePageTitles };
    const unverifiedProducts = comparison.products.filter((product) => product.evidenceStatus === "unverified");
    if (unverifiedProducts.length) {
      const limitation = `Evidence limitation: ${unverifiedProducts.map((product) => product.product.name).join(", ")} could not be verified because their websites could not be read.`;
      comparison.executiveSummary += `\n\n${limitation}`;
      comparison.executiveSummaryClaims.push({ text: limitation, sources: [] });
    }
    await completeStep(request.ownerUserId, request.comparisonId, actorEmail, providerName, model, activeStep, action, stageStartedAt, {
      comparison,
      summary: comparison.executiveSummary,
    }, undefined, comparisonUsage);

    activeStep = 4;
    action = "swot";
    await setProgress(request.ownerUserId, request.comparisonId, actorEmail, activeStep);
    stageStartedAt = Date.now();
    if (controller.signal.aborted) throw new Error("The comparison exceeded its time limit.");
    provider.resetUsage?.();
    const swot = await createSwot(provider, found.subject, comparison.products, count);
    const swotUsage = provider.getUsage?.() ?? { inputTokens: 0, outputTokens: 0 };
    for (const competitor of swot.competitors) {
      if (comparison.products.some((product) =>
        product.product.officialUrl === competitor.officialUrl && product.evidenceStatus === "unverified")) {
        const unavailable = ["Not assessed: no readable vendor evidence was available."];
        competitor.relativeToSubject = {
          strengths: unavailable,
          weaknesses: unavailable,
          opportunities: unavailable,
          threats: unavailable,
        };
      }
    }
    await completeStep(request.ownerUserId, request.comparisonId, actorEmail, providerName, model, activeStep, action, stageStartedAt, {
      swot,
    }, undefined, swotUsage);

    activeStep = 5;
    action = "save_result";
    await setProgress(request.ownerUserId, request.comparisonId, actorEmail, activeStep);
    stageStartedAt = Date.now();
    await visibleMockStep(providerName, controller.signal);
    await completeStep(request.ownerUserId, request.comparisonId, actorEmail, providerName, model, activeStep, action, stageStartedAt);
  } catch (error) {
    const message = controller.signal.aborted
      ? "Analysis timed out after 4 minutes 40 seconds. Please retry."
      : readableError(error);
    try {
      await recordFailure(
        request.ownerUserId,
        request.comparisonId,
        actorEmail,
        providerName,
        model,
        action,
        stageStartedAt,
        message,
        provider?.getUsage?.(),
        providerAuditError(error, message, model),
      );
    } catch (recordError) {
      logger.error({ comparisonId: request.comparisonId, error: readableError(recordError) }, "Could not persist comparison failure state");
    }
    logger.error({ comparisonId: request.comparisonId, ownerUserId: request.ownerUserId, step: activeStep, error: message }, "Comparison pipeline failed");
  } finally {
    clearTimeout(deadlineTimer);
  }
}
