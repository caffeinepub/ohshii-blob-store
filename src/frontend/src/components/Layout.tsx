import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Database,
  FolderOpen,
  History,
  LogOut,
  Server,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import { useAdminCheck } from "../hooks/useAdminCheck";

interface LayoutProps {
  children: ReactNode;
}

const NAV_LINKS = [
  { to: "/registry", label: "Registry", icon: Server },
  { to: "/history", label: "Upload History", icon: History },
  { to: "/storage", label: "Storage", icon: FolderOpen },
  { to: "/guide", label: "Guide", icon: BookOpen },
] as const;

export function Layout({ children }: LayoutProps) {
  const { clear } = useInternetIdentity();
  const { principalText } = useAdminCheck();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const shortPrincipal = principalText
    ? `${principalText.slice(0, 5)}…${principalText.slice(-4)}`
    : null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top nav */}
      <header className="bg-card border-b border-border h-12 flex items-center px-4 gap-4 shrink-0 z-10">
        {/* Brand */}
        <div className="flex items-center gap-2 mr-4" data-ocid="nav-brand">
          <Database className="h-4 w-4 text-primary" />
          <span className="font-display font-semibold text-sm tracking-tight text-foreground">
            BlobStorage
          </span>
          <span className="text-xs font-mono text-primary border border-primary/30 bg-primary/10 px-1.5 py-0.5 rounded-sm">
            ADMIN
          </span>
        </div>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1" data-ocid="nav-links">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => {
            const active = currentPath === to || currentPath.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                data-ocid={`nav-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
                className={[
                  "flex items-center gap-1.5 px-3 h-8 text-xs font-medium rounded-sm transition-colors duration-150",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                ].join(" ")}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Principal + logout */}
        <div className="flex items-center gap-2 ml-auto shrink-0">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          {shortPrincipal && (
            <span
              className="text-xs font-mono text-muted-foreground hidden sm:block"
              title={principalText ?? undefined}
              data-ocid="nav-principal"
            >
              {shortPrincipal}
            </span>
          )}
          <button
            type="button"
            onClick={clear}
            data-ocid="nav-logout-btn"
            className="flex items-center gap-1.5 px-2 h-7 text-xs text-muted-foreground hover:text-foreground border border-border hover:border-border/80 rounded-sm transition-colors duration-150"
          >
            <LogOut className="h-3 w-3" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 bg-background overflow-auto">{children}</main>

      {/* Footer */}
      <footer className="bg-muted/40 border-t border-border h-8 flex items-center justify-center shrink-0">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== "undefined" ? window.location.hostname : "",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
