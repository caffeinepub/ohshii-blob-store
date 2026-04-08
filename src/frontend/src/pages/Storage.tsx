import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Database,
  DollarSign,
  FileStack,
  RefreshCw,
  ServerCrash,
  Trash2,
  Upload,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { CopyButton } from "../components/CopyButton";
import { useDeleteBlob } from "../hooks/useDeleteBlob";
import { useStorageStats } from "../hooks/useStorageStats";
import { useUploadHistory } from "../hooks/useUploadHistory";
import type { BlobMetadata } from "../types";

const PAGE_SIZE = 50;
// ICP storage pricing: ~$0.00004 per GB-month
const PRICE_PER_GB_MONTH = 0.00004;

function formatBytes(bytes: bigint): string {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19);
}

function truncatePrincipal(p: string): string {
  if (p.length <= 12) return p;
  return `${p.slice(0, 6)}…${p.slice(-4)}`;
}

function estimateMonthlyCost(totalBytes: bigint): string {
  const gb = Number(totalBytes) / (1024 * 1024 * 1024);
  const cost = gb * PRICE_PER_GB_MONTH;
  if (cost < 0.000001) return "$0.00";
  if (cost < 0.01) return `$${cost.toFixed(6)}`;
  return `$${cost.toFixed(4)}`;
}

export function StoragePage() {
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats,
  } = useStorageStats();

  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    refetch: refetchHistory,
  } = useUploadHistory();

  const { deleteBlob, isDeleting } = useDeleteBlob();

  const [pendingDelete, setPendingDelete] = useState<BlobMetadata | null>(null);
  const [page, setPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(history.length / PAGE_SIZE));
  const paginated = history.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleRefresh = () => {
    refetchStats();
    refetchHistory();
  };

  const handleDeleteConfirm = () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    deleteBlob(target.id, {
      onSuccess: () => {
        toast.success("Blob deleted", {
          description: target.filename,
          duration: 4000,
        });
      },
      onError: (err) => {
        toast.error("Delete failed", {
          description: err instanceof Error ? err.message : "Unknown error",
          duration: 5000,
        });
      },
    });
  };

  // Merge filesByCanister and bytesByCanister by principal text
  const canisterBreakdown = (() => {
    if (!stats) return [];
    const filesMap = new Map<string, bigint>();
    const bytesMap = new Map<string, bigint>();
    for (const [p, count] of stats.filesByCanister) {
      filesMap.set(p.toText(), count);
    }
    for (const [p, bytes] of stats.bytesByCanister) {
      bytesMap.set(p.toText(), bytes);
    }
    const principals = new Set([...filesMap.keys(), ...bytesMap.keys()]);
    return Array.from(principals).map((pText) => ({
      principal: pText,
      files: filesMap.get(pText) ?? 0n,
      bytes: bytesMap.get(pText) ?? 0n,
    }));
  })();

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm text-label text-muted-foreground">
            Administration
          </h1>
          <h2 className="text-base font-display font-semibold text-foreground mt-0.5 tracking-tight">
            Storage Management
          </h2>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          className="text-muted-foreground hover:text-foreground transition-colors duration-150 p-1"
          aria-label="Refresh"
          data-ocid="storage-refresh-btn"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Usage Overview Cards */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        data-ocid="storage-overview-cards"
      >
        <StatCard
          icon={<FileStack className="h-4 w-4" />}
          label="Total Files"
          value={
            statsLoading
              ? null
              : statsError
                ? "—"
                : stats
                  ? String(stats.totalFiles)
                  : "0"
          }
          ocid="storage-total-files"
        />
        <StatCard
          icon={<Database className="h-4 w-4" />}
          label="Storage Used"
          value={
            statsLoading
              ? null
              : statsError
                ? "—"
                : stats
                  ? formatBytes(stats.totalBytes)
                  : "0 B"
          }
          ocid="storage-total-bytes"
        />
        <StatCard
          icon={<DollarSign className="h-4 w-4" />}
          label="Est. Monthly Cost"
          value={
            statsLoading
              ? null
              : statsError
                ? "—"
                : stats
                  ? estimateMonthlyCost(stats.totalBytes)
                  : "$0.00"
          }
          subtext="ICP storage · per GB-month"
          ocid="storage-monthly-cost"
        />
      </div>

      {/* Per-Canister Breakdown */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground mb-2 text-label">
          Per-Canister Breakdown
        </h3>
        <div className="bg-card border border-border rounded-sm overflow-hidden">
          <div className="grid grid-cols-[1fr_0.5fr_0.7fr] gap-0 border-b border-border bg-muted/30">
            {["Canister Principal", "Files", "Storage Used"].map((h) => (
              <div
                key={h}
                className="px-3 py-2 text-label text-muted-foreground text-xs"
              >
                {h}
              </div>
            ))}
          </div>

          {statsLoading && (
            <div
              className="divide-y divide-border"
              data-ocid="storage-breakdown-loading"
            >
              {Array.from({ length: 3 }, (_, i) => `skel-${i}`).map((key) => (
                <div
                  key={key}
                  className="grid grid-cols-[1fr_0.5fr_0.7fr] gap-0 px-3 py-3 items-center"
                >
                  <Skeleton className="h-3.5 w-48" />
                  <Skeleton className="h-3.5 w-10" />
                  <Skeleton className="h-3.5 w-20" />
                </div>
              ))}
            </div>
          )}

          {statsError && (
            <div
              className="flex flex-col items-center gap-3 py-10"
              data-ocid="storage-breakdown-error"
            >
              <ServerCrash className="h-5 w-5 text-destructive" />
              <p className="text-xs text-muted-foreground">
                Failed to load storage stats
              </p>
            </div>
          )}

          {!statsLoading && !statsError && canisterBreakdown.length === 0 && (
            <div
              className="flex flex-col items-center gap-2 py-10"
              data-ocid="storage-breakdown-empty"
            >
              <Database className="h-5 w-5 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                No per-canister data available yet
              </p>
            </div>
          )}

          {!statsLoading && !statsError && canisterBreakdown.length > 0 && (
            <div
              className="divide-y divide-border"
              data-ocid="storage-breakdown-table"
            >
              {canisterBreakdown.map((row) => (
                <div
                  key={row.principal}
                  className="grid grid-cols-[1fr_0.5fr_0.7fr] items-center gap-0 table-row-hover"
                  data-ocid="storage-breakdown-row"
                >
                  <div className="px-3 py-2.5 flex items-center gap-2 min-w-0">
                    <span
                      className="font-mono text-xs text-foreground truncate"
                      title={row.principal}
                    >
                      {truncatePrincipal(row.principal)}
                    </span>
                    <CopyButton value={row.principal} iconOnly />
                  </div>
                  <div className="px-3 py-2.5">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {String(row.files)}
                    </span>
                  </div>
                  <div className="px-3 py-2.5">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {formatBytes(row.bytes)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Files Table */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground mb-2 text-label">
          All Files
          {!historyLoading && history.length > 0 && (
            <span className="font-mono font-normal ml-1.5">
              ({history.length})
            </span>
          )}
        </h3>
        <div className="bg-card border border-border rounded-sm overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1.2fr_0.7fr_0.6fr_1fr_0.9fr_auto] gap-0 border-b border-border bg-muted/30">
            {[
              "File Name",
              "Type",
              "Size",
              "Uploaded By",
              "Date",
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

          {historyLoading && (
            <div
              className="divide-y divide-border"
              data-ocid="storage-files-loading"
            >
              {Array.from({ length: 5 }, (_, i) => `skel-${i}`).map((key) => (
                <div
                  key={key}
                  className="grid grid-cols-[1.2fr_0.7fr_0.6fr_1fr_0.9fr_auto] gap-0 px-3 py-3 items-center"
                >
                  <Skeleton className="h-3.5 w-36" />
                  <Skeleton className="h-3.5 w-20" />
                  <Skeleton className="h-3.5 w-14" />
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          )}

          {historyError && (
            <div
              className="flex flex-col items-center gap-3 py-12"
              data-ocid="storage-files-error"
            >
              <ServerCrash className="h-6 w-6 text-destructive" />
              <p className="text-sm text-muted-foreground">
                Failed to load file list
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchHistory()}
                className="text-xs h-7 font-mono"
                data-ocid="storage-files-retry-btn"
              >
                Retry
              </Button>
            </div>
          )}

          {!historyLoading && !historyError && history.length === 0 && (
            <div
              className="flex flex-col items-center gap-3 py-12"
              data-ocid="storage-files-empty"
            >
              <div className="h-10 w-10 rounded border border-border flex items-center justify-center">
                <Upload className="h-5 w-5 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm text-foreground font-medium">
                  No files stored yet
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Files uploaded by whitelisted canisters will appear here.
                </p>
              </div>
            </div>
          )}

          {!historyLoading && !historyError && paginated.length > 0 && (
            <div
              className="divide-y divide-border"
              data-ocid="storage-files-table-body"
            >
              {paginated.map((blob) => (
                <StorageFileRow
                  key={blob.id}
                  blob={blob}
                  isDeleting={isDeleting}
                  onDelete={() => setPendingDelete(blob)}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!historyLoading && !historyError && totalPages > 1 && (
            <div className="border-t border-border px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Count · {history.length} files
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
                <span className="text-xs font-mono text-muted-foreground px-2">
                  {page + 1} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-6 w-6 p-0 text-xs font-mono"
                  disabled={page >= totalPages - 1}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages - 1, p + 1))
                  }
                  aria-label="Next page"
                >
                  ›
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm Dialog */}
      {pendingDelete && (
        <ConfirmDialog
          open={!!pendingDelete}
          onOpenChange={(open) => !open && setPendingDelete(null)}
          title="Delete Blob"
          description={`"${pendingDelete.filename}" will be permanently deleted and cannot be recovered.`}
          confirmLabel="Delete"
          confirmVariant="destructive"
          onConfirm={handleDeleteConfirm}
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | null;
  subtext?: string;
  ocid: string;
}

function StatCard({ icon, label, value, subtext, ocid }: StatCardProps) {
  return (
    <div
      className="bg-card border border-border rounded-sm p-4 space-y-2"
      data-ocid={ocid}
    >
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs text-label">{label}</span>
      </div>
      {value === null ? (
        <Skeleton className="h-6 w-24 mt-1" />
      ) : (
        <p className="text-xl font-display font-semibold text-foreground tabular-nums tracking-tight">
          {value}
        </p>
      )}
      {subtext && (
        <p className="text-xs text-muted-foreground font-mono">{subtext}</p>
      )}
    </div>
  );
}

interface StorageFileRowProps {
  blob: BlobMetadata;
  isDeleting: boolean;
  onDelete: () => void;
}

function StorageFileRow({ blob, isDeleting, onDelete }: StorageFileRowProps) {
  const uploaderText = blob.uploaderPrincipal.toText();
  const directURL = blob.blob.getDirectURL();

  return (
    <div
      className="grid grid-cols-[1.2fr_0.7fr_0.6fr_1fr_0.9fr_auto] items-center gap-0 table-row-hover"
      data-ocid="storage-file-row"
    >
      {/* File Name */}
      <div className="px-3 py-2.5 min-w-0">
        <span
          className="font-mono text-xs text-foreground truncate block"
          title={blob.filename}
        >
          {blob.filename}
        </span>
      </div>

      {/* Type */}
      <div className="px-3 py-2.5 min-w-0">
        <span className="font-mono text-xs text-muted-foreground truncate block">
          {blob.mimeType}
        </span>
      </div>

      {/* Size */}
      <div className="px-3 py-2.5">
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {formatBytes(blob.sizeBytes)}
        </span>
      </div>

      {/* Uploaded By */}
      <div className="px-3 py-2.5 flex items-center gap-2 min-w-0">
        <span
          className="font-mono text-xs text-muted-foreground truncate"
          title={uploaderText}
        >
          {truncatePrincipal(uploaderText)}
        </span>
        <CopyButton value={uploaderText} iconOnly />
      </div>

      {/* Date */}
      <div className="px-3 py-2.5">
        <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
          {formatTimestamp(blob.uploadedAt)}
        </span>
      </div>

      {/* Actions */}
      <div className="px-3 py-2 flex items-center gap-1.5">
        <CopyButton
          value={directURL}
          className="h-6 px-2 text-xs font-mono border border-border rounded-sm text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors duration-150"
          iconOnly={false}
        />
        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          aria-label={`Delete ${blob.filename}`}
          data-ocid="storage-delete-btn"
          className="h-6 w-6 flex items-center justify-center border border-destructive/40 text-destructive hover:bg-destructive/10 rounded-sm transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
