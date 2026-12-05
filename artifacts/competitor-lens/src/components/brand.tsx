import { RefreshCw } from "lucide-react";

export function LensMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="14" cy="14" r="9.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="14" cy="14" r="4.5" fill="currentColor" opacity=".35" />
      <path d="M21 21l7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 ${light ? "text-[hsl(176_55%_70%)]" : "text-primary"}`}>
      <LensMark />
      <span className={`text-[15px] font-semibold tracking-tight ${light ? "text-[hsl(180_25%_94%)]" : "text-foreground"}`}>
        Competitor Lens
      </span>
    </div>
  );
}

export function QueryError({ title, detail, onRetry, retrying }: { title: string; detail: string; onRetry: () => void; retrying?: boolean }) {
  return (
    <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-5" data-testid="status-query-error" role="alert">
      <p className="text-sm font-semibold text-destructive">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{detail}</p>
      <button
        onClick={onRetry}
        disabled={retrying}
        data-testid="button-retry"
        className="group mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-medium transition hover:border-primary/40 hover:text-primary active:scale-[.98] disabled:opacity-60"
      >
        <RefreshCw className={`h-3.5 w-3.5 transition-transform group-hover:rotate-90 ${retrying ? "animate-spin" : ""}`} />
        {retrying ? "Retrying" : "Try again"}
      </button>
    </div>
  );
}
