import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetAdminComparisonQueryKey,
  getGetAdminSettingsQueryKey,
  getGetComparisonSettingsQueryKey,
  getGetCurrentUserQueryKey,
  getListAdminAiActivityQueryKey,
  getListAdminComparisonsQueryKey,
  getListAdminVendorFailuresQueryKey,
  getListAdminUsersQueryKey,
  useGetAdminComparison,
  useGetAdminSettings,
  useGetCurrentUser,
  useListAdminAiActivity,
  useListAdminComparisons,
  useListAdminVendorFailures,
  useListAdminUsers,
  useUpdateAdminUser,
  useUpdateAdminSettings,
  type AdminAiActivity,
  type AdminComparison,
  type AdminUser,
  type ListAdminAiActivityParams,
  type ListAdminComparisonsParams,
  type ListAdminVendorFailuresParams,
} from "@workspace/api-client-react";
import { format } from "date-fns";
import {
  Activity, ArrowLeft, ArrowRight, Check, ChevronDown, Database, Download, Globe2,
  Eye, FileText, LoaderCircle, Search, Shield, ShieldCheck, UserCog, Users, X,
} from "lucide-react";
import { AuthGate } from "@/components/auth-gate";
import { QueryError, Wordmark } from "@/components/brand";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { usePageMeta } from "@/lib/page-meta";
import { AdminLegalManagement } from "@/components/admin-legal-management";

type Tab = "users" | "comparisons" | "activity" | "vendorFailures" | "settings" | "legal";
type VendorFailurePeriod = NonNullable<ListAdminVendorFailuresParams["period"]>;
const PAGE_SIZE = 20;

function fmtDate(value: string | null | undefined) {
  if (!value) return "Not recorded";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "Not recorded" : format(parsed, "d MMM yyyy · HH:mm");
}
function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "?";
}
function StatusPill({ children, tone = "neutral" }: { children: string; tone?: "good" | "warning" | "bad" | "neutral" }) {
  const toneClass = {
    good: "bg-[#E3F0D6] text-[#3F6B1C] border-[#B6D09D]",
    warning: "bg-[#FBEBD0] text-[#8A5A0E] border-[#E7D2AA]",
    bad: "bg-[#F8DDD6] text-[#A13A24] border-[#E9BAAE]",
    neutral: "bg-[#D9EEEC] text-[#0B7570] border-[#9CCBC7]",
  }[tone];
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold capitalize ${toneClass}`}>{children}</span>;
}
function PanelState({ title, detail, retry, retrying = false }: { title: string; detail: string; retry?: () => void; retrying?: boolean }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center" data-testid="state-empty">
      <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent text-primary"><Database className="h-5 w-5" /></div>
      <h3 className="mt-4 font-display text-2xl">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{detail}</p>
      {retry && <button onClick={retry} disabled={retrying} data-testid="button-retry" className="mt-5 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:border-primary/40 disabled:opacity-50">{retrying ? "Retrying…" : "Try again"}</button>}
    </div>
  );
}
function LoadingRows({ count = 5 }: { count?: number }) {
  return <div className="space-y-3 p-5" data-testid="state-loading">{Array.from({ length: count }, (_, i) => <div key={i} className="h-14 rounded-lg bg-muted shimmer" />)}</div>;
}

function AdminWorkspace() {
  usePageMeta("Administration — Competitor Lens", "Govern workspace membership and inspect comparison and AI activity records.");
  const qc = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("users");
  const [search, setSearch] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [vendorFailurePeriod, setVendorFailurePeriod] = useState<VendorFailurePeriod>("all");
  const [page, setPage] = useState(0);
  const [selectedComparison, setSelectedComparison] = useState<AdminComparison | null>(null);
  const [settingsMaximum, setSettingsMaximum] = useState(1);
  const [settingsDefault, setSettingsDefault] = useState(2);
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });
  const usersQuery = useListAdminUsers({ query: { queryKey: getListAdminUsersQueryKey() } });
  const users = usersQuery.data?.users ?? [];
  const settingsQuery = useGetAdminSettings({ query: { queryKey: getGetAdminSettingsQueryKey() } });
  const initializedSettings = useRef(false);
  useEffect(() => {
    if (settingsQuery.data && !initializedSettings.current) {
      initializedSettings.current = true;
      setSettingsMaximum(settingsQuery.data.maxCompetitors);
      setSettingsDefault(settingsQuery.data.defaultCompetitors);
    }
  }, [settingsQuery.data]);
  const updateSettings = useUpdateAdminSettings({
    request: { credentials: "include", headers: { "X-Requested-With": "fetch" } },
  });
  const adminSettings = settingsQuery.data;
  const settingsInvalid = !Number.isInteger(settingsMaximum) || settingsMaximum < 1 || settingsMaximum > 10 ||
    !Number.isInteger(settingsDefault) || settingsDefault < 1 || settingsDefault > settingsMaximum;
  const saveSettings = () => updateSettings.mutate({ data: {
    maxCompetitors: settingsMaximum,
    defaultCompetitors: settingsDefault,
  } }, {
    onSuccess: (updated) => {
      setSettingsMaximum(updated.maxCompetitors);
      setSettingsDefault(updated.defaultCompetitors);
      void qc.invalidateQueries({ queryKey: getGetAdminSettingsQueryKey() });
      void qc.invalidateQueries({ queryKey: getGetComparisonSettingsQueryKey() });
      toast({ title: "Settings saved", description: "The competitor maximum and default have been updated." });
    },
    onError: () => toast({ title: "Settings were not saved", description: "Check your connection and try again." }),
  });

  const comparisonParams = useMemo<ListAdminComparisonsParams>(() => ({
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
    ...(userFilter ? { userId: Number(userFilter) } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
  }), [page, search, userFilter]);
  const activityParams = useMemo<ListAdminAiActivityParams>(() => ({ limit: PAGE_SIZE, offset: page * PAGE_SIZE }), [page]);
  const comparisonsQuery = useListAdminComparisons(comparisonParams, {
    query: { queryKey: getListAdminComparisonsQueryKey(comparisonParams), enabled: tab === "comparisons" },
  });
  const activityQuery = useListAdminAiActivity(activityParams, {
    query: { queryKey: getListAdminAiActivityQueryKey(activityParams), enabled: tab === "activity" },
  });
  const vendorFailureParams = useMemo<ListAdminVendorFailuresParams>(() => ({ period: vendorFailurePeriod }), [vendorFailurePeriod]);
  const vendorFailuresQuery = useListAdminVendorFailures(vendorFailureParams, {
    query: { queryKey: getListAdminVendorFailuresQueryKey(vendorFailureParams), enabled: tab === "vendorFailures" },
  });
  const updateUser = useUpdateAdminUser({
    request: { credentials: "include", headers: { "X-Requested-With": "fetch" } },
  });
  const refreshUsers = () => qc.invalidateQueries({ queryKey: getListAdminUsersQueryKey() });
  const performUpdate = (user: AdminUser, data: { role?: "admin" | "user"; status?: "pending" | "approved" | "blocked" }, success: string) => {
    updateUser.mutate({ userId: user.id, data }, {
      onSuccess: () => {
        void refreshUsers();
        toast({ title: success, description: `${user.name}’s membership record has been updated.` });
      },
      onError: () => toast({ title: "Could not update member", description: "The change was not saved. Refresh and try again." }),
    });
  };

  const switchTab = (next: Tab) => { setTab(next); setPage(0); };
  const tabInfo: { key: Tab; label: string; icon: typeof Users }[] = [
    { key: "users", label: "Users", icon: Users },
    { key: "comparisons", label: "All comparisons", icon: Eye },
    { key: "activity", label: "AI activity", icon: Activity },
    { key: "vendorFailures", label: "Vendor access", icon: Globe2 },
    { key: "settings", label: "Settings", icon: ShieldCheck },
    { key: "legal", label: "Legal documents", icon: FileText },
  ];
  const total = tab === "comparisons" ? comparisonsQuery.data?.total ?? 0 : activityQuery.data?.total ?? 0;
  const isPagedLoading = tab === "comparisons" ? comparisonsQuery.isLoading : activityQuery.isLoading;
  const pagedError = tab === "comparisons" ? comparisonsQuery.isError : activityQuery.isError;

  return (
    <div className="grain min-h-[100dvh] bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-7">
          <Wordmark />
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-primary/20 bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground sm:inline-flex"><ShieldCheck className="h-3.5 w-3.5" />Administrator</span>
            <span className="hidden text-right sm:block"><span className="block text-xs font-semibold" data-testid="text-admin-name">{session.data?.user?.name}</span><span className="block font-mono text-[10px] text-muted-foreground">{session.data?.user?.email}</span></span>
            <Avatar className="h-9 w-9 ring-2 ring-accent">
              {session.data?.user?.avatarUrl && <AvatarImage src={session.data.user.avatarUrl} alt={session.data.user.name} referrerPolicy="no-referrer" />}
              <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initials(session.data?.user?.name ?? "Admin")}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 pb-16 pt-9 sm:px-7 sm:pt-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[.23em] text-primary">Governance / Phase 03</p>
            <h1 className="font-display mt-3 text-4xl leading-none sm:text-5xl" data-testid="text-admin-title">Workspace oversight</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Membership controls and a verifiable view of the work happening across Competitor Lens.</p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-muted-foreground"><Users className="h-3.5 w-3.5 text-primary" /><span><strong className="text-foreground">{users.length}</strong> members loaded</span></div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-muted-foreground"><Shield className="h-3.5 w-3.5 text-primary" />Admin-only workspace</div>
          </div>
        </div>

        <div className="mt-9 border-b border-border">
          <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Admin sections" data-testid="tabs-admin">
            {tabInfo.map(({ key, label, icon: Icon }) => (
              <button key={key} onClick={() => switchTab(key)} data-testid={`tab-${key}`} aria-current={tab === key ? "page" : undefined} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${tab === key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
                <Icon className="h-4 w-4" />{label}
              </button>
            ))}
          </nav>
        </div>

        {tab === "users" && (
          <section className="mt-6" aria-label="Workspace users">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
               <div><h2 className="text-lg font-semibold">Membership</h2><p className="mt-1 text-xs text-muted-foreground">Approve access and manage roles. AI attribution is fixed and read-only.</p></div>
              <span className="font-mono text-xs text-muted-foreground" data-testid="text-user-count">{users.length} {users.length === 1 ? "member" : "members"}</span>
            </div>
            <div className="overflow-hidden rounded-xl border border-card-border bg-card">
              {usersQuery.isLoading ? <LoadingRows /> : usersQuery.isError ? (
                <div className="p-5"><QueryError title="Member list unavailable" detail="We couldn't load membership records. Your permissions have not changed." onRetry={() => usersQuery.refetch()} retrying={usersQuery.isFetching} /></div>
              ) : users.length === 0 ? <PanelState title="No members yet" detail="Workspace accounts will appear here after a user signs in." /> : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1100px] text-left text-xs" data-testid="table-users">
                      <thead className="bg-secondary/70 text-[10px] uppercase tracking-[.14em] text-muted-foreground">
                        <tr>{["Member", "Role", "Status", "AI email (read-only)", "Created", "Last login", "Governance"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {users.map((user) => <UserRow key={user.id} user={user} selfId={session.data?.user?.id} pending={updateUser.isPending} onUpdate={performUpdate} />)}
                      </tbody>
                    </table>
                  </div>
                  <p className="border-t border-border bg-secondary/30 px-4 py-3 text-[11px] text-muted-foreground">Service accounts are read-only and cannot sign in. Self-blocking and self-demotion are unavailable here.</p>
                </>
              )}
            </div>
          </section>
        )}

        {tab === "comparisons" && (
          <section className="mt-6" aria-label="All comparisons">
            <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div><h2 className="text-lg font-semibold">All comparisons</h2><p className="mt-1 text-xs text-muted-foreground">Read-only records across every approved workspace member.</p></div>
              <div className="grid gap-2 sm:grid-cols-[minmax(220px,1fr)_220px]">
                <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Filter by company or input…" aria-label="Search comparisons" data-testid="input-comparison-search" className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10" /></label>
                <label className="relative"><select value={userFilter} onChange={(event) => { setUserFilter(event.target.value); setPage(0); }} aria-label="Filter comparisons by user" data-testid="select-comparison-user" className="h-10 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-9 text-sm outline-none focus:border-primary"><option value="">All members</option>{users.map((user) => <option key={user.id} value={user.id}>{user.name}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /></label>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-card-border bg-card">
              {isPagedLoading ? <LoadingRows /> : pagedError ? <div className="p-5"><QueryError title="Comparisons unavailable" detail="The audit view could not load. Check your connection and retry." onRetry={() => comparisonsQuery.refetch()} retrying={comparisonsQuery.isFetching} /></div> : (comparisonsQuery.data?.items.length ?? 0) === 0 ? <PanelState title="No comparisons match" detail="Try a different member or search term. Comparisons will appear here as they are created." /> : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs" data-testid="table-comparisons">
                      <thead className="bg-secondary/70 text-[10px] uppercase tracking-[.14em] text-muted-foreground"><tr>{["Input", "Owner", "Type", "Provider", "Status", "Created", ""] .map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                      <tbody className="divide-y divide-border">
                        {(comparisonsQuery.data?.items ?? []).map((item) => <ComparisonRow key={item.id} item={item} onOpen={() => setSelectedComparison(item)} />)}
                      </tbody>
                    </table>
                  </div>
                  <Pager page={page} total={comparisonsQuery.data?.total ?? 0} limit={PAGE_SIZE} onPage={setPage} />
                </>
              )}
            </div>
          </section>
        )}

        {tab === "activity" && (
          <section className="mt-6" aria-label="AI activity audit">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><h2 className="text-lg font-semibold">AI activity ledger</h2><p className="mt-1 text-xs text-muted-foreground">Auditable records of automated work, attribution, and execution metadata.</p></div><span className="font-mono text-[11px] text-muted-foreground">Read-only · newest first</span></div>
            <div className="overflow-hidden rounded-xl border border-card-border bg-card">
              {isPagedLoading ? <LoadingRows /> : pagedError ? <div className="p-5"><QueryError title="AI activity unavailable" detail="The audit ledger could not load. Check your connection and retry." onRetry={() => activityQuery.refetch()} retrying={activityQuery.isFetching} /></div> : (activityQuery.data?.items.length ?? 0) === 0 ? <PanelState title="No AI activity recorded" detail="Auditable AI work will appear here when workspace activity is recorded." /> : (
                <>
                  <div className="overflow-x-auto">
                     <table className="w-full min-w-[1260px] text-left text-xs" data-testid="table-ai-activity">
                       <thead className="bg-secondary/70 text-[10px] uppercase tracking-[.14em] text-muted-foreground"><tr>{["Actor email", "User acted for", "Action", "Provider / model", "Tokens", "Pages read", "Duration", "Result", "Time"].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
                      <tbody className="divide-y divide-border">
                        {(activityQuery.data?.items ?? []).map((item) => <ActivityRow key={item.id} item={item} />)}
                      </tbody>
                    </table>
                  </div>
                  <Pager page={page} total={activityQuery.data?.total ?? 0} limit={PAGE_SIZE} onPage={setPage} />
                </>
              )}
            </div>
          </section>
        )}
        {tab === "vendorFailures" && (
          <section className="mt-6" aria-label="Vendor website read failures" data-testid="section-vendor-failures">
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div><h2 className="text-lg font-semibold">Repeated vendor access failures</h2><p className="mt-1 text-xs text-muted-foreground">Vendor sites ranked by the number of comparisons where their pages could not be fully read.</p></div>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>Time period</span>
                  <select value={vendorFailurePeriod} onChange={(event) => setVendorFailurePeriod(event.target.value as VendorFailurePeriod)} aria-label="Filter vendor failures by period" data-testid="select-vendor-failure-period" className="h-10 rounded-lg border border-input bg-card px-3 text-sm text-foreground outline-none focus:border-primary">
                    <option value="all">All time</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                  </select>
                </label>
                <span className="font-mono text-[11px] text-muted-foreground">Read-only · from scrape audit records</span>
              </div>
            </div>
            {!vendorFailuresQuery.isLoading && !vendorFailuresQuery.isError && vendorFailuresQuery.data && (
              <div
                role={vendorFailuresQuery.data.spike.triggered ? "alert" : "status"}
                data-testid="vendor-failure-spike"
                className={`mb-4 rounded-xl border px-4 py-3 ${
                  vendorFailuresQuery.data.spike.triggered
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : "border-border bg-card text-muted-foreground"
                }`}
              >
                <p className="text-sm font-semibold">
                  {vendorFailuresQuery.data.spike.triggered
                    ? "Vendor access failures are elevated"
                    : "Vendor access failures are below the alert threshold"}
                </p>
                <p className="mt-1 text-xs leading-5">
                  {vendorFailuresQuery.data.spike.recentFailureCount} vendor-failure scrape audit records in the last {vendorFailuresQuery.data.spike.windowHours} hours.
                  {" "}Alert threshold: {vendorFailuresQuery.data.spike.threshold} or more.
                </p>
              </div>
            )}
            <div className="overflow-hidden rounded-xl border border-card-border bg-card">
              {vendorFailuresQuery.isLoading ? <LoadingRows /> : vendorFailuresQuery.isError ? (
                <div className="p-5"><QueryError title="Vendor failure summary unavailable" detail="The scrape audit summary could not load. Check your connection and retry." onRetry={() => vendorFailuresQuery.refetch()} retrying={vendorFailuresQuery.isFetching} /></div>
              ) : (vendorFailuresQuery.data?.vendors.length ?? 0) === 0 ? <PanelState title="No vendor read failures recorded" detail="Sites with unavailable pages will appear here when scrape audit records capture a failure." /> : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-xs" data-testid="table-vendor-failures">
                      <thead className="bg-secondary/70 text-[10px] uppercase tracking-[.14em] text-muted-foreground"><tr>{["Vendor site", "Affected comparisons", "Latest failure reason", "Latest failure"].map((heading) => <th key={heading} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead>
                      <tbody className="divide-y divide-border">
                        {(vendorFailuresQuery.data?.vendors ?? []).map((vendor) => (
                          <tr key={vendor.site} className="align-top hover:bg-secondary/30" data-testid={`row-vendor-failure-${vendor.site.replace(/[^a-z0-9]+/gi, "-")}`}>
                            <td className="px-4 py-4"><p className="font-semibold">{vendor.vendorName}</p><a href={vendor.site} target="_blank" rel="noreferrer" data-testid={`link-vendor-site-${vendor.site.replace(/[^a-z0-9]+/gi, "-")}`} className="mt-1 inline-block font-mono text-[10px] text-primary underline-offset-2 hover:underline">{vendor.site}</a></td>
                            <td className="px-4 py-4"><StatusPill tone="warning">{`${vendor.affectedComparisonCount} ${vendor.affectedComparisonCount === 1 ? "comparison" : "comparisons"}`}</StatusPill></td>
                            <td className="max-w-[500px] whitespace-normal break-words px-4 py-4 text-muted-foreground" data-testid={`text-vendor-failure-reason-${vendor.site.replace(/[^a-z0-9]+/gi, "-")}`}>{vendor.latestFailureReason}</td>
                            <td className="whitespace-nowrap px-4 py-4 text-muted-foreground" data-testid={`text-vendor-failure-time-${vendor.site.replace(/[^a-z0-9]+/gi, "-")}`}>{fmtDate(vendor.latestFailureAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="border-t border-border bg-secondary/20 px-4 py-3 font-mono text-[10px] text-muted-foreground" data-testid="text-vendor-failure-total">{vendorFailuresQuery.data?.total ?? 0} vendor sites with recorded read failures · {vendorFailurePeriod === "all" ? "all time" : `last ${vendorFailurePeriod.slice(0, -1)} days`}</p>
                </>
              )}
            </div>
          </section>
        )}
        {tab === "settings" && (
          <section className="mt-6 max-w-4xl" aria-label="Workspace settings" data-testid="section-admin-settings">
            <div className="mb-5"><h2 className="text-lg font-semibold">Comparison settings</h2><p className="mt-1 text-xs text-muted-foreground">Control how many alternatives are included in each new market comparison.</p></div>
            {settingsQuery.isLoading ? <div className="space-y-3 rounded-xl border border-card-border bg-card p-6" data-testid="state-settings-loading"><div className="h-5 w-40 rounded bg-muted shimmer" /><div className="h-12 rounded bg-muted shimmer" /></div> : settingsQuery.isError || !adminSettings ? <div className="rounded-xl border border-card-border bg-card p-6" data-testid="state-settings-error"><QueryError title="Settings unavailable" detail="Workspace settings could not be loaded. Your current configuration has not changed." onRetry={() => settingsQuery.refetch()} retrying={settingsQuery.isFetching} /></div> :
              <div className="overflow-hidden rounded-xl border border-card-border bg-card">
                <div className="grid gap-0 lg:grid-cols-[1fr_320px]">
                  <div className="p-5 sm:p-7">
                    <p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">Analysis scope</p>
                     <h3 className="font-display mt-2 text-3xl">Competitor count</h3>
                     <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{adminSettings.description || "Set the maximum number of competitors and the default for new analyses."}</p>
                     <div className="mt-6 grid max-w-xl gap-4 sm:grid-cols-2">
                       <label htmlFor="settings-maximum" className="text-xs font-semibold">Maximum competitors
                         <input id="settings-maximum" type="number" min={1} max={10} step={1} value={settingsMaximum} onChange={(event) => setSettingsMaximum(Number(event.target.value))} disabled={updateSettings.isPending} aria-describedby="settings-maximum-help" data-testid="input-settings-maximum" className="mt-2 h-11 w-full rounded-lg border border-[#7A8F8C] bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#0B7570] focus-visible:ring-offset-2" />
                         <span id="settings-maximum-help" className="mt-1 block font-normal text-muted-foreground">Choose a value from 1 to 10.</span>
                       </label>
                       <label htmlFor="settings-default" className="text-xs font-semibold">Default competitors
                         <input id="settings-default" type="number" min={1} max={settingsMaximum} step={1} value={settingsDefault} onChange={(event) => setSettingsDefault(Number(event.target.value))} disabled={updateSettings.isPending} aria-invalid={settingsInvalid} aria-describedby={settingsInvalid ? "settings-default-help settings-count-error" : "settings-default-help"} data-testid="input-settings-default" className="mt-2 h-11 w-full rounded-lg border border-[#7A8F8C] bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#0B7570] focus-visible:ring-offset-2" />
                         <span id="settings-default-help" className="mt-1 block font-normal text-muted-foreground">Must not exceed the maximum.</span>
                       </label>
                     </div>
                     {settingsInvalid && <p id="settings-count-error" role="alert" className="mt-2 text-xs font-medium text-[#B8432A]">Use whole numbers from 1 to 10, and keep the default at or below the maximum.</p>}
                    <div className="mt-6 flex items-center gap-3">
                       <button onClick={saveSettings} disabled={updateSettings.isPending || settingsInvalid || (settingsMaximum === adminSettings.maxCompetitors && settingsDefault === adminSettings.defaultCompetitors)} data-testid="button-save-settings" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-45">{updateSettings.isPending && <LoaderCircle className="h-4 w-4 animate-spin" />}Save settings</button>
                      <span className="text-[10px] text-muted-foreground" data-testid="text-settings-attribution">{adminSettings.updatedByEmail ? `Last updated by ${adminSettings.updatedByEmail}` : "No update attribution recorded"} · {fmtDate(adminSettings.updatedAt)}</span>
                    </div>
                  </div>
                  <aside className="border-t border-border bg-[hsl(181_28%_95%)] p-5 lg:border-l lg:border-t-0 lg:p-6">
                    <p className="font-mono text-[10px] uppercase tracking-[.16em] text-muted-foreground">Read-only limits</p>
                    <dl className="mt-4 space-y-3">
                      <SettingsValue label="Daily limit" value={String(adminSettings.dailyLimit)} testId="value-settings-daily-limit" />
                      <SettingsValue label="AI provider" value={adminSettings.provider} testId="value-settings-provider" />
                      <SettingsValue label="AI service email" value={adminSettings.aiServiceEmail} testId="value-settings-ai-email" />
                    </dl>
                    <p className="mt-5 border-t border-border pt-4 text-[10px] leading-5 text-muted-foreground">Daily limits and service attribution are managed by the workspace configuration and cannot be changed here.</p>
                  </aside>
                </div>
              </div>}
          </section>
        )}
        {tab === "legal" && <AdminLegalManagement />}
      </main>

      {selectedComparison && <ComparisonDialog item={selectedComparison} onClose={() => setSelectedComparison(null)} />}
    </div>
  );
}

function UserRow({ user, selfId, pending, onUpdate }: {
  user: AdminUser;
  selfId?: number;
  pending: boolean;
  onUpdate: (user: AdminUser, data: { role?: "admin" | "user"; status?: "pending" | "approved" | "blocked" }, success: string) => void;
}) {
  const self = user.id === selfId;
  const readonly = user.isServiceAccount || user.role === "service";
  const statusTone = user.status === "approved" ? "good" : user.status === "pending" ? "warning" : "bad";
  return <tr className="align-middle hover:bg-secondary/30" data-testid={`row-user-${user.id}`}>
    <td className="px-4 py-4"><div className="flex items-center gap-3">
      <Avatar className="h-9 w-9"><AvatarImage src={user.avatarUrl ?? undefined} alt="" referrerPolicy="no-referrer" /><AvatarFallback className="bg-accent text-[11px] font-semibold text-accent-foreground">{initials(user.name)}</AvatarFallback></Avatar>
      <div className="min-w-0"><p className="truncate font-semibold text-foreground" data-testid={`text-user-name-${user.id}`}>{user.name}{self && <span className="ml-2 text-[10px] font-medium text-muted-foreground">(you)</span>}</p><p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground" data-testid={`text-user-email-${user.id}`}>{user.email}</p></div>
    </div></td>
    <td className="px-4 py-4"><StatusPill tone={user.role === "admin" ? "good" : "neutral"}>{user.role}</StatusPill></td>
    <td className="px-4 py-4"><StatusPill tone={statusTone}>{user.status}</StatusPill></td>
    <td className="px-4 py-4"><span className="max-w-[220px] truncate font-mono text-[10px] text-muted-foreground" data-testid={`text-ai-email-${user.id}`}>{user.activeAiEmail ?? "Not assigned"}</span></td>
    <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">{fmtDate(user.createdAt)}</td>
    <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">{fmtDate(user.lastLoginAt)}</td>
    <td className="px-4 py-4">
      {readonly ? <span className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground"><Shield className="h-3.5 w-3.5" />Read-only</span> : <div className="flex flex-wrap gap-1.5">
        {user.status !== "approved" && <button disabled={pending} onClick={() => onUpdate(user, { status: "approved" }, "Access approved")} data-testid={`button-approve-${user.id}`} className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-[10px] font-bold text-primary-foreground disabled:opacity-50"><Check className="h-3 w-3" />Approve</button>}
        {user.status !== "blocked" && <button disabled={pending || self} title={self ? "You cannot block your own account" : undefined} onClick={() => onUpdate(user, { status: "blocked" }, "Member blocked")} data-testid={`button-block-${user.id}`} className="rounded-md border border-destructive/25 px-2.5 py-1.5 text-[10px] font-bold text-destructive hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-40">Block</button>}
        {user.role === "admin" ? <button disabled={pending || self} title={self ? "You cannot demote your own account" : undefined} onClick={() => onUpdate(user, { role: "user" }, "Role updated")} data-testid={`button-make-user-${user.id}`} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[10px] font-bold hover:border-primary/40 disabled:cursor-not-allowed disabled:opacity-40"><UserCog className="h-3 w-3" />Make user</button> : <button disabled={pending} onClick={() => onUpdate(user, { role: "admin" }, "Administrator granted")} data-testid={`button-make-admin-${user.id}`} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[10px] font-bold hover:border-primary/40 disabled:opacity-40"><UserCog className="h-3 w-3" />Make admin</button>}
      </div>}
    </td>
  </tr>;
}

function ComparisonRow({ item, onOpen }: { item: AdminComparison; onOpen: () => void }) {
  const tone = item.status === "done" ? "good" : item.status === "failed" ? "bad" : "warning";
  return <tr className="hover:bg-secondary/30" data-testid={`row-comparison-${item.id}`}>
    <td className="max-w-[360px] px-4 py-3"><p className="truncate font-semibold" title={item.inputValue} data-testid={`text-comparison-input-${item.id}`}>{item.inputValue}</p><p className="mt-1 font-mono text-[10px] text-muted-foreground">#{item.id}</p></td>
    <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">{item.ownerEmail}</td>
    <td className="px-4 py-3 uppercase text-muted-foreground">{item.inputType}</td>
    <td className="px-4 py-3 text-muted-foreground">{item.provider ?? "Not recorded"}</td>
    <td className="px-4 py-3"><StatusPill tone={tone}>{item.status}</StatusPill></td>
    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{fmtDate(item.createdAt)}</td>
    <td className="px-4 py-3"><button onClick={onOpen} data-testid={`button-view-comparison-${item.id}`} className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 font-semibold hover:border-primary/40 hover:text-primary"><Eye className="h-3.5 w-3.5" />Inspect</button></td>
  </tr>;
}

function ActivityRow({ item }: { item: AdminAiActivity }) {
  const totalTokens = (item.inputTokens ?? 0) + (item.outputTokens ?? 0);
  return <tr className="hover:bg-secondary/30" data-testid={`row-activity-${item.id}`}>
    <td className="px-4 py-3 font-mono text-[10px]" data-testid={`text-activity-actor-${item.id}`}>{item.actorEmail}</td>
    <td className="px-4 py-3 font-mono text-[10px] text-muted-foreground">{item.userEmail}</td>
    <td className="px-4 py-3"><span className="rounded bg-secondary px-2 py-1 font-mono text-[10px]">{item.action.replaceAll("_", " ")}</span></td>
    <td className="px-4 py-3"><span className="block">{item.provider ?? "—"}</span><span className="mt-1 block font-mono text-[10px] text-muted-foreground">{item.model ?? "Model not recorded"}</span></td>
    <td className="px-4 py-3 font-mono text-[10px] text-muted-foreground">{item.inputTokens ?? "—"} in / {item.outputTokens ?? "—"} out<span className="block text-foreground">{totalTokens || "—"} total</span></td>
    <td className="px-4 py-3 font-mono text-[10px] text-muted-foreground" data-testid={`text-activity-pages-${item.id}`}>{item.pagesFetched == null ? "—" : `${item.pagesFetched} fetched / ${item.pagesFailed ?? 0} failed`}</td>
    <td className="whitespace-nowrap px-4 py-3 font-mono text-[10px] text-muted-foreground">{item.durationMs == null ? "—" : `${(item.durationMs / 1000).toFixed(2)}s`}</td>
    <td className="px-4 py-3"><StatusPill tone={item.success ? "good" : "bad"}>{item.success ? "Success" : "Failed"}</StatusPill>{item.error && <p className="mt-1 max-w-[180px] truncate text-[10px] text-destructive" title={item.error}>{item.error}</p>}</td>
    <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{fmtDate(item.createdAt)}</td>
  </tr>;
}

function Pager({ page, total, limit, onPage }: { page: number; total: number; limit: number; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return <div className="flex flex-col gap-3 border-t border-border bg-secondary/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between" data-testid="pagination">
    <span className="font-mono text-[10px] text-muted-foreground" data-testid="text-pagination-count">{total === 0 ? "No records" : `${page * limit + 1}–${Math.min((page + 1) * limit, total)} of ${total}`}</span>
    <div className="flex items-center gap-2"><button onClick={() => onPage(Math.max(0, page - 1))} disabled={page === 0} data-testid="button-page-previous" className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-semibold disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" />Previous</button><span className="px-2 font-mono text-[10px] text-muted-foreground">Page {page + 1} / {pages}</span><button onClick={() => onPage(page + 1)} disabled={(page + 1) * limit >= total} data-testid="button-page-next" className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-semibold disabled:opacity-40">Next<ArrowRight className="h-3.5 w-3.5" /></button></div>
  </div>;
}

function ComparisonDialog({ item, onClose }: { item: AdminComparison; onClose: () => void }) {
  const query = useGetAdminComparison(item.id, { query: { queryKey: getGetAdminComparisonQueryKey(item.id), enabled: true } });
  const detail = query.data;
  const { toast } = useToast();
  const [downloading, setDownloading] = useState<"pdf" | "csv" | null>(null);
  const downloadReport = async (format: "pdf" | "csv") => {
    setDownloading(format);
    try {
      const response = await fetch(`/api/admin/comparisons/${item.id}/report.${format}`, { credentials: "include" });
      if (!response.ok) {
        let message = "The report could not be downloaded.";
        try {
          const body = await response.json() as { error?: string };
          message = body.error || message;
        } catch {
          // The response may be an unexpected content type; keep the general message.
        }
        throw new Error(message);
      }
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `competitor-lens-comparison-${item.id}.${format}`;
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
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[hsl(190_45%_10%/.6)] p-3 sm:p-6" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="comparison-detail-title" className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" data-testid="dialog-comparison-detail">
      <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-7"><div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">Read-only record · #{item.id}</p><h2 id="comparison-detail-title" className="font-display mt-2 text-3xl">Comparison detail</h2></div><div className="flex items-center gap-2">{detail?.status === "done" && <>
        <button onClick={() => void downloadReport("pdf")} disabled={downloading !== null} data-testid="button-admin-export-pdf" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-[11px] font-semibold hover:bg-secondary disabled:opacity-50"><Download className="h-3.5 w-3.5" />{downloading === "pdf" ? "Preparing…" : "PDF"}</button>
        <button onClick={() => void downloadReport("csv")} disabled={downloading !== null} data-testid="button-admin-export-csv" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-[11px] font-semibold hover:bg-secondary disabled:opacity-50"><Download className="h-3.5 w-3.5" />{downloading === "csv" ? "Preparing…" : "CSV"}</button>
      </>}<button onClick={onClose} aria-label="Close comparison detail" data-testid="button-close-comparison" className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"><X className="h-4 w-4" /></button></div></header>
      <div className="overflow-y-auto p-5 sm:p-7">
        {query.isLoading ? <LoadingRows count={3} /> : query.isError ? <QueryError title="Detail unavailable" detail="This record could not be loaded. Try again." onRetry={() => query.refetch()} retrying={query.isFetching} /> : detail ? (
          <div className="space-y-6">
            <dl className="grid gap-4 rounded-xl bg-secondary/50 p-4 sm:grid-cols-2 lg:grid-cols-3">
              <DetailField label="Owner" value={detail.ownerEmail} /><DetailField label="Input type" value={detail.inputType} /><DetailField label="Provider" value={detail.provider ?? "Not recorded"} /><DetailField label="Status" value={detail.status} /><DetailField label="Created" value={fmtDate(detail.createdAt)} /><DetailField label="Processed by" value={detail.processedByEmail ?? "Not recorded"} /><DetailField label="Processed at" value={fmtDate(detail.processedAt)} /><DetailField label="Progress step" value={String(detail.progressStep)} />
            </dl>
            <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-muted-foreground">Input value</p><pre className="mt-2 whitespace-pre-wrap break-words rounded-xl border border-border bg-background p-4 font-mono text-xs leading-6" data-testid="text-detail-input">{detail.inputValue}</pre></div>
            {detail.summary && <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-muted-foreground">Summary</p><p className="mt-2 whitespace-pre-wrap rounded-xl border border-border bg-background p-4 text-sm leading-6" data-testid="text-detail-summary">{detail.summary}</p></div>}
            {detail.error && <div className="rounded-xl border border-destructive/25 bg-destructive/5 p-4"><p className="text-xs font-semibold text-destructive">Execution error</p><p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground" data-testid="text-detail-error">{detail.error}</p></div>}
            <div className="grid gap-4 lg:grid-cols-3">{[["Competitors", detail.competitors], ["Comparison", detail.comparison], ["SWOT", detail.swot]].map(([label, value]) => <div key={label as string}><p className="text-xs font-semibold uppercase tracking-[.14em] text-muted-foreground">{label as string}</p><JsonValue value={value} /></div>)}</div>
            <p className="flex items-center gap-2 border-t border-border pt-4 text-[11px] text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />Admin inspection is read-only. No controls can modify or delete comparison records.</p>
          </div>
        ) : null}
      </div>
    </section>
  </div>;
}
function DetailField({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[10px] uppercase tracking-[.12em] text-muted-foreground">{label}</dt><dd className="mt-1 break-words text-xs font-semibold" data-testid={`detail-${label.toLowerCase().replaceAll(" ", "-")}`}>{value}</dd></div>;
}
function SettingsValue({ label, value, testId }: { label: string; value: string; testId: string }) {
  return <div className="border-b border-border pb-3 last:border-0 last:pb-0"><dt className="text-[10px] uppercase tracking-[.12em] text-muted-foreground">{label}</dt><dd className="mt-1 break-all font-mono text-xs font-semibold text-foreground" data-testid={testId}>{value}</dd></div>;
}
function JsonValue({ value }: { value: unknown }) {
  return <pre className="mt-2 max-h-72 min-h-24 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-border bg-background p-3 font-mono text-[10px] leading-5 text-muted-foreground">{value == null ? "No data recorded" : JSON.stringify(value, null, 2)}</pre>;
}

export default function AdminPage() {
  return <AuthGate mode="admin"><AdminWorkspace /></AuthGate>;
}
