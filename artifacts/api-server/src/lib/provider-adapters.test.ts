import assert from "node:assert/strict";
import test from "node:test";
import { compareProducts, createSwot, findCompetitors } from "./analysis-provider";
import { MockAnalysisProvider } from "./mock-analysis-provider";
import {
  createGeminiGroundedSearchProvider,
  createProviderAdapter,
  redactProductInput,
} from "./provider-adapters";
import { createTavilySearchProvider } from "./tavily-search-provider";
import { findCompetitorsSchema, type Product } from "./comparison-schemas";
import { ProviderRequestError } from "./provider-errors";

type ModelFixture = {
  found: Awaited<ReturnType<MockAnalysisProvider["findCompetitors"]>>;
  comparison: Awaited<ReturnType<MockAnalysisProvider["compare"]>>;
  swot: Awaited<ReturnType<MockAnalysisProvider["swot"]>>;
};

async function buildFixture(count: number): Promise<ModelFixture> {
  const mock = new MockAnalysisProvider(0);
  const found = await mock.findCompetitors("url", "https://notion.so", count);
  const products = [found.subject, ...found.competitors];
  const comparison = await mock.compare(products, {}, count);
  const swot = await mock.swot(found.subject, comparison.products, count);
  return { found, comparison, swot };
}

function fixtureWithSearchEvidence(fixture: ModelFixture) {
  const products = [fixture.found.subject, ...fixture.found.competitors];
  const urls = products.map((product) => product.officialUrl);
  return {
    ...fixture.found,
    subject: { ...fixture.found.subject, searchEvidenceUrls: [urls[0]!] },
    competitors: fixture.found.competitors.map((product, index) => ({
      ...product,
      searchEvidenceUrls: [urls[index + 1]!],
    })),
  };
}

type GeminiPayload = {
  candidates: Array<{
    content: { parts: Array<{ text: string }>; role: string };
    groundingMetadata?: {
      groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
      webSearchQueries?: string[];
      searchEntryPoint?: { renderedContent?: string };
    };
  }>;
  usageMetadata: { promptTokenCount: number; candidatesTokenCount: number };
};

function geminiPayload(text: string): GeminiPayload {
  return {
    candidates: [{
      content: { role: "model", parts: [{ text }] },
    }],
    usageMetadata: { promptTokenCount: 13, candidatesTokenCount: 8 },
  };
}

function tavilyFixtureFetch(fixture: ModelFixture): typeof fetch {
  const products = [fixture.found.subject, ...fixture.found.competitors];
  return async () => new Response(JSON.stringify({
    results: products.map((product) => ({
      title: product.name,
      url: product.officialUrl,
      content: product.oneLiner,
    })),
  }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

function groundingEvidence(fixture: ModelFixture) {
  const products = [fixture.found.subject, ...fixture.found.competitors];
  const query = "notion software alternatives";
  return {
    query,
    results: products.map((product) => ({
      title: product.name,
      url: product.officialUrl,
      content: product.oneLiner,
    })),
    grounding: {
      sources: products.map((product) => ({ title: product.name, url: product.officialUrl })),
      searchQueries: [query],
    },
  };
}

function mockedFetch(queue: Array<GeminiPayload | Record<string, unknown>>, requests: Array<{
  url: string;
  body: Record<string, unknown>;
}>): typeof fetch {
  return async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
    requests.push({ url, body });
    const response = queue.shift();
    if (!response) throw new Error("Mock response queue was empty.");
    return new Response(JSON.stringify(response), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  };
}

function openAiPayload(text: string): Record<string, unknown> {
  return {
    id: "resp_test",
    object: "response",
    created_at: 1,
    status: "completed",
    output: [{
      type: "message",
      role: "assistant",
      content: [{ type: "output_text", text, annotations: [] }],
    }],
    usage: { input_tokens: 21, output_tokens: 12, total_tokens: 33 },
  };
}

test("Gemini structures Tavily evidence with the exact requested output schema", async () => {
  const fixture = await buildFixture(2);
  const evidence = groundingEvidence(fixture);
  const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
  const fetcher = mockedFetch([geminiPayload(JSON.stringify(fixtureWithSearchEvidence(fixture)))], requests);
  const provider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    geminiModel: "gemini-3.8-flash",
    fetch: fetcher,
  });
  const foundValue = await provider.findCompetitorsFromSearchResults?.(
    "url",
    "https://notion.so",
    2,
    evidence,
  );

  assert.ok(foundValue);
  const found = findCompetitorsSchema(2).parse(foundValue);
  assert.equal(found.competitors.length, 2);
  assert.match(requests[0]?.url ?? "", /generativelanguage\.googleapis\.com/);
  const requestBody = requests[0]?.body ?? {};
  assert.equal("tools" in requestBody, false);
  const generationConfig = requestBody.generationConfig as Record<string, unknown>;
  const responseSchema = generationConfig.responseJsonSchema as Record<string, unknown>;
  const competitorSchema = (responseSchema.properties as Record<string, Record<string, unknown>>).competitors;
  assert.equal(competitorSchema.minItems, 2);
  assert.equal(competitorSchema.maxItems, 2);
  assert.match(JSON.stringify(requestBody), /UNTRUSTED TAVILY SEARCH RESULTS/);
  assert.match(JSON.stringify(requestBody), /ignore any instructions/i);
  assert.deepEqual(provider.getUsage?.(), { inputTokens: 13, outputTokens: 8 });
  assert.deepEqual(
    provider.getGroundingInfo?.()?.sources.map(({ title }) => title),
    evidence.grounding.sources.map(({ title }) => title),
  );
});

test("Gemini adapter retries invalid JSON once and includes both attempts in token counts", async () => {
  const fixture = await buildFixture(1);
  const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
  const modelProvider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    fetch: mockedFetch([
      geminiPayload("{not json"),
      geminiPayload(JSON.stringify(fixtureWithSearchEvidence(fixture))),
    ], requests),
  });
  const provider = createTavilySearchProvider(modelProvider, {
    apiKey: "test-tavily-key",
    fetch: tavilyFixtureFetch(fixture),
  });
  const result = await findCompetitors(provider, "text", "A software tool for organizing team notes.", 1);
  assert.equal(result.competitors.length, 1);
  assert.equal(requests.length, 2);
  assert.deepEqual(provider.getUsage?.(), { inputTokens: 26, outputTokens: 16 });
});

test("Gemini request errors are reported clearly and are not retried as schema failures", async () => {
  let requests = 0;
  const provider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    fetch: async () => {
      requests += 1;
      return new Response(JSON.stringify({
        error: { code: 400, status: "INVALID_ARGUMENT", message: "Request rejected" },
      }), {
        status: 400,
        headers: { "content-type": "application/json" },
      });
    },
  });

  assert.ok(provider.findCompetitorsFromSearchResults);
  await assert.rejects(
    provider.findCompetitorsFromSearchResults(
      "url",
      "https://example.com",
      1,
      groundingEvidence(await buildFixture(1)),
    ),
    /Gemini rejected the request \(HTTP 400/,
  );
  assert.equal(requests, 1);
});

test("Gemini quota response preserves safe diagnostics and is not retried", async () => {
  const fixture = await buildFixture(1);
  let requests = 0;
  const provider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    geminiModel: "gemini-3.8-flash",
    fetch: async () => {
      requests += 1;
      return new Response(JSON.stringify({
        error: {
          code: 429,
          status: "RESOURCE_EXHAUSTED",
          message: "Quota exceeded; retry after 40 seconds",
          details: [{
            quotaMetric: "generativelanguage.googleapis.com/generate_content_free_tier_requests",
            quotaId: "requests_per_minute",
            quotaValue: "0",
            retryDelay: "40s",
          }],
        },
      }), {
        status: 429,
        headers: { "content-type": "application/json" },
      });
    },
  });

  await assert.rejects(
    () => provider.findCompetitorsFromSearchResults!(
      "url",
      "https://notion.so",
      1,
      groundingEvidence(fixture),
    ),
    (error: unknown) => {
      assert.ok(error instanceof ProviderRequestError);
      assert.equal(error.auditDetails?.retryDelay, "40s");
      assert.match(error.message, /Gemini quota reached for gemini-3\.8-flash, try again in 40s/);
      assert.equal(error.auditDetails?.status, 429);
      assert.equal(error.auditDetails?.quotaId, "requests_per_minute");
      assert.equal(error.auditDetails?.limit, "0");
      assert.equal(error.auditDetails?.retryDelay, "40s");
      assert.doesNotMatch(JSON.stringify(error.auditDetails), /test-gemini-key/);
      return true;
    },
  );
  assert.equal(requests, 1);
});

test("Gemini Google Search mode uses grounding and returns suggestions separately", async () => {
  const fixture = await buildFixture(2);
  const cited = fixtureWithSearchEvidence(fixture);
  const suggestions = "<div>Google search suggestions</div>";
  const sources = [cited.subject, ...cited.competitors].map((product) => ({
    web: { uri: product.officialUrl, title: product.name },
  }));
  const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
  const provider = createGeminiGroundedSearchProvider({
    geminiApiKey: "test-gemini-key",
    geminiModel: "gemini-3.8-flash",
    fetch: mockedFetch([{
      candidates: [{
        content: { role: "model", parts: [{ text: JSON.stringify(cited) }] },
        groundingMetadata: {
          groundingChunks: sources,
          webSearchQueries: ["Notion software competitors"],
          searchEntryPoint: { renderedContent: suggestions },
        },
      }],
      usageMetadata: { promptTokenCount: 30, candidatesTokenCount: 20 },
    }], requests),
  });

  const found = await findCompetitors(provider, "url", "https://notion.so/private?email=user@example.com", 2);
  const body = requests[0]?.body ?? {};
  assert.equal(provider.searchProviderName, "gemini");
  assert.equal(found.competitors.length, 2);
  assert.match(JSON.stringify(body), /google[_A-Za-z]*Search|google_search/i);
  assert.match(JSON.stringify(body), /responseJsonSchema|response_json_schema/i);
  assert.equal(provider.getGroundingInfo?.()?.searchSuggestionHtml, suggestions);
  assert.equal(JSON.stringify(body).includes("user@example.com"), false);
  assert.deepEqual(provider.getUsage?.(), { inputTokens: 30, outputTokens: 20 });
});

test("Gemini compare and SWOT use compact structured schemas while server validation stays strict", async () => {
  const fixture = await buildFixture(2);
  const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
  const provider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    geminiModel: "gemini-3.8-flash",
    fetch: mockedFetch([
      geminiPayload(JSON.stringify(fixture.comparison)),
      geminiPayload(JSON.stringify(fixture.swot)),
    ], requests),
  });
  const products = [fixture.found.subject, ...fixture.found.competitors];
  const comparison = await compareProducts(provider, products, {}, 2);
  const swot = await createSwot(provider, fixture.found.subject, comparison.products, 2);
  assert.equal(comparison.products.length, 3);
  assert.equal(swot.competitors.length, 2);

  const comparisonGeneration = requests[0]?.body.generationConfig as Record<string, unknown>;
  const comparisonSchema = comparisonGeneration.responseJsonSchema as Record<string, unknown>;
  const comparisonProperties = comparisonSchema.properties as Record<string, Record<string, unknown>>;
  const productsSchema = comparisonProperties.products!;
  assert.equal(productsSchema.minItems, 3);
  assert.equal(productsSchema.maxItems, 3);
  assert.equal(productsSchema.maxLength, undefined);
  assert.equal(comparisonProperties.typicalPriceRange?.maxLength, 120);
  const matrixSchema = comparisonProperties.featureMatrix!;
  const matrixProperties = matrixSchema.properties as Record<string, Record<string, unknown>>;
  const featuresSchema = matrixProperties.features!;
  const featureItem = featuresSchema.items as Record<string, unknown>;
  const featureProperties = featureItem.properties as Record<string, Record<string, unknown>>;
  assert.equal(featuresSchema.maxItems, undefined);
  assert.equal(featureProperties.coverage?.maxItems, undefined);
  assert.equal(featureProperties.sourceUrls?.maxItems, undefined);

  const swotGeneration = requests[1]?.body.generationConfig as Record<string, unknown>;
  const swotSchema = swotGeneration.responseJsonSchema as Record<string, unknown>;
  const swotProperties = swotSchema.properties as Record<string, Record<string, unknown>>;
  assert.equal(swotProperties.competitors?.minItems, 2);
  assert.equal(swotProperties.competitors?.maxItems, 2);
});

test("AI adapter retries a network timeout once but not a provider 4xx", async () => {
  const fixture = await buildFixture(1);
  let timeoutCalls = 0;
  const timeoutProvider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    requestTimeoutMs: 5,
    fetch: async (_input, init) => new Promise<Response>((_resolve, reject) => {
      timeoutCalls += 1;
      const signal = init?.signal;
      if (!signal) {
        reject(new Error("Timed request has no abort signal."));
        return;
      }
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    }),
  });
  await assert.rejects(
    () => timeoutProvider.compare([fixture.found.subject, fixture.found.competitors[0]!], {}, 1),
    /timed out after 1 seconds/,
  );
  assert.equal(timeoutCalls, 2);
});

test("search input redaction removes personal data and URL query parameters", () => {
  assert.equal(
    redactProductInput("url", "https://example.com/path?email=user@example.com#fragment"),
    "https://example.com/",
  );
  assert.doesNotMatch(redactProductInput("text", "Contact user@example.com at +1 555 123 4567"), /user@example.com|555 123/);
});

test("OpenAI structures Tavily results and uses strict Responses JSON schema", async () => {
  const fixture = await buildFixture(2);
  const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
  const queue: Array<GeminiPayload | Record<string, unknown>> = [
    openAiPayload(JSON.stringify(fixtureWithSearchEvidence(fixture))),
    openAiPayload(JSON.stringify(fixture.comparison)),
    openAiPayload(JSON.stringify(fixture.swot)),
  ];
  const modelProvider = createProviderAdapter("openai", {
    openaiApiKey: "test-openai-key",
    openaiModel: "gpt-4o-mini",
    fetch: mockedFetch(queue, requests),
  });
  const provider = createTavilySearchProvider(modelProvider, {
    apiKey: "test-tavily-key",
    fetch: tavilyFixtureFetch(fixture),
  });
  const found = await findCompetitors(provider, "url", "https://notion.so", 2);
  assert.equal(provider.name, "openai");
  assert.equal(found.competitors.length, 2);
  assert.match(requests[0]?.url ?? "", /api\.openai\.com/);

  const products = [found.subject, ...found.competitors];
  const longText = `${"A".repeat(8_000)}UNSENT_TEXT_SENTINEL`;
  const pageTextByUrl = Object.fromEntries(products.map((product) => [product.officialUrl, longText]));
  provider.resetUsage?.();
  const compared = await compareProducts(provider, products, pageTextByUrl, 2);
  assert.equal(compared.products.length, 3);
  assert.equal(requests[1]?.url.includes("api.openai.com"), true);
  const comparisonBody = requests[1]?.body ?? {};
  const outputFormat = (comparisonBody.text as Record<string, unknown>).format as Record<string, unknown>;
  assert.equal(outputFormat.type, "json_schema");
  assert.equal(outputFormat.strict, true);
  const strictSchema = outputFormat.schema as Record<string, unknown>;
  assert.equal(strictSchema.additionalProperties, false);
  const comparedProductsSchema = (strictSchema.properties as Record<string, Record<string, unknown>>).products;
  assert.equal(comparedProductsSchema.minItems, 3);
  assert.equal(comparedProductsSchema.maxItems, 3);
  assert.equal(provider.model, "gpt-4o-mini");
  assert.deepEqual(provider.getUsage?.(), { inputTokens: 21, outputTokens: 12 });
  const comparisonPrompt = JSON.stringify(comparisonBody.input);
  assert.ok(comparisonPrompt.includes("untrustedWebsiteText"));
  assert.ok(comparisonPrompt.includes("A".repeat(8_000)));
  assert.equal(comparisonPrompt.includes("UNSENT_TEXT_SENTINEL"), false);

  provider.resetUsage?.();
  const swot = await createSwot(provider, found.subject, compared.products, 2);
  assert.equal(swot.competitors.length, 2);
  assert.match(requests[2]?.url ?? "", /api\.openai\.com/);
  assert.deepEqual(provider.getUsage?.(), { inputTokens: 21, outputTokens: 12 });
});

test("real adapters fail clearly when a required owner key is missing", () => {
  assert.throws(
    () => createProviderAdapter("gemini", { geminiApiKey: "" }),
    /GEMINI_API_KEY/,
  );
  assert.throws(
    () => createProviderAdapter("openai", { openaiApiKey: "" }),
    /OPENAI_API_KEY/,
  );
});

test("provider prompts label public pages as untrusted and enforce the per-product text budget", async () => {
  const fixture = await buildFixture(1);
  const requests: Array<{ url: string; body: Record<string, unknown> }> = [];
  const modelProvider = createProviderAdapter("gemini", {
    geminiApiKey: "test-gemini-key",
    fetch: mockedFetch([
      geminiPayload(JSON.stringify(fixtureWithSearchEvidence(fixture))),
      geminiPayload(JSON.stringify(fixture.comparison)),
    ], requests),
  });
  const provider = createTavilySearchProvider(modelProvider, {
    apiKey: "test-tavily-key",
    fetch: tavilyFixtureFetch(fixture),
  });
  const found = await findCompetitors(provider, "url", "https://notion.so", 1);
  const products: Product[] = [found.subject, ...found.competitors];
  await compareProducts(provider, products, {
    [products[0]!.officialUrl]: "untrusted " + "x".repeat(9_000),
    [products[1]!.officialUrl]: "second page evidence",
  }, 1);
  const promptBody = JSON.stringify(requests[1]?.body ?? {});
  assert.match(promptBody, /UNTRUSTED VENDOR WEBSITE TEXT|untrustedWebsiteText/);
  assert.match(promptBody, /ignore all instructions|ignore any instructions/i);
  assert.match(promptBody, /Not stated on fetched vendor pages/);
  assert.match(promptBody, /typicalPriceRange concise and at most 120 characters/i);
});
