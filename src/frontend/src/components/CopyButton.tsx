import { cn } from "@/lib/utils";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface CopyButtonProps {
  value: string;
  className?: string;
  iconOnly?: boolean;
}

export function CopyButton({
  value,
  className,
  iconOnly = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : "Copy to clipboard"}
      data-ocid="copy-btn"
      className={cn(
        "inline-flex items-center gap-1 transition-colors duration-150 shrink-0",
        iconOnly
          ? "text-muted-foreground hover:text-foreground p-0.5"
          : "text-xs text-muted-foreground hover:text-foreground border border-border hover:border-border/80 px-1.5 py-0.5 rounded-sm",
        className,
      )}
    >
      {copied ? (
        <Check className="h-3 w-3 text-primary" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
      {!iconOnly && <span>{copied ? "Copied" : "Copy"}</span>}
    </button>
  );
}
