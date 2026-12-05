import { z } from "zod/v4";
import type { AnalysisProvider } from "./analysis-provider";
import { searchGroundingSchema, type SearchGrounding } from "./comparison-schemas";
import { createProviderHttpError, ProviderRequestError } from "./provider-errors";
import { redactProductInput } from "./provider-adapters";

const TAVILY_SEARCH_ENDPOINT = "https://api.tavily.com/search";
const TAVILY_SEARCH_MODEL = "tavily-basic-search";
const MAX_RESULTS = 10;
const MAX_RESPONSE_BYTES = 2_000_000;
const SEARCH_TIMEOUT_MS = 30_000;
const MAX_NETWORK_ATTEMPTS = 2;

const tavilyResultSchema = z.object({
  title: z.string().min(1).max(1_000),
  url: z.string().url().refine((value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }),
  content: z.string().max(20_000).optional(),
});

export type TavilySearchResult = {
  title: string;
  url: string;
  content: string;
};

export type TavilySearchEvidence = {
  query: string;
  results: TavilySearchResult[];
  grounding: SearchGrounding;
};

export type TavilySearchProviderOptions = {
  apiKey?: string;
  fetch?: typeof fetch;
  signal?: AbortSignal;
  timeoutMs?: number;
};

function getApiKey(value?: string): string {
  const apiKey = value === undefined ? process.env.TAVILY_API_KEY?.trim() : value.trim();
  if (!apiKey) throw new Error("Missing required secret TAVILY_API_KEY.");
  return apiKey;
}

function buildQuery(inputType: "url" | "text", input: string): string {
  if (inputType === "url") {
    try {
      const hostname = new URL(input).hostname.toLowerCase().replace(/^www\./, "");
      return `software competitors and alternatives to ${hostname}`;
    } catch {
      throw new Error("The product URL could not be used to search for competitors.");
    }
  }
  const description = input
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, " ")
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 900);
  return `software competitors and alternatives for: ${description}`;
}

function redactSearchText(value: string): string {
  return value
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted email]")
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, "[redacted phone]")
    .slice(0, 1_000);
}

async function responseError(response: Response): Promise<ProviderRequestError> {
  const body = await response.text().catch(() => "");
  return createProviderHttpError(
    "Tavily",
    response.status,
    TAVILY_SEARCH_MODEL,
    body,
    response.headers,
  );
}

async function searchTavily(
  apiKey: string,
  query: string,
  count: number,
  fetcher: typeof fetch,
  parentSignal?: AbortSignal,
  timeoutMs = SEARCH_TIMEOUT_MS,
): Promise<TavilySearchEvidence> {
  let response: Response | undefined;
  for (let attempt = 0; attempt < MAX_NETWORK_ATTEMPTS; attempt += 1) {
    const signal = parentSignal
      ? AbortSignal.any([parentSignal, AbortSignal.timeout(timeoutMs)])
      : AbortSignal.timeout(timeoutMs);
    try {
      response = await fetcher(TAVILY_SEARCH_ENDPOINT, {
        method: "POST",
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          query,
          search_depth: "basic",
          max_results: Math.min(MAX_RESULTS, Math.max(5, count * 2 + 3)),
          include_answer: false,
          include_raw_content: false,
          topic: "general",
        }),
        signal,
      });
      break;
    } catch (error) {
      if (parentSignal?.aborted) throw new Error("The comparison exceeded its five-minute time limit.");
      if (attempt + 1 < MAX_NETWORK_ATTEMPTS) continue;
      throw new Error(error instanceof Error && error.name === "TimeoutError"
        ? `Tavily Search timed out after ${Math.ceil(timeoutMs / 1000)} seconds.`
        : "Tavily Search could not be reached after a retry.");
    }
  }
  if (!response) throw new Error("Tavily Search could not be reached after a retry.");
  if (!response.ok) throw await responseError(response);

  const responseText = await response.text();
  if (new TextEncoder().encode(responseText).byteLength > MAX_RESPONSE_BYTES) {
    throw new Error("Tavily Search returned an oversized response.");
  }

  let payload: unknown;
  try {
    payload = JSON.parse(responseText) as unknown;
  } catch {
    throw new Error("Tavily Search returned invalid JSON.");
  }
  const resultsValue = typeof payload === "object" && payload !== null && "results" in payload
    ? payload.results
    : undefined;
  if (!Array.isArray(resultsValue)) throw new Error("Tavily Search returned an invalid results list.");

  const results: TavilySearchResult[] = [];
  const seenUrls = new Set<string>();
  for (const value of resultsValue.slice(0, MAX_RESULTS)) {
    const parsed = tavilyResultSchema.safeParse(value);
    if (!parsed.success) continue;
    const normalizedUrl = new URL(parsed.data.url);
    normalizedUrl.search = "";
    normalizedUrl.hash = "";
    const url = normalizedUrl.toString();
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    results.push({
      title: redactSearchText(parsed.data.title.trim()).slice(0, 500),
      url,
      content: redactSearchText((parsed.data.content ?? "").trim()),
    });
  }
  if (results.length === 0) {
    throw new Error("Tavily found no usable search results. Try a more specific product description.");
  }

  const grounding = searchGroundingSchema.parse({
    sources: results.map(({ title, url }) => ({ title, url })),
    searchQueries: [query],
  });
  return { query, results, grounding };
}

export function createTavilySearchProvider(
  delegate: AnalysisProvider,
  options: TavilySearchProviderOptions = {},
): AnalysisProvider {
  const apiKey = getApiKey(options.apiKey);
  const fetcher = options.fetch ?? fetch;
  const signal = options.signal;
  const timeoutMs = options.timeoutMs ?? SEARCH_TIMEOUT_MS;
  if (!delegate.findCompetitorsFromSearchResults) {
    throw new Error("The selected analysis provider cannot structure Tavily search results.");
  }

  return {
    name: delegate.name,
    model: delegate.model,
    searchProviderName: "tavily",
    searchModel: `${TAVILY_SEARCH_MODEL}+${delegate.model ?? "structured-output"}`,
    async findCompetitors(inputType, input, count) {
      const query = buildQuery(inputType, input);
      const evidence = await searchTavily(apiKey, query, count, fetcher, signal, timeoutMs);
      return delegate.findCompetitorsFromSearchResults!(
        inputType,
        redactProductInput(inputType, input),
        count,
        evidence,
      );
    },
    findCompetitorsFromSearchResults: delegate.findCompetitorsFromSearchResults.bind(delegate),
    compare: delegate.compare.bind(delegate),
    swot: delegate.swot.bind(delegate),
    ...(delegate.resetUsage ? { resetUsage: delegate.resetUsage.bind(delegate) } : {}),
    ...(delegate.getUsage ? { getUsage: delegate.getUsage.bind(delegate) } : {}),
    ...(delegate.getGroundingInfo ? { getGroundingInfo: delegate.getGroundingInfo.bind(delegate) } : {}),
  };
}
