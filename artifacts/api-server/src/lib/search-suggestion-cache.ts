const MAX_SUGGESTIONS = 256;
const SUGGESTION_TTL_MS = 30 * 60 * 1000;

type SearchSuggestion = { html: string; expiresAt: number };
const suggestions = new Map<number, SearchSuggestion>();

function removeExpired(now: number): void {
  for (const [comparisonId, suggestion] of suggestions) {
    if (suggestion.expiresAt <= now) suggestions.delete(comparisonId);
  }
}

export function storeSearchSuggestion(comparisonId: number, html: string | undefined): void {
  if (!html || html.length > 100_000) return;
  const now = Date.now();
  removeExpired(now);
  if (suggestions.size >= MAX_SUGGESTIONS && !suggestions.has(comparisonId)) {
    const oldestId = suggestions.keys().next().value;
    if (oldestId !== undefined) suggestions.delete(oldestId);
  }
  suggestions.set(comparisonId, {
    html,
    expiresAt: now + SUGGESTION_TTL_MS,
  });
}

export function getSearchSuggestion(comparisonId: number): string | undefined {
  const value = suggestions.get(comparisonId);
  if (!value) return undefined;
  if (value.expiresAt <= Date.now()) {
    suggestions.delete(comparisonId);
    return undefined;
  }
  return value.html;
}
