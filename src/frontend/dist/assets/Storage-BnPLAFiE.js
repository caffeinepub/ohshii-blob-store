import { c as createLucideIcon, u as useActor, b as useQueryClient, d as createActor, a as useQuery, r as reactExports, j as jsxRuntimeExports, D as Database } from "./index-BGIHa1el.js";
import { R as RefreshCw, S as Skeleton, a as ServerCrash, C as CopyButton, B as Button } from "./CopyButton-Cr-e5ntU.js";
import { u as useMutation, C as ConfirmDialog, a as ue } from "./ConfirmDialog-Dk_UOfCM.js";
import { u as useUploadHistory, U as Upload } from "./useUploadHistory-bHvznbqi.js";
import "./copy-BodxagBV.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$2 = [
  ["line", { x1: "12", x2: "12", y1: "2", y2: "22", key: "7eqyqh" }],
  ["path", { d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", key: "1b0p4s" }]
];
const DollarSign = createLucideIcon("dollar-sign", __iconNode$2);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M21 7h-3a2 2 0 0 1-2-2V2", key: "9rb54x" }],
  [
    "path",
    {
      d: "M21 6v6.5c0 .8-.7 1.5-1.5 1.5h-7c-.8 0-1.5-.7-1.5-1.5v-9c0-.8.7-1.5 1.5-1.5H17Z",
      key: "1059l0"
    }
  ],
  ["path", { d: "M7 8v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H15", key: "16874u" }],
  ["path", { d: "M3 12v8.8c0 .3.2.6.4.8.2.2.5.4.8.4H11", key: "k2ox98" }]
];
const FileStack = createLucideIcon("file-stack", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }],
  ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }],
  ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }],
  ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }]
];
const Trash2 = createLucideIcon("trash-2", __iconNode);
function useDeleteBlob() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (id) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.deleteBlob(id);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["uploadHistory"] });
      queryClient.invalidateQueries({ queryKey: ["storageStats"] });
    }
  });
  return {
    deleteBlob: (id, callbacks) => mutation.mutate(id, {
      onSuccess: callbacks == null ? void 0 : callbacks.onSuccess,
      onError: (err) => {
        var _a;
        return (_a = callbacks == null ? void 0 : callbacks.onError) == null ? void 0 : _a.call(
          callbacks,
          err instanceof Error ? err : new Error(String(err))
        );
      }
    }),
    isDeleting: mutation.isPending
  };
}
function useStorageStats() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["storageStats"],
    queryFn: async () => {
      if (!actor) {
        return {
          totalFiles: 0n,
          totalBytes: 0n,
          filesByCanister: [],
          bytesByCanister: []
        };
      }
      return actor.getStorageStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3e4
  });
}
const PAGE_SIZE = 50;
const PRICE_PER_GB_MONTH = 4e-5;
function formatBytes(bytes) {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}
function formatTimestamp(ts) {
  const ms = Number(ts / 1000000n);
  return new Date(ms).toISOString().replace("T", " ").slice(0, 19);
}
function truncatePrincipal(p) {
  if (p.length <= 12) return p;
  return `${p.slice(0, 6)}…${p.slice(-4)}`;
}
function estimateMonthlyCost(totalBytes) {
  const gb = Number(totalBytes) / (1024 * 1024 * 1024);
  const cost = gb * PRICE_PER_GB_MONTH;
  if (cost < 1e-6) return "$0.00";
  if (cost < 0.01) return `$${cost.toFixed(6)}`;
  return `$${cost.toFixed(4)}`;
}
function StoragePage() {
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    refetch: refetchStats
  } = useStorageStats();
  const {
    data: history = [],
    isLoading: historyLoading,
    isError: historyError,
    refetch: refetchHistory
  } = useUploadHistory();
  const { deleteBlob, isDeleting } = useDeleteBlob();
  const [pendingDelete, setPendingDelete] = reactExports.useState(null);
  const [page, setPage] = reactExports.useState(0);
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
        ue.success("Blob deleted", {
          description: target.filename,
          duration: 4e3
        });
      },
      onError: (err) => {
        ue.error("Delete failed", {
          description: err instanceof Error ? err.message : "Unknown error",
          duration: 5e3
        });
      }
    });
  };
  const canisterBreakdown = (() => {
    if (!stats) return [];
    const filesMap = /* @__PURE__ */ new Map();
    const bytesMap = /* @__PURE__ */ new Map();
    for (const [p, count] of stats.filesByCanister) {
      filesMap.set(p.toText(), count);
    }
    for (const [p, bytes] of stats.bytesByCanister) {
      bytesMap.set(p.toText(), bytes);
    }
    const principals = /* @__PURE__ */ new Set([...filesMap.keys(), ...bytesMap.keys()]);
    return Array.from(principals).map((pText) => ({
      principal: pText,
      files: filesMap.get(pText) ?? 0n,
      bytes: bytesMap.get(pText) ?? 0n
    }));
  })();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-4 sm:p-6 space-y-6 max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-sm text-label text-muted-foreground", children: "Administration" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-display font-semibold text-foreground mt-0.5 tracking-tight", children: "Storage Management" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          type: "button",
          onClick: handleRefresh,
          className: "text-muted-foreground hover:text-foreground transition-colors duration-150 p-1",
          "aria-label": "Refresh",
          "data-ocid": "storage-refresh-btn",
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(RefreshCw, { className: "h-3.5 w-3.5" })
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
        "data-ocid": "storage-overview-cards",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            StatCard,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(FileStack, { className: "h-4 w-4" }),
              label: "Total Files",
              value: statsLoading ? null : statsError ? "—" : stats ? String(stats.totalFiles) : "0",
              ocid: "storage-total-files"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            StatCard,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(Database, { className: "h-4 w-4" }),
              label: "Storage Used",
              value: statsLoading ? null : statsError ? "—" : stats ? formatBytes(stats.totalBytes) : "0 B",
              ocid: "storage-total-bytes"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            StatCard,
            {
              icon: /* @__PURE__ */ jsxRuntimeExports.jsx(DollarSign, { className: "h-4 w-4" }),
              label: "Est. Monthly Cost",
              value: statsLoading ? null : statsError ? "—" : stats ? estimateMonthlyCost(stats.totalBytes) : "$0.00",
              subtext: "ICP storage · per GB-month",
              ocid: "storage-monthly-cost"
            }
          )
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "text-xs font-semibold text-muted-foreground mb-2 text-label", children: "Per-Canister Breakdown" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-sm overflow-hidden", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-[1fr_0.5fr_0.7fr] gap-0 border-b border-border bg-muted/30", children: ["Canister Principal", "Files", "Storage Used"].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "px-3 py-2 text-label text-muted-foreground text-xs",
            children: h
          },
          h
        )) }),
        statsLoading && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "divide-y divide-border",
            "data-ocid": "storage-breakdown-loading",
            children: Array.from({ length: 3 }, (_, i) => `skel-${i}`).map((key) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "grid grid-cols-[1fr_0.5fr_0.7fr] gap-0 px-3 py-3 items-center",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-48" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-10" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-20" })
                ]
              },
              key
            ))
          }
        ),
        statsError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-col items-center gap-3 py-10",
            "data-ocid": "storage-breakdown-error",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ServerCrash, { className: "h-5 w-5 text-destructive" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Failed to load storage stats" })
            ]
          }
        ),
        !statsLoading && !statsError && canisterBreakdown.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-col items-center gap-2 py-10",
            "data-ocid": "storage-breakdown-empty",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(Database, { className: "h-5 w-5 text-muted-foreground" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "No per-canister data available yet" })
            ]
          }
        ),
        !statsLoading && !statsError && canisterBreakdown.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "divide-y divide-border",
            "data-ocid": "storage-breakdown-table",
            children: canisterBreakdown.map((row) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "grid grid-cols-[1fr_0.5fr_0.7fr] items-center gap-0 table-row-hover",
                "data-ocid": "storage-breakdown-row",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2.5 flex items-center gap-2 min-w-0", children: [
                    /* @__PURE__ */ jsxRuntimeExports.jsx(
                      "span",
                      {
                        className: "font-mono text-xs text-foreground truncate",
                        title: row.principal,
                        children: truncatePrincipal(row.principal)
                      }
                    ),
                    /* @__PURE__ */ jsxRuntimeExports.jsx(CopyButton, { value: row.principal, iconOnly: true })
                  ] }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground tabular-nums", children: String(row.files) }) }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground tabular-nums", children: formatBytes(row.bytes) }) })
                ]
              },
              row.principal
            ))
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h3", { className: "text-xs font-semibold text-muted-foreground mb-2 text-label", children: [
        "All Files",
        !historyLoading && history.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "font-mono font-normal ml-1.5", children: [
          "(",
          history.length,
          ")"
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "bg-card border border-border rounded-sm overflow-hidden", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grid grid-cols-[1.2fr_0.7fr_0.6fr_1fr_0.9fr_auto] gap-0 border-b border-border bg-muted/30", children: [
          "File Name",
          "Type",
          "Size",
          "Uploaded By",
          "Date",
          "Actions"
        ].map((h) => /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "px-3 py-2 text-label text-muted-foreground text-xs",
            children: h
          },
          h
        )) }),
        historyLoading && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "divide-y divide-border",
            "data-ocid": "storage-files-loading",
            children: Array.from({ length: 5 }, (_, i) => `skel-${i}`).map((key) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
              "div",
              {
                className: "grid grid-cols-[1.2fr_0.7fr_0.6fr_1fr_0.9fr_auto] gap-0 px-3 py-3 items-center",
                children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-36" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-20" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-14" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-28" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-3.5 w-32" }),
                  /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-6 w-20" })
                ]
              },
              key
            ))
          }
        ),
        historyError && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-col items-center gap-3 py-12",
            "data-ocid": "storage-files-error",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(ServerCrash, { className: "h-6 w-6 text-destructive" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground", children: "Failed to load file list" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  variant: "outline",
                  size: "sm",
                  onClick: () => refetchHistory(),
                  className: "text-xs h-7 font-mono",
                  "data-ocid": "storage-files-retry-btn",
                  children: "Retry"
                }
              )
            ]
          }
        ),
        !historyLoading && !historyError && history.length === 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "div",
          {
            className: "flex flex-col items-center gap-3 py-12",
            "data-ocid": "storage-files-empty",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "h-10 w-10 rounded border border-border flex items-center justify-center", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Upload, { className: "h-5 w-5 text-muted-foreground" }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "text-center", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-foreground font-medium", children: "No files stored yet" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: "Files uploaded by whitelisted canisters will appear here." })
              ] })
            ]
          }
        ),
        !historyLoading && !historyError && paginated.length > 0 && /* @__PURE__ */ jsxRuntimeExports.jsx(
          "div",
          {
            className: "divide-y divide-border",
            "data-ocid": "storage-files-table-body",
            children: paginated.map((blob) => /* @__PURE__ */ jsxRuntimeExports.jsx(
              StorageFileRow,
              {
                blob,
                isDeleting,
                onDelete: () => setPendingDelete(blob)
              },
              blob.id
            ))
          }
        ),
        !historyLoading && !historyError && totalPages > 1 && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "border-t border-border px-3 py-2 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
            "Count · ",
            history.length,
            " files"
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
            /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs font-mono text-muted-foreground px-2", children: [
              page + 1,
              " / ",
              totalPages
            ] }),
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
      ] })
    ] }),
    pendingDelete && /* @__PURE__ */ jsxRuntimeExports.jsx(
      ConfirmDialog,
      {
        open: !!pendingDelete,
        onOpenChange: (open) => !open && setPendingDelete(null),
        title: "Delete Blob",
        description: `"${pendingDelete.filename}" will be permanently deleted and cannot be recovered.`,
        confirmLabel: "Delete",
        confirmVariant: "destructive",
        onConfirm: handleDeleteConfirm,
        isLoading: isDeleting
      }
    )
  ] });
}
function StatCard({ icon, label, value, subtext, ocid }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "bg-card border border-border rounded-sm p-4 space-y-2",
      "data-ocid": ocid,
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 text-muted-foreground", children: [
          icon,
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-label", children: label })
        ] }),
        value === null ? /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-6 w-24 mt-1" }) : /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xl font-display font-semibold text-foreground tabular-nums tracking-tight", children: value }),
        subtext && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground font-mono", children: subtext })
      ]
    }
  );
}
function StorageFileRow({ blob, isDeleting, onDelete }) {
  const uploaderText = blob.uploaderPrincipal.toText();
  const directURL = blob.blob.getDirectURL();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "grid grid-cols-[1.2fr_0.7fr_0.6fr_1fr_0.9fr_auto] items-center gap-0 table-row-hover",
      "data-ocid": "storage-file-row",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
          "span",
          {
            className: "font-mono text-xs text-foreground truncate block",
            title: blob.filename,
            children: blob.filename
          }
        ) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5 min-w-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground truncate block", children: blob.mimeType }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground tabular-nums", children: formatBytes(blob.sizeBytes) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2.5 flex items-center gap-2 min-w-0", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "span",
            {
              className: "font-mono text-xs text-muted-foreground truncate",
              title: uploaderText,
              children: truncatePrincipal(uploaderText)
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(CopyButton, { value: uploaderText, iconOnly: true })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "px-3 py-2.5", children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "font-mono text-xs text-muted-foreground whitespace-nowrap", children: formatTimestamp(blob.uploadedAt) }) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "px-3 py-2 flex items-center gap-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            CopyButton,
            {
              value: directURL,
              className: "h-6 px-2 text-xs font-mono border border-border rounded-sm text-muted-foreground hover:text-foreground hover:border-border/80 transition-colors duration-150",
              iconOnly: false
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            "button",
            {
              type: "button",
              onClick: onDelete,
              disabled: isDeleting,
              "aria-label": `Delete ${blob.filename}`,
              "data-ocid": "storage-delete-btn",
              className: "h-6 w-6 flex items-center justify-center border border-destructive/40 text-destructive hover:bg-destructive/10 rounded-sm transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed",
              children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "h-3 w-3" })
            }
          )
        ] })
      ]
    }
  );
}
export {
  StoragePage
};
