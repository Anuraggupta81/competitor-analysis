import { useQueryClient } from "@tanstack/react-query";
import { LogOut, ShieldCheck, Clock3, Ban } from "lucide-react";
import { useLocation } from "wouter";
import { getGetCurrentUserQueryKey, useGetCurrentUser, useLogout } from "@workspace/api-client-react";
import { Wordmark } from "@/components/brand";
import { useToast } from "@/hooks/use-toast";
import { LegalDocumentLinks } from "@/components/legal-documents";

export default function AccessStatusPage({ blocked = false }: { blocked?: boolean }) {
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });
  const logout = useLogout({
    request: { credentials: "include", headers: { "X-Requested-With": "fetch" } },
    mutation: {
      onSuccess: () => { qc.clear(); setLocation("/login", { replace: true }); },
      onError: () => toast({ title: "Sign-out failed", description: "Please try again." }),
    },
  });
  const user = session.data?.user;
  const Icon = blocked ? Ban : Clock3;

  return (
    <div className="grain min-h-[100dvh] bg-background">
      <header className="border-b border-border bg-card/70">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 sm:px-8">
          <Wordmark />
          <button data-testid="button-signout" onClick={() => logout.mutate()} disabled={logout.isPending} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground disabled:opacity-50">
            <LogOut className="h-4 w-4" />{logout.isPending ? "Signing out" : "Sign out"}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="font-mono text-[11px] uppercase tracking-[.22em] text-primary">Workspace access</p>
        <h1 className="font-display mt-4 max-w-3xl text-5xl leading-[1.04] sm:text-6xl" data-testid="text-access-heading">
          {blocked ? <>Access is <em className="text-destructive">paused.</em></> : <>One last step, then <em className="text-primary">you’re in.</em></>}
        </h1>
        <section className="mt-12 grid gap-8 rounded-2xl border border-card-border bg-card p-6 shadow-sm sm:grid-cols-[1fr_260px] sm:p-9" data-testid="card-access-status">
          <div>
            <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${blocked ? "border-destructive/25 bg-destructive/5 text-destructive" : "border-[hsl(38_60%_80%)] bg-[hsl(40_80%_94%)] text-[hsl(32_70%_30%)]"}`}>
              <Icon className="h-3.5 w-3.5" />{blocked ? "Access blocked" : "Awaiting approval"}
            </div>
            <h2 className="font-display mt-6 text-3xl" data-testid="text-access-message">
              {blocked ? "This account cannot enter the workspace." : "Your request is with an administrator."}
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
              {blocked
                ? "Your account has been blocked from Competitor Lens. If you believe this is a mistake, contact your workspace administrator."
                : "Your account is ready for review. An administrator must approve membership before comparisons and workspace records become available. There’s nothing else you need to do."}
            </p>
            {user && <p className="mt-6 font-mono text-xs text-muted-foreground" data-testid="text-access-email">{user.email}</p>}
          </div>
          <aside className="flex min-h-40 flex-col justify-between rounded-xl bg-[hsl(190_45%_13%)] p-5 text-[hsl(180_20%_92%)]">
            <ShieldCheck className="h-5 w-5 text-[hsl(176_55%_65%)]" />
            <p className="font-display text-2xl leading-tight">{blocked ? "Membership is governed by your administrator." : "Secure access is reviewed by your administrator."}</p>
            <p className="font-mono text-[10px] uppercase tracking-[.16em] text-[hsl(185_15%_65%)]">Competitor Lens · access control</p>
          </aside>
        </section>
      </main>
      <footer className="mx-auto max-w-5xl px-5 pb-10 sm:px-8"><LegalDocumentLinks className="border-t border-border pt-5" /></footer>
    </div>
  );
}
