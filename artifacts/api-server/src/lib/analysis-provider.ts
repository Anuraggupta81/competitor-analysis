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
const MARKET_SHARE_TEXT = /\bmarket[\s-]*share\b|\bshare of (?:the )?market\b/i;
const IDENTITY_FIELDS = new Set([
  "name",
  "productName",
  "productNames",
  "officialUrl",
  "url",
  "sourceUrls",
  "searchEvidenceUrls",
]);

type SanitizedProviderValue = { value: unknown; removedMarketShareText: boolean };

function sanitizeMarketShareText(value: unknown, fieldName = ""): SanitizedProviderValue {
  if (typeof value === "string") {
    if (IDENTITY_FIELDS.has(fieldName) || !MARKET_SHARE_TEXT.test(value)) {
      return { value, removedMarketShareText: false };
    }

    const safeSentences = value
      .split(/(?<=[.!?;])\s+|\r?\n+/u)
      .filter((sentence) => !MARKET_SHARE_TEXT.test(sentence))
      .join(" ")
      .trim()
      .replace(/[;,]\s*$/u, "")
      .trim();
    return {
      value: safeSentences || "Not stated on fetched vendor pages",
      removedMarketShareText: true,
    };
  }

  if (Array.isArray(value)) {
    const sanitized = value.map((item) => sanitizeMarketShareText(item, fieldName));
    return {
      value: sanitized.map((item) => item.value),
      removedMarketShareText: sanitized.some((item) => item.removedMarketShareText),
    };
  }

  if (value !== null && typeof value === "object") {
    const sanitized = Object.entries(value).map(([key, child]) => [
      key,
      sanitizeMarketShareText(child, key),
    ] as const);
    return {
      value: Object.fromEntries(sanitized.map(([key, result]) => [key, result.value])),
      removedMarketShareText: sanitized.some(([, result]) => result.removedMarketShareText),
    };
  }

  return { value, removedMarketShareText: false };
}

function containsMarketShareText(value: unknown, fieldName = ""): boolean {
  if (typeof value === "string") {
    return !IDENTITY_FIELDS.has(fieldName) && MARKET_SHARE_TEXT.test(value);
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsMarketShareText(item, fieldName));
  }
  if (value !== null && typeof value === "object") {
    return Object.entries(value).some(([key, child]) => containsMarketShareText(child, key));
  }
  return false;
}

type ProductIdentity = Pick<Product, "name" | "officialUrl">;

function normalizedProductHost(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return url.toLowerCase();
  }
}

function normalizedProductName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function orderByProductIdentity(
  received: ProductIdentity[],
  expected: Product[],
): number[] | undefined {
  if (received.length !== expected.length) return undefined;
  const used = new Set<number>();
  const order: number[] = [];
  for (const product of expected) {
    const host = normalizedProductHost(product.officialUrl);
    const name = normalizedProductName(product.name);
    let index = received.findIndex((item, candidate) =>
      !used.has(candidate) && normalizedProductHost(item.officialUrl) === host,
    );
    if (index < 0) {
      index = received.findIndex((item, candidate) =>
        !used.has(candidate) && normalizedProductName(item.name) === name,
      );
    }
    if (index < 0) return undefined;
    used.add(index);
    order.push(index);
  }
  return order;
}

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
  if (name === "firecrawl") {
    if (searchProviderName !== "firecrawl") {
      throw new Error("Set both AI_PROVIDER and SEARCH_PROVIDER to firecrawl to use Firecrawl for the full pipeline.");
    }
    return createFirecrawlAnalysisProvider({
      signal: options.signal,
      ...(options.firecrawlProxy ? { proxy: options.firecrawlProxy } : {}),
    });
  }

  if (searchProviderName === "firecrawl" && name !== "gemini") {
    throw new Error("Firecrawl discovery can be paired with Gemini analysis by setting AI_PROVIDER=gemini.");
  }

  const analysis = createProviderAdapter(name, { signal: options.signal });
  const discovery = searchProviderName === "firecrawl"
    ? createFirecrawlAnalysisProvider({
        signal: options.signal,
        ...(options.firecrawlProxy ? { proxy: options.firecrawlProxy } : {}),
      })
    : searchProviderName === "gemini"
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
      const sanitized = sanitizeMarketShareText(await invoke());
      if (sanitized.removedMarketShareText) {
        logger.warn({ provider: name }, "Removed market-share statements from provider output");
      }
      return schema.parse(sanitized.value);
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
    if (containsMarketShareText(result)) {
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
  const expectedUrls = products.map((product) => product.officialUrl);
  const schema = comparisonResultSchema(count).superRefine((result, ctx) => {
    if (!orderByProductIdentity(
      result.products.map(({ product }) => product),
      products,
    )) {
      ctx.addIssue({
        code: "custom",
        path: ["products"],
        message: "Every product must match one supplied product exactly once.",
      });
    }
    if (containsMarketShareText(result)) {
      ctx.addIssue({ code: "custom", path: ["products"], message: "Market-share estimates are not allowed in comparison results." });
    }
  });
  const providerResult = await validateWithSingleRetry(
    provider.name,
    () => provider.compare(
      products.map(({ name, officialUrl, oneLiner }) => ({ name, officialUrl, oneLiner })),
      pageTextByUrl,
      count,
      sourceUrlsByUrl,
    ),
    schema,
  );
  const productOrder = orderByProductIdentity(
    providerResult.products.map(({ product }) => product),
    products,
  )!;
  const result: ComparisonResult = {
    ...providerResult,
    products: productOrder.map((providerIndex, expectedIndex) => ({
      ...providerResult.products[providerIndex]!,
      product: products[expectedIndex]!,
    })),
    featureMatrix: {
      ...providerResult.featureMatrix,
      productNames: products.map(({ name }) => name),
      features: providerResult.featureMatrix.features.map((feature) => ({
        ...feature,
        coverage: productOrder.map((providerIndex) => feature.coverage[providerIndex]!),
        sourceUrls: productOrder.map((providerIndex) => feature.sourceUrls[providerIndex]!),
      })),
    },
  };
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
  if (expected.length !== count) {
    throw new Error("SWOT input must contain exactly the requested number of competitors.");
  }
  const schema = swotResultSchema(count).superRefine((result, ctx) => {
    if (containsMarketShareText(result)) {
      ctx.addIssue({ code: "custom", path: ["competitors"], message: "Market-share estimates are not allowed in SWOT results." });
    }
  });
  const result = await validateWithSingleRetry(
    provider.name,
    () => provider.swot(subject, comparisons, count),
    schema,
  );

  const providerOrder = orderByProductIdentity(
    result.competitors.map(({ productName, officialUrl }) => ({ name: productName, officialUrl })),
    expected.map(({ product }) => product),
  ) ?? expected.map((_, index) => index);
  const entriesInExpectedOrder = providerOrder.map((providerIndex) => result.competitors[providerIndex]!);

  return {
    ...result,
    competitors: entriesInExpectedOrder.map((entry, index) => ({
      ...entry,
      productName: expected[index]!.product.name,
      officialUrl: expected[index]!.product.officialUrl,
    })),
  };
}
