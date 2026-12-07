import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { AlertCircle, ArrowUpRight, Info, ShieldCheck } from "lucide-react";
import {
  useGetAuthStatus,
  getGetAuthStatusQueryKey,
  useGetCurrentUser,
  getGetCurrentUserQueryKey,
} from "@workspace/api-client-react";
import { LensMark, QueryError, Wordmark } from "@/components/brand";
import { LegalDocumentLinks } from "@/components/legal-documents";
import { goToLogin, usePageMeta } from "@/lib/page-meta";

const ERRORS: Record<string, { title: string; body: string }> = {
  not_configured: { title: "Sign-in unavailable", body: "Google sign-in is not configured yet. Please try again once an administrator has finished setup." },
  service_account: { title: "Service accounts cannot sign in", body: "This Google identity is a service account. Competitor Lens only accepts sign-in from a person's own Google account." },
  blocked: { title: "Access has been blocked", body: "This account has been blocked from Competitor Lens. Contact your administrator if you believe this is a mistake." },
  oauth_failed: { title: "Google sign-in did not complete", body: "We could not finish signing you in with Google. Please try again." },
  invalid_state: { title: "Sign-in session expired", body: "The sign-in request expired or was opened in another tab. Start again from this page." },
  email_conflict: { title: "Email already linked", body: "This email is already associated with a different Google identity. Contact your administrator to resolve it." },
  legal_unavailable: { title: "Sign-in is not open yet", body: "Please try again later." },
};

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="h-[18px] w-[18px]" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export default function LoginPage() {
  usePageMeta(
    "Sign in — Competitor Lens",
    "Sign in to Competitor Lens with Google. Workspace access requires administrator approval.",
  );
  const [, setLocation] = useLocation();
  const [navigating, setNavigating] = useState(false);
  const errorCode = new URLSearchParams(window.location.search).get("error");
  const err = errorCode ? ERRORS[errorCode] ?? { title: "Sign-in failed", body: "Something went wrong while signing you in. Please try again." } : null;

  const status = useGetAuthStatus({ query: { queryKey: getGetAuthStatusQueryKey(), refetchInterval: 15000 } });
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });

  useEffect(() => {
    if (session.data?.user) setLocation("/", { replace: true });
  }, [session.data, setLocation]);

  const configured = status.data?.configured === true;
  const disabled = !configured || navigating;

  return (
    <div className="grain min-h-[100dvh] grid lg:grid-cols-[1.1fr_1fr] bg-background">
      {/* Left: dark teal identity panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[hsl(190_50%_12%)] p-12 text-[hsl(180_20%_90%)]">
        <div className="lens-grid absolute inset-0" />
        <div className="pointer-events-none absolute -right-40 top-1/2 h-[560px] w-[560px] -translate-y-1/2 rounded-full border border-[hsl(176_50%_60%/.18)] spin-slow">
          <div className="absolute inset-16 rounded-full border border-dashed border-[hsl(176_50%_60%/.22)]" />
          <div className="absolute inset-40 rounded-full bg-[hsl(176_55%_45%/.14)]" />
          <div className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1 rounded-full bg-[hsl(176_60%_60%)]" />
        </div>
        <div className="relative rise"><Wordmark light /></div>
        <div className="relative max-w-md rise" style={{ animationDelay: "120ms" }}>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[hsl(176_50%_62%)]">Market research workspace</p>
          <h1 className="font-display mt-5 text-[56px] leading-[1.02] text-[hsl(180_25%_96%)]">
            See the market <em className="text-[hsl(176_55%_68%)]">as it is</em>, not as the pitch decks say.
          </h1>
          <p className="mt-6 text-[15px] leading-relaxed text-[hsl(185_15%_70%)]">
            A quiet place for marketers to study software competitors with clarity. Workspace access is approved by an administrator.
          </p>
        </div>
        <p className="relative font-mono text-[11px] text-[hsl(185_15%_55%)]">Secure access · market intelligence</p>
      </aside>

      {/* Right: sign-in */}
      <main className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden mb-12 rise"><Wordmark /></div>
          <div className="rise" style={{ animationDelay: "200ms" }}>
            <h2 className="font-display text-[40px] leading-none">Welcome back</h2>
            <p className="mt-3 text-sm text-muted-foreground">Use your Google account to access your workspace.</p>
          </div>

          {err && (
            <div className="rise mt-8 flex gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4" role="alert" data-testid="status-login-error">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              <div>
                <p className="text-sm font-semibold text-destructive">{err.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{err.body}</p>
              </div>
            </div>
          )}

          <div className="mt-8 rise" style={{ animationDelay: "280ms" }}>
            {status.isLoading ? (
              <div className="h-[52px] rounded-xl bg-muted shimmer" data-testid="status-loading" />
            ) : status.isError ? (
              <QueryError
                title="Could not reach Competitor Lens"
                detail="We could not check sign-in availability. Check your connection and retry."
                onRetry={() => status.refetch()}
                retrying={status.isFetching}
              />
            ) : (
              <>
                <button
                  data-testid="button-google-signin"
                  disabled={disabled}
                  onClick={() => {
                    if (!status.data) return;
                    setNavigating(true);
                    goToLogin(status.data.loginUrl);
                  }}
                  className="group relative flex h-[52px] w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-border bg-card text-[15px] font-semibold shadow-[0_1px_0_hsl(190_40%_20%/.04),0_8px_24px_-12px_hsl(186_60%_20%/.25)] transition-all duration-200 hover:-translate-y-px hover:border-primary/40 hover:shadow-[0_14px_30px_-14px_hsl(186_60%_20%/.45)] active:translate-y-0 active:scale-[.99] disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:translate-y-0 disabled:hover:border-border"
                >
                  <span className="absolute inset-y-0 left-0 w-1 bg-primary scale-y-0 origin-bottom transition-transform duration-300 group-enabled:group-hover:scale-y-100" />
                  <GoogleG />
                  {navigating ? "Opening Google" : "Sign in with Google"}
                  <ArrowUpRight className="h-4 w-4 opacity-0 -translate-x-1 transition-all group-enabled:group-hover:opacity-60 group-enabled:group-hover:translate-x-0" />
                </button>
                {!configured && (
                  <div className="mt-4 flex gap-3 rounded-xl border border-border bg-secondary/60 p-4" data-testid="status-not-configured">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <p className="text-sm font-semibold">Google sign-in is not configured yet</p>
                      <p className="mt-1 text-sm text-muted-foreground">An administrator needs to finish setup. This page checks again every 15 seconds.</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          <div className="mt-10 flex items-start gap-3 border-t border-border pt-6 text-xs text-muted-foreground rise" style={{ animationDelay: "360ms" }}>
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
            <p>New accounts wait for administrator approval before they can use the workspace. Service accounts are not accepted.</p>
          </div>
          <LensMark className="mt-14 h-5 w-5 text-border" />
          <LegalDocumentLinks className="mt-5 border-t border-border pt-4" />
        </div>
      </main>
    </div>
  );
}
