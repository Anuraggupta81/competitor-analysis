import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetActiveLegalDocumentsQueryKey, getListAdminConsentEventsQueryKey,
  getListAdminLegalDocumentsQueryKey, useListAdminConsentEvents,
  useListAdminLegalDocuments, usePublishAdminLegalDocument,
  type AdminLegalDocument,
} from "@workspace/api-client-react";
import { ArrowLeft, ArrowRight, FileText, LoaderCircle, ShieldCheck } from "lucide-react";
import { QueryError } from "@/components/brand";
import { LegalDocumentDialog, legalDate, legalLabel, type LegalType } from "@/components/legal-documents";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const PAGE_SIZE = 20;
const TYPES: LegalType[] = ["privacy_notice", "terms_conditions"];
export function AdminLegalManagement() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [docType, setDocType] = useState<LegalType>("privacy_notice");
  const [content, setContent] = useState("");
  const [page, setPage] = useState(0);
  const [viewing, setViewing] = useState<AdminLegalDocument | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const viewTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const params = useMemo(() => ({ limit: PAGE_SIZE, offset: page * PAGE_SIZE }), [page]);
  const documentsQuery = useListAdminLegalDocuments({ query: { queryKey: getListAdminLegalDocumentsQueryKey() } });
  const eventsQuery = useListAdminConsentEvents(params, { query: { queryKey: getListAdminConsentEventsQueryKey(params) } });
  const publish = usePublishAdminLegalDocument({ request: { credentials: "include", headers: { "X-Requested-With": "fetch" } } });
  const documents = documentsQuery.data?.documents ?? [];
  const events = eventsQuery.data?.items ?? [];
  const activeFor = (type: LegalType) => documents.filter((document) => document.type === type && document.status === "active").sort((a, b) => b.version - a.version)[0];
  const submit = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setConfirmOpen(true);
  };
  const publishNow = () => {
    const trimmed = content.trim();
    if (!trimmed) return;
    publish.mutate({ data: { docType: docType, content: trimmed } }, {
      onSuccess: () => {
        setContent("");
        void qc.invalidateQueries({ queryKey: getListAdminLegalDocumentsQueryKey() });
        void qc.invalidateQueries({ queryKey: getGetActiveLegalDocumentsQueryKey() });
        toast({ title: "New version published", description: `${legalLabel(docType)} is now available to workspace members.` });
      },
      onError: () => toast({ title: "Publication failed", description: "The document was not changed. Check the content and try again." }),
    });
  };

  return <section className="mt-6 space-y-8" aria-label="Legal documents management" data-testid="section-admin-legal">
    <div>
      <div className="mb-4"><h2 className="text-lg font-semibold">Legal documents</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Publish a new version by pasting Markdown. Publishing replaces the active version and prompts affected members to review it.</p></div>
      {documentsQuery.isLoading ? <div className="space-y-3 rounded-xl border border-card-border bg-card p-5" role="status" aria-label="Loading legal document history">{[1, 2].map((item) => <div key={item} className="h-16 rounded-lg bg-muted shimmer" />)}</div> :
        documentsQuery.isError ? <div className="rounded-xl border border-card-border bg-card p-5"><QueryError title="Legal documents unavailable" detail="The version history could not be loaded. No publication has been made." onRetry={() => documentsQuery.refetch()} retrying={documentsQuery.isFetching} /></div> :
          <div className="grid gap-3 lg:grid-cols-2">{TYPES.map((type) => {
            const active = activeFor(type);
            return <article key={type} className="rounded-xl border border-card-border bg-card p-5">
              <div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-primary"><FileText className="h-5 w-5" /></span><div><h3 className="font-semibold">{legalLabel(type)}</h3><p className="mt-1 font-mono text-[10px] uppercase tracking-[.12em] text-muted-foreground">Active document</p></div></div>
                {active ? <span className="rounded-full border border-[#9CCBC7] bg-[#D9EEEC] px-2.5 py-1 text-[11px] font-semibold text-[#0B7570]">v{active.version}</span> : <span className="rounded-full border border-amber-700/20 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-950">Not published</span>}
              </div>
              {active ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs leading-5 text-muted-foreground">Published by <strong className="font-semibold text-foreground">{active.createdByEmail}</strong> · {legalDate(active.createdAt)}</p><button type="button" onClick={(event) => { viewTriggerRef.current = event.currentTarget; setViewing(active); setViewOpen(true); }} className="min-h-11 rounded-lg border border-border px-4 text-xs font-semibold hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">View</button></div> : <p className="mt-4 text-xs text-muted-foreground">Publish the first version to make this document available.</p>}
            </article>;
          })}</div>}
    </div>

    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(280px,.8fr)]">
      <section className="rounded-xl border border-card-border bg-card p-5 sm:p-6" aria-label="Publish a legal document">
        <p className="font-mono text-[10px] uppercase tracking-[.16em] text-primary">Version control</p>
        <h3 className="font-display mt-2 text-3xl">Publish a new version</h3>
        <div className="mt-5 grid gap-4">
          <label htmlFor="legal-type" className="text-xs font-semibold">Document type
            <select id="legal-type" value={docType} onChange={(event) => setDocType(event.target.value as LegalType)} disabled={publish.isPending} className="mt-2 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary">{TYPES.map((type) => <option key={type} value={type}>{legalLabel(type)}</option>)}</select>
          </label>
          <label htmlFor="legal-markdown" className="text-xs font-semibold">Markdown content
            <textarea id="legal-markdown" aria-describedby="legal-markdown-hint" value={content} onChange={(event) => setContent(event.target.value)} maxLength={100000} disabled={publish.isPending} placeholder={"# Document title\n\nWrite the current terms in Markdown…"} className="mt-2 min-h-64 w-full resize-y rounded-lg border border-input bg-background p-3 font-mono text-xs leading-6 outline-none placeholder:text-muted-foreground/70 focus-visible:ring-2 focus-visible:ring-primary" />
            <span id="legal-markdown-hint" className="mt-1 block font-normal text-muted-foreground">Markdown only; raw HTML is not rendered. {content.length.toLocaleString()} / 100,000 characters.</span>
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <span className="inline-flex items-center gap-2 text-[11px] text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />A publication creates a new version.</span>
            <button onClick={submit} disabled={!content.trim() || publish.isPending} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">{publish.isPending && <LoaderCircle className="h-4 w-4 animate-spin" />}Publish version</button>
          </div>
        </div>
      </section>

      <section aria-label="Consent event history">
        <div className="mb-3"><h3 className="text-lg font-semibold">Consent events</h3><p className="mt-1 text-xs text-muted-foreground">A record of member decisions by document version.</p></div>
        <div className="overflow-hidden rounded-xl border border-card-border bg-card">
          {eventsQuery.isLoading ? <div className="space-y-3 p-5" role="status" aria-label="Loading consent events">{[1, 2, 3].map((item) => <div key={item} className="h-12 rounded bg-muted shimmer" />)}</div> :
            eventsQuery.isError ? <div className="p-5"><QueryError title="Consent history unavailable" detail="Audit events could not be loaded." onRetry={() => eventsQuery.refetch()} retrying={eventsQuery.isFetching} /></div> :
              events.length === 0 ? <div className="px-5 py-10 text-center"><FileText className="mx-auto h-6 w-6 text-primary" /><p className="mt-3 text-sm font-semibold">No consent events yet</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Acceptances and declines will appear here.</p></div> :
                <div className="divide-y divide-border">{events.map((event) => <article key={event.id} className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><p className="truncate text-xs font-semibold">{event.email}</p><p className="mt-1 text-[11px] text-muted-foreground">{legalLabel(event.docType)} · v{event.version} · <span className={event.action === "accepted" ? "text-[#3F6B1C]" : "text-[#8A5A0E]"}>{event.action}</span></p></div><time className="shrink-0 font-mono text-[10px] text-muted-foreground">{legalDate(event.createdAt)}</time></article>)}</div>}
          {!eventsQuery.isLoading && !eventsQuery.isError && (eventsQuery.data?.total ?? 0) > 0 && <div className="flex items-center justify-between border-t border-border px-4 py-3"><span className="font-mono text-[10px] text-muted-foreground">{page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, eventsQuery.data?.total ?? 0)} of {eventsQuery.data?.total}</span><div className="flex gap-2"><button aria-label="Previous consent events page" onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0} className="grid h-10 w-10 place-items-center rounded-lg border border-border disabled:opacity-40"><ArrowLeft className="h-4 w-4" /></button><button aria-label="Next consent events page" onClick={() => setPage((current) => current + 1)} disabled={(page + 1) * PAGE_SIZE >= (eventsQuery.data?.total ?? 0)} className="grid h-10 w-10 place-items-center rounded-lg border border-border disabled:opacity-40"><ArrowRight className="h-4 w-4" /></button></div></div>}
        </div>
      </section>
    </div>
    <section aria-label="Legal document version history">
      <div className="mb-3"><h3 className="text-lg font-semibold">Version history</h3><p className="mt-1 text-xs text-muted-foreground">Every published version remains available for review.</p></div>
      {documentsQuery.isLoading ? <div className="h-20 rounded-xl bg-muted shimmer" role="status" aria-label="Loading version history" /> :
        documentsQuery.isError ? null :
          <div className="space-y-6">{TYPES.map((type) => {
            const versions = documents.filter((document) => document.type === type).sort((a, b) => b.version - a.version);
            return <section key={type} aria-label={`${legalLabel(type)} version history`}>
              <h4 className="mb-2 text-sm font-semibold">{legalLabel(type)}</h4>
              {versions.length === 0 ? <p className="rounded-xl border border-dashed border-border bg-card/60 px-5 py-5 text-sm text-muted-foreground">No versions published yet.</p> :
                <div className="overflow-x-auto rounded-xl border border-card-border bg-card"><table className="w-full min-w-[580px] text-left text-xs"><thead className="bg-secondary/70 text-[10px] uppercase tracking-[.14em] text-muted-foreground"><tr>{["Version", "Status", "Publisher", "Published", ""].map((heading, index) => <th key={`${type}-${heading}-${index}`} className="px-4 py-3 font-semibold">{heading}</th>)}</tr></thead><tbody className="divide-y divide-border">{versions.map((document) => <tr key={document.id} className="hover:bg-secondary/30"><td className="px-4 py-3 font-mono">v{document.version}</td><td className="px-4 py-3"><span className={document.status === "active" ? "rounded-full bg-[#D9EEEC] px-2 py-1 font-semibold text-[#0B7570]" : "rounded-full bg-secondary px-2 py-1 font-semibold text-muted-foreground"}>{document.status}</span></td><td className="px-4 py-3 text-muted-foreground">{document.createdByEmail}</td><td className="px-4 py-3 text-muted-foreground">{legalDate(document.createdAt)}</td><td className="px-4 py-3"><button onClick={(event) => { viewTriggerRef.current = event.currentTarget; setViewing(document); setViewOpen(true); }} className="min-h-11 rounded-lg border border-border px-3 font-semibold hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">View</button></td></tr>)}</tbody></table></div>}
            </section>;
          })}</div>}
    </section>
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm publication</AlertDialogTitle>
          <AlertDialogDescription>
            Publish {legalLabel(docType)} version {(activeFor(docType)?.version ?? 0) + 1}? The previous active version will become inactive, and users will be asked to accept the new version.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11">Review content</AlertDialogCancel>
          <AlertDialogAction onClick={publishNow} disabled={publish.isPending} className="min-h-11 bg-primary text-primary-foreground hover:bg-primary/90">Confirm publish</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <LegalDocumentDialog document={viewing} open={viewOpen} onOpenChange={setViewOpen} onClosed={() => { setViewing(null); viewTriggerRef.current?.focus(); }} />
  </section>;
}
