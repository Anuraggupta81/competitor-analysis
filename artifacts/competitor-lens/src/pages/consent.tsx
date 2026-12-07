import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { FileText, LoaderCircle, LogOut, ShieldCheck } from "lucide-react";
import {
  getGetActiveLegalDocumentsQueryKey, getGetCurrentUserQueryKey,
  useGetActiveLegalDocuments, useGetCurrentUser, useLogout, useSubmitLegalConsent,
} from "@workspace/api-client-react";
import type { ActiveLegalDocument } from "@workspace/api-client-react";
import { Wordmark } from "@/components/brand";
import { LegalTrustMark, MarkdownBody, legalDate, legalLabel } from "@/components/legal-documents";
import { usePageMeta } from "@/lib/page-meta";

export default function ConsentPage() {
  usePageMeta("Review legal documents — Competitor Lens", "Review and accept the current Privacy Notice and Terms & Conditions.");
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });
  const documentsQuery = useGetActiveLegalDocuments({ query: { queryKey: getGetActiveLegalDocumentsQueryKey() } });
  const consent = useSubmitLegalConsent({ request: { credentials: "include", headers: { "X-Requested-With": "fetch" } } });
  const logout = useLogout({
    request: { credentials: "include", headers: { "X-Requested-With": "fetch" } },
    mutation: { onSuccess: () => { qc.clear(); setLocation("/login", { replace: true }); } },
  });
  const documents = documentsQuery.data?.documents ?? [];
  const privacy = documents.find((document) => document.type === "privacy_notice");
  const terms = documents.find((document) => document.type === "terms_conditions");
  const [activeTab, setActiveTab] = useState<"privacy_notice" | "terms_conditions">("privacy_notice");
  const [warningOpen, setWarningOpen] = useState(false);
  const [reviewingAfterDecline, setReviewingAfterDecline] = useState(false);
  const reviewButtonRef = useRef<HTMLButtonElement | null>(null);
  const user = session.data?.user;
  const returningUser = Boolean(
    (session.data?.pnVersion && session.data.pnAcceptedAt && session.data.latestPnVersion != null && session.data.latestPnVersion !== session.data.pnVersion) ||
    (session.data?.tcVersion && session.data.tcAcceptedAt && session.data.latestTcVersion != null && session.data.latestTcVersion !== session.data.tcVersion),
  );
  const ready = Boolean(privacy && terms);
  const activeDocument = activeTab === "privacy_notice" ? privacy : terms;
  const isLoading = session.isLoading || documentsQuery.isLoading;
  const declineDialogOpen = warningOpen || (session.data?.consentDeclined === true && !reviewingAfterDecline);
  const modalOpen = !declineDialogOpen;

  useEffect(() => {
    if (session.isSuccess && !user && !session.data?.consentRequired) setLocation("/login", { replace: true });
  }, [session.isSuccess, user, session.data?.consentRequired, setLocation]);
  useEffect(() => {
    if (session.data?.consentDeclined) {
      return;
    }
    if (session.data?.consentRequired) return;
    if (session.data?.user?.status === "pending") setLocation("/pending", { replace: true });
    else if (session.data?.user?.status === "blocked") setLocation("/blocked", { replace: true });
    else if (session.data?.user?.status === "approved" && session.data.canAccess && !session.data.consentRequired) setLocation("/", { replace: true });
  }, [session.data, setLocation]);

  const submitDecision = (decision: "accept" | "decline") => {
    if (!privacy || !terms) return;
    consent.mutate({ data: { decision, pnVersion: privacy.version, tcVersion: terms.version } }, {
      onSuccess: async (result) => {
        await qc.invalidateQueries({ queryKey: getGetCurrentUserQueryKey() });
        if (decision === "accept") setLocation(result.redirectTo, { replace: true });
        else { setReviewingAfterDecline(false); setWarningOpen(true); }
      },
    });
  };
  const returnToReview = () => { setWarningOpen(false); setReviewingAfterDecline(true); };

  if (isLoading) return <main className="min-h-[100dvh] bg-background px-5 py-8 sm:px-10" data-testid="state-consent-loading"><div className="mx-auto max-w-5xl"><div className="h-8 w-44 rounded bg-muted shimmer" /><div className="mt-12 h-10 max-w-lg rounded bg-muted shimmer" /><div className="mt-7 h-[58dvh] rounded-2xl bg-muted shimmer" /></div></main>;
  if (session.isError || documentsQuery.isError) return <main className="grid min-h-[100dvh] place-items-center bg-background p-6"><section className="max-w-lg rounded-2xl border border-border bg-card p-7" role="alert"><Wordmark /><h1 className="font-display mt-8 text-3xl">Documents unavailable</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">We could not confirm the current versions. Retry before deciding so your consent is recorded accurately.</p><button onClick={() => { void session.refetch(); void documentsQuery.refetch(); }} className="mt-5 min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">Retry</button></section></main>;
  if (!ready) return <main className="grid min-h-[100dvh] place-items-center bg-background p-6"><section className="max-w-lg rounded-2xl border border-border bg-card p-7"><Wordmark /><h1 className="font-display mt-8 text-3xl">Documents are being prepared</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">An administrator must publish both required documents before consent can be recorded.</p><button onClick={() => void documentsQuery.refetch()} className="mt-5 min-h-11 rounded-lg border border-border px-4 text-sm font-semibold">Check again</button></section></main>;

  return <main className="grain min-h-[100dvh] bg-background text-foreground">
    <header className="border-b border-border bg-card/70"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"><Wordmark /><LegalTrustMark /></div></header>
    <section className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12">
      <p className="font-mono text-[10px] uppercase tracking-[.2em] text-primary">Workspace access / Required review</p>
      <h1 className="font-display mt-3 max-w-3xl text-4xl leading-tight sm:text-5xl">A clear agreement for a <em className="text-primary">clearer view.</em></h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Review both current documents. Your decision applies to the versions shown here.</p>
      <DialogPrimitive.Root open={modalOpen} onOpenChange={() => undefined}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-[#102E30]/65 backdrop-blur-sm" />
          <DialogPrimitive.Content aria-describedby="consent-intro" onOpenAutoFocus={(event) => { event.preventDefault(); window.requestAnimationFrame(() => document.getElementById("tab-privacy_notice")?.focus()); }} onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()} onInteractOutside={(event) => event.preventDefault()} className="fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_28px_90px_-30px_hsl(190_45%_8%/.45)] focus:outline-none sm:w-[calc(100%-3rem)]">
             <header className="border-b border-border bg-[hsl(181_28%_95%)] px-5 py-5 sm:px-8"><p className="font-mono text-[10px] uppercase tracking-[.18em] text-primary">Before you continue</p><DialogPrimitive.Title className="font-display mt-2 text-3xl sm:text-4xl">Privacy Notice and Terms &amp; Conditions</DialogPrimitive.Title><DialogPrimitive.Description id="consent-intro" className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Both documents are required to use this workspace. The versions and publication dates are shown below.</DialogPrimitive.Description>
              {returningUser && <p className="mt-4 rounded-lg border border-amber-700/20 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-950">We&apos;ve updated these documents since you last accepted them.</p>}
            </header>
            <div className="flex min-h-0 flex-1 flex-col">
              <div role="tablist" aria-label="Required documents" className="flex gap-1 border-b border-border px-4 pt-3 sm:px-7">
                {([privacy!, terms!] as ActiveLegalDocument[]).map((document) => <button key={document.type} role="tab" aria-selected={activeTab === document.type} aria-controls={`panel-${document.type}`} id={`tab-${document.type}`} onClick={() => setActiveTab(document.type)} className={`min-h-12 border-b-2 px-3 text-xs font-semibold sm:px-4 sm:text-sm ${activeTab === document.type ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{legalLabel(document.type)} (v{document.version})</button>)}
              </div>
              <section role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-7">
                <div className="mb-5 flex items-center gap-2 text-xs text-muted-foreground"><FileText className="h-4 w-4 text-primary" /><span>{legalLabel(activeDocument!.type)} · version {activeDocument!.version} · published {legalDate(activeDocument!.createdAt)}</span></div>
                {consent.isError && <p role="alert" className="mb-4 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive">Your decision could not be recorded. Check your connection and try again.</p>}
                <MarkdownBody content={activeDocument!.content} />
              </section>
            </div>
            <footer className="flex flex-col-reverse gap-3 border-t border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <button onClick={() => submitDecision("decline")} disabled={consent.isPending} className="min-h-11 rounded-lg border border-border px-4 text-sm font-semibold text-muted-foreground hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50">Decline</button>
              <button onClick={() => submitDecision("accept")} disabled={consent.isPending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50">{consent.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}{consent.isPending ? "Recording decision…" : "Accept and continue"}</button>
            </footer>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
      <DialogPrimitive.Root open={declineDialogOpen} onOpenChange={() => undefined}>
        <DialogPrimitive.Portal><DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-[#102E30]/70 backdrop-blur-sm" />
          <DialogPrimitive.Content aria-describedby="decline-copy" onOpenAutoFocus={(event) => { event.preventDefault(); window.requestAnimationFrame(() => reviewButtonRef.current?.focus()); }} onEscapeKeyDown={(event) => event.preventDefault()} onPointerDownOutside={(event) => event.preventDefault()} onInteractOutside={(event) => event.preventDefault()} className="fixed left-1/2 top-1/2 z-[61] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-6 shadow-2xl focus:outline-none sm:p-8">
            <DialogPrimitive.Title className="font-display text-3xl">Please note</DialogPrimitive.Title>
            <div id="decline-copy" className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground"><p>You need to accept the Privacy Notice and Terms &amp; Conditions to continue using this service.</p><p>If you choose not to accept, you won&apos;t be able to proceed. You can review the documents and make your decision at any time.</p></div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2"><button ref={reviewButtonRef} onClick={returnToReview} className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">Review documents</button><button onClick={() => logout.mutate()} disabled={logout.isPending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold hover:bg-secondary disabled:opacity-50"><LogOut className="h-4 w-4" />{logout.isPending ? "Signing out…" : "Sign out"}</button></div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </section>
  </main>;
}
