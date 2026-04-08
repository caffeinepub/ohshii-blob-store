import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, RefreshCw, Search, ServerCrash, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { BlobPreviewModal } from "../components/BlobPreviewModal";
import { CopyButton } from "../components/CopyButton";
import { useUploadHistory } from "../hooks/useUploadHistory";
import type { BlobMetadata } from "../types";

const IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/jpeg",
  "image/gif",
]);
const PAGE_SIZE = 50;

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
  return `${p.slice(0, 10)}…${p.slice(-6)}`;
}

export function HistoryPage() {
  const {
    data: history = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useUploadHistory();
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);
  const [previewBlob, setPreviewBlob] = useState<BlobMetadata | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (b) =>
        b.filename.toLowerCase().includes(q) ||
        b.mimeType.toLowerCase().includes(q),
    );
  }, [history, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    setPage(0);
  };

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm text-label text-muted-foreground">
            Audit Trail
          </h1>
          <h2 className="text-base font-display font-semibold text-foreground mt-0.5 tracking-tight">
            Upload History
            {!isLoading && (
              <span className="text-muted-foreground font-mono font-normal ml-2 text-sm">
                ({history.length})
              </span>
            )}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          className="text-muted-foreground hover:text-foreground transition-colors duration-150 p-1"
          aria-label="Refresh"
          data-ocid="history-refresh-btn"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Search bar */}
      <div className="relative" data-ocid="history-search">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Filter by filename or MIME type…"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          className="h-8 pl-8 text-xs font-mono bg-background border-input"
          data-ocid="history-search-input"
        />
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-sm overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[1.5fr_0.8fr_0.8fr_1fr_0.9fr_auto] gap-0 border-b border-border bg-muted/30">
          {[
            "Blob ID",
            "Filename",
            "MIME Type",
            "Size",
            "Uploader",
            "Uploaded At",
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
          <div className="divide-y divide-border" data-ocid="history-loading">
            {Array.from({ length: 8 }, (_, i) => `skel-${i}`).map((key) => (
              <div
                key={key}
                className="grid grid-cols-[1.5fr_0.8fr_0.8fr_1fr_0.9fr_auto] gap-0 px-3 py-3 items-center"
              >
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3.5 w-16" />
                <Skeleton className="h-3.5 w-28" />
                <Skeleton className="h-3.5 w-32" />
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div
            className="flex flex-col items-center gap-3 py-12"
            data-ocid="history-error"
          >
            <ServerCrash className="h-6 w-6 text-destructive" />
            <div className="text-center space-y-1">
              <p className="text-sm text-muted-foreground">
                Failed to load upload history
              </p>
              {error?.message && (
                <p className="text-xs font-mono text-destructive/70 max-w-md break-words">
                  {error.message}
                </p>
              )}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              className="text-xs h-7 font-mono"
              data-ocid="history-retry-btn"
            >
              Retry
            </Button>
          </div>
        )}

        {!isLoading && !isError && history.length === 0 && (
          <div
            className="flex flex-col items-center gap-3 py-12"
            data-ocid="history-empty"
          >
            <div className="h-10 w-10 rounded border border-border flex items-center justify-center">
              <Upload className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm text-foreground font-medium">
                No uploads yet
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Upload history will appear here once canisters start uploading
                blobs.
              </p>
            </div>
          </div>
        )}

        {!isLoading &&
          !isError &&
          history.length > 0 &&
          filtered.length === 0 && (
            <div
              className="flex flex-col items-center gap-3 py-12"
              data-ocid="history-no-results"
            >
              <Search className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No uploads match &quot;{searchQuery}&quot;
              </p>
              <button
                type="button"
                onClick={() => handleSearch("")}
                className="text-xs text-primary hover:text-primary/80 font-mono transition-colors"
              >
                Clear filter
              </button>
            </div>
          )}

        {!isLoading && !isError && paginated.length > 0 && (
          <div
            className="divide-y divide-border"
            data-ocid="history-table-body"
          >
            {paginated.map((blob) => (
              <HistoryRow
                key={blob.id}
                blob={blob}
                onPreview={() => setPreviewBlob(blob)}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !isError && filtered.length > PAGE_SIZE && (
          <div className="border-t border-border px-3 py-2 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Count · {filtered.length} entries
              {searchQuery && ` (filtered from ${history.length})`}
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
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                aria-label="Next page"
              >
                ›
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      <BlobPreviewModal
        blob={previewBlob}
        onClose={() => setPreviewBlob(null)}
      />
    </div>
  );
}

interface HistoryRowProps {
  blob: BlobMetadata;
  onPreview: () => void;
}

function HistoryRow({ blob, onPreview }: HistoryRowProps) {
  const isImage = IMAGE_MIME_TYPES.has(blob.mimeType);
  const uploaderText = blob.uploaderPrincipal.toText();

  return (
    <div
      className="grid grid-cols-[1.5fr_0.8fr_0.8fr_1fr_0.9fr_auto] items-center gap-0 table-row-hover"
      data-ocid="history-row"
    >
      {/* Blob ID */}
      <div className="px-3 py-2.5 flex items-center gap-2 min-w-0">
        <span
          className="font-mono text-xs text-muted-foreground truncate"
          title={blob.id}
        >
          {blob.id.length > 16
            ? `${blob.id.slice(0, 8)}…${blob.id.slice(-6)}`
            : blob.id}
        </span>
        <CopyButton value={blob.id} iconOnly />
      </div>

      {/* Filename */}
      <div className="px-3 py-2.5 min-w-0">
        <span
          className="font-mono text-xs text-foreground truncate block"
          title={blob.filename}
        >
          {blob.filename}
        </span>
      </div>

      {/* MIME Type */}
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

      {/* Uploader Principal */}
      <div className="px-3 py-2.5 flex items-center gap-2 min-w-0">
        <span
          className="font-mono text-xs text-muted-foreground truncate"
          title={uploaderText}
        >
          {truncatePrincipal(uploaderText)}
        </span>
        <CopyButton value={uploaderText} iconOnly />
      </div>

      {/* Uploaded At + preview */}
      <div className="px-3 py-2 flex items-center gap-2">
        <span className="font-mono text-xs text-muted-foreground whitespace-nowrap">
          {formatTimestamp(blob.uploadedAt)}
        </span>
        {isImage && (
          <button
            type="button"
            onClick={onPreview}
            aria-label={`Preview ${blob.filename}`}
            data-ocid="history-preview-btn"
            className="text-primary hover:text-primary/80 transition-colors duration-150 shrink-0"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
