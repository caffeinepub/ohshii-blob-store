import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@caffeineai/core-infrastructure";
import { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Plus, RefreshCw, ServerCrash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { createActor } from "../backend";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { CopyButton } from "../components/CopyButton";
import { StatusBadge } from "../components/StatusBadge";
import {
  useApproveCanister,
  useRegisteredCanisters,
  useRejectCanister,
  useRevokeCanister,
} from "../hooks/useRegisteredCanisters";
import { type CanisterEntry, CanisterStatus } from "../types";

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19);
}

function truncatePrincipal(p: string): string {
  return `${p.slice(0, 10)}…${p.slice(-6)}`;
}

interface ActionState {
  type: "approve" | "reject" | "revoke";
  entry: CanisterEntry;
}

function useRegisterCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (principalText: string) => {
      if (!actor) throw new Error("Actor not ready");
      const target = Principal.fromText(principalText);
      const result = await actor.registerCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    },
  });
}

export function RegistryPage() {
  const {
    data: canisters = [],
    isLoading,
    isError,
    refetch,
  } = useRegisteredCanisters();
  const approveMut = useApproveCanister();
  const rejectMut = useRejectCanister();
  const revokeMut = useRevokeCanister();
  const registerMut = useRegisterCanister();

  const [newPrincipal, setNewPrincipal] = useState("");
  const [principalError, setPrincipalError] = useState("");
  const [pendingAction, setPendingAction] = useState<ActionState | null>(null);

  // Pagination
  const PAGE_SIZE = 20;
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(canisters.length / PAGE_SIZE));
  const paginated = canisters.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleRegister = async () => {
    setPrincipalError("");
    const trimmed = newPrincipal.trim();
    if (!trimmed) {
      setPrincipalError("Principal is required");
      return;
    }
    try {
      Principal.fromText(trimmed);
    } catch {
      setPrincipalError("Invalid principal format");
      return;
    }
    try {
      await registerMut.mutateAsync(trimmed);
      setNewPrincipal("");
      toast.success("Canister registered", {
        description: trimmed,
        duration: 4000,
      });
    } catch (err) {
      toast.error("Registration failed", {
        description: err instanceof Error ? err.message : "Unknown error",
        duration: 5000,
      });
    }
  };

  const confirmAction = async () => {
    if (!pendingAction) return;
    const { type, entry } = pendingAction;
    const principal = entry.principal;
    try {
      if (type === "approve") {
        await approveMut.mutateAsync(principal);
        toast.success("Canister approved");
      } else if (type === "reject") {
        await rejectMut.mutateAsync(principal);
        toast.success("Canister rejected");
      } else if (type === "revoke") {
        await revokeMut.mutateAsync(principal);
        toast.success("Canister revoked");
      }
    } catch (err) {
      toast.error("Action failed", {
        description: err instanceof Error ? err.message : "Unknown error",
        duration: 5000,
      });
    } finally {
      setPendingAction(null);
    }
  };

  const isMutating =
    approveMut.isPending || rejectMut.isPending || revokeMut.isPending;

  const actionMeta: Record<
    ActionState["type"],
    {
      title: string;
      desc: string;
      label: string;
      variant: "default" | "destructive";
    }
  > = {
    approve: {
      title: "Approve Canister",
      desc: "This canister will be allowed to upload blobs. You can revoke access later.",
      label: "Approve",
      variant: "default",
    },
    reject: {
      title: "Reject Canister",
      desc: "This registration will be rejected. The canister will not have upload access.",
      label: "Reject",
      variant: "destructive",
    },
    revoke: {
      title: "Revoke Access",
      desc: "This canister's upload access will be revoked immediately.",
      label: "Revoke",
      variant: "destructive",
    },
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm text-label text-muted-foreground">
            Management
          </h1>
          <h2 className="text-base font-display font-semibold text-foreground mt-0.5 tracking-tight">
            Canister Registry
            {!isLoading && (
              <span className="text-muted-foreground font-mono font-normal ml-2 text-sm">
                ({canisters.length})
              </span>
            )}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-muted-foreground hover:text-foreground transition-colors duration-150 p-1"
          aria-label="Refresh"
          data-ocid="registry-refresh-btn"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Registration form */}
      <div
        className="bg-card border border-border rounded-sm p-4"
        data-ocid="registry-add-form"
      >
        <h3 className="text-xs font-semibold text-label text-muted-foreground mb-3">
          Register New Canister
        </h3>
        <div className="flex gap-2 items-start">
          <div className="flex-1 min-w-0">
            <Input
              placeholder="xxxxx-xxxxx-xxxxx-xxxxx-cai"
              value={newPrincipal}
              onChange={(e) => {
                setNewPrincipal(e.target.value);
                if (principalError) setPrincipalError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleRegister()}
              className={[
                "h-8 text-xs font-mono bg-background border-input",
                principalError
                  ? "border-destructive focus-visible:ring-destructive"
                  : "",
              ].join(" ")}
              data-ocid="registry-principal-input"
              aria-label="Canister principal"
            />
            {principalError && (
              <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3 shrink-0" />
                {principalError}
              </p>
            )}
          </div>
          <Button
            onClick={handleRegister}
            disabled={registerMut.isPending}
            size="sm"
            className="h-8 text-xs font-mono shrink-0 gap-1"
            data-ocid="registry-submit-btn"
          >
            <Plus className="h-3.5 w-3.5" />
            {registerMut.isPending ? "Submitting…" : "Register"}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-sm overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1fr_0.7fr_1fr_1fr_auto] gap-0 border-b border-border bg-muted/30">
          {[
            "Principal",
            "Status",
            "Registered At",
            "Updated At",
            "Actions",
          ].map((h) => (
            <div
              key={h}
              className="px-3 py-2 text-label text-muted-foreground text-xs"
            >
              {h}
            </div>
          ))}
        </div>

        {isLoading && (
          <div className="divide-y divide-border" data-ocid="registry-loading">
            {Array.from({ length: 5 }, (_, i) => `skel-${i}`).map((key) => (
              <div
                key={key}
                className="grid grid-cols-[1fr_0.7fr_1fr_1fr_auto] gap-0 px-3 py-3"
              >
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div
            className="flex flex-col items-center gap-3 py-12"
            data-ocid="registry-error"
          >
            <ServerCrash className="h-6 w-6 text-destructive" />
            <p className="text-sm text-muted-foreground">
              Failed to load registry
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="text-xs h-7 font-mono"
              data-ocid="registry-retry-btn"
            >
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && canisters.length === 0 && (
          <div
            className="flex flex-col items-center gap-3 py-12"
            data-ocid="registry-empty"
          >
            <div className="h-10 w-10 rounded border border-border flex items-center justify-center">
              <Plus className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm text-foreground font-medium">
                No canisters registered
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Register a canister principal above to grant upload access.
              </p>
            </div>
          </div>
        )}

        {!isLoading && !isError && paginated.length > 0 && (
          <div
            className="divide-y divide-border"
            data-ocid="registry-table-body"
          >
            {paginated.map((entry) => {
              const pText = entry.principal.toText();
              return (
                <RegistryRow
                  key={pText}
                  entry={entry}
                  principalText={pText}
                  isMutating={isMutating}
                  onAction={(type) => setPendingAction({ type, entry })}
                />
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !isError && totalPages > 1 && (
          <div className="border-t border-border px-3 py-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Shows · {paginated.length} of {canisters.length} entries
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-6 w-6 p-0 text-xs font-mono"
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                aria-label="Previous page"
              >
                ‹
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i).map((i) => (
                <Button
                  key={`page-${i}`}
                  variant={i === page ? "default" : "outline"}
                  size="sm"
                  className="h-6 w-6 p-0 text-xs font-mono"
                  onClick={() => setPage(i)}
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="h-6 w-6 p-0 text-xs font-mono"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                aria-label="Next page"
              >
                ›
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Confirm dialog */}
      {pendingAction && (
        <ConfirmDialog
          open={!!pendingAction}
          onOpenChange={(open) => !open && setPendingAction(null)}
          title={actionMeta[pendingAction.type].title}
          description={actionMeta[pendingAction.type].desc}
          confirmLabel={actionMeta[pendingAction.type].label}
          confirmVariant={actionMeta[pendingAction.type].variant}
          onConfirm={confirmAction}
          isLoading={isMutating}
        />
      )}
    </div>
  );
}

interface RegistryRowProps {
  entry: CanisterEntry;
  principalText: string;
  isMutating: boolean;
  onAction: (type: "approve" | "reject" | "revoke") => void;
}

function RegistryRow({
  entry,
  principalText,
  isMutating,
  onAction,
}: RegistryRowProps) {
  return (
    <div
      className="grid grid-cols-[1fr_0.7fr_1fr_1fr_auto] items-center gap-0 table-row-hover"
      data-ocid="registry-row"
    >
      {/* Principal */}
      <div className="px-3 py-2.5 flex items-center gap-2 min-w-0">
        <span
          className="font-mono text-xs text-foreground truncate"
          title={principalText}
        >
          {truncatePrincipal(principalText)}
        </span>
        <CopyButton value={principalText} iconOnly />
      </div>

      {/* Status */}
      <div className="px-3 py-2.5">
        <StatusBadge status={entry.status} />
      </div>

      {/* Registered At */}
      <div className="px-3 py-2.5">
        <span className="font-mono text-xs text-muted-foreground">
          {formatTimestamp(entry.registeredAt)}
        </span>
      </div>

      {/* Updated At */}
      <div className="px-3 py-2.5">
        <span className="font-mono text-xs text-muted-foreground">
          {formatTimestamp(entry.updatedAt)}
        </span>
      </div>

      {/* Actions */}
      <div className="px-3 py-2 flex items-center gap-1.5">
        {entry.status === CanisterStatus.pending && (
          <>
            <ActionBtn
              label="Approve"
              variant="approve"
              disabled={isMutating}
              onClick={() => onAction("approve")}
              ocid="registry-approve-btn"
            />
            <ActionBtn
              label="Reject"
              variant="reject"
              disabled={isMutating}
              onClick={() => onAction("reject")}
              ocid="registry-reject-btn"
            />
          </>
        )}
        {entry.status === CanisterStatus.approved && (
          <ActionBtn
            label="Revoke"
            variant="revoke"
            disabled={isMutating}
            onClick={() => onAction("revoke")}
            ocid="registry-revoke-btn"
          />
        )}
        {(entry.status === CanisterStatus.rejected ||
          entry.status === CanisterStatus.revoked) && (
          <span className="text-xs text-muted-foreground font-mono">—</span>
        )}
      </div>
    </div>
  );
}

interface ActionBtnProps {
  label: string;
  variant: "approve" | "reject" | "revoke";
  disabled: boolean;
  onClick: () => void;
  ocid: string;
}

function ActionBtn({
  label,
  variant,
  disabled,
  onClick,
  ocid,
}: ActionBtnProps) {
  const styles = {
    approve:
      "border-[oklch(0.7_0.18_190/0.4)] text-[oklch(0.75_0.16_190)] hover:bg-[oklch(0.7_0.18_190/0.1)]",
    reject:
      "border-[oklch(0.58_0.23_22/0.4)] text-[oklch(0.65_0.2_22)] hover:bg-[oklch(0.58_0.23_22/0.1)]",
    revoke:
      "border-[oklch(0.58_0.23_22/0.4)] text-[oklch(0.65_0.2_22)] hover:bg-[oklch(0.58_0.23_22/0.1)]",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-ocid={ocid}
      className={[
        "h-6 px-2 text-xs font-mono border rounded-sm transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
        styles[variant],
      ].join(" ")}
    >
      {label}
    </button>
  );
}
