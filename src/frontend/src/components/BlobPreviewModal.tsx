import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { BlobMetadata } from "../types";
import { CopyButton } from "./CopyButton";

interface BlobPreviewModalProps {
  blob: BlobMetadata | null;
  onClose: () => void;
}

const IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/jpeg",
  "image/gif",
]);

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

export function BlobPreviewModal({ blob, onClose }: BlobPreviewModalProps) {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [imgLoading, setImgLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isImage = blob ? IMAGE_MIME_TYPES.has(blob.mimeType) : false;

  useEffect(() => {
    if (!blob || !isImage) {
      setImgSrc(null);
      return;
    }
    setImgLoading(true);
    setImgError(false);
    try {
      const url = blob.blob.getDirectURL();
      setImgSrc(url);
    } catch {
      setImgError(true);
    } finally {
      setImgLoading(false);
    }
  }, [blob, isImage]);

  if (!blob) return null;

  const uploaderText = blob.uploaderPrincipal.toText();

  return (
    <Dialog open={!!blob} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="bg-card border-border max-w-2xl w-full p-0 gap-0 overflow-hidden"
        data-ocid="blob-preview-modal"
      >
        {/* Header */}
        <DialogHeader className="px-5 py-4 border-b border-border flex-row items-start justify-between space-y-0">
          <div className="min-w-0 flex-1">
            <DialogTitle
              className="font-mono text-sm text-foreground truncate pr-6"
              title={blob.filename}
            >
              {blob.filename}
            </DialogTitle>
            <p className="text-xs text-muted-foreground mt-0.5 font-mono">
              {blob.mimeType}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground transition-colors duration-150 mt-0.5 shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh]">
          <div className="p-5 space-y-5">
            {/* Image Preview */}
            {isImage && (
              <div className="bg-muted/30 border border-border rounded-sm flex items-center justify-center min-h-48 overflow-hidden">
                {imgLoading && (
                  <Loader2 className="h-6 w-6 text-muted-foreground animate-spin" />
                )}
                {imgError && (
                  <p className="text-xs text-muted-foreground font-mono">
                    Failed to load preview
                  </p>
                )}
                {imgSrc && !imgLoading && !imgError && (
                  <img
                    src={imgSrc}
                    alt={blob.filename}
                    className="max-w-full max-h-96 object-contain"
                    onError={() => setImgError(true)}
                    data-ocid="blob-preview-image"
                  />
                )}
              </div>
            )}

            {/* Metadata table */}
            <div className="space-y-0 border border-border rounded-sm overflow-hidden">
              <MetaRow label="Blob ID">
                <span className="font-mono text-xs text-foreground truncate">
                  {blob.id}
                </span>
                <CopyButton value={blob.id} iconOnly />
              </MetaRow>
              <MetaRow label="Size">
                <span className="font-mono text-xs text-foreground">
                  {formatBytes(blob.sizeBytes)}
                </span>
              </MetaRow>
              <MetaRow label="Uploader">
                <span
                  className="font-mono text-xs text-foreground truncate"
                  title={uploaderText}
                >
                  {uploaderText.slice(0, 14)}…{uploaderText.slice(-6)}
                </span>
                <CopyButton value={uploaderText} iconOnly />
              </MetaRow>
              <MetaRow label="Uploaded At" last>
                <span className="font-mono text-xs text-foreground">
                  {formatTimestamp(blob.uploadedAt)}
                </span>
              </MetaRow>
            </div>

            {/* Direct URL */}
            {isImage && imgSrc && (
              <div className="space-y-1">
                <p className="text-label text-muted-foreground">Direct URL</p>
                <div className="flex items-center gap-2 bg-muted/30 border border-border rounded-sm px-3 py-2">
                  <span className="font-mono text-xs text-muted-foreground truncate flex-1">
                    {imgSrc}
                  </span>
                  <CopyButton value={imgSrc} iconOnly />
                  <a
                    href={imgSrc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:text-primary/80 font-mono transition-colors shrink-0"
                    data-ocid="blob-preview-external-link"
                  >
                    Open ↗
                  </a>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function MetaRow({
  label,
  children,
  last = false,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={[
        "flex items-center gap-3 px-3 py-2.5 bg-card",
        !last ? "border-b border-border" : "",
      ].join(" ")}
    >
      <span className="text-label text-muted-foreground w-24 shrink-0">
        {label}
      </span>
      <div className="flex items-center gap-2 min-w-0 flex-1">{children}</div>
    </div>
  );
}
