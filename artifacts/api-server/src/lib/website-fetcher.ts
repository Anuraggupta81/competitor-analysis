import { lookup as dnsLookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { load } from "cheerio";
import { scrapeCacheTable, withAiServiceContext } from "@workspace/db";
import { eq } from "drizzle-orm";
import { isPrivateOrInternalIp } from "./comparison-input";

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
const MAX_TEXT_LENGTH = 8_000;
const MIN_SITE_TEXT_LENGTH = 300;
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;
const ROBOTS_CACHE_TTL_MS = 60 * 60 * 1000;
const USER_AGENT = "CompetitorLensBot/1.0";
const ROBOTS_CACHE_PREFIX = "competitor-lens-robots-v1:";
export const SCRAPE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export type PublicAddress = { address: string; family: number };
type DnsLookup = (hostname: string) => Promise<Array<{ address: string; family?: number }>>;

export type WebsiteCacheContext = {
  actingForUserId: number;
  comparisonId: number;
  aiActorEmail: string;
  configuredServiceEmail: string;
  signal?: AbortSignal;
};

export type PublicWebsiteResponse = {
  statusCode: number;
  location?: string;
  contentType: string;
  body: string;
};
type RequestSettings = { purpose: "page" | "robots"; signal?: AbortSignal };
type PageResult = { text: string; title?: string; url?: string; notFound?: boolean };
type RobotsRule = { allow: boolean; path: string; agents: string[] };
type RobotsCacheValue = { expiresAt: number; rules: RobotsRule[] };
const robotsCache = new Map<string, RobotsCacheValue>();

export type WebsiteCacheAccess = {
  get(url: string): Promise<{ pageText: string; fetchedAt: Date } | null>;
  set(url: string, pageText: string, fetchedAt: Date): Promise<void>;
};

export type WebsiteEvidence = {
  pageText: string;
  sourceUrls: string[];
  sourcePageTitles?: Record<string, string>;
  evidenceStatus: "verified" | "incomplete" | "unverified";
  limitationReason?: "blocked_by_robots" | "insufficient_text" | "unavailable";
  unavailablePages: Array<{ url: string; error: string }>;
  pagesFetched: number;
  pagesFailed: number;
};
type FetchPage = (url: string) => Promise<PageResult>;
type NetworkOptions = {
  lookup?: DnsLookup;
  maxRedirects?: number;
  request?: (url: URL, address: PublicAddress, settings?: RequestSettings) => Promise<PublicWebsiteResponse>;
  robotsText?: (origin: string) => Promise<string>;
  signal?: AbortSignal;
};
const WEBSITE_EVIDENCE_CACHE_PREFIX = "competitor-lens-evidence-v4:";

function unreadableWebsite(url: string, error: unknown): WebsiteEvidence {
  const message = error instanceof Error ? error.message : "The vendor website could not be read.";
  return {
    pageText: "",
    sourceUrls: [],
    evidenceStatus: "unverified",
    limitationReason: /robots\.txt disallows/i.test(message) ? "blocked_by_robots" : "unavailable",
    pagesFetched: 0,
    pagesFailed: 1,
    unavailablePages: [{
      url,
      error: message.slice(0, 500),
    }],
  };
}

function safeHttpUrl(value: string): URL {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("A vendor website returned an invalid URL.");
  }
  if (!["http:", "https:"].includes(url.protocol) || !url.hostname || url.username || url.password ||
      url.port && !["80", "443"].includes(url.port)) {
    throw new Error("Only public HTTP(S) vendor websites can be fetched.");
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase().replace(/\.$/, "");
  if (!hostname || hostname === "localhost" || /\.(localhost|local|internal|test|invalid)$/.test(hostname)) {
    throw new Error("Local and internal addresses are not allowed.");
  }
  url.hash = "";
  return url;
}

async function publicAddressFor(
  hostname: string,
  lookup: DnsLookup,
): Promise<PublicAddress> {
  const literalFamily = isIP(hostname);
  const addresses = literalFamily
    ? [{ address: hostname, family: literalFamily }]
    : await lookup(hostname);
  if (!addresses.length || addresses.some(({ address }) => isPrivateOrInternalIp(address))) {
    throw new Error("Private and internal website addresses are not allowed.");
  }
  const selected = addresses[0]!;
  const family = selected.family || isIP(selected.address);
  if (!family) throw new Error("The vendor website host did not resolve to a valid IP address.");
  return { address: selected.address, family };
}

async function normalizePublicTarget(
  value: string,
  lookup: DnsLookup = async (hostname) => dnsLookup(hostname, { all: true, verbatim: true }),
): Promise<string> {
  const url = safeHttpUrl(value);
  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase().replace(/\.$/, "");
  await publicAddressFor(hostname, lookup);
  return url.toString();
}

function requestPage(
  url: URL,
  address: PublicAddress,
  settings: RequestSettings = { purpose: "page" },
): Promise<PublicWebsiteResponse> {
  return new Promise((resolve, reject) => {
    const requestModule = url.protocol === "https:" ? https : http;
    const lookup = ((_: string, options: { all?: boolean }, callback: (
      error: NodeJS.ErrnoException | null,
      result: string | Array<{ address: string; family: number }>,
      family?: number,
    ) => void) => {
      if (options.all) callback(null, [{ ...address }]);
      else callback(null, address.address, address.family);
    }) as LookupFunction;

    const request = requestModule.request(url, {
      method: "GET",
      headers: {
        "user-agent": USER_AGENT,
        accept: settings.purpose === "robots" ? "text/plain" : "text/html",
        "accept-encoding": "identity",
      },
      lookup,
      ...(settings.signal ? { signal: settings.signal } : {}),
    }, (response) => {
      const statusCode = response.statusCode ?? 0;
      const location = response.headers.location;
      const contentType = response.headers["content-type"] ?? "";
      let received = 0;
      const chunks: Buffer[] = [];
      response.on("data", (chunk: Buffer | string) => {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        received += buffer.length;
        if (received > MAX_RESPONSE_BYTES) {
          request.destroy(new Error("The vendor website page is larger than the allowed limit."));
          return;
        }
        chunks.push(buffer);
      });
      response.on("end", () => resolve({
        statusCode,
        location: Array.isArray(location) ? location[0] : location,
        contentType: Array.isArray(contentType) ? contentType[0] ?? "" : contentType,
        body: Buffer.concat(chunks).toString("utf8"),
      }));
      response.on("error", reject);
    });
    request.setTimeout(REQUEST_TIMEOUT_MS, () => request.destroy(new Error("The vendor website request timed out.")));
    request.on("error", reject);
    request.end();
  });
}

function parseRobotsRules(content: string): RobotsRule[] {
  const groups: Array<{ agents: string[]; rules: RobotsRule[] }> = [];
  let current: { agents: string[]; rules: RobotsRule[] } = { agents: [], rules: [] };
  let hasRules = false;
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.split("#", 1)[0]?.trim();
    if (!line) continue;
    const separator = line.indexOf(":");
    if (separator < 0) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();
    if (key === "user-agent") {
      if (hasRules) {
        groups.push(current);
        current = { agents: [], rules: [] };
        hasRules = false;
      }
      current.agents.push(value.toLowerCase());
    } else if ((key === "allow" || key === "disallow") && value) {
      current.rules.push({ allow: key === "allow", path: value, agents: [...current.agents] });
      hasRules = true;
    }
  }
  if (current.agents.length) groups.push(current);
  return groups.flatMap((group) => group.rules);
}

function isAllowedByRobots(path: string, rules: RobotsRule[]): boolean {
  const groups = new Map<string, RobotsRule[]>();
  rules.filter((rule) => rule.agents.some((agent) =>
    agent === "*" || USER_AGENT.toLowerCase().startsWith(agent)))
    .forEach((rule) => {
      const key = rule.agents.join("|");
      const group = groups.get(key) ?? [];
      group.push(rule);
      groups.set(key, group);
    });
  for (const groupRules of groups.values()) {
    const matches = groupRules.filter((rule) => {
      const anchored = rule.path.endsWith("$");
      const rawPattern = anchored ? rule.path.slice(0, -1) : rule.path;
      const pattern = rawPattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
      try {
        return new RegExp(`^${pattern}${anchored ? "$" : ""}`).test(path);
      } catch {
        return false;
      }
    }).sort((left, right) =>
      right.path.replace(/[*$]/g, "").length - left.path.replace(/[*$]/g, "").length ||
      Number(right.allow) - Number(left.allow));
    if (matches.length && !matches[0]!.allow) return false;
  }
  return true;
}

async function fetchPublicResource(
  rawUrl: string,
  options: NetworkOptions,
  purpose: RequestSettings["purpose"],
): Promise<{ body: string; contentType: string; statusCode: number; url: string }> {
  const lookup = options.lookup ?? (async (hostname: string) =>
    dnsLookup(hostname, { all: true, verbatim: true }));
  const makeRequest = options.request ?? requestPage;
  const maxRedirects = options.maxRedirects ?? MAX_REDIRECTS;
  let current = safeHttpUrl(rawUrl);
  for (let redirect = 0; redirect <= maxRedirects; redirect += 1) {
    if (purpose === "page") {
      const origin = current.origin;
      let robotsText: string;
      try {
        if (options.robotsText) {
          robotsText = await options.robotsText(origin);
        } else {
          const cached = robotsCache.get(origin);
          if (cached && cached.expiresAt > Date.now()) {
            robotsText = "";
          } else {
            const robotsResult = await fetchPublicResource(new URL("/robots.txt", origin).toString(), options, "robots");
            robotsText = robotsResult.statusCode === 404 || robotsResult.statusCode === 410 ? "" : robotsResult.body;
            if (robotsCache.size >= 512) {
              const oldestOrigin = robotsCache.keys().next().value;
              if (oldestOrigin) robotsCache.delete(oldestOrigin);
            }
            robotsCache.set(origin, {
              expiresAt: Date.now() + ROBOTS_CACHE_TTL_MS,
              rules: parseRobotsRules(robotsText),
            });
          }
        }
      } catch (error) {
        if (options.signal?.aborted) throw error;
        throw new Error("Could not safely read robots.txt; vendor page access was refused.");
      }
      const cachedRules = options.robotsText
        ? parseRobotsRules(robotsText)
        : robotsCache.get(origin)?.rules ?? [];
      if (!isAllowedByRobots(`${current.pathname}${current.search}`, cachedRules)) {
        throw new Error("robots.txt disallows this page for CompetitorLensBot.");
      }
    }

    const host = current.hostname.replace(/^\[|\]$/g, "").toLowerCase().replace(/\.$/, "");
    const address = await publicAddressFor(host, lookup);
    const response = await makeRequest(current, address, { purpose, signal: options.signal });
    if (Buffer.byteLength(response.body, "utf8") > MAX_RESPONSE_BYTES) {
      throw new Error("The vendor website response is larger than the allowed limit.");
    }
    if ([301, 302, 303, 307, 308].includes(response.statusCode)) {
      if (!response.location || redirect === maxRedirects) {
        throw new Error("The vendor website redirected too many times.");
      }
      current = safeHttpUrl(new URL(response.location, current).toString());
      continue;
    }
    if (purpose === "robots") {
      if (response.statusCode === 404 || response.statusCode === 410) {
        return { body: "", contentType: response.contentType, statusCode: response.statusCode, url: current.toString() };
      }
      if (response.statusCode < 200 || response.statusCode >= 300) {
        throw new Error(`robots.txt returned HTTP ${response.statusCode}.`);
      }
      return { body: response.body, contentType: response.contentType, statusCode: response.statusCode, url: current.toString() };
    }
    if (response.statusCode === 404) {
      return { body: "", contentType: response.contentType, statusCode: 404, url: current.toString() };
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw new Error(`The vendor website returned HTTP ${response.statusCode}.`);
    }
    if (!/^text\/html(?:\s*;|$)/i.test(response.contentType)) {
      throw new Error("The vendor website did not return a text/html page.");
    }
    return { body: response.body, contentType: response.contentType, statusCode: response.statusCode, url: current.toString() };
  }
  throw new Error("The vendor website redirected too many times.");
}

async function readRobotsThroughPageCache(
  origin: string,
  cache: WebsiteCacheAccess,
  now: () => number,
  ttlMs: number,
  networkOptions: NetworkOptions,
): Promise<string> {
  const robotsUrl = new URL("/robots.txt", origin).toString();
  const cached = await cache.get(robotsUrl);
  if (cached && now() - cached.fetchedAt.getTime() < ttlMs &&
      cached.pageText.startsWith(ROBOTS_CACHE_PREFIX)) {
    return cached.pageText.slice(ROBOTS_CACHE_PREFIX.length);
  }
  const result = await fetchPublicResource(robotsUrl, networkOptions, "robots");
  const body = result.statusCode === 404 || result.statusCode === 410 ? "" : result.body;
  await cache.set(robotsUrl, `${ROBOTS_CACHE_PREFIX}${body}`, new Date(now()));
  return body;
}

function extractHtml(html: string): { text: string; title?: string } {
  const $ = load(html);
  const title = $("title").first().text().replace(/\s+/g, " ").trim().slice(0, 500);
  const description = $('meta[name="description" i]').attr("content")?.replace(/\s+/g, " ").trim().slice(0, 1000) ?? "";
  $("script, style, noscript, nav, footer, svg, iframe, template").remove();
  const headings = $("h1, h2, h3").toArray().map((element) => $(element).text().replace(/\s+/g, " ").trim()).filter(Boolean);
  const main = $("main").first();
  const bodyText = (main.length ? main.text() : $("body").text()).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
  const text = [
    title ? `Title: ${title}` : "",
    description ? `Meta description: ${description}` : "",
    ...headings.map((heading) => `Heading: ${heading}`),
    bodyText,
  ].filter(Boolean).join("\n").slice(0, MAX_TEXT_LENGTH);
  return { text, ...(title ? { title } : {}) };
}

export async function fetchPublicWebsitePage(
  rawUrl: string,
  options: NetworkOptions = {},
): Promise<PageResult> {
  const response = await fetchPublicResource(rawUrl, options, "page");
  if (response.statusCode === 404) return { text: "", url: response.url, notFound: true };
  const extracted = extractHtml(response.body);
  return { ...extracted, url: response.url };
}

export async function fetchWebsiteEvidence(
  rawUrl: string,
  fetchPage?: FetchPage,
  networkOptions: NetworkOptions = {},
): Promise<WebsiteEvidence> {
  const homeUrl = safeHttpUrl(rawUrl).toString();
  const base = new URL(homeUrl);
  const pageTargets = [
    homeUrl,
    new URL("/pricing", base.origin).toString(),
    new URL("/plans", base.origin).toString(),
    new URL("/features", base.origin).toString(),
  ];
  const read = fetchPage ?? ((url: string) => fetchPublicWebsitePage(url, networkOptions));
  const pages: Array<{ page: PageResult; requestedUrl: string }> = [];
  const unavailablePages: Array<{ url: string; error: string }> = [];
  let pagesFailed = 0;
  let blockedByRobots = false;

  for (const [index, pageUrl] of pageTargets.entries()) {
    try {
      const page = await read(pageUrl);
      if (page.notFound) {
        if (index === 0) {
          pagesFailed += 1;
          unavailablePages.push({ url: pageUrl, error: "The vendor homepage returned HTTP 404." });
        }
        continue;
      }
      pages.push({ page, requestedUrl: pageUrl });
    } catch (error) {
      pagesFailed += 1;
      unavailablePages.push({
        url: pageUrl,
        error: (error instanceof Error ? error.message : "The vendor page could not be read.").slice(0, 500),
      });
      if (error instanceof Error && /robots\.txt disallows/i.test(error.message)) blockedByRobots = true;
    }
  }

  const priority = (requestedUrl: string) => {
    const pathname = new URL(requestedUrl).pathname.toLowerCase();
    return pathname === "/pricing" ? 0 : pathname === "/plans" ? 1 : pathname === "/features" ? 2 : 3;
  };
  const priorityPages = [...pages].sort((left, right) => priority(left.requestedUrl) - priority(right.requestedUrl));
  const sourceUrls = [...new Set(priorityPages.map(({ page, requestedUrl }) => page.url ?? requestedUrl))];
  const sourcePageTitles = Object.fromEntries(priorityPages.flatMap(({ page, requestedUrl }) => {
    const title = page.title?.trim();
    return title ? [[page.url ?? requestedUrl, title]] : [];
  }));
  const pageText = priorityPages
    .filter(({ page }) => Boolean(page.text.trim()))
    .map(({ page, requestedUrl }) => `--- Source URL: ${page.url ?? requestedUrl} ---\n${page.text}`)
    .join("\n\n")
    .slice(0, MAX_TEXT_LENGTH);
  const evidenceStatus = pageText.length < MIN_SITE_TEXT_LENGTH || pagesFailed > 0
    ? pages.length > 0 ? "incomplete" : "unverified"
    : "verified";
  return {
    pageText,
    sourceUrls,
    ...(Object.keys(sourcePageTitles).length ? { sourcePageTitles } : {}),
    evidenceStatus,
    ...(blockedByRobots ? { limitationReason: "blocked_by_robots" as const } :
      pageText.length < MIN_SITE_TEXT_LENGTH ? { limitationReason: "insufficient_text" as const } :
        pagesFailed > 0 ? { limitationReason: "unavailable" as const } : {}),
    unavailablePages,
    pagesFetched: pages.length,
    pagesFailed,
  };
}

export async function getCachedWebsiteEvidence(
  url: string,
  cache: WebsiteCacheAccess,
  options: {
    fetchEvidence?: (url: string) => Promise<WebsiteEvidence>;
    validateTarget?: (url: string) => Promise<string>;
    now?: () => number;
    ttlMs?: number;
    networkOptions?: NetworkOptions;
  } = {},
): Promise<WebsiteEvidence> {
  let normalizedUrl: string;
  try {
    normalizedUrl = await (options.validateTarget ?? normalizePublicTarget)(url);
  } catch (error) {
    if (options.networkOptions?.signal?.aborted) throw error;
    return unreadableWebsite(url, error);
  }
  if (process.env.NODE_ENV === "test" &&
      process.env.MOCK_WEBSITE_UNREADABLE_HOST?.trim().toLowerCase() === new URL(normalizedUrl).hostname.toLowerCase()) {
    return unreadableWebsite(normalizedUrl, new Error("Injected website read failure for integration testing."));
  }
  if (process.env.NODE_ENV === "test" && process.env.MOCK_WEBSITE_READER === "empty") {
    return {
      pageText: "",
      sourceUrls: [],
      evidenceStatus: "unverified",
      limitationReason: "insufficient_text",
      unavailablePages: [],
      pagesFetched: 0,
      pagesFailed: 0,
    };
  }
  const now = options.now ?? Date.now;
  const cached = await cache.get(normalizedUrl);
  if (cached && now() - cached.fetchedAt.getTime() < (options.ttlMs ?? SCRAPE_CACHE_TTL_MS)) {
    if (cached.pageText.startsWith(WEBSITE_EVIDENCE_CACHE_PREFIX)) {
      try {
        const evidence = JSON.parse(cached.pageText.slice(WEBSITE_EVIDENCE_CACHE_PREFIX.length)) as WebsiteEvidence;
        if (typeof evidence.pageText === "string" && evidence.pageText.length <= MAX_TEXT_LENGTH &&
            Array.isArray(evidence.sourceUrls) &&
            evidence.sourceUrls.length <= 4 &&
            evidence.sourceUrls.every((sourceUrl) => typeof sourceUrl === "string") &&
            ["verified", "incomplete", "unverified"].includes(evidence.evidenceStatus) &&
            Number.isInteger(evidence.pagesFetched) && evidence.pagesFetched >= 0 && evidence.pagesFetched <= 4 &&
            Number.isInteger(evidence.pagesFailed) && evidence.pagesFailed >= 0 && evidence.pagesFailed <= 4 &&
            Array.isArray(evidence.unavailablePages) &&
            evidence.unavailablePages.length <= 4 &&
            evidence.unavailablePages.every((page) =>
              typeof page.url === "string" && typeof page.error === "string")) {
          evidence.sourceUrls.forEach((sourceUrl) => safeHttpUrl(sourceUrl));
          evidence.unavailablePages.forEach((page) => safeHttpUrl(page.url));
          return evidence;
        }
      } catch {
        // Invalid or older cache records are refreshed to recover exact evidence URLs.
      }
    }
  }
  let evidence: WebsiteEvidence;
  try {
    const fetchEvidence = options.fetchEvidence ?? ((targetUrl: string) => fetchWebsiteEvidence(
      targetUrl,
      undefined,
      {
        ...options.networkOptions,
        robotsText: (origin) => readRobotsThroughPageCache(
          origin,
          cache,
          now,
          options.ttlMs ?? SCRAPE_CACHE_TTL_MS,
          options.networkOptions ?? {},
        ),
      },
    ));
    evidence = await fetchEvidence(normalizedUrl);
  } catch (error) {
    if (options.networkOptions?.signal?.aborted) throw error;
    evidence = unreadableWebsite(normalizedUrl, error);
  }
  await cache.set(
    normalizedUrl,
    `${WEBSITE_EVIDENCE_CACHE_PREFIX}${JSON.stringify(evidence)}`,
    new Date(now()),
  );
  return evidence;
}

export function createDatabaseWebsiteCache(context: WebsiteCacheContext): WebsiteCacheAccess {
  const serviceContext = {
    ...context,
    verifyActiveMapping: true,
  };
  return {
    async get(url) {
      return withAiServiceContext(serviceContext, async (tx) => {
        const [row] = await tx.select({
          pageText: scrapeCacheTable.pageText,
          fetchedAt: scrapeCacheTable.fetchedAt,
        }).from(scrapeCacheTable).where(eq(scrapeCacheTable.url, url)).limit(1);
        return row ?? null;
      });
    },
    async set(url, pageText, fetchedAt) {
      await withAiServiceContext(serviceContext, async (tx) => {
        await tx.insert(scrapeCacheTable).values({ url, pageText, fetchedAt })
          .onConflictDoUpdate({
            target: scrapeCacheTable.url,
            set: { pageText, fetchedAt },
          });
      });
    },
  };
}

export async function loadCachedWebsiteEvidence(
  urls: string[],
  context: WebsiteCacheContext,
  fetchEvidence?: (url: string) => Promise<WebsiteEvidence>,
): Promise<Record<string, WebsiteEvidence>> {
  const cache = createDatabaseWebsiteCache(context);
  return readWebsiteEvidenceIndependently(
    urls,
    (url) => getCachedWebsiteEvidence(url, cache, {
      ...(fetchEvidence ? { fetchEvidence } : {}),
      networkOptions: context.signal ? { signal: context.signal } : {},
    }),
    () => false,
  );
}

export async function readWebsiteEvidenceIndependently(
  urls: string[],
  readEvidence: (url: string) => Promise<WebsiteEvidence>,
  shouldCaptureFailure: (error: unknown) => boolean = () => true,
): Promise<Record<string, WebsiteEvidence>> {
  const uniqueUrls = [...new Set(urls)];
  const results: Array<readonly [string, WebsiteEvidence]> = [];
  let next = 0;
  const worker = async () => {
    while (next < uniqueUrls.length) {
      const url = uniqueUrls[next]!;
      next += 1;
      try {
        results.push([url, await readEvidence(url)]);
      } catch (error) {
        if (!shouldCaptureFailure(error)) throw error;
        results.push([url, {
          ...unreadableWebsite(url, error),
        }]);
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, uniqueUrls.length) }, worker));
  return Object.fromEntries(results);
}
