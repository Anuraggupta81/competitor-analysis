export type ProviderNameForErrors = "Tavily" | "Gemini" | "OpenAI" | "Firecrawl";

export type ProviderErrorAuditDetails = {
  provider: ProviderNameForErrors;
  status?: number;
  code?: string;
  quotaMetric?: string;
  quotaId?: string;
  limit?: string;
  retryDelay?: string;
  operationStatus?: string;
  model: string;
  detail?: string;
};

export class ProviderRequestError extends Error {
  readonly retryable: boolean;
  readonly auditDetails?: ProviderErrorAuditDetails;

  constructor(message: string, options: {
    retryable?: boolean;
    auditDetails?: ProviderErrorAuditDetails;
  } = {}) {
    super(message);
    this.name = "ProviderRequestError";
    this.retryable = options.retryable ?? false;
    this.auditDetails = options.auditDetails;
  }
}

function recordOf(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function sanitize(value: string): string {
  return value
    .replace(/https?:\/\/[^\s"'<>]+/gi, "[URL]")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[redacted email]")
    .replace(/(?:\+?\d[\d\s().-]{7,}\d)/g, "[redacted phone]")
    .replace(/\b(?:Bearer\s+)?(?:tvly|tavily)[-_][A-Za-z0-9._-]{8,}\b/gi, "[redacted key]")
    .replace(/\bfc-[A-Za-z0-9_-]{8,}\b/gi, "[redacted key]")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 320);
}

function stringsByKey(value: unknown, wanted: Set<string>, found: Map<string, string>): void {
  if (Array.isArray(value)) {
    value.forEach((item) => stringsByKey(item, wanted, found));
    return;
  }
  const record = recordOf(value);
  if (!record) return;
  for (const [key, child] of Object.entries(record)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (wanted.has(normalized) && (typeof child === "string" || typeof child === "number")) {
      const text = String(child).trim();
      if (text && !found.has(normalized)) found.set(normalized, sanitize(text));
    } else {
      stringsByKey(child, wanted, found);
    }
  }
}

function firstStringByKey(value: unknown, wanted: Set<string>): string | undefined {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstStringByKey(item, wanted);
      if (found) return found;
    }
    return undefined;
  }
  const record = recordOf(value);
  if (!record) return undefined;
  for (const [key, child] of Object.entries(record)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (wanted.has(normalized) && typeof child === "string" && child.trim()) {
      return child.trim();
    }
    const found = firstStringByKey(child, wanted);
    if (found) return found;
  }
  return undefined;
}

function firstNumberByKey(value: unknown, wanted: Set<string>): number | undefined {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = firstNumberByKey(item, wanted);
      if (found !== undefined) return found;
    }
    return undefined;
  }
  const record = recordOf(value);
  if (!record) return undefined;
  for (const [key, child] of Object.entries(record)) {
    const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (wanted.has(normalized) && typeof child === "number" && Number.isInteger(child)) {
      return child;
    }
    const found = firstNumberByKey(child, wanted);
    if (found !== undefined) return found;
  }
  return undefined;
}

function headerRetryDelay(headers?: Headers): string | undefined {
  const value = headers?.get("retry-after")?.trim();
  if (!value) return undefined;
  if (/^\d+(?:\.\d+)?$/.test(value)) return `${value}s`;
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? `${Math.max(0, Math.ceil((timestamp - Date.now()) / 1000))}s` : sanitize(value);
}

export function createProviderHttpError(
  provider: ProviderNameForErrors,
  status: number,
  model: string,
  responseBody: string,
  headers?: Headers,
): ProviderRequestError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(responseBody) as unknown;
  } catch {
    parsed = undefined;
  }
  const values = new Map<string, string>();
  stringsByKey(parsed, new Set([
    "code", "status", "quotametric", "quotaid", "quotavalue", "limit",
    "quotalimit", "limitvalue", "retrydelay", "retryafter",
  ]), values);
  const root = recordOf(parsed);
  const providerError = recordOf(root?.error);
  const detailRecord = recordOf(root?.detail);
  const rawDetail = providerError?.message ?? providerError?.details ?? providerError?.detail ??
    detailRecord?.message ?? detailRecord?.error ?? root?.details ?? root?.error_description ??
    (typeof root?.detail === "string" ? root.detail : undefined) ??
    (typeof root?.error === "string" ? root.error : undefined) ?? root?.message;
  const detail = typeof rawDetail === "string"
    ? sanitize(rawDetail)
    : rawDetail === undefined ? undefined : sanitize(JSON.stringify(rawDetail));
  const retryDelay = values.get("retrydelay") ?? values.get("retryafter") ?? headerRetryDelay(headers);
  const statusText = values.get("status");
  const code = values.get("code") ?? (
    statusText && !/^(?:\d+|failed|completed|processing|queued)$/i.test(statusText)
      ? statusText
      : undefined
  );
  const auditDetails: ProviderErrorAuditDetails = {
    provider,
    status,
    model,
    ...(code ? { code } : {}),
    ...(values.get("quotametric") ? { quotaMetric: values.get("quotametric") } : {}),
    ...(values.get("quotaid") ? { quotaId: values.get("quotaid") } : {}),
    ...(values.get("quotavalue") ?? values.get("limit") ?? values.get("quotalimit") ?? values.get("limitvalue")
      ? { limit: values.get("quotavalue") ?? values.get("limit") ?? values.get("quotalimit") ?? values.get("limitvalue") }
      : {}),
    ...(retryDelay ? { retryDelay } : {}),
    ...(detail ? { detail } : {}),
  };

  let message: string;
  if (status === 429 && provider === "Gemini" &&
      /free[_ -]?tier|free quota/i.test(`${detail ?? ""} ${auditDetails.quotaMetric ?? ""} ${auditDetails.quotaId ?? ""}`) &&
      !retryDelay) {
    message = "This model has no free quota on your Google plan; change GEMINI_MODEL or enable billing.";
  } else if (status === 429 && provider === "Gemini") {
    message = `Gemini quota reached for ${model}${retryDelay ? `, try again in ${retryDelay}` : ""}.`;
  } else if (status === 429 && provider === "Tavily" &&
      /monthly|credit/i.test(`${detail ?? ""} ${auditDetails.quotaMetric ?? ""} ${auditDetails.quotaId ?? ""}`)) {
    message = "Tavily monthly credits used up.";
  } else if ((status === 402 || status === 429) && provider === "Firecrawl" &&
      /credit|payment|usage/i.test(`${detail ?? ""} ${auditDetails.quotaMetric ?? ""} ${auditDetails.quotaId ?? ""}`)) {
    message = `Firecrawl credits or usage limit reached${retryDelay ? `, try again in ${retryDelay}` : ""}.`;
  } else if (status === 402 && provider === "Firecrawl") {
    message = "Firecrawl credits are exhausted or billing is required.";
  } else if (status === 429 && provider === "Firecrawl") {
    message = `Firecrawl rate limit reached${retryDelay ? `, try again in ${retryDelay}` : ""}.`;
  } else if (status === 429) {
    message = `${provider} rate limit or quota reached for ${model}${retryDelay ? `, try again in ${retryDelay}` : ""}.`;
  } else if (status === 400) {
    message = `${provider} rejected the request (HTTP 400)${detail ? `: ${detail}` : "."}`;
  } else if (status === 401 || status === 403) {
    message = provider === "Firecrawl"
      ? `Firecrawl connection was rejected (HTTP ${status}). Reconnect the integration or check account access.`
      : `${provider} rejected the configured API key (HTTP ${status}). Check the provider key and account access.`;
  } else {
    message = `${provider} request failed (HTTP ${status})${detail ? `: ${detail}` : "."}`;
  }

  return new ProviderRequestError(message, { auditDetails });
}

export function createProviderOperationFailure(
  provider: ProviderNameForErrors,
  model: string,
  response: unknown,
  fallback: string,
): ProviderRequestError {
  const values = new Map<string, string>();
  stringsByKey(response, new Set([
    "code", "quotametric", "quotaid", "quotavalue", "limit", "quotalimit",
    "limitvalue", "retrydelay", "retryafter",
  ]), values);
  const status = firstNumberByKey(response, new Set(["httpstatus", "statuscode", "responsecode", "status"]));
  const detailValue = firstStringByKey(response, new Set(["message", "reason", "detail", "details", "error_description"]));
  const detail = detailValue ? sanitize(detailValue) : undefined;
  const operationStatus = firstStringByKey(response, new Set(["status"]));
  const retryDelay = values.get("retrydelay") ?? values.get("retryafter");

  if (status !== undefined && status >= 400 && status <= 599) {
    const httpError = createProviderHttpError(provider, status, model, JSON.stringify(response));
    const auditDetails: ProviderErrorAuditDetails = {
      ...(httpError.auditDetails ?? { provider, status, model }),
      operationStatus: operationStatus ?? "failed",
      ...(detail ? { detail } : {}),
      ...(retryDelay ? { retryDelay } : {}),
    };
    return new ProviderRequestError(`${fallback}: ${httpError.message}`, { auditDetails });
  }

  const auditDetails: ProviderErrorAuditDetails = {
    provider,
    model,
    operationStatus: operationStatus ?? "failed",
    ...(values.get("code") ? { code: values.get("code") } : {}),
    ...(values.get("quotametric") ? { quotaMetric: values.get("quotametric") } : {}),
    ...(values.get("quotaid") ? { quotaId: values.get("quotaid") } : {}),
    ...(values.get("quotavalue") ?? values.get("limit") ?? values.get("quotalimit") ?? values.get("limitvalue")
      ? { limit: values.get("quotavalue") ?? values.get("limit") ?? values.get("quotalimit") ?? values.get("limitvalue") }
      : {}),
    ...(retryDelay ? { retryDelay } : {}),
    ...(detail ? { detail } : {}),
  };
  return new ProviderRequestError(`${fallback}${detail ? `: ${detail}` : " Firecrawl returned no failure detail."}`, { auditDetails });
}

export function providerAuditError(error: unknown, fallback: string, model: string | null): string {
  if (error instanceof ProviderRequestError && error.auditDetails) {
    return JSON.stringify({
      message: error.message,
      ...error.auditDetails,
      model: model ?? error.auditDetails.model,
    }).slice(0, 1_000);
  }
  return fallback.slice(0, 1_000);
}
