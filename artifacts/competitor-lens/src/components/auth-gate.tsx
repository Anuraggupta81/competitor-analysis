import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import { getGetCurrentUserQueryKey, useGetCurrentUser } from "@workspace/api-client-react";
import { QueryError, Wordmark } from "@/components/brand";

export type AccessMode = "approved" | "pending" | "blocked" | "admin";

export function AuthGate({ mode, children }: { mode: AccessMode; children: ReactNode }) {
  const [, setLocation] = useLocation();
  const session = useGetCurrentUser({ query: { queryKey: getGetCurrentUserQueryKey() } });
  const user = session.data?.user;

  useEffect(() => {
    if (!session.isSuccess) return;
    if (!user) {
      setLocation(session.data?.consentRequired ? "/consent" : "/login", { replace: true });
      return;
    }
    if (session.data?.consentRequired) {
      setLocation("/consent", { replace: true });
      return;
    }
    if (user.status === "blocked") {
      if (mode !== "blocked") setLocation("/blocked", { replace: true });
      return;
    }
    if (user.status === "pending") {
      if (mode !== "pending") setLocation("/pending", { replace: true });
      return;
    }
    if (user.status === "approved") {
      if (mode === "pending" || mode === "blocked") setLocation("/", { replace: true });
      else if (mode === "admin" && user.role !== "admin") setLocation("/", { replace: true });
    }
  }, [session.isSuccess, user, mode, session.data?.consentRequired, setLocation]);

  const allowed = user?.status === "approved" && session.data?.canAccess &&
    !session.data?.consentRequired && (mode !== "admin" || user.role === "admin");
  const statusAllowed = (mode === "pending" && user?.status === "pending") ||
    (mode === "blocked" && user?.status === "blocked");

  if (session.isLoading || (session.isSuccess && !allowed && !statusAllowed)) {
    return (
      <div className="min-h-[100dvh] bg-background px-6 py-16" data-testid="status-auth-loading">
        <div className="mx-auto max-w-5xl">
          <div className="h-8 w-40 rounded bg-muted shimmer" />
          <div className="mt-16 h-4 w-28 rounded bg-muted shimmer" />
          <div className="mt-5 h-12 max-w-xl rounded-lg bg-muted shimmer" />
          <div className="mt-8 h-44 rounded-2xl bg-muted shimmer" />
        </div>
      </div>
    );
  }
  if (session.isError) {
    return (
      <div className="min-h-[100dvh] bg-background px-6 py-16">
        <div className="mx-auto max-w-md space-y-8">
          <Wordmark />
          <QueryError title="We couldn't confirm your access" detail="Your session could not be checked. Retry to continue securely." onRetry={() => session.refetch()} retrying={session.isFetching} />
        </div>
      </div>
    );
  }
  return allowed || statusAllowed ? <>{children}</> : null;
}
