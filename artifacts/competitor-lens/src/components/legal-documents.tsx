import { useRef, useState } from "react";
import { format } from "date-fns";
import ReactMarkdown from "react-markdown";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { FileText, ShieldCheck } from "lucide-react";
import {
  getGetActiveLegalDocumentsQueryKey,
  getGetCurrentUserQueryKey,
  useGetActiveLegalDocuments,
  useGetCurrentUser,
  type ActiveLegalDocument,
} from "@workspace/api-client-react";

export type LegalType = "privacy_notice" | "terms_conditions";
export const legalLabel = (type: LegalType) => type === "privacy_notice" ? "Privacy Notice" : "Terms & Conditions";
export function legalDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : format(date, "d MMMM yyyy");
}

export function MarkdownBody({ content }: { content: string }) {
  return <div className="prose prose-sm max-w-none text-foreground prose-headings:font-display prose-headings:font-normal prose-a:text-primary prose-a:underline prose-strong:text-foreground prose-li:marker:text-primary">
    <ReactMarkdown>{content}</ReactMarkdown>
  </div>;
}

export function LegalDocumentDialog({ document, acceptedVersion, acceptedAt, open, onOpenChange, onClosed }: {
  document: ActiveLegalDocument | null;
  acceptedVersion?: number | null;
  acceptedAt?: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onClosed?: () => void;
}) {
  if (!document) return null;
  const different = acceptedVersion != null && acceptedVersion !== document.version;
  return <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#102E30]/65 backdrop-blur-sm" />
      <DialogPrimitive.Content aria-describedby="legal-document-description" onCloseAutoFocus={(event) => { event.preventDefault(); onClosed?.(); }} className="fixed left-1/2 top-1/2 z-50 flex max-h-[88dvh] w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_28px_90px_-30px_hsl(190_45%_8%/.45)] focus:outline-none">
        <header className="flex items-start justify-between gap-4 border-b border-border bg-[hsl(181_28%_95%)] px-5 py-5 sm:px-7">
          <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-primary">Competitor Lens · legal</p>
            <DialogPrimitive.Title className="font-display mt-2 text-3xl">{legalLabel(document.type)} <span className="font-sans text-sm font-semibold text-muted-foreground">v{document.version}</span></DialogPrimitive.Title>
            <p id="legal-document-description" className="mt-1 text-xs text-muted-foreground">Published {legalDate(document.createdAt)}</p>
            {different && <p className="mt-3 rounded-lg border border-amber-700/20 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950">You accepted version {acceptedVersion} on {acceptedAt ? legalDate(acceptedAt) : "a date not recorded"}.</p>}
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7" data-testid="legal-document-content"><MarkdownBody content={document.content} /></div>
        <footer className="flex justify-end border-t border-border px-5 py-4 sm:px-7">
          <DialogPrimitive.Close className="min-h-11 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">Close</DialogPrimitive.Close>
        </footer>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}

export function LegalDocumentLinks({ className = "" }: { className?: string }) {
  const query = useGetActiveLegalDocuments({ query: { queryKey: getGetActiveLegalDocumentsQueryKey() } });
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });
  const [selected, setSelected] = useState<ActiveLegalDocument | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const findDoc = (type: LegalType) => query.data?.documents.find((document) => document.type === type) ?? null;
  return <div className={className} aria-label="Legal documents">
    {query.isLoading ? <span className="text-xs text-muted-foreground" role="status">Loading legal documents…</span> : query.isError ? <button type="button" onClick={() => query.refetch()} className="min-h-11 text-xs font-semibold text-primary underline underline-offset-4">Retry legal links</button> :
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {(["privacy_notice", "terms_conditions"] as const).map((type) => {
          const document = findDoc(type);
          return document ? <button key={type} type="button" onClick={(event) => { triggerRef.current = event.currentTarget; setSelected(document); setDialogOpen(true); }} data-testid={`link-legal-${type}`} className="min-h-11 text-xs font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">{legalLabel(type)} <span className="font-mono text-[10px]">v{document.version}</span></button> : <span key={type} className="text-xs text-muted-foreground">{legalLabel(type)} unavailable</span>;
        })}
      </div>}
    <LegalDocumentDialog
      document={selected}
      acceptedVersion={selected?.type === "privacy_notice" ? session.data?.pnVersion : session.data?.tcVersion}
      acceptedAt={selected?.type === "privacy_notice" ? session.data?.pnAcceptedAt : session.data?.tcAcceptedAt}
      open={dialogOpen}
      onOpenChange={setDialogOpen}
      onClosed={() => { setSelected(null); triggerRef.current?.focus(); }}
    />
  </div>;
}

export function LegalTrustMark() {
  return <span className="inline-flex items-center gap-2 text-[11px] text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" />Your workspace documents are versioned and recorded.</span>;
}
