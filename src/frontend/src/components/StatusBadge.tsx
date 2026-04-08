import { cn } from "@/lib/utils";
import { CanisterStatus } from "../types";

interface StatusBadgeProps {
  status: CanisterStatus;
  className?: string;
}

const statusConfig: Record<
  CanisterStatus,
  { label: string; className: string }
> = {
  [CanisterStatus.pending]: {
    label: "Pending",
    className:
      "bg-[oklch(0.65_0.2_55/0.15)] text-[oklch(0.75_0.18_55)] border border-[oklch(0.65_0.2_55/0.3)]",
  },
  [CanisterStatus.approved]: {
    label: "Approved",
    className:
      "bg-[oklch(0.7_0.18_190/0.15)] text-[oklch(0.75_0.16_190)] border border-[oklch(0.7_0.18_190/0.3)]",
  },
  [CanisterStatus.rejected]: {
    label: "Rejected",
    className:
      "bg-[oklch(0.58_0.23_22/0.15)] text-[oklch(0.65_0.2_22)] border border-[oklch(0.58_0.23_22/0.3)]",
  },
  [CanisterStatus.revoked]: {
    label: "Revoked",
    className:
      "bg-[oklch(0.4_0.01_280/0.4)] text-muted-foreground border border-[oklch(0.35_0.01_280/0.5)]",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-mono font-semibold tracking-wide uppercase",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
