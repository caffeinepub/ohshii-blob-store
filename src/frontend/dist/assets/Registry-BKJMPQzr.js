import { c as createLucideIcon, j as jsxRuntimeExports, u as useActor, a as useQuery, b as useQueryClient, d as createActor, r as reactExports, P as Principal } from "./index-BGIHa1el.js";
import { c as cn, R as RefreshCw, B as Button, S as Skeleton, a as ServerCrash, C as CopyButton } from "./CopyButton-Cr-e5ntU.js";
import { I as Input } from "./input-BL5PUz6i.js";
import { u as useMutation, C as ConfirmDialog, a as ue } from "./ConfirmDialog-Dk_UOfCM.js";
import "./copy-BodxagBV.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
  ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
];
const CircleAlert = createLucideIcon("circle-alert", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "M12 5v14", key: "s699le" }]
];
const Plus = createLucideIcon("plus", __iconNode);
var CanisterStatus = /* @__PURE__ */ ((CanisterStatus2) => {
  CanisterStatus2["pending"] = "pending";
  CanisterStatus2["approved"] = "approved";
  CanisterStatus2["rejected"] = "rejected";
  CanisterStatus2["revoked"] = "revoked";
  return CanisterStatus2;
})(CanisterStatus || {});
const statusConfig = {
  [CanisterStatus.pending]: {
    label: "Pending",
    className: "bg-[oklch(0.65_0.2_55/0.15)] text-[oklch(0.75_0.18_55)] border border-[oklch(0.65_0.2_55/0.3)]"
  },
  [CanisterStatus.approved]: {
    label: "Approved",
    className: "bg-[oklch(0.7_0.18_190/0.15)] text-[oklch(0.75_0.16_190)] border border-[oklch(0.7_0.18_190/0.3)]"
  },
  [CanisterStatus.rejected]: {
    label: "Rejected",
    className: "bg-[oklch(0.58_0.23_22/0.15)] text-[oklch(0.65_0.2_22)] border border-[oklch(0.58_0.23_22/0.3)]"
  },
  [CanisterStatus.revoked]: {
    label: "Revoked",
    className: "bg-[oklch(0.4_0.01_280/0.4)] text-muted-foreground border border-[oklch(0.35_0.01_280/0.5)]"
  }
};
function StatusBadge({ status, className }) {
  const config = statusConfig[status];
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "span",
    {
      className: cn(
        "inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-mono font-semibold tracking-wide uppercase",
        config.className,
        className
      ),
      children: config.label
    }
  );
}
function useRegisteredCanisters() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["registeredCanisters"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRegisteredCanisters();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3e4
  });
}
function useApproveCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (target) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.approveCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    }
  });
}
function useRejectCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (target) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.rejectCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    }
  });
}
function useRevokeCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (target) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.revokeCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    }
  });
}
function formatTimestamp(ts) {
  const ms = Number(ts / 1000000n);
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19);
}
function truncatePrincipal(p) {
  return `${p.slice(0, 10)}…${p.slice(-6)}`;
}
function useRegisterCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (principalText) => {
      if (!actor) throw new Error("Actor not ready");
      const target = Principal.fromText(principalText);
      const result = await actor.registerCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    }
  });
}
function RegistryPage() {
  const {
    data: canisters = [],
    isLoading,
    isError,
    refetch
  } = useRegisteredCanisters();
  const approveMut = useApproveCanister();
  const rejectMut = useRejectCanister();
  const revokeMut = useRevokeCanister();
  const registerMut = useRegisterCanister();
  const [newPrincipal, setNewPrincipal] = reactExports.useState("");
  const [principalError, setPrincipalError] = reactExports.useState("");
  const [pendingAction, setPendingAction] = reactExports.useState(null);
  const PAGE_SIZE = 20;
  const [page, setPage] = reactExports.useState(0);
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
      ue.success("Canister registered", {
        description: trimmed,
        duration: 4e3
      });
    } catch (err) {
      ue.error("Registration failed", {
        description: err instanceof Error ? err.message : "Unknown error",
        duration: 5e3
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
        ue.success("Canister approved");
      } else if (type === "reject") {
        await rejectMut.mutateAsync(principal);
        ue.success("Canister rejected");
      } else if (type === "revoke") {
        await revokeMut.mutateAsync(principal);
        ue.success("Canister revoked");
      }
    } catch (err) {
      ue.error("Action failed", {
        description: err instanceof Error ? err.message : "Unknown error",
        duration: 5e3
      });
    } finally {
      setPendingAction(null);
    }
  };
  const isMutating = approveMut.isPending || rejectMut.isPending || revokeMut.isPending;
  const actionMeta = {
    approve: {
      title: "Approve Canister",
      desc: "This canister will be allowed to upload blobs. You can revoke access later.",
      label: "Approve",
      variant: "default"
    },
    reject: {
      title: "Reject Canister",
      desc: "This registration will be rejected. The canister will not have upload access.",
      label: "Reject",
      variant: "destructive"
    },
    revoke: {
      title: "Revoke Access",
      desc: "This canister's upload access will be revoked immediately.",
      label: "Revoke",
      variant: "destructive"
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-6 space-y-5 max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-sm text-label text-muted-foreground", children: "Management" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "text-base font-display font-semibold text-foreground mt-0.5 tracking-tight", children: [
          "Canister Registry",
          !isLoading && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-muted-foreground font-mono font-normal ml-2 text-sm", children: [
            "(",
            canisters.length,
            ")"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: () => refetch(),
          className: "text-muted-foreground hover:text-foreground transition-colors duration-150 p-1",
          "aria-label": "Refresh",
          "data-ocid": "registry-refresh-btn",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "h-3.5 w-3.5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "bg-card border border-border rounded-sm p-4",
        "data-ocid": "registry-add-form",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-semibold text-label text-muted-foreground mb-3", children: "Register New Canister" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex gap-2 items-start", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Input,
                {
                  placeholder: "xxxxx-xxxxx-xxxxx-xxxxx-cai",
                  value: newPrincipal,
                  onChange: (e) => {
                    setNewPrincipal(e.target.value);
                    if (principalError) setPrincipalError("");
                  },
                  onKeyDown: (e) => e.key === "Enter" && handleRegister(),
                  className: [
                    "h-8 text-xs font-mono bg-background border-input",
                    principalError ? "border-destructive focus-visible:ring-destructive" : ""
                  ].join(" "),
                  "data-ocid": "registry-principal-input",
                  "aria-label": "Canister principal"
                }
              ),
              principalError && /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-xs text-destructive mt-1 flex items-center gap-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx(CircleAlert, { className: "h-3 w-3 shrink-0" }),
                principalError
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(
              Button,
              {
                onClick: handleRegister,
                disabled: registerMut.isPending,
                size: "sm",
                className: "h-8 text-xs font-mono shrink-0 gap-1",
                "data-ocid": "registry-submit-btn",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-3.5 w-3.5" }),
                  registerMut.isPending ? "Submitting…" : "Register"
                ]
              }
            )
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-sm overflow-hidden", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-[1fr_0.7fr_1fr_1fr_auto] gap-0 border-b border-border bg-muted/30", children: [
        "Principal",
        "Status",
        "Registered At",
        "Updated At",
        "Actions"
      ].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "px-3 py-2 text-label text-muted-foreground text-xs",
          children: h
        },
        h
      )) }),
      isLoading && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "divide-y divide-border", "data-ocid": "registry-loading", children: Array.from({ length: 5 }, (_, i) => `skel-${i}`).map((key) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "grid grid-cols-[1fr_0.7fr_1fr_1fr_auto] gap-0 px-3 py-3",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-40" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-20" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-32" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-32" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-4 w-32" })
          ]
        },
        key
      )) }),
      isError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex flex-col items-center gap-3 py-12",
          "data-ocid": "registry-error",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(ServerCrash, { className: "h-6 w-6 text-destructive" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Failed to load registry" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: () => refetch(),
                className: "text-xs h-7 font-mono",
                "data-ocid": "registry-retry-btn",
                children: "Retry"
              }
            )
          ]
        }
      ),
      !isLoading && !isError && canisters.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "flex flex-col items-center gap-3 py-12",
          "data-ocid": "registry-empty",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-10 w-10 rounded border border-border flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "h-5 w-5 text-muted-foreground" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground font-medium", children: "No canisters registered" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: "Register a canister principal above to grant upload access." })
            ] })
          ]
        }
      ),
      !isLoading && !isError && paginated.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
        "div",
        {
          className: "divide-y divide-border",
          "data-ocid": "registry-table-body",
          children: paginated.map((entry) => {
            const pText = entry.principal.toText();
            return /* @__PURE__ */ jsxRuntimeExports.jsx(
              RegistryRow,
              {
                entry,
                principalText: pText,
                isMutating,
                onAction: (type) => setPendingAction({ type, entry })
              },
              pText
            );
          })
        }
      ),
      !isLoading && !isError && totalPages > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-border px-3 py-2 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
          "Shows · ",
          paginated.length,
          " of ",
          canisters.length,
          " entries"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              variant: "outline",
              size: "sm",
              className: "h-6 w-6 p-0 text-xs font-mono",
              disabled: page === 0,
              onClick: () => setPage((p) => Math.max(0, p - 1)),
              "aria-label": "Previous page",
              children: "‹"
            }
          ),
          Array.from({ length: totalPages }, (_, i) => i).map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              variant: i === page ? "default" : "outline",
              size: "sm",
              className: "h-6 w-6 p-0 text-xs font-mono",
              onClick: () => setPage(i),
              children: i + 1
            },
            `page-${i}`
          )),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              variant: "outline",
              size: "sm",
              className: "h-6 w-6 p-0 text-xs font-mono",
              disabled: page >= totalPages - 1,
              onClick: () => setPage((p) => Math.min(totalPages - 1, p + 1)),
              "aria-label": "Next page",
              children: "›"
            }
          )
        ] })
      ] })
    ] }),
    pendingAction && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmDialog,
      {
        open: !!pendingAction,
        onOpenChange: (open) => !open && setPendingAction(null),
        title: actionMeta[pendingAction.type].title,
        description: actionMeta[pendingAction.type].desc,
        confirmLabel: actionMeta[pendingAction.type].label,
        confirmVariant: actionMeta[pendingAction.type].variant,
        onConfirm: confirmAction,
        isLoading: isMutating
      }
    )
  ] });
}
function RegistryRow({
  entry,
  principalText,
  isMutating,
  onAction
}) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "grid grid-cols-[1fr_0.7fr_1fr_1fr_auto] items-center gap-0 table-row-hover",
      "data-ocid": "registry-row",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2.5 flex items-center gap-2 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "font-mono text-xs text-foreground truncate",
              title: principalText,
              children: truncatePrincipal(principalText)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CopyButton, { value: principalText, iconOnly: true })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx(StatusBadge, { status: entry.status }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground", children: formatTimestamp(entry.registeredAt) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground", children: formatTimestamp(entry.updatedAt) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2 flex items-center gap-1.5", children: [
          entry.status === CanisterStatus.pending && /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ActionBtn,
              {
                label: "Approve",
                variant: "approve",
                disabled: isMutating,
                onClick: () => onAction("approve"),
                ocid: "registry-approve-btn"
              }
            ),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              ActionBtn,
              {
                label: "Reject",
                variant: "reject",
                disabled: isMutating,
                onClick: () => onAction("reject"),
                ocid: "registry-reject-btn"
              }
            )
          ] }),
          entry.status === CanisterStatus.approved && /* @__PURE__ */ jsxRuntimeExports.jsx(
            ActionBtn,
            {
              label: "Revoke",
              variant: "revoke",
              disabled: isMutating,
              onClick: () => onAction("revoke"),
              ocid: "registry-revoke-btn"
            }
          ),
          (entry.status === CanisterStatus.rejected || entry.status === CanisterStatus.revoked) && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-mono", children: "—" })
        ] })
      ]
    }
  );
}
function ActionBtn({
  label,
  variant,
  disabled,
  onClick,
  ocid
}) {
  const styles = {
    approve: "border-[oklch(0.7_0.18_190/0.4)] text-[oklch(0.75_0.16_190)] hover:bg-[oklch(0.7_0.18_190/0.1)]",
    reject: "border-[oklch(0.58_0.23_22/0.4)] text-[oklch(0.65_0.2_22)] hover:bg-[oklch(0.58_0.23_22/0.1)]",
    revoke: "border-[oklch(0.58_0.23_22/0.4)] text-[oklch(0.65_0.2_22)] hover:bg-[oklch(0.58_0.23_22/0.1)]"
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsx(
    "button",
    {
      type: "button",
      onClick,
      disabled,
      "data-ocid": ocid,
      className: [
        "h-6 px-2 text-xs font-mono border rounded-sm transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
        styles[variant]
      ].join(" "),
      children: label
    }
  );
}
export {
  RegistryPage
};
