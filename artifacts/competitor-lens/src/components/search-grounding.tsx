import { ArrowUpRight, Search } from "lucide-react";
import type { SearchGrounding } from "@workspace/api-client-react";

export function SearchGroundingPanel({ grounding }: { grounding: SearchGrounding }) {
  return <section
    className="rounded-xl border border-[#7A8F8C] bg-card p-5"
    aria-label="Competitor search sources"
    data-testid="panel-search-grounding"
  >
    <div className="flex items-center gap-2">
      <Search className="h-4 w-4 text-primary" aria-hidden="true" />
      <h3 className="text-sm font-semibold">Competitor search sources</h3>
    </div>
    {grounding.sources.length > 0
      ? <ul className="mt-3 flex flex-wrap gap-2">{grounding.sources.map((source) => <li key={source.url}>
          <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex min-h-6 items-center gap-1 rounded-full bg-[#D9EEEC] px-3 py-1 text-xs font-semibold text-[#0B7570] hover:underline">
            {source.title}<ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </li>)}</ul>
      : <p className="mt-2 text-xs text-muted-foreground">No source links were returned.</p>}
    {grounding.searchQueries.length > 0 && <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Search queries: {grounding.searchQueries.join(" · ")}</p>}
    {grounding.searchSuggestionHtml && <div className="mt-4">
      <h4 className="mb-2 text-xs font-semibold">Google Search Suggestions</h4>
      <iframe
        title="Google Search Suggestions"
        sandbox=""
        referrerPolicy="no-referrer"
        loading="lazy"
        srcDoc={grounding.searchSuggestionHtml}
        className="h-36 w-full rounded-lg border border-[#7A8F8C] bg-white"
      />
    </div>}
  </section>;
}
