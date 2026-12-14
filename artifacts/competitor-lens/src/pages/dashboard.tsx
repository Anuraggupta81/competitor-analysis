import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowUpRight, Check, ChevronDown, CircleAlert, Clock3, Download, FileText, Globe2,
  LayoutDashboard, LoaderCircle, LogOut, Plus, Search, ShieldCheck, Sparkles,
  Table2, Target, X,
} from "lucide-react";
import {
  getGetComparisonSettingsQueryKey, getGetCurrentUserQueryKey, getGetMyComparisonQueryKey,
  getListMyComparisonsQueryKey, useCreateComparison, useGetComparisonSettings,
  useGetCurrentUser, useGetMyComparison, useListMyComparisons, useLogout,
  type ComparisonDetail, type ComparisonListItem,
} from "@workspace/api-client-react";
import { Wordmark } from "@/components/brand";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CompetitorCountPicker } from "@/components/competitor-count-picker";
import { SearchGroundingPanel } from "@/components/search-grounding";
import { useToast } from "@/hooks/use-toast";
import { usePageMeta } from "@/lib/page-meta";
import { LegalDocumentLinks } from "@/components/legal-documents";

const EXAMPLES = ["notion.so", "hubspot.com", "mailchimp.com", "figma.com"];
const STEPS = ["Finding competitors", "Reading websites", "Comparing products", "Building SWOT", "Done"];

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "?";
}
function when(date: string) {
  const value = new Date(date);
  return Number.isNaN(value.getTime()) ? "Time unavailable" : formatDistanceToNow(value, { addSuffix: true });
}
function shortName(input: string) {
  try { return new URL(input.startsWith("http") ? input : `https://${input}`).hostname.replace(/^www\./, ""); } catch { return input.slice(0, 34); }
}
function sourcePageLabel(input: string) {
  try {
    const url = new URL(input);
    const path = url.pathname.replace(/\/+$/, "");
    return `${url.hostname.replace(/^www\./, "")}${path}`;
  } catch {
    return input;
  }
}
function statusTone(status: string) {
  return status === "done" ? "done" : status === "failed" ? "failed" : "running";
}
function providerLabel(provider?: string | null) {
  if (provider === "openai") return "Live · OpenAI";
  if (provider === "gemini") return "Gemini analysis";
  if (provider === "firecrawl") return "Live · Firecrawl";
  return "Demo · Mock";
}

export default function DashboardPage() {
  usePageMeta("Dashboard — Competitor Lens", "Evidence-conscious software market comparisons.");
  const [location, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });
  const settings = useGetComparisonSettings({ query: { queryKey: getGetComparisonSettingsQueryKey() } });
  const list = useListMyComparisons({
    query: {
      queryKey: getListMyComparisonsQueryKey(),
      refetchInterval: (query) => query.state.data?.items.some((item) => item.status === "running") ? 2000 : false,
    },
  });
  const user = session.data?.user;
  const items = list.data?.items ?? [];
  const searchParams = new URLSearchParams(location.split("?")[1] ?? "");
  const queryId = Number(searchParams.get("comparison"));
  const isNewAnalysis = searchParams.get("new") === "1";
  const selectedId = isNewAnalysis ? undefined : Number.isFinite(queryId) && queryId > 0 ? queryId : items[0]?.id;
  const detailQuery = useGetMyComparison(selectedId ?? 0, {
    query: {
      enabled: !!selectedId,
      queryKey: getGetMyComparisonQueryKey(selectedId ?? 0),
      refetchInterval: (query) => query.state.data?.status === "running" ? 2000 : false,
    },
  });
  const create = useCreateComparison({
    request: { credentials: "include", headers: { "X-Requested-With": "fetch" } },
  });
  const logout = useLogout({
    request: { credentials: "include", headers: { "X-Requested-With": "fetch" } },
    mutation: { onSuccess: () => { qc.clear(); setLocation("/login", { replace: true }); } },
  });
  const [inputType, setInputType] = useState<"url" | "text">("url");
  const [inputValue, setInputValue] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [selectedCompetitorCount, setSelectedCompetitorCount] = useState<number | undefined>(undefined);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busyRetry, setBusyRetry] = useState(false);
  const detail = detailQuery.data;
  const statusNotices = useRef(new Set<string>());
  const selected = items.find((item) => item.id === selectedId);
  const maxCompetitors = settings.data?.maxCompetitors ?? 1;
  const defaultCompetitors = settings.data?.defaultCompetitors ?? 1;
  const competitorCount = Math.max(1, Math.min(maxCompetitors, selectedCompetitorCount ?? defaultCompetitors));
  const remaining = settings.data?.remainingToday ?? 0;
  const isTextValid = inputType !== "text" || (inputValue.trim().length >= 20 && inputValue.trim().length <= 5000);
  const limitReached = user?.role !== "admin" && remaining <= 0;
  const canSubmit = inputValue.trim().length > 0 && isTextValid && !limitReached && !create.isPending;

  useEffect(() => {
    if (!detail || (detail.status !== "done" && detail.status !== "failed")) return;
    const noticeKey = `${detail.id}:${detail.status}`;
    if (statusNotices.current.has(noticeKey)) return;
    statusNotices.current.add(noticeKey);
    toast(detail.status === "done"
      ? { title: "Analysis complete", description: "Your comparison results are ready." }
      : { title: "Analysis failed", description: detail.error || "The comparison could not be completed." });
  }, [detail, toast]);

  const submit = (event?: FormEvent, value = inputValue, type = inputType, count = competitorCount) => {
    event?.preventDefault();
    const clean = value.trim();
    if (!clean || (type === "text" && (clean.length < 20 || clean.length > 5000))) {
      const message = type === "text" ? "Text must contain 20–5,000 characters." : "Enter a website to compare.";
      setInputError(message);
      toast({ title: "Check your research input", description: message });
      return;
    }
    if (user?.role !== "admin" && remaining <= 0) {
      toast({ title: "Daily limit reached", description: "Your available comparisons reset with the daily allowance." });
      return;
    }
    create.mutate({ data: { inputType: type, inputValue: clean, competitorCount: count } }, {
      onSuccess: (accepted) => {
        void qc.invalidateQueries({ queryKey: getListMyComparisonsQueryKey() });
        void qc.invalidateQueries({ queryKey: getGetComparisonSettingsQueryKey() });
        setLocation(`/?comparison=${accepted.id}`);
        setInputValue("");
        setBusyRetry(false);
        toast({ title: "Analysis started", description: "We’re gathering evidence for your comparison." });
      },
      onError: (error) => {
        setBusyRetry(false);
        const apiError = error as { status?: number; data?: { error?: string } };
        if (apiError.status === 400) setInputError(apiError.data?.error || "Check the input and try again.");
        toast(apiError.status === 429
          ? { title: "Daily limit reached", description: apiError.data?.error || "You have reached your comparison limit for the past 24 hours." }
          : { title: "Analysis could not start", description: apiError.data?.error || (error instanceof Error ? error.message : "Please check your input and try again.") });
      },
    });
  };
  const selectItem = (item: ComparisonListItem) => setLocation(`/?comparison=${item.id}`);
  const retry = () => {
    if (!selected || selected.status !== "failed") return;
    setInputType(selected.inputType);
    setInputValue(selected.inputValue);
    setBusyRetry(true);
    submit(undefined, selected.inputValue, selected.inputType, selected.competitorCountUsed ?? competitorCount);
  };

  if (session.isLoading || settings.isLoading) return <WorkspaceSkeleton />;
  if (session.isError || settings.isError || !user) return (
    <main className="grid min-h-[100dvh] place-items-center p-6" data-testid="state-dashboard-error">
      <div className="max-w-md rounded-2xl border border-border bg-card p-7 text-center">
        <CircleAlert className="mx-auto h-8 w-8 text-amber-700" />
        <h1 className="mt-4 font-display text-3xl">Workspace unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">We could not load your workspace settings. Try again shortly.</p>
        <button onClick={() => { void session.refetch(); void settings.refetch(); }} data-testid="button-retry-dashboard" className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Retry</button>
      </div>
    </main>
  );

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#1B5552] bg-[#103F3E] px-4 text-white shadow-sm md:px-7">
        <div className="flex items-center gap-7">
          <Wordmark light />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Workspace navigation">
            <Link href="/" data-testid="link-dashboard" className="inline-flex items-center gap-2 rounded-lg bg-[#D9EEEC] px-3 py-2 text-sm font-semibold text-[#0B7570] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC266]"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
            {user.role === "admin" && <Link href="/admin" data-testid="link-admin" className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC266]"><ShieldCheck className="h-4 w-4" />Admin</Link>}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-white/20 bg-[#0D3433] px-3 py-1.5 text-[11px] font-semibold text-[#FFC266] sm:inline-flex" data-testid="badge-provider"><span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${settings.data?.provider === "openai" || settings.data?.provider === "gemini" || settings.data?.provider === "firecrawl" ? "bg-[#3F6B1C]" : "bg-[#FFC266]"}`} />{providerLabel(settings.data?.provider)}</span>
          <div className="relative">
            <button onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} data-testid="button-account-menu" className="flex items-center gap-2 rounded-full p-1 pr-2 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC266]">
              <Avatar className="h-8 w-8 ring-2 ring-[#D9EEEC]"><AvatarImage src={user.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" /><AvatarFallback className="bg-[#0B7570] text-[10px] font-bold text-white">{initials(user.name)}</AvatarFallback></Avatar>
              <span className="hidden text-left sm:block"><span className="block max-w-32 truncate text-xs font-semibold">{user.name}</span><span className="block max-w-32 truncate text-[10px] text-white/75">{user.email}</span></span>
              <ChevronDown className="h-3.5 w-3.5 text-white/80" />
            </button>
            {menuOpen && <div className="absolute right-0 top-12 z-40 w-52 rounded-xl border border-border bg-card p-2 shadow-xl" data-testid="menu-account">
              <div className="border-b border-border px-3 py-2"><p className="truncate text-xs font-semibold">{user.name}</p><p className="truncate font-mono text-[10px] text-muted-foreground">{user.email}</p></div>
              <LegalDocumentLinks className="px-3 py-2" />
              <button onClick={() => logout.mutate()} disabled={logout.isPending} data-testid="button-signout" className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"><LogOut className="h-4 w-4" />{logout.isPending ? "Signing out…" : "Sign out"}</button>
            </div>}
          </div>
        </div>
      </header>

      <div className="mx-auto grid min-h-[calc(100dvh-68px)] max-w-[1600px] md:grid-cols-[258px_minmax(0,1fr)]">
        <aside className="border-b border-border bg-[hsl(183_24%_94%)] px-4 py-5 md:min-h-[calc(100dvh-68px)] md:border-b-0 md:border-r md:px-4 md:py-7">
          <button onClick={() => { setLocation("/?new=1"); setInputValue(""); }} data-testid="button-new-analysis" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-bold text-primary-foreground shadow-sm transition hover:brightness-105"><Plus className="h-4 w-4" />New analysis</button>
          <nav className="mt-3 flex gap-2 md:hidden" aria-label="Workspace navigation">
            <Link href="/" data-testid="link-dashboard-mobile" className="flex-1 rounded-lg bg-card px-3 py-2 text-center text-xs font-semibold text-primary">Dashboard</Link>
            {user.role === "admin" && <Link href="/admin" data-testid="link-admin-mobile" className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-center text-xs font-semibold text-muted-foreground">Admin</Link>}
          </nav>
          <div className="mt-8 flex items-center justify-between px-1"><p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em] text-muted-foreground">Recent (last 5)</p><span className="font-mono text-[10px] text-muted-foreground">{items.length}/5</span></div>
          <div className="mt-3 space-y-1" data-testid="list-comparisons">
            {list.isLoading ? <div className="space-y-2" data-testid="state-comparisons-loading">{[1, 2, 3].map((n) => <div key={n} className="h-[58px] rounded-lg bg-muted shimmer" />)}</div> :
             list.isError ? <div className="rounded-lg border border-destructive/20 bg-card p-3 text-xs text-muted-foreground" data-testid="state-comparisons-error"><p>History unavailable.</p><button onClick={() => list.refetch()} className="mt-2 font-semibold text-primary" data-testid="button-retry-history">Retry</button></div> :
              items.length === 0 ? <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs leading-5 text-muted-foreground" data-testid="state-comparisons-empty">No comparisons yet</p> :
              items.slice(0, 5).map((item) => <button key={item.id} onClick={() => selectItem(item)} data-testid={`button-comparison-${item.id}`} aria-current={selectedId === item.id ? "page" : undefined} className={`group flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7570] ${selectedId === item.id ? "bg-card shadow-sm ring-1 ring-primary/15" : "hover:bg-card/70"}`}>
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.status === "done" ? "bg-[#3F6B1C]" : item.status === "failed" ? "bg-[#A13A24]" : "bg-[#0B7570]"}`} />
                 <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-foreground">{shortName(item.inputValue)}</span><span className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1"><span className={`min-h-6 rounded-full px-2 py-1 text-[9px] font-semibold capitalize ${item.status === "done" ? "bg-[#E3F0D6] text-[#3F6B1C]" : item.status === "failed" ? "bg-[#F8DDD6] text-[#A13A24]" : "bg-[#D9EEEC] text-[#0B7570]"}`}>{item.status}</span><span className="font-mono text-[9px] text-muted-foreground">{item.competitorCountUsed ?? "—"} competitors</span><span className="font-mono text-[9px] text-muted-foreground">{when(item.createdAt)}</span></span></span>
             </button>)}
          </div>
          <div className="mt-8 hidden rounded-xl border border-border/80 bg-background/70 p-3.5 md:block">
             <div className="flex items-center justify-between"><span className="text-[11px] font-semibold">Daily research</span><span className="font-mono text-[10px] text-muted-foreground" data-testid="text-daily-usage">{settings.data?.usedToday ?? 0} of {settings.data?.dailyLimit ?? 0} analyses used today</span></div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${settings.data?.dailyLimit ? Math.min(100, ((settings.data.usedToday ?? 0) / settings.data.dailyLimit) * 100) : 0}%` }} /></div>
             <p className="mt-2 text-[10px] leading-4 text-muted-foreground" data-testid="text-remaining">{user.role === "admin" ? "Administrator accounts are exempt from the daily limit." : `${remaining} comparison${remaining === 1 ? "" : "s"} remaining today`}</p>
          </div>
        </aside>

        <main className="min-w-0 px-4 py-7 sm:px-7 lg:px-10 lg:py-9">
          <div className="mx-auto max-w-[1120px]">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">Market intelligence / Workspace</p><h1 className="font-display mt-2 text-4xl leading-none sm:text-[46px]" data-testid="text-dashboard-title">See the field clearly.</h1><p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">A grounded comparison of the products shaping your category.</p></div>
              <div className="flex items-center gap-2 rounded-lg border border-[#8A5A0E]/25 bg-[#FBEBD0] px-3 py-2 text-xs text-[#8A5A0E]"><Sparkles className="h-4 w-4" /><span>We’ll find up to <strong data-testid="text-competitor-count">{maxCompetitors}</strong> similar tools…</span></div>
            </div>

            <section className="mt-7 overflow-hidden rounded-2xl border border-card-border bg-card shadow-[0_12px_40px_-28px_hsl(185_50%_20%/.35)]" aria-label="Create analysis">
              <div className="grid lg:grid-cols-[minmax(0,1fr)_260px]">
                <form className="p-5 sm:p-7" onSubmit={(event) => submit(event)} data-testid="form-analysis">
                  <div className="flex items-center justify-between gap-4"><div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">Start with a source</p><h2 className="mt-1 text-lg font-semibold">What should we compare?</h2></div><span className="hidden rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-muted-foreground sm:inline-flex">Evidence-led research</span></div>
                  <div className="mt-5 inline-flex rounded-lg bg-secondary p-1" role="tablist" aria-label="Input type">
                    <button type="button" role="tab" aria-selected={inputType === "url"} onClick={() => setInputType("url")} data-testid="tab-input-url" className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${inputType === "url" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}><Globe2 className="h-3.5 w-3.5" />Website URL</button>
                    <button type="button" role="tab" aria-selected={inputType === "text"} onClick={() => setInputType("text")} data-testid="tab-input-text" className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${inputType === "text" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}><FileText className="h-3.5 w-3.5" />Paste context</button>
                  </div>
                  {inputType === "url" ? <div className="mt-4">
                    <label htmlFor="analysis-url" className="mb-2 block text-xs font-semibold">Product website URL</label>
                    <div className="flex h-12 items-center gap-3 rounded-lg border border-input bg-background px-3.5 transition focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10"><Search className="h-4 w-4 shrink-0 text-muted-foreground" /><input id="analysis-url" aria-invalid={Boolean(inputError)} aria-describedby={inputError ? "analysis-input-error" : undefined} value={inputValue} onChange={(event) => { setInputValue(event.target.value); setInputError(null); }} type="url" placeholder="https://yourproduct.com" data-testid="input-analysis-url" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" /></div>
                  </div> :
                    <div className="mt-4">
                      <label htmlFor="analysis-description" className="mb-2 block text-xs font-semibold">Product description</label>
                      <textarea id="analysis-description" aria-invalid={Boolean(inputError)} aria-describedby={inputError ? "analysis-input-error text-input-counter" : "text-input-counter"} value={inputValue} onChange={(event) => { setInputValue(event.target.value); setInputError(null); }} maxLength={5000} placeholder="Describe the product, audience, and market context you want us to examine…" data-testid="input-analysis-text" className="min-h-32 w-full resize-y rounded-lg border border-input bg-background p-3.5 text-sm leading-6 outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/10" />
                      <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span className={inputValue.length > 0 && inputValue.trim().length < 20 ? "text-[#8A5A0E]" : ""}>{inputValue.length > 0 && inputValue.trim().length < 20 ? "At least 20 characters" : "20–5,000 characters"}</span><span id="text-input-counter" className="font-mono" data-testid="text-input-counter">{inputValue.length} / 5,000</span></div>
                    </div>}
                  {inputError && <p id="analysis-input-error" role="alert" className="mt-2 text-xs font-medium text-[#B8432A]">{inputError}</p>}
                  {inputType === "url" && <div className="mt-3 flex flex-wrap items-center gap-2"><span className="mr-1 text-[10px] text-muted-foreground">Try</span>{EXAMPLES.map((example) => <button type="button" key={example} onClick={() => { setInputValue(`https://${example}`); setInputError(null); }} data-testid={`button-example-${example.split(".")[0]}`} className="min-h-6 rounded-full border border-border bg-background px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition hover:border-primary/30 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7570]">{example}</button>)}</div>}
                  <div className="mt-5">
                    <CompetitorCountPicker
                      count={competitorCount}
                      maximum={maxCompetitors}
                      disabled={create.isPending}
                      onChange={setSelectedCompetitorCount}
                    />
                  </div>
                  <div className="mt-5 flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-[11px] text-muted-foreground">Analysis uses your available daily allowance. No unsupported claims are invented.</p><button type="submit" disabled={!canSubmit} data-testid="button-analyze" className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45">{create.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Target className="h-4 w-4" />}{create.isPending ? "Starting analysis…" : "Analyze market"}</button></div>
                   {limitReached && <p className="mt-3 text-right text-xs font-medium text-amber-800" data-testid="status-daily-limit">Daily comparison limit reached.</p>}
                </form>
                <aside className="border-t border-border bg-[hsl(181_28%_95%)] p-5 lg:border-l lg:border-t-0 lg:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[.15em] text-muted-foreground">Workspace settings</p>
                  <div className="mt-5 space-y-4">
                     <div className="flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Maximum competitors</span><span className="font-mono text-sm font-semibold" data-testid="value-competitor-count">{maxCompetitors}</span></div>
                    <div className="h-px bg-border" />
                    <div className="flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Available today</span><span className="font-mono text-sm font-semibold text-primary" data-testid="value-daily-remaining">{user.role === "admin" ? "Unlimited" : remaining}</span></div>
                    <div className="h-px bg-border" />
                    <div><span className="text-xs text-muted-foreground">AI service attribution</span><p className="mt-1 truncate font-mono text-[10px] text-foreground" data-testid="value-ai-email">{settings.data?.aiServiceEmail}</p></div>
                    <div className="rounded-lg border border-amber-500/20 bg-amber-50/70 p-3 text-[10px] leading-5 text-amber-950"><strong className="font-semibold">Research note</strong><br />Comparisons summarize publicly available product information, not private customer data.</div>
                  </div>
                </aside>
              </div>
            </section>

            {!selectedId ? <section className="mt-8 rounded-2xl border border-dashed border-border bg-card/60 px-6 py-12 text-center" data-testid="state-analysis-empty">
              <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary"><Search className="h-5 w-5" /></div>
              <h2 className="font-display mt-4 text-3xl">{items.length === 0 ? "No comparisons yet" : "Your next market view starts here."}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Enter a product URL or describe the category. Your research history and evidence-led comparison will be collected in this workspace.</p>
            </section> :
              <section className="mt-8" aria-label="Selected comparison">
                {detailQuery.isLoading ? <DetailSkeleton /> : detailQuery.isError ? <div className="rounded-xl border border-destructive/20 bg-card p-6" data-testid="state-detail-error"><p className="font-semibold">This comparison could not load.</p><p className="mt-1 text-sm text-muted-foreground">Your history is still safe. Retry loading the comparison.</p><button onClick={() => detailQuery.refetch()} data-testid="button-retry-detail" className="mt-4 rounded-lg border border-border px-3 py-2 text-xs font-semibold">Retry</button></div> :
                   detail && <ComparisonResult key={detail.id} item={selected} detail={detail} retry={retry} retrying={create.isPending || busyRetry} />}
              </section>}
          </div>
        </main>
      </div>
    </div>
  );
}

function ComparisonResult({ item, detail, retry, retrying }: { item?: ComparisonListItem; detail: ComparisonDetail; retry: () => void; retrying: boolean }) {
  const { toast } = useToast();
  const isRunning = detail.status === "running";
  const competitors = detail.competitors?.competitors ?? [];
  const products = detail.comparison?.products ?? [];
  const subjectName = detail.competitors?.subject?.name ?? shortName(detail.inputValue);
  const freeCount = products.filter((product) => product.hasFreePlan).length;
  const evidenceGaps = products.filter((product) =>
    product.evidenceStatus === "incomplete" || product.evidenceStatus === "unverified");
  const columns = detail.comparison?.featureMatrix?.productNames ?? [];
  const [activeTab, setActiveTab] = useState<"summary" | "comparison" | "features" | "swot">("summary");
  const [downloading, setDownloading] = useState<"pdf" | "csv" | null>(null);
  const count = detail.competitorCountUsed ?? competitors.length;
  const activeStep = Math.max(1, Math.min(5, detail.progressStep || 1));
  const statusSentences = [
    `Finding ${count} similar tools.`,
    "Reading public homepages and pricing pages.",
    "Comparing prices, features, position, tone and offers.",
    "Building the SWOT analysis.",
    "Saving the completed results.",
  ];
  const orderedProducts = detail.competitors?.subject
    ? [...products].sort((a, b) => Number(b.product.officialUrl === detail.competitors?.subject?.officialUrl) - Number(a.product.officialUrl === detail.competitors?.subject?.officialUrl))
    : products;
  const downloadReport = async (format: "pdf" | "csv") => {
    setDownloading(format);
    try {
      const response = await fetch(`/api/comparisons/${detail.id}/report.${format}`, { credentials: "include" });
      if (!response.ok) {
        let message = "The report could not be downloaded.";
        try {
          const body = await response.json() as { error?: string };
          message = body.error || message;
        } catch {
          // Use the generic download error if the server response is not JSON.
        }
        throw new Error(message);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `competitor-lens-comparison-${detail.id}.${format}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      toast({
        title: "Report download failed",
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setDownloading(null);
    }
  };
  return (
    <div className="space-y-5" data-testid="panel-comparison-result">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-primary">Comparison / #{detail.id}</p><h2 className="font-display mt-1 text-3xl sm:text-4xl" data-testid="text-result-title">{subjectName}<span className="text-primary">, in context.</span></h2><p className="mt-2 text-xs text-muted-foreground">Analysed {when(detail.processedAt ?? item?.createdAt ?? detail.createdAt)} · {count} competitors · {providerLabel(detail.aiProvider)}</p></div>
        <div className="flex gap-2">
          <button onClick={() => void downloadReport("pdf")} disabled={detail.status !== "done" || downloading !== null} data-testid="button-export-pdf" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"><Download className="h-3.5 w-3.5" />{downloading === "pdf" ? "Preparing PDF…" : "Export PDF"}</button>
          <button onClick={() => void downloadReport("csv")} disabled={detail.status !== "done" || downloading !== null} data-testid="button-export-csv" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50"><Download className="h-3.5 w-3.5" />{downloading === "csv" ? "Preparing CSV…" : "Export CSV"}</button>
        </div>
      </div>
      {isRunning && <div className="rounded-xl border border-[#8A5A0E]/25 bg-[#FBEBD0] p-5" data-testid="state-comparison-running">
        <div className="flex items-start justify-between gap-4"><div className="min-w-0"><p className="truncate text-sm font-semibold">Analysing {detail.inputType === "url" ? shortName(detail.inputValue) : detail.inputValue.slice(0, 72)}</p><p role="status" aria-live="polite" aria-atomic="true" className="mt-1 text-xs text-muted-foreground">Step {activeStep} of {STEPS.length}: {statusSentences[activeStep - 1]}</p></div><span className="flex min-h-6 shrink-0 items-center gap-2 rounded-full bg-[#FBEBD0] px-2.5 py-1 text-[10px] font-semibold text-[#8A5A0E]"><span aria-hidden="true" className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#8A5A0E]" />Running</span></div>
         <div className="mt-5 grid grid-cols-5 gap-2" aria-label="Analysis progress">{STEPS.map((step, index) => { const complete = index + 1 < activeStep; const active = index + 1 === activeStep; return <div key={step} className="min-w-0" data-testid={`step-progress-${index + 1}`} aria-current={active ? "step" : undefined}><div className={`flex h-7 w-7 items-center justify-center rounded-full ${complete ? "bg-[#0B7570] text-white" : active ? "bg-[#FBEBD0] text-[#1B2B2E]" : "bg-border text-muted-foreground"}`}>{complete ? <Check className="h-4 w-4" /> : <span className="font-mono text-[10px]">{index + 1}</span>}</div><div className={`mt-2 h-1.5 rounded-full ${complete ? "bg-[#0B7570]" : active ? "bg-[#FFC266]" : "bg-border"}`} /><p className={`mt-2 hidden text-[9px] leading-4 sm:block ${active ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{step}</p></div>; })}</div>
        {competitors.length > 0 && <div className="mt-5" data-testid="list-competitors-running"><p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[.15em] text-primary">Competitors found ({count})</p><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{competitors.map((competitor) => <CompetitorCard key={competitor.name} product={competitor} compact />)}</div></div>}
      </div>}
      {detail.competitors?.grounding && <SearchGroundingPanel grounding={detail.competitors.grounding} />}
      {detail.status === "failed" && <div className="flex flex-col justify-between gap-4 rounded-xl border border-destructive/20 bg-destructive/5 p-5 sm:flex-row sm:items-center" data-testid="state-comparison-failed"><div><p className="flex items-center gap-2 text-sm font-semibold text-destructive"><CircleAlert className="h-4 w-4" />Analysis stopped before completion</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{detail.error || "The source could not be processed. You can retry the original input."}</p></div><button onClick={retry} disabled={retrying} data-testid="button-retry-analysis" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-destructive/25 bg-card px-3.5 py-2.5 text-xs font-semibold text-destructive disabled:opacity-50">{retrying && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}Retry original input</button></div>}
      {detail.status === "done" && <>
        {evidenceGaps.length > 0 && <div role="status" className="rounded-lg border border-[#8A5A0E]/25 bg-[#FBEBD0] px-4 py-3 text-xs leading-5 text-[#1B2B2E]" data-testid="notice-evidence-limitations">
          <strong>Limited data for {evidenceGaps.map((product) => product.product.name).join(", ")}.</strong>{" "}
          Some vendor pages could not be read or contained too little text. Their comparison details are marked below; verify them directly before relying on them.
        </div>}
        <nav className="flex flex-wrap gap-1 border-b border-border" aria-label="Comparison result sections">
          {([["summary", "Summary"], ["comparison", "Comparison"], ["features", "Feature matrix"], ["swot", "SWOT"]] as const).map(([key, label]) => <button key={key} onClick={() => setActiveTab(key)} aria-current={activeTab === key ? "page" : undefined} data-testid={`tab-result-${key}`} className={`border-b-2 px-4 py-3 text-xs font-semibold transition ${activeTab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{label}</button>)}
        </nav>
        {activeTab === "summary" && <div className="space-y-5" data-testid="panel-result-summary">
          {(detail.summary || detail.comparison?.executiveSummary) && <section className="rounded-xl border border-primary/15 bg-accent/45 p-5 sm:p-6" data-testid="panel-executive-summary"><div className="flex items-center gap-2 text-primary"><Sparkles className="h-4 w-4" /><p className="font-mono text-[10px] font-semibold uppercase tracking-[.16em]">Executive summary</p></div>
            {detail.comparison?.executiveSummaryClaims?.length
              ? <ul className="mt-3 max-w-4xl space-y-4 text-sm leading-7" data-testid="list-summary-claims">{detail.comparison.executiveSummaryClaims.map((claim, index) => <li key={`${claim.text}-${index}`} data-testid={`summary-claim-${index}`}>
                  <p>{claim.text}</p>
                  {claim.sources.map((source) => {
                    const vendor = detail.comparison?.products.find((product) => product.product.officialUrl === source.productUrl)?.product.name ?? shortName(source.productUrl);
                    return <div key={source.productUrl} className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[11px] leading-5">
                      <span className="font-semibold text-foreground">{vendor}</span>
                      <ul className="flex flex-wrap gap-x-3 gap-y-1">{source.sourceUrls.map((url, sourceIndex) => <li key={`${url}-${sourceIndex}`}>
                        <a href={url} target="_blank" rel="noreferrer" aria-label={`Open ${vendor} source for summary claim: ${claim.text} — ${sourcePageLabel(url)}`} data-testid={`link-summary-source-${index}-${sourceIndex}`} className="inline-flex items-center gap-1 text-primary hover:underline">{sourcePageLabel(url)}<ArrowUpRight className="h-3 w-3 shrink-0" /></a>
                      </li>)}</ul>
                    </div>;
                  })}
                </li>)}</ul>
              : <p className="mt-3 max-w-4xl whitespace-pre-wrap text-sm leading-7" data-testid="text-result-summary">{detail.summary || detail.comparison?.executiveSummary}</p>}
          </section>}
          <div className="grid gap-3 sm:grid-cols-3">
            <Metric label="Competitors" value={String(count)} note="similar tools reviewed" accent="teal" />
            <Metric label="Typical price range" value={detail.comparison?.typicalPriceRange || "Not available"} note="across the market" accent="amber" />
            <Metric label="Free plans" value={String(freeCount)} note={`of ${products.length} reviewed products`} accent="teal" />
          </div>
          <section className="rounded-xl border border-card-border bg-card p-5 sm:p-6" data-testid="section-competitors"><div className="flex items-end justify-between gap-4"><div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">The field</p><h3 className="mt-1 text-lg font-semibold">Products reviewed</h3></div><span className="font-mono text-[10px] text-muted-foreground" data-testid="text-result-competitor-count">{competitors.length} competitors · {competitors.length + 1} products</span></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><CompetitorCard product={detail.competitors?.subject} subject />{competitors.map((product) => <CompetitorCard key={product.name} product={product} />)}</div></section>
        </div>}
        {activeTab === "comparison" && detail.comparison && <ComparisonTable products={orderedProducts} subjectUrl={detail.competitors?.subject?.officialUrl} />}
        {activeTab === "features" && detail.comparison?.featureMatrix && <section className="overflow-hidden rounded-xl border border-card-border bg-card" data-testid="section-feature-matrix"><div className="flex items-center gap-2 border-b border-border px-5 py-4"><Table2 className="h-4 w-4 text-primary" /><div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">Capability scan</p><h3 className="text-base font-semibold">Feature matrix</h3></div></div><div className="overflow-x-auto"><table className="w-full min-w-[540px] text-left text-xs" data-testid="table-feature-matrix"><thead className="bg-secondary/60"><tr><th className="px-4 py-3 text-[10px] uppercase tracking-wider text-muted-foreground">Feature</th>{columns.map((name) => <th key={name} className="px-4 py-3 text-[10px] font-semibold text-foreground">{name}</th>)}</tr></thead><tbody className="divide-y divide-border">{detail.comparison.featureMatrix.features.map((feature) => <tr key={feature.name}><td className="px-4 py-3 font-medium">{feature.name}</td>{columns.map((name, index) => <td key={name} className="px-4 py-3 align-top">{feature.coverage[index] ? <><Check className="h-4 w-4 text-[hsl(148_54%_36%)]" aria-label="Available" /><ClaimLinks urls={feature.sourceUrls?.[index] ?? []} label={`supporting ${feature.name} for ${name}`} testId={`matrix-${feature.name}-${name}`} /></> : <X className="h-4 w-4 text-[hsl(8_64%_58%)]" aria-label="Not identified" />}</td>)}</tr>)}</tbody></table></div></section>}
        {activeTab === "swot" && <section className="space-y-5" data-testid="section-swot">
          {!detail.swot ? <div className="rounded-xl border border-dashed border-border bg-card/60 p-6" data-testid="state-swot-empty"><div className="flex items-center gap-2"><Target className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold">SWOT analysis</h3></div><p className="mt-2 text-sm leading-6 text-muted-foreground">No SWOT findings were saved for this comparison.</p></div> : <>
            <SwotBlockCard title="Overall comparison" block={detail.swot.overall} testId="swot-overall" />
            <div className="space-y-3">
              <div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">Competitor view</p><h3 className="mt-1 text-lg font-semibold">Each competitor relative to {subjectName}</h3></div>
              {detail.swot.competitors.map((competitor) => <article key={`${competitor.productName}-${competitor.officialUrl}`} className="rounded-xl border border-card-border bg-card p-5" data-testid={`swot-competitor-${competitor.productName.replace(/\W/g, "-").toLowerCase()}`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h4 className="text-sm font-semibold">{competitor.productName}</h4><a href={competitor.officialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[10px] text-primary hover:underline">{shortName(competitor.officialUrl)}<ArrowUpRight className="h-3 w-3" /></a></div>
                <SwotGrid block={competitor.relativeToSubject} />
              </article>)}
            </div>
          </>}
        </section>}
        <p className="flex items-center gap-2 px-1 text-[10px] text-muted-foreground" data-testid="text-evidence-attribution"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Generated with {providerLabel(detail.aiProvider)}{detail.processedAt ? ` · updated ${when(detail.processedAt)}` : ""}. Validate material decisions against primary sources.</p>
      </>}
    </div>
  );
}

type ComparisonProduct = NonNullable<ComparisonDetail["comparison"]>["products"][number];

function ComparisonTable({ products, subjectUrl }: { products: ComparisonProduct[]; subjectUrl?: string }) {
  return <section className="overflow-hidden rounded-xl border border-card-border bg-card" data-testid="section-comparison-table">
    <div className="border-b border-border px-5 py-4"><p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">Side by side</p><h3 className="mt-1 text-lg font-semibold">Market comparison</h3><p className="mt-1 text-[11px] text-muted-foreground">Source links appear beneath the findings they support.</p></div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1280px] text-left text-xs" data-testid="table-product-comparison">
        <thead className="bg-secondary/60"><tr>{["Product", "Pricing", "Key features", "Market position", "Tone", "Current offers", "Evidence pages"].map((heading) => <th key={heading} className="px-4 py-3 text-[10px] uppercase tracking-wider text-muted-foreground">{heading}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">
          {products.map((product) => {
            const nameSlug = product.product.name.replace(/\W/g, "-").toLowerCase();
            const isSubject = product.product.officialUrl === subjectUrl;
            const evidenceLabel = product.evidenceNote ??
              (product.evidenceStatus === "unverified" || product.evidenceStatus === "incomplete" ? "Limited data" : null);
            const freeOptionUrls = product.hasFreePlan
              ? product.freePlanSourceUrls ?? []
              : product.hasFreeTrial ? product.freeTrialSourceUrls ?? [] : [];
            const sourceUrls = product.sourceUrls ?? [];
            return <tr key={product.product.name} className={isSubject ? "bg-accent/45" : ""} data-testid={`row-product-${nameSlug}`}>
              <td className="px-4 py-3 font-semibold">
                {product.product.name}{isSubject && <span className="ml-2 rounded-full bg-primary/10 px-2 py-1 text-[9px] font-bold uppercase text-primary">Subject</span>}
                {evidenceLabel && <span className="mt-1 inline-flex min-h-6 items-center rounded-full bg-[#FBEBD0] px-2 py-1 text-[9px] font-semibold text-[#8A5A0E]" data-testid={`status-evidence-${nameSlug}`}>{evidenceLabel}</span>}
              </td>
              <td className="space-y-2 px-4 py-3 text-muted-foreground">
                {product.pricingTiers.length ? product.pricingTiers.map((tier, index) => <div key={`${tier.name}-${index}`}>
                  <p>{tier.name}: {tier.price}</p>
                  <ClaimLinks urls={tier.sourceUrls ?? []} label={`pricing for ${product.product.name}, ${tier.name}`} testId={`pricing-${nameSlug}-${index}`} />
                </div>) : <span>Not found</span>}
                <div className="pt-1 text-[10px]">
                  <p>{product.hasFreePlan ? "Free plan" : product.hasFreeTrial ? "Free trial" : "No free option identified"}</p>
                  <ClaimLinks urls={freeOptionUrls} label={`free option for ${product.product.name}`} testId={`free-option-${nameSlug}`} />
                </div>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                <ul className="space-y-2">{product.keyFeatures.map((feature, index) => {
                  const claim = normalizeClaim(feature);
                  return <li key={`${claim.text}-${index}`}><p>{claim.text}</p><ClaimLinks urls={claim.sourceUrls} label={`feature for ${product.product.name}: ${claim.text}`} testId={`feature-${nameSlug}-${index}`} /></li>;
                })}</ul>
              </td>
              <td className="px-4 py-3 text-muted-foreground"><ClaimWithLinks claim={product.marketPosition} label={`market position for ${product.product.name}`} testId={`position-${nameSlug}`} /></td>
              <td className="px-4 py-3 text-muted-foreground"><ClaimWithLinks claim={product.toneOfVoice} label={`tone for ${product.product.name}`} testId={`tone-${nameSlug}`} /></td>
              <td className="px-4 py-3 text-muted-foreground">
                {product.currentOffers.length ? <ul className="space-y-2">{product.currentOffers.map((offer, index) => {
                  const claim = normalizeClaim(offer);
                  return <li key={`${claim.text}-${index}`}><p>{claim.text}</p><ClaimLinks urls={claim.sourceUrls} label={`offer for ${product.product.name}: ${claim.text}`} testId={`offer-${nameSlug}-${index}`} /></li>;
                })}</ul> : "No current offer identified"}
              </td>
              <td className="px-4 py-3 text-muted-foreground"><ul className="space-y-1.5">{sourceUrls.length > 0 ? sourceUrls.map((url) => <li key={url}><a href={url} target="_blank" rel="noreferrer" aria-label={`Open evidence page ${sourcePageLabel(url)} for ${product.product.name}`} data-testid={`link-evidence-${nameSlug}`} className="inline-flex max-w-56 items-center gap-1 break-all text-primary hover:underline">{sourcePageLabel(url)}<ArrowUpRight className="h-3 w-3 shrink-0" /></a></li>) : <li className="text-[10px] text-muted-foreground">No evidence pages saved</li>}</ul></td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>
  </section>;
}

function normalizeClaim(value: string | { text: string; sourceUrls?: string[] }): { text: string; sourceUrls: string[] } {
  return typeof value === "string" ? { text: value, sourceUrls: [] } : { text: value.text, sourceUrls: value.sourceUrls ?? [] };
}

function ClaimWithLinks({ claim, label, testId }: { claim: string | { text: string; sourceUrls?: string[] }; label: string; testId: string }) {
  const normalized = normalizeClaim(claim);
  return <div><p>{normalized.text}</p><ClaimLinks urls={normalized.sourceUrls} label={label} testId={testId} /></div>;
}

function ClaimLinks({ urls, label, testId }: { urls: string[]; label: string; testId: string }) {
  if (!urls.length) return null;
  return <ul className="mt-1 space-y-0.5">
    {urls.map((url, index) => <li key={`${url}-${index}`}>
      <a href={url} target="_blank" rel="noreferrer" aria-label={`Open ${label} source ${sourcePageLabel(url)}`} data-testid={`link-claim-source-${testId.replace(/\W/g, "-").toLowerCase()}-${index}`} className="inline-flex max-w-56 items-center gap-1 break-all text-[10px] text-primary hover:underline">
        {sourcePageLabel(url)}<ArrowUpRight className="h-3 w-3 shrink-0" />
      </a>
    </li>)}
  </ul>;
}

function CompetitorCard({ product, subject = false, compact = false }: { product?: { name: string; officialUrl: string; oneLiner: string }; subject?: boolean; compact?: boolean }) {
  if (!product) return null;
  return <article className={`rounded-lg border p-4 ${subject ? "border-primary/25 bg-accent/35" : "border-border bg-background"} ${compact ? "p-3" : ""}`} data-testid={`card-competitor-${product.name.replace(/\W/g, "-").toLowerCase()}`}>
    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className={`truncate font-semibold ${compact ? "text-xs" : "text-sm"}`}>{product.name}</p><p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted-foreground">{product.oneLiner || "No positioning summary recorded."}</p></div>{subject && <span className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-primary">Subject</span>}</div>
    {!compact && <a href={product.officialUrl} target="_blank" rel="noreferrer" data-testid={`link-product-${product.name.replace(/\W/g, "-").toLowerCase()}`} className="mt-3 inline-flex items-center gap-1 font-mono text-[9px] text-primary hover:underline">{shortName(product.officialUrl)}<ArrowUpRight className="h-3 w-3" /></a>}
  </article>;
}
type SwotBlock = NonNullable<ComparisonDetail["swot"]>["overall"];
function SwotBlockCard({ title, block, testId }: { title: string; block: SwotBlock; testId: string }) {
  return <section className="rounded-xl border border-primary/15 bg-card p-5 sm:p-6" data-testid={testId}>
    <div className="mb-4 flex items-center gap-2"><Target className="h-4 w-4 text-primary" /><h3 className="text-sm font-semibold">{title}</h3></div>
    <SwotGrid block={block} />
  </section>;
}
function SwotGrid({ block }: { block: SwotBlock }) {
  const categories = [
    { key: "strengths", label: "Strengths", values: block.strengths, tone: "border-emerald-600/15 bg-emerald-50/50" },
    { key: "weaknesses", label: "Weaknesses", values: block.weaknesses, tone: "border-rose-600/15 bg-rose-50/40" },
    { key: "opportunities", label: "Opportunities", values: block.opportunities, tone: "border-sky-600/15 bg-sky-50/50" },
    { key: "threats", label: "Threats", values: block.threats, tone: "border-amber-600/15 bg-amber-50/50" },
  ];
  return <div className="grid gap-3 sm:grid-cols-2">{categories.map((category) => <section key={category.key} className={`rounded-lg border p-4 ${category.tone}`} data-testid={`swot-${category.key}`}>
    <h4 className="font-mono text-[10px] font-semibold uppercase tracking-[.14em]">{category.label}</h4>
    <ul className="mt-2 space-y-2 text-xs leading-5 text-foreground">{category.values.map((finding, index) => <li key={`${index}-${finding}`} className="flex gap-2"><span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-current opacity-60" />{finding}</li>)}</ul>
  </section>)}</div>;
}
function Metric({ label, value, note, accent }: { label: string; value: string; note: string; accent: "teal" | "amber" }) {
  return <div className={`rounded-xl border p-4 ${accent === "amber" ? "border-amber-500/20 bg-amber-50/55" : "border-primary/15 bg-card"}`} data-testid={`metric-${label.toLowerCase().replaceAll(" ", "-")}`}><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-muted-foreground">{label}</p><p className="mt-2 truncate font-display text-2xl" title={value}>{value}</p><p className="mt-1 text-[10px] text-muted-foreground">{note}</p></div>;
}
function WorkspaceSkeleton() {
  return <div className="min-h-[100dvh] bg-background p-5" data-testid="state-dashboard-loading"><div className="mx-auto max-w-6xl"><div className="h-12 rounded-lg bg-muted shimmer" /><div className="mt-8 grid gap-5 md:grid-cols-[250px_1fr]"><div className="h-[440px] rounded-xl bg-muted shimmer" /><div className="space-y-4"><div className="h-20 rounded-xl bg-muted shimmer" /><div className="h-64 rounded-xl bg-muted shimmer" /></div></div></div></div>;
}
function DetailSkeleton() {
  return <div className="space-y-4" data-testid="state-detail-loading"><div className="h-20 rounded-xl bg-muted shimmer" /><div className="grid gap-3 sm:grid-cols-3">{[1, 2, 3].map((n) => <div key={n} className="h-24 rounded-xl bg-muted shimmer" />)}<div className="h-48 rounded-xl bg-muted shimmer sm:col-span-3" /></div><div className="flex items-center gap-2 text-xs text-muted-foreground"><Clock3 className="h-3.5 w-3.5" />Loading comparison details</div></div>;
}
