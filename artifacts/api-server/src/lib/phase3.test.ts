import assert from "node:assert/strict";
import test from "node:test";
import type { AnalysisProvider } from "./analysis-provider";
import { compareProducts, createAnalysisProvider, createSwot, findCompetitors, getProviderName, getSearchProviderName } from "./analysis-provider";
import { validateComparisonInput, isPrivateOrInternalIp } from "./comparison-input";
import { normalizeDefaultCompetitorCount, normalizeMaximumCompetitorCount } from "./application-settings";
import { MockAnalysisProvider } from "./mock-analysis-provider";
import { dailyLimit } from "./application-settings";
import type { Product } from "./comparison-schemas";
import {
  fetchWebsiteEvidence,
  fetchPublicWebsitePage,
  getCachedWebsiteEvidence,
  readWebsiteEvidenceIndependently,
  type WebsiteCacheAccess,
} from "./website-fetcher";
import { formatScrapeAuditNote, persistedCompetitorsResult } from "./comparison-pipeline";
import { getSearchSuggestion, storeSearchSuggestion } from "./search-suggestion-cache";

test("maximum and default competitor settings clamp to the supported range", () => {
  assert.equal(normalizeMaximumCompetitorCount(undefined), 5);
  assert.equal(normalizeMaximumCompetitorCount("not-a-number"), 5);
  assert.equal(normalizeMaximumCompetitorCount("1.5"), 5);
  assert.equal(normalizeMaximumCompetitorCount("0"), 1);
  assert.equal(normalizeMaximumCompetitorCount("12"), 10);
  assert.equal(normalizeMaximumCompetitorCount("7"), 7);
  assert.equal(normalizeDefaultCompetitorCount(undefined, 5), 2);
  assert.equal(normalizeDefaultCompetitorCount("9", 3), 3);
  assert.equal(normalizeDefaultCompetitorCount("0", 3), 1);
});

test("provider and daily limit settings use dynamic environment values and safe defaults", () => {
  const oldProvider = process.env.AI_PROVIDER;
  const oldSearchProvider = process.env.SEARCH_PROVIDER;
  const oldLimit = process.env.DAILY_LIMIT;
  try {
    delete process.env.AI_PROVIDER;
    delete process.env.SEARCH_PROVIDER;
    delete process.env.DAILY_LIMIT;
    assert.equal(getProviderName(), "firecrawl");
    assert.equal(getSearchProviderName(), "firecrawl");
    assert.equal(dailyLimit(), 10);
    process.env.AI_PROVIDER = " OpenAI ";
    process.env.DAILY_LIMIT = "7";
    assert.equal(getProviderName(), "openai");
    assert.equal(dailyLimit(), 7);
    process.env.AI_PROVIDER = "unsupported";
    process.env.DAILY_LIMIT = "0";
    assert.throws(() => getProviderName(), /AI_PROVIDER must be mock, gemini, openai, or firecrawl/);
    assert.equal(dailyLimit(), 10);
  } finally {
    if (oldProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = oldProvider;
    if (oldSearchProvider === undefined) delete process.env.SEARCH_PROVIDER;
    else process.env.SEARCH_PROVIDER = oldSearchProvider;
    if (oldLimit === undefined) delete process.env.DAILY_LIMIT;
    else process.env.DAILY_LIMIT = oldLimit;
  }
});

test("Firecrawl is the combined search and analysis provider", () => {
  const oldProvider = process.env.AI_PROVIDER;
  const oldSearchProvider = process.env.SEARCH_PROVIDER;
  try {
    process.env.AI_PROVIDER = "firecrawl";
    process.env.SEARCH_PROVIDER = "firecrawl";
    const provider = createAnalysisProvider();
    assert.equal(provider.name, "firecrawl");
    assert.equal(provider.searchProviderName, "firecrawl");
    assert.equal(provider.model, "spark-2");
  } finally {
    if (oldProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = oldProvider;
    if (oldSearchProvider === undefined) delete process.env.SEARCH_PROVIDER;
    else process.env.SEARCH_PROVIDER = oldSearchProvider;
  }
});

test("Gemini analysis can use Firecrawl for competitor discovery", () => {
  const oldProvider = process.env.AI_PROVIDER;
  const oldSearchProvider = process.env.SEARCH_PROVIDER;
  const oldGeminiKey = process.env.GEMINI_API_KEY;
  const oldGeminiModel = process.env.GEMINI_MODEL;
  try {
    process.env.AI_PROVIDER = "gemini";
    process.env.SEARCH_PROVIDER = "firecrawl";
    process.env.GEMINI_API_KEY = "test-gemini-key";
    process.env.GEMINI_MODEL = "gemini-3.8-flash";

    const provider = createAnalysisProvider();
    assert.equal(provider.name, "gemini");
    assert.equal(provider.model, "gemini-3.8-flash");
    assert.equal(provider.searchProviderName, "firecrawl");
    assert.equal(provider.searchModel, "Firecrawl Search + spark-2");
  } finally {
    if (oldProvider === undefined) delete process.env.AI_PROVIDER;
    else process.env.AI_PROVIDER = oldProvider;
    if (oldSearchProvider === undefined) delete process.env.SEARCH_PROVIDER;
    else process.env.SEARCH_PROVIDER = oldSearchProvider;
    if (oldGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldGeminiKey;
    if (oldGeminiModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = oldGeminiModel;
  }
});

test("mock provider mode bypasses all external search and AI configuration", () => {
  const provider = createAnalysisProvider("mock");
  assert.equal(provider.name, "mock");
  assert.equal(provider.searchProviderName, undefined);
});

test("Google search suggestions stay transient and raw grounding is not persisted", async () => {
  const mock = new MockAnalysisProvider(0);
  const found = await findCompetitors(mock, "url", "https://notion.so", 1);
  found.subject.searchEvidenceUrls = ["https://google.example/search"];
  found.grounding = {
    sources: [{ title: "Search result", url: "https://google.example/search" }],
    searchQueries: ["competitors"],
    searchSuggestionHtml: "<div>search suggestions</div>",
  };
  const persisted = persistedCompetitorsResult(found, "gemini", found.grounding);
  assert.doesNotMatch(JSON.stringify(persisted), /searchEvidenceUrls|searchSuggestionHtml|google\.example/);
  storeSearchSuggestion(999_999, found.grounding.searchSuggestionHtml);
  assert.equal(getSearchSuggestion(999_999), "<div>search suggestions</div>");
});

test("mock provider selects category examples and returns the requested exact count", async () => {
  const provider = new MockAnalysisProvider(0);
  const noteTools = await findCompetitors(provider, "url", "https://notion.so", 10);
  assert.equal(noteTools.competitors.length, 10);
  assert.equal(noteTools.subject.name, "Notion");
  assert.ok(noteTools.competitors.every((product) => product.officialUrl.startsWith("https://")));

  const crm = await findCompetitors(provider, "text", "We are evaluating a CRM for our sales pipeline.", 1);
  assert.equal(crm.competitors.length, 1);
  assert.equal(crm.competitors[0]?.name, "Salesforce");

  const email = await findCompetitors(provider, "text", "We need email newsletter marketing automation.", 1);
  assert.equal(email.competitors[0]?.name, "Mailchimp");
});

test("mock comparison and SWOT schemas retain the subject plus exactly N alternatives", async () => {
  const provider = new MockAnalysisProvider(0);
  const found = await findCompetitors(provider, "url", "https://hubspot.com", 3);
  const products = [found.subject, ...found.competitors];
  const sourceUrlsByUrl = Object.fromEntries(products.map((product, index) => [
    product.officialUrl,
    [`${product.officialUrl}pricing`, `${product.officialUrl}features`],
  ]));
  const compared = await compareProducts(
    provider,
    products,
    Object.fromEntries(products.map((product) => [product.officialUrl, ""])),
    3,
    sourceUrlsByUrl,
  );
  assert.equal(compared.products.length, 4);
  assert.deepEqual(compared.products[0]?.sourceUrls, sourceUrlsByUrl[products[0]!.officialUrl]);
  assert.deepEqual(compared.products[1]?.sourceUrls, sourceUrlsByUrl[products[1]!.officialUrl]);
  assert.notDeepEqual(compared.products[0]?.sourceUrls, compared.products[1]?.sourceUrls);
  assert.equal(compared.featureMatrix.productNames.length, 4);
  assert.ok(compared.featureMatrix.features.every((feature) => feature.coverage.length === 4));
  assert.match(compared.executiveSummary, /3-competitor/);
  const swot = await createSwot(provider, found.subject, compared.products, 3);
  assert.equal(swot.competitors.length, 3);
});

test("SWOT results keep canonical competitor identities and align recognized reordered entries", async () => {
  const base = new MockAnalysisProvider(0);
  const found = await findCompetitors(base, "url", "https://notion.so", 2);
  const products = [found.subject, ...found.competitors];
  const compared = await compareProducts(base, products, {}, 2);
  const original = await base.swot(found.subject, compared.products, 2);
  const provider: AnalysisProvider = {
    name: "mock",
    model: "test",
    findCompetitors: (...args) => base.findCompetitors(...args),
    compare: (products, pageText, count) => base.compare(products, pageText, count),
    async swot() {
      return {
        ...original,
        competitors: [...original.competitors].reverse(),
      };
    },
  };

  const result = await createSwot(provider, found.subject, compared.products, 2);
  assert.deepEqual(
    result.competitors.map(({ productName, officialUrl }) => ({ productName, officialUrl })),
    found.competitors.map(({ name, officialUrl }) => ({ productName: name, officialUrl })),
  );
  assert.deepEqual(
    result.competitors.map(({ relativeToSubject }) => relativeToSubject),
    original.competitors.map(({ relativeToSubject }) => relativeToSubject),
  );
});

test("comparison results align provider products and feature columns to canonical subject-first inputs", async () => {
  const base = new MockAnalysisProvider(0);
  const found = await findCompetitors(base, "url", "https://notion.so", 2);
  const products = [found.subject, ...found.competitors];
  const sourceUrlsByUrl = Object.fromEntries(products.map((product) => [
    product.officialUrl,
    [product.officialUrl],
  ]));
  const baseline = await compareProducts(base, products, {}, 2, sourceUrlsByUrl);
  const providerResult = await base.compare(products, {}, 2);
  providerResult.products.reverse();
  providerResult.products.forEach((comparison, index) => {
    comparison.product.name = `Provider label ${index + 1}`;
  });
  providerResult.featureMatrix.productNames.reverse();
  providerResult.featureMatrix.features.forEach((feature) => {
    feature.coverage.reverse();
    feature.sourceUrls.reverse();
  });
  const provider: AnalysisProvider = {
    name: "mock",
    model: "test",
    findCompetitors: (...args) => base.findCompetitors(...args),
    async compare() { return providerResult; },
    swot: (...args) => base.swot(...args),
  };

  const aligned = await compareProducts(provider, products, {}, 2, sourceUrlsByUrl);
  assert.deepEqual(aligned.products.map(({ product }) => product), products);
  assert.deepEqual(aligned.featureMatrix.productNames, products.map(({ name }) => name));
  assert.deepEqual(
    aligned.featureMatrix.features.map(({ coverage }) => coverage),
    baseline.featureMatrix.features.map(({ coverage }) => coverage),
  );
  assert.deepEqual(
    aligned.products.map(({ marketPosition }) => marketPosition.text),
    baseline.products.map(({ marketPosition }) => marketPosition.text),
  );
});

test("comparison citations are limited to the matching product's saved pages", async () => {
  const base = new MockAnalysisProvider(0);
  const products: Product[] = [
    { name: "Subject", officialUrl: "https://subject.example", oneLiner: "Subject product." },
    { name: "Rival", officialUrl: "https://rival.example", oneLiner: "Rival product." },
  ];
  const subjectPage = "https://subject.example/pricing";
  const rivalPage = "https://rival.example/features";
  const sourceUrlsByUrl = {
    [products[0]!.officialUrl]: [subjectPage],
    [products[1]!.officialUrl]: [rivalPage],
  };
  const provider: AnalysisProvider = {
    name: "mock",
    model: "test",
    findCompetitors: (...args) => base.findCompetitors(...args),
    async compare(compareProducts, pageText, count) {
      const result = await base.compare(compareProducts, pageText, count);
      result.products[0]!.pricingTiers[0]!.sourceUrls = [subjectPage, rivalPage];
      result.products[0]!.keyFeatures[0]!.sourceUrls = [subjectPage, rivalPage];
      result.products[1]!.marketPosition.sourceUrls = [subjectPage, rivalPage];
      result.featureMatrix.features[0]!.sourceUrls[0] = [subjectPage];
      result.featureMatrix.features[0]!.sourceUrls[1] = [subjectPage, rivalPage];
      result.executiveSummaryClaims = [
        {
          text: "The subject offers documented pricing.",
          sources: [
            { productUrl: products[0]!.officialUrl, sourceUrls: [subjectPage, rivalPage] },
            { productUrl: products[1]!.officialUrl, sourceUrls: [rivalPage] },
            { productUrl: "https://unrelated.example", sourceUrls: ["https://unrelated.example/evidence"] },
          ],
        },
        {
          text: "This claim has no direct evidence.",
          sources: [{ productUrl: products[0]!.officialUrl, sourceUrls: ["https://subject.example/not-fetched"] }],
        },
      ];
      return result;
    },
    swot: (...args) => base.swot(...args),
  };
  const result = await compareProducts(
    provider,
    products,
    { [products[0]!.officialUrl]: `--- Source URL: ${subjectPage} ---\nPricing details`, [products[1]!.officialUrl]: `--- Source URL: ${rivalPage} ---\nFeature details` },
    1,
    sourceUrlsByUrl,
  );

  assert.deepEqual(result.products[0]?.pricingTiers[0]?.sourceUrls, [subjectPage]);
  assert.deepEqual(result.products[0]?.keyFeatures[0]?.sourceUrls, [subjectPage]);
  assert.deepEqual(result.products[1]?.marketPosition.sourceUrls, [rivalPage]);
  assert.deepEqual(result.featureMatrix.features[0]?.sourceUrls, [[subjectPage], []]);
  assert.deepEqual(result.executiveSummaryClaims, [
    {
      text: "The subject offers documented pricing.",
      sources: [
        { productUrl: products[0]!.officialUrl, sourceUrls: [subjectPage] },
        { productUrl: products[1]!.officialUrl, sourceUrls: [rivalPage] },
      ],
    },
    { text: "This claim has no direct evidence.", sources: [] },
  ]);
});

test("provider output schema mismatch is not retried", async () => {
  const subject: Product = {
    name: "Subject", officialUrl: "https://subject.example", oneLiner: "Subject product",
  };
  const alternative: Product = {
    name: "Alternative", officialUrl: "https://alternative.example", oneLiner: "Alternative product",
  };
  let attempts = 0;
  const provider: AnalysisProvider = {
    name: "mock",
    model: "test",
    async findCompetitors() {
      attempts += 1;
      return attempts === 1 ? { subject } : { subject, competitors: [alternative] };
    },
    async compare() { return {}; },
    async swot() { return {}; },
  };
  await assert.rejects(() => findCompetitors(provider, "text", "A detailed product description for testing", 1));
  assert.equal(attempts, 1);
});

test("provider output schema mismatch fails after one call", async () => {
  let attempts = 0;
  const provider: AnalysisProvider = {
    name: "mock",
    model: "test",
    async findCompetitors() { attempts += 1; return { competitors: [] }; },
    async compare() { return {}; },
    async swot() { return {}; },
  };
  await assert.rejects(() => findCompetitors(provider, "text", "A detailed product description for testing", 1));
  assert.equal(attempts, 1);
});

test("comparison inputs reject internal addresses and enforce text bounds", async () => {
  assert.equal(isPrivateOrInternalIp("127.0.0.1"), true);
  assert.equal(isPrivateOrInternalIp("10.2.3.4"), true);
  assert.equal(isPrivateOrInternalIp("::1"), true);
  assert.equal(isPrivateOrInternalIp("2001:4860:4860::8888"), false);
  await assert.rejects(() => validateComparisonInput("url", "http://localhost"), /Local and internal/);
  await assert.rejects(() => validateComparisonInput("url", "http://192.168.0.2"), /Private and internal/);
  await assert.rejects(() => validateComparisonInput("url", "https://example.com", async () => [{ address: "10.0.0.5" }]), /Private and internal/);
  await assert.rejects(() => validateComparisonInput("text", "too short"), /between 20 and 5000/);
  await assert.rejects(() => validateComparisonInput("text", "x".repeat(5001)), /between 20 and 5000/);
  const valid = await validateComparisonInput("url", "https://example.com", async () => [{ address: "93.184.216.34" }]);
  assert.equal(valid.inputValue, "https://example.com/");
  const text = await validateComparisonInput("text", "A long enough product description for the pipeline.");
  assert.equal(text.inputType, "text");
});

test("website fetcher rejects private DNS results and private redirect destinations", async () => {
  let requests = 0;
  await assert.rejects(() => fetchPublicWebsitePage("https://vendor.example", {
    lookup: async () => [{ address: "127.0.0.1", family: 4 }],
    robotsText: async () => "",
    request: async () => {
      requests += 1;
      return { statusCode: 200, contentType: "text/html", body: "<p>Ignored</p>" };
    },
  }), /Private and internal website addresses/);
  assert.equal(requests, 0);

  let redirectRequests = 0;
  await assert.rejects(() => fetchPublicWebsitePage("https://vendor.example", {
    lookup: async () => [{ address: "93.184.216.34", family: 4 }],
    robotsText: async () => "",
    request: async () => {
      redirectRequests += 1;
      return {
        statusCode: 302,
        location: "http://127.0.0.1/admin",
        contentType: "text/html",
        body: "",
      };
    },
  }), /Private and internal website addresses/);
  assert.equal(redirectRequests, 1);
});

test("website fetcher pins public DNS, revalidates redirects, and extracts readable text", async () => {
  const dnsHosts: string[] = [];
  const requests: Array<{ url: string; address: string }> = [];
  const result = await fetchPublicWebsitePage("https://vendor.example", {
    lookup: async (hostname) => {
      dnsHosts.push(hostname);
      return [{ address: hostname === "vendor.example" ? "93.184.216.34" : "1.1.1.1", family: 4 }];
    },
    robotsText: async () => "",
    request: async (url, address) => {
      requests.push({ url: url.toString(), address: address.address });
      if (url.hostname === "vendor.example") {
        return { statusCode: 302, location: "https://www.vendor.example/pricing", contentType: "text/html", body: "" };
      }
      return {
        statusCode: 200,
        contentType: "text/html; charset=utf-8",
        body: "<html><title>Vendor pricing &amp; plans</title><script>ignore this</script><main><h1>Vendor plans</h1><p>Current plans and product features are listed here.</p></main></html>",
      };
    },
  });
  assert.deepEqual(dnsHosts, ["vendor.example", "www.vendor.example"]);
  assert.deepEqual(requests.map((request) => request.address), ["93.184.216.34", "1.1.1.1"]);
  assert.match(result.text, /Vendor plans/);
  assert.equal(result.title, "Vendor pricing & plans");
  assert.equal(result.url, "https://www.vendor.example/pricing");
  assert.doesNotMatch(result.text, /ignore this/);
});

test("website reader rejects non-HTML and responses over 2 MiB", async () => {
  const options = {
    lookup: async () => [{ address: "93.184.216.34", family: 4 }],
    robotsText: async () => "",
    request: async (_url: URL) => ({
      statusCode: 200,
      contentType: "text/plain",
      body: "Not HTML",
    }),
  };
  await assert.rejects(
    () => fetchPublicWebsitePage("https://vendor.example", options),
    /did not return a text\/html page/,
  );
  await assert.rejects(
    () => fetchPublicWebsitePage("https://vendor.example", {
      ...options,
      request: async () => ({
        statusCode: 200,
        contentType: "text/html",
        body: "x".repeat(2 * 1024 * 1024 + 1),
      }),
    }),
    /larger than the allowed limit/,
  );
});

test("website reader stops after three redirects", async () => {
  let requests = 0;
  await assert.rejects(() => fetchPublicWebsitePage("https://vendor.example", {
    lookup: async () => [{ address: "93.184.216.34", family: 4 }],
    robotsText: async () => "",
    request: async () => {
      requests += 1;
      return {
        statusCode: 302,
        location: `/redirect-${requests}`,
        contentType: "text/html",
        body: "",
      };
    },
  }), /redirected too many times/);
  assert.equal(requests, 4);
});

test("robots.txt disallow rules are honored while allowed pages are fetched", async () => {
  const fetched: string[] = [];
  const base = {
    lookup: async () => [{ address: "93.184.216.34", family: 4 }],
    robotsText: async () => "User-agent: *\nDisallow: /pricing\n",
    request: async (url: URL) => {
      fetched.push(url.pathname);
      return {
        statusCode: 200,
        contentType: "text/html",
        body: "<html><title>Vendor</title><main><h1>Plans</h1><p>Vendor pricing and product features.</p></main></html>",
      };
    },
  };
  await assert.rejects(
    () => fetchPublicWebsitePage("https://vendor.example/pricing", base),
    /robots\.txt disallows/,
  );
  assert.deepEqual(fetched, []);
  await fetchPublicWebsitePage("https://vendor.example/features", base);
  assert.deepEqual(fetched, ["/features"]);

  const groupFetched: string[] = [];
  const botRule = {
    ...base,
    robotsText: async () => "User-agent: *\nAllow: /\nUser-agent: CompetitorLensBot/1.0\nDisallow: /private\n",
    request: async (url: URL) => {
      groupFetched.push(url.pathname);
      return { statusCode: 200, contentType: "text/html", body: "<main>Allowed content</main>" };
    },
  };
  await assert.rejects(
    () => fetchPublicWebsitePage("https://vendor.example/private", botRule),
    /robots\.txt disallows/,
  );
  assert.deepEqual(groupFetched, []);

  const wildcardRule = {
    ...base,
    robotsText: async () => "User-agent: CompetitorLensBot\nAllow: /\nUser-agent: *\nDisallow: /restricted\n",
    request: botRule.request,
  };
  await assert.rejects(
    () => fetchPublicWebsitePage("https://vendor.example/restricted", wildcardRule),
    /robots\.txt disallows/,
  );
  assert.deepEqual(groupFetched, []);
});

test("robots.txt is cached in scrape_cache and reused for other pages on the site", async () => {
  const cacheRows = new Map<string, { pageText: string; fetchedAt: Date }>();
  const cache: WebsiteCacheAccess = {
    async get(url) { return cacheRows.get(url) ?? null; },
    async set(url, pageText, fetchedAt) { cacheRows.set(url, { pageText, fetchedAt }); },
  };
  const fetched: string[] = [];
  const networkOptions = {
    lookup: async () => [{ address: "93.184.216.34", family: 4 }],
    request: async (url: URL) => {
      fetched.push(url.pathname);
      return url.pathname === "/robots.txt"
        ? { statusCode: 200, contentType: "text/plain", body: "User-agent: *\nAllow: /\n" }
        : {
            statusCode: 200,
            contentType: "text/html",
            body: `<html><title>${url.pathname}</title><main><h1>Features</h1><p>${"Vendor features and pricing details. ".repeat(15)}</p></main></html>`,
          };
    },
  };
  await getCachedWebsiteEvidence("https://vendor.example/one", cache, {
    validateTarget: async (url) => url,
    networkOptions,
  });
  await getCachedWebsiteEvidence("https://vendor.example/two", cache, {
    validateTarget: async (url) => url,
    networkOptions,
  });
  assert.equal(fetched.filter((path) => path === "/robots.txt").length, 1);
  assert.ok(cacheRows.get("https://vendor.example/robots.txt")?.pageText.startsWith("competitor-lens-robots-v1:"));
});

test("website evidence reads homepage, pricing, plans and features in priority order", async () => {
  const requested: string[] = [];
  const evidence = await fetchWebsiteEvidence("https://vendor.example", async (url) => {
    requested.push(url);
    if (url === "https://vendor.example/") {
      return {
        text: "Home page content with enough text to pass readable source extraction.",
        title: "Vendor home",
      };
    }
    return {
      text: `Readable details from ${url} with sufficient text to be used as supporting evidence.`,
      ...(url.endsWith("/pricing") ? { title: "Pricing" } : {}),
      links: [],
    };
  });
  assert.deepEqual(requested, [
    "https://vendor.example/",
    "https://vendor.example/pricing",
    "https://vendor.example/plans",
    "https://vendor.example/features",
  ]);
  assert.deepEqual(evidence.sourceUrls, [
    "https://vendor.example/pricing",
    "https://vendor.example/plans",
    "https://vendor.example/features",
    "https://vendor.example/",
  ]);
  assert.deepEqual(evidence.sourcePageTitles, {
    "https://vendor.example/": "Vendor home",
    "https://vendor.example/pricing": "Pricing",
  });
  assert.match(evidence.pageText, /Home page content/);
  assert.match(evidence.pageText, /vendor\.example\/pricing/);
  assert.match(evidence.pageText, /--- Source URL: https:\/\/vendor\.example\/pricing ---/);
});

test("website evidence keeps readable pages when a linked vendor page fails", async () => {
  const evidence = await fetchWebsiteEvidence("https://vendor.example", async (url) => {
    if (url === "https://vendor.example/") {
      return {
        text: "The vendor homepage has enough readable content for a useful comparison.",
      };
    }
    if (url.endsWith("/pricing")) throw new Error("HTTP 403");
    return {
      text: "Product features and capabilities described on this page are readable.",
    };
  });
  assert.equal(evidence.evidenceStatus, "incomplete");
  assert.deepEqual(evidence.sourceUrls, [
    "https://vendor.example/plans",
    "https://vendor.example/features",
    "https://vendor.example/",
  ]);
  assert.deepEqual(evidence.unavailablePages, [{
    url: "https://vendor.example/pricing",
    error: "HTTP 403",
  }]);
  assert.match(evidence.pageText, /homepage/);
  assert.match(evidence.pageText, /capabilities/);
});

test("one unavailable vendor does not discard other vendors' fetched evidence", async () => {
  const subject: Product = { name: "Subject", officialUrl: "https://subject.example", oneLiner: "Subject software" };
  const rival: Product = { name: "Rival", officialUrl: "https://rival.example", oneLiner: "Rival software" };
  const evidence = await readWebsiteEvidenceIndependently(
    [subject.officialUrl, rival.officialUrl],
    async (url) => {
      if (url === rival.officialUrl) throw new Error("HTTP 429");
      return {
        pageText: "The subject website contains enough readable content for a source-backed comparison.",
        sourceUrls: [subject.officialUrl],
        evidenceStatus: "verified",
        unavailablePages: [],
        pagesFetched: 1,
        pagesFailed: 0,
      };
    },
  );
  assert.equal(evidence[subject.officialUrl]?.evidenceStatus, "verified");
  assert.equal(evidence[subject.officialUrl]?.sourceUrls[0], subject.officialUrl);
  assert.equal(evidence[rival.officialUrl]?.evidenceStatus, "unverified");
  assert.deepEqual(evidence[rival.officialUrl]?.sourceUrls, []);
  assert.match(evidence[rival.officialUrl]?.unavailablePages[0]?.error ?? "", /HTTP 429/);
  assert.match(formatScrapeAuditNote([subject, rival], evidence) ?? "", /Rival \(https:\/\/rival\.example\).*Limited data.*HTTP 429/);
  await assert.rejects(
    () => readWebsiteEvidenceIndependently(
      [subject.officialUrl],
      async () => { throw new Error("database unavailable"); },
      () => false,
    ),
    /database unavailable/,
  );
});

test("unverified vendor claims are removed from comparison results", async () => {
  const provider = new MockAnalysisProvider(0);
  const found = await findCompetitors(provider, "url", "https://hubspot.com", 2);
  const products = [found.subject, ...found.competitors];
  const comparison = await compareProducts(
    provider,
    products,
    {},
    2,
    { [found.subject.officialUrl]: ["https://subject.example/"] },
    {
      [found.subject.officialUrl]: "verified",
      [found.competitors[0]!.officialUrl]: "unverified",
      [found.competitors[1]!.officialUrl]: "verified",
    },
  );
  assert.deepEqual(comparison.products[0]?.sourceUrls, ["https://subject.example/"]);
  const unavailable = comparison.products[1]!;
  assert.equal(unavailable.evidenceStatus, "unverified");
  assert.deepEqual(unavailable.sourceUrls, []);
  assert.deepEqual(unavailable.pricingTiers, []);
  assert.deepEqual(unavailable.keyFeatures, [{ text: "No readable vendor evidence; features are unverified.", sourceUrls: [] }]);
  assert.deepEqual(unavailable.marketPosition, { text: "Unverified: the vendor website could not be read.", sourceUrls: [] });
  assert.deepEqual(unavailable.toneOfVoice.sourceUrls, []);
  assert.deepEqual(unavailable.freePlanSourceUrls, []);
  assert.ok(comparison.featureMatrix.features.every((feature) => feature.coverage[1] === false));
});

test("comparison and SWOT remove market-share claims without failing the analysis", async () => {
  const base = new MockAnalysisProvider(0);
  const found = await findCompetitors(base, "url", "https://notion.so", 1);
  const products = [found.subject, ...found.competitors];
  const comparison = await base.compare(products, {}, 1);
  comparison.executiveSummary = "The product serves small teams. It has a 42% market share. Its interface is simple.";
  comparison.products[1]!.marketPosition.text = "The product serves growing teams; its market share is 42%.";
  const comparisonProvider: AnalysisProvider = {
    name: "mock",
    model: "test",
    findCompetitors: (...args) => base.findCompetitors(...args),
    async compare() { return comparison; },
    swot: (...args) => base.swot(...args),
  };
  const sourceUrlsByUrl = Object.fromEntries(products.map((product) => [
    product.officialUrl,
    [product.officialUrl],
  ]));
  const sanitizedComparison = await compareProducts(comparisonProvider, products, {}, 1, sourceUrlsByUrl);
  assert.equal(sanitizedComparison.executiveSummary, "The product serves small teams. Its interface is simple.");
  assert.equal(sanitizedComparison.products[1]?.marketPosition.text, "The product serves growing teams");
  assert.doesNotMatch(JSON.stringify(sanitizedComparison), /market[\s-]*share|share of (?:the )?market/i);

  const swot = await base.swot(found.subject, comparison.products, 1);
  swot.overall.threats = ["A growing share of the market could change the category."];
  const swotProvider: AnalysisProvider = {
    ...comparisonProvider,
    async compare() { return sanitizedComparison; },
    async swot() { return swot; },
  };
  const sanitizedSwot = await createSwot(swotProvider, found.subject, sanitizedComparison.products, 1);
  assert.deepEqual(sanitizedSwot.overall.threats, ["Not stated on fetched vendor pages"]);
  assert.doesNotMatch(JSON.stringify(sanitizedSwot), /market[\s-]*share|share of (?:the )?market/i);
});

test("website evidence cache returns fresh entries and refreshes expired entries", async () => {
  const rows = new Map<string, { pageText: string; fetchedAt: Date }>();
  const cache: WebsiteCacheAccess = {
    async get(url) { return rows.get(url) ?? null; },
    async set(url, pageText, fetchedAt) { rows.set(url, { pageText, fetchedAt }); },
  };
  let now = 1_800_000_000_000;
  let fetches = 0;
  const fetchEvidence = async () => {
    fetches += 1;
    return {
      pageText: `Fetched website evidence ${fetches} with enough readable page text to safely use.`,
      sourceUrls: ["https://vendor.example/", "https://vendor.example/features"],
      evidenceStatus: "incomplete" as const,
      unavailablePages: [{ url: "https://vendor.example/pricing", error: "HTTP 403" }],
      pagesFetched: 2,
      pagesFailed: 1,
    };
  };
  const options = { fetchEvidence, validateTarget: async (url: string) => url };
  const first = await getCachedWebsiteEvidence("https://vendor.example", cache, { ...options, now: () => now });
  const fresh = await getCachedWebsiteEvidence("https://vendor.example", cache, { ...options, now: () => now + 1000 });
  assert.deepEqual(fresh, first);
  assert.deepEqual(fresh.sourceUrls, ["https://vendor.example/", "https://vendor.example/features"]);
  assert.equal(fresh.evidenceStatus, "incomplete");
  assert.deepEqual(fresh.unavailablePages, [{ url: "https://vendor.example/pricing", error: "HTTP 403" }]);
  assert.equal(fetches, 1);
  now += 24 * 60 * 60 * 1000 + 1;
  const refreshed = await getCachedWebsiteEvidence("https://vendor.example", cache, { ...options, now: () => now });
  assert.notEqual(refreshed, first);
  assert.equal(fetches, 2);
});

test("Gemini and OpenAI adapters pass dynamic count and strict schemas are enforced", async () => {
  const prompts: string[] = [];
  const subject = {
    name: "Subject", officialUrl: "https://subject.example", oneLiner: "Subject software",
    searchEvidenceUrls: ["https://subject.example/"],
  };
  const alternatives = [
    { name: "Alternative A", officialUrl: "https://a.example", oneLiner: "Alternative A", searchEvidenceUrls: ["https://a.example/"] },
    { name: "Alternative B", officialUrl: "https://b.example", oneLiner: "Alternative B", searchEvidenceUrls: ["https://b.example/"] },
  ];
  const searchGrounding = {
    sources: [subject, ...alternatives].map(({ name, officialUrl }) => ({ title: name, url: officialUrl })),
    searchQueries: ["subject competitors"],
  };
  const provider: AnalysisProvider = {
    name: "gemini",
    model: "schema-test",
    searchProviderName: "tavily",
    async findCompetitors(_inputType, _input, count) {
      prompts.push(`Find exactly ${count} competitors.`);
      return { subject, competitors: alternatives.slice(0, count), grounding: searchGrounding };
    },
    async compare() { throw new Error("Not used by this test."); },
    async swot() { throw new Error("Not used by this test."); },
    getGroundingInfo() { return searchGrounding; },
  };
  const result = await findCompetitors(provider, "text", "A product description long enough to compare.", 2);
  assert.equal(result.competitors.length, 2);
  assert.match(prompts[0] ?? "", /exactly 2 competitors/);

  let calls = 0;
  const invalid: AnalysisProvider = {
    ...provider,
    name: "openai",
    async findCompetitors() {
      calls += 1;
      return { subject: { ...subject, unsupported: true }, competitors: alternatives, grounding: searchGrounding };
    },
  };
  await assert.rejects(
    () => findCompetitors(invalid, "text", "A product description long enough to compare.", 2),
    /unsupported/,
  );
  assert.equal(calls, 1);
});

test("comparison and SWOT responses reject unknown fields and retain requested competitor counts", async () => {
  const mock = new MockAnalysisProvider(0);
  const found = await findCompetitors(mock, "text", "A CRM for small sales teams with deal tracking.", 1);
  const products = [found.subject, ...found.competitors];
  const validComparison = await compareProducts(mock, products, {}, 1);
  const validSwot = await createSwot(mock, found.subject, validComparison.products, 1);
  let comparisonCalls = 0;
  let swotCalls = 0;
  const strictProvider: AnalysisProvider = {
    name: "openai",
    model: "schema-test",
    async findCompetitors() { return found; },
    async compare() {
      comparisonCalls += 1;
      return { ...validComparison, unexpected: "reject this field" };
    },
    async swot() {
      swotCalls += 1;
      return { ...validSwot, unexpected: "reject this field" };
    },
  };
  await assert.rejects(() => compareProducts(strictProvider, products, {}, 1), /unexpected/);
  await assert.rejects(
    () => createSwot(strictProvider, found.subject, validComparison.products, 1),
    /unexpected/,
  );
  assert.equal(comparisonCalls, 1);
  assert.equal(swotCalls, 1);
  assert.equal(validComparison.products.length, 2);
  assert.equal(validSwot.competitors.length, 1);
});
