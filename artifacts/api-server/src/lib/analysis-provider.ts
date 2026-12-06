import { logger } from "./logger";
import {
  comparisonResultSchema,
  findCompetitorsSchema,
  swotResultSchema,
  type ComparisonResult,
  type FindCompetitorsResult,
  type Product,
  type ProductComparison,
  type SwotResult,
} from "./comparison-schemas";
import { MockAnalysisProvider } from "./mock-analysis-provider";
import { createGeminiGroundedSearchProvider, createProviderAdapter } from "./provider-adapters";
import { createTavilySearchProvider, type TavilySearchEvidence } from "./tavily-search-provider";
import { createFirecrawlAnalysisProvider, type FirecrawlProxy } from "./firecrawl-analysis-provider";

export type ProviderName = "mock" | "gemini" | "openai" | "firecrawl";
export type SearchProviderName = "tavily" | "gemini" | "firecrawl";
export type ProviderUsage = { inputTokens: number; outputTokens: number };
export type { TavilySearchEvidence } from "./tavily-search-provider";
export const MOCK_MODEL = "mock-competitor-lens-v1";

export interface AnalysisProvider {
  readonly name: ProviderName;
  readonly model: string | null;
  readonly searchProviderName?: string;
  readonly searchModel?: string | null;
  findCompetitors(inputType: "url" | "text", input: string, count: number): Promise<unknown>;
  findCompetitorsFromSearchResults?(
    inputType: "url" | "text",
    input: string,
    count: number,
    evidence: TavilySearchEvidence,
  ): Promise<unknown>;
  compare(products: Product[], pageTextByUrl: Record<string, string>, count: number, sourceUrlsByUrl?: Record<string, string[]>): Promise<unknown>;
  swot(subject: Product, comparisons: ProductComparison[], count: number): Promise<unknown>;
  resetUsage?(): void;
  getUsage?(): ProviderUsage;
  getGroundingInfo?(): import("./comparison-schemas").SearchGrounding | undefined;
}

export function getProviderName(): ProviderName {
  const configured = process.env.AI_PROVIDER?.trim().toLowerCase() || "firecrawl";
  if (configured === "mock" || configured === "gemini" || configured === "openai" || configured === "firecrawl") return configured;
  throw new Error("AI_PROVIDER must be mock, gemini, openai, or firecrawl.");
}

export function getSearchProviderName(): SearchProviderName {
  const configured = process.env.SEARCH_PROVIDER?.trim().toLowerCase() || "firecrawl";
  if (configured === "tavily" || configured === "gemini" || configured === "firecrawl") return configured;
  throw new Error("SEARCH_PROVIDER must be tavily, gemini, or firecrawl.");
}

export function createAnalysisProvider(
  name = getProviderName(),
  options: { signal?: AbortSignal; firecrawlProxy?: FirecrawlProxy } = {},
): AnalysisProvider {
  if (name === "mock") return new MockAnalysisProvider();

  const searchProviderName = getSearchProviderName();
  if (name === "firecrawl" || searchProviderName === "firecrawl") {
    if (name !== "firecrawl" || searchProviderName !== "firecrawl") {
      throw new Error("Set both AI_PROVIDER and SEARCH_PROVIDER to firecrawl to use Firecrawl for the full pipeline.");
    }
    return createFirecrawlAnalysisProvider({
      signal: options.signal,
      ...(options.firecrawlProxy ? { proxy: options.firecrawlProxy } : {}),
    });
  }

  const analysis = createProviderAdapter(name, { signal: options.signal });
  const discovery = searchProviderName === "gemini"
    ? createGeminiGroundedSearchProvider({ signal: options.signal })
    : createTavilySearchProvider(createProviderAdapter("gemini", { signal: options.signal }), {
        signal: options.signal,
      });

  return {
    name: analysis.name,
    model: analysis.model,
    searchProviderName: discovery.searchProviderName ?? searchProviderName,
    searchModel: discovery.searchModel ?? discovery.model,
    findCompetitors: discovery.findCompetitors.bind(discovery),
    compare: analysis.compare.bind(analysis),
    swot: analysis.swot.bind(analysis),
    resetUsage() {
      discovery.resetUsage?.();
      analysis.resetUsage?.();
    },
    getUsage() {
      const searchUsage = discovery.getUsage?.() ?? { inputTokens: 0, outputTokens: 0 };
      const analysisUsage = analysis.getUsage?.() ?? { inputTokens: 0, outputTokens: 0 };
      return {
        inputTokens: searchUsage.inputTokens + analysisUsage.inputTokens,
        outputTokens: searchUsage.outputTokens + analysisUsage.outputTokens,
      };
    },
    getGroundingInfo: discovery.getGroundingInfo?.bind(discovery),
  };
}

async function validateWithSingleRetry<T>(
  name: string,
  invoke: () => Promise<unknown>,
  schema: { parse(value: unknown): T },
): Promise<T> {
  let lastIssue: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return schema.parse(await invoke());
    } catch (error) {
      if (!isRetryableProviderOutputError(error)) throw error;
      lastIssue = error;
      if (attempt === 0) logger.warn({ provider: name }, "Invalid provider response; retrying once");
    }
  }
  throw new Error(`The ${name} provider returned an invalid response twice: ${validationMessage(lastIssue)}`);
}

function isRetryableProviderOutputError(error: unknown): boolean {
  return error instanceof Error && error.name === "InvalidProviderOutputError";
}

function validationMessage(error: unknown): string {
  if (error instanceof Error && error.name === "InvalidProviderOutputError") return error.message;
  if (error && typeof error === "object" && "issues" in error && Array.isArray(error.issues)) {
    return error.issues.slice(0, 3).map((issue: { message?: string }) => issue.message ?? "Invalid response").join("; ");
  }
  return "response did not match the required schema";
}

export async function findCompetitors(
  provider: AnalysisProvider,
  inputType: "url" | "text",
  input: string,
  count: number,
): Promise<FindCompetitorsResult> {
  const schema = findCompetitorsSchema(count).superRefine((result, ctx) => {
    const subjectHost = new URL(result.subject.officialUrl).hostname.toLowerCase().replace(/^www\./, "");
    const seenHosts = new Set<string>([subjectHost]);
    const groundingSources = provider.searchProviderName
      ? provider.getGroundingInfo?.()?.sources ?? []
      : [];
    const normalizeSourceUrl = (value: string) => {
      try {
        const normalized = new URL(value);
        normalized.hash = "";
        return normalized.toString();
      } catch {
        return value;
      }
    };
    const groundingUrls = new Set(groundingSources.map(({ url }) => normalizeSourceUrl(url)));
    for (const product of [result.subject, ...result.competitors]) {
      const citationUrls = product.searchEvidenceUrls;
      if (provider.searchProviderName && provider.searchProviderName !== "mock" &&
          citationUrls.length === 0) {
        ctx.addIssue({ code: "custom", path: ["competitors"], message: "Each product must cite search evidence." });
      }
      if (citationUrls.some((url) => !groundingUrls.has(normalizeSourceUrl(url)))) {
        ctx.addIssue({ code: "custom", path: ["competitors"], message: "Search citations must match returned search results." });
      }
    }
    result.competitors.forEach((competitor, index) => {
      const host = new URL(competitor.officialUrl).hostname.toLowerCase().replace(/^www\./, "");
      if (seenHosts.has(host)) {
        ctx.addIssue({ code: "custom", path: ["competitors", index, "officialUrl"], message: "Competitors must be distinct from each other and the subject." });
      }
      seenHosts.add(host);
    });
    if (/market[\s-]*share|share of (?:the )?market/i.test(JSON.stringify(result))) {
      ctx.addIssue({ code: "custom", path: ["competitors"], message: "Market-share content is not allowed in competitor results." });
    }
  });
  return validateWithSingleRetry(provider.name, () => provider.findCompetitors(inputType, input, count), schema);
}

export async function compareProducts(
  provider: AnalysisProvider,
  products: Product[],
  pageTextByUrl: Record<string, string>,
  count: number,
  sourceUrlsByUrl: Record<string, string[]> = {},
  evidenceStatusByUrl: Record<string, "verified" | "incomplete" | "unverified"> = {},
  evidenceNoteByUrl: Record<string, string> = {},
): Promise<ComparisonResult> {
  const expectedProducts = products.map((product) => product.name);
  const expectedUrls = products.map((product) => product.officialUrl);
  const schema = comparisonResultSchema(count).superRefine((result, ctx) => {
    const resultNames = result.products.map((product) => product.product.name);
    const resultUrls = result.products.map((product) => product.product.officialUrl);
    if (resultNames.some((name, index) => name !== expectedProducts[index]) ||
        resultUrls.some((url, index) => url !== expectedUrls[index])) {
      ctx.addIssue({ code: "custom", path: ["products"], message: "Every product must appear once in subject-first order." });
    }
    if (result.featureMatrix.productNames.some((name, index) => name !== expectedProducts[index])) {
      ctx.addIssue({ code: "custom", path: ["featureMatrix", "productNames"], message: "Feature matrix columns must match the compared products in order." });
    }
    if (/market[\s-]*share|share of (?:the )?market/i.test(JSON.stringify(result))) {
      ctx.addIssue({ code: "custom", path: ["products"], message: "Market-share estimates are not allowed in comparison results." });
    }
  });
  const result = await validateWithSingleRetry(
    provider.name,
    () => provider.compare(
      products.map(({ name, officialUrl, oneLiner }) => ({ name, officialUrl, oneLiner })),
      pageTextByUrl,
      count,
      sourceUrlsByUrl,
    ),
    schema,
  );
  const unavailableProductUrls = new Set<string>();
  const citationsFor = (urls: string[], productUrl: string): string[] => {
    const allowed = new Set(sourceUrlsByUrl[productUrl] ?? []);
    return [...new Set(urls.filter((url) => allowed.has(url)))].slice(0, 4);
  };
  const comparedProducts = result.products.map((comparison, index) => {
    const officialUrl = expectedUrls[index]!;
    const sourceUrls = [...new Set(sourceUrlsByUrl[officialUrl] ?? [])].slice(0, 4);
    const evidenceStatus = evidenceStatusByUrl[officialUrl] ??
      (sourceUrls.length ? "verified" : "unverified");
    const evidenceNote = evidenceNoteByUrl[officialUrl];
    if (evidenceStatus !== "unverified") {
      return {
        ...comparison,
        sourceUrls,
        evidenceStatus,
        ...(evidenceNote ? { evidenceNote } : {}),
        pricingTiers: comparison.pricingTiers.map((tier) => ({
          ...tier,
          sourceUrls: citationsFor(tier.sourceUrls, officialUrl),
        })),
        freePlanSourceUrls: comparison.hasFreePlan ? citationsFor(comparison.freePlanSourceUrls, officialUrl) : [],
        freeTrialSourceUrls: comparison.hasFreeTrial ? citationsFor(comparison.freeTrialSourceUrls, officialUrl) : [],
        keyFeatures: comparison.keyFeatures.map((claim) => ({
          ...claim,
          sourceUrls: citationsFor(claim.sourceUrls, officialUrl),
        })),
        marketPosition: {
          ...comparison.marketPosition,
          sourceUrls: citationsFor(comparison.marketPosition.sourceUrls, officialUrl),
        },
        toneOfVoice: {
          ...comparison.toneOfVoice,
          sourceUrls: citationsFor(comparison.toneOfVoice.sourceUrls, officialUrl),
        },
        currentOffers: comparison.currentOffers.map((claim) => ({
          ...claim,
          sourceUrls: citationsFor(claim.sourceUrls, officialUrl),
        })),
      };
    }
    unavailableProductUrls.add(officialUrl);
    return {
      ...comparison,
      sourceUrls: [],
      evidenceStatus,
      ...(evidenceNote ? { evidenceNote } : {}),
      pricingTiers: [],
      hasFreePlan: false,
      freePlanSourceUrls: [],
      hasFreeTrial: false,
      freeTrialSourceUrls: [],
      keyFeatures: [{ text: "No readable vendor evidence; features are unverified.", sourceUrls: [] }],
      marketPosition: { text: "Unverified: the vendor website could not be read.", sourceUrls: [] },
      toneOfVoice: { text: "Unverified: the vendor website could not be read.", sourceUrls: [] },
      currentOffers: [],
    };
  });
  const executiveSummaryClaims = result.executiveSummaryClaims.map((claim) => ({
    ...claim,
    sources: claim.sources.flatMap((source) => {
      const productIndex = expectedUrls.indexOf(source.productUrl);
      if (productIndex < 0 || unavailableProductUrls.has(source.productUrl)) return [];
      const officialUrl = expectedUrls[productIndex]!;
      const sourceUrls = citationsFor(source.sourceUrls, officialUrl);
      return sourceUrls.length ? [{ productUrl: officialUrl, sourceUrls }] : [];
    }),
  }));
  return {
    ...result,
    products: comparedProducts,
    executiveSummaryClaims,
    featureMatrix: {
      ...result.featureMatrix,
      features: result.featureMatrix.features.map((feature) => ({
        ...feature,
        coverage: feature.coverage.map((covered, index) =>
          unavailableProductUrls.has(expectedUrls[index]!) ? false : covered),
      sourceUrls: feature.sourceUrls.map((urls, index) =>
        !feature.coverage[index] || unavailableProductUrls.has(expectedUrls[index]!)
          ? [] : citationsFor(urls, expectedUrls[index]!)),
      })),
    },
  };
}

export async function createSwot(
  provider: AnalysisProvider,
  subject: Product,
  comparisons: ProductComparison[],
  count: number,
): Promise<SwotResult> {
  const expected = comparisons.filter((comparison) => comparison.product.officialUrl !== subject.officialUrl);
  const schema = swotResultSchema(count).superRefine((result, ctx) => {
    if (result.competitors.some((competitor, index) =>
      competitor.productName !== expected[index]?.product.name ||
      competitor.officialUrl !== expected[index]?.product.officialUrl)) {
      ctx.addIssue({ code: "custom", path: ["competitors"], message: "SWOT entries must match each competitor exactly once." });
    }
    if (/market[\s-]*share|share of (?:the )?market/i.test(JSON.stringify(result))) {
      ctx.addIssue({ code: "custom", path: ["competitors"], message: "Market-share estimates are not allowed in SWOT results." });
    }
  });
  return validateWithSingleRetry(provider.name, () => provider.swot(subject, comparisons, count), schema);
}
