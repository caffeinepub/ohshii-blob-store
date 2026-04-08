import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Loader2, LockKeyhole, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useAdminCheck } from "../hooks/useAdminCheck";

interface AuthGuardProps {
  children: ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { login } = useInternetIdentity();
  const { isAdmin, isInitializing, isAuthenticated, principalText } =
    useAdminCheck();

  if (isInitializing) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="auth-loading"
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground font-mono tracking-wider uppercase">
            Initializing…
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="auth-login-screen"
      >
        <div className="w-full max-w-sm border border-border bg-card p-8 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 rounded border border-primary/30 bg-primary/10 flex items-center justify-center">
              <LockKeyhole className="h-6 w-6 text-primary" />
            </div>
            <div className="text-center space-y-1">
              <h1 className="text-lg font-display font-semibold text-foreground tracking-tight">
                BlobStorage Admin
              </h1>
              <p className="text-sm text-muted-foreground">
                Authenticate with Internet Identity to continue
              </p>
            </div>
          </div>
          <div className="border-t border-border" />
          <button
            type="button"
            onClick={login}
            data-ocid="auth-login-btn"
            className="w-full h-10 bg-primary text-primary-foreground text-sm font-semibold font-display tracking-wide hover:bg-primary/90 transition-colors duration-200 rounded-sm"
          >
            Connect with Internet Identity
          </button>
          <p className="text-xs text-muted-foreground text-center">
            Access restricted to authorized administrators
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="auth-denied-screen"
      >
        <div className="w-full max-w-sm border border-destructive/30 bg-card p-8 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="h-12 w-12 rounded border border-destructive/30 bg-destructive/10 flex items-center justify-center">
              <ShieldAlert className="h-6 w-6 text-destructive" />
            </div>
            <div className="text-center space-y-1">
              <h1 className="text-lg font-display font-semibold text-foreground tracking-tight">
                Access Denied
              </h1>
              <p className="text-sm text-muted-foreground">
                Your principal is not authorized to access this dashboard
              </p>
            </div>
          </div>
          <div className="border-t border-border" />
          <div className="bg-muted/40 border border-border rounded-sm p-3">
            <p className="text-xs font-mono text-muted-foreground break-all">
              {principalText}
            </p>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Contact the system administrator if you believe this is an error
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
