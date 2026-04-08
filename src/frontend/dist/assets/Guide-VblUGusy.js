import { c as createLucideIcon, j as jsxRuntimeExports, B as BookOpen, l as ShieldAlert, r as reactExports } from "./index-BGIHa1el.js";
import { C as Copy } from "./copy-BodxagBV.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode$1 = [
  ["path", { d: "M21.801 10A10 10 0 1 1 17 3.335", key: "yps3ct" }],
  ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]
];
const CircleCheckBig = createLucideIcon("circle-check-big", __iconNode$1);
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
  ["path", { d: "M12 16v-4", key: "1dtifu" }],
  ["path", { d: "M12 8h.01", key: "e9boi3" }]
];
const Info = createLucideIcon("info", __iconNode);
const CANISTER_ID = "ljgtp-byaaa-aaaah-qrpvq-cai";
const RUST_CARGO_DEPS = `[dependencies]
ic-cdk = "0.13"
candid = "0.10"`;
const RUST_UPLOAD_CODE = `use candid::{CandidType, Deserialize, Int, Nat, Principal};

const BLOB_STORE_CANISTER: &str = "ljgtp-byaaa-aaaah-qrpvq-cai";

// Mirror the BlobMetadata record returned by the canister
#[derive(CandidType, Deserialize, Debug)]
pub struct BlobMetadata {
    pub id: String,
    pub filename: String,
    pub mime_type: String,
    pub size_bytes: Nat,
    pub uploader_principal: Principal,
    pub uploaded_at: Int,   // Candid int — use .0 to get BigInt, then Number() for display
    // blob field (ExternalBlob) is returned but not modelled here;
    // retrieve the URL via actor.getUploadHistory() in your JSX frontend instead
}

#[derive(CandidType, Deserialize, Debug)]
pub enum UploadResult {
    #[serde(rename = "ok")]
    Ok(BlobMetadata),
    #[serde(rename = "err")]
    Err(String),
}

pub async fn upload_file(
    filename: String,
    mime_type: String,
    file_bytes: Vec<u8>,
) -> Result<BlobMetadata, String> {
    let blob_store = Principal::from_text(BLOB_STORE_CANISTER)
        .expect("invalid canister id");

    // IMPORTANT: sizeBytes is Candid nat — must wrap u64 with Nat::from()
    let size_bytes = Nat::from(file_bytes.len() as u64);

    // Argument order: (filename: text, mimeType: text, sizeBytes: nat, blob: bytes)
    // The 4th argument is the raw file bytes as Vec<u8>
    let result: Result<(UploadResult,), _> = ic_cdk::call(
        blob_store,
        "uploadBlob",
        (filename, mime_type, size_bytes, file_bytes),
    )
    .await;

    match result {
        Ok((UploadResult::Ok(metadata),)) => Ok(metadata),
        Ok((UploadResult::Err(e),)) => Err(e),
        Err((code, msg)) => Err(format!("CallRejected({:?}): {}", code, msg)),
    }
}`;
const JSX_DISPLAY_CODE = `// BannerGallery.jsx — display uploaded banners from OhShii Blob Store
import { useQuery } from '@tanstack/react-query';
import { createActor } from './declarations/blob_store'; // generated bindings

const actor = createActor('ljgtp-byaaa-aaaah-qrpvq-cai');

export function BannerGallery() {
  const { data: banners = [], isLoading } = useQuery({
    queryKey: ['upload-history'],
    queryFn: async () => {
      const history = await actor.getUploadHistory();
      return history.map((item) => {
        // item.blob is an ExternalBlob — call getDirectURL() for the CDN URL
        const url = item.blob?.getDirectURL?.() ?? null;
        return {
          id: item.id,
          filename: item.filename,
          mimeType: item.mimeType,
          uploadedAt: new Date(Number(item.uploadedAt) / 1_000_000),
          url,
        };
      });
    },
    enabled: !!actor,
  });

  if (isLoading) return <p>Loading banners…</p>;

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {banners.map((banner) => (
        <div key={banner.id} style={{ width: 200 }}>
          {banner.url ? (
            <img
              src={banner.url}
              alt={banner.filename}
              style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 8 }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          ) : (
            <div style={{ width: '100%', height: 120, background: '#eee',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: 8, fontSize: 12, color: '#999' }}>
              Preview not available
            </div>
          )}
          <p style={{ fontSize: 12, marginTop: 4 }}>{banner.filename}</p>
        </div>
      ))}
    </div>
  );
}`;
const JSX_SINGLE_CODE = `// Fetch a single blob by ID
const metadata = await actor.getBlobMetadata('your-blob-id');
if (metadata && metadata[0]) {
  const item = metadata[0];
  // item.blob is ExternalBlob — getDirectURL() returns the CDN URL synchronously
  const url = item.blob?.getDirectURL?.();
  if (url) {
    document.querySelector('img#banner').src = url;
  }
}`;
const CANDID_INTERFACE = `// uploadBlob — upload a file (caller must be whitelisted)
uploadBlob : (
  text,   // filename  e.g. "banner.png"
  text,   // mimeType  e.g. "image/png"
  nat,    // sizeBytes (Nat — in Rust: candid::Nat::from(bytes.len() as u64))
  blob    // raw file bytes (Vec<u8> in Rust)
) -> (variant {
  ok : record {
    id                 : text;
    filename           : text;
    mimeType           : text;
    sizeBytes          : nat;
    uploaderPrincipal  : principal;
    uploadedAt         : int;    // Candid int — TypeScript bigint
    blob               : blob;   // ExternalBlob — call getDirectURL() via actor bindings
  };
  err : text;
});

// getUploadHistory — public read, no auth required
getUploadHistory : () -> (vec record {
  id                 : text;
  filename           : text;
  mimeType           : text;
  sizeBytes          : nat;
  uploaderPrincipal  : principal;
  uploadedAt         : int;    // Candid int — TypeScript bigint
  blob               : blob;   // ExternalBlob — call getDirectURL() via actor bindings
}) query;

// getBlobMetadata — public read by blob ID
getBlobMetadata : (text) -> (opt record { ... }) query;`;
function CopyButton({ text }) {
  const [copied, setCopied] = reactExports.useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "button",
    {
      type: "button",
      onClick: handleCopy,
      "data-ocid": "copy-btn",
      className: "flex items-center gap-1 px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground border border-border hover:border-border/70 rounded transition-colors duration-150",
      title: "Copy to clipboard",
      children: [
        copied ? /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "h-3 w-3 text-primary" }) : /* @__PURE__ */ jsxRuntimeExports.jsx(Copy, { className: "h-3 w-3" }),
        copied ? "Copied" : "Copy"
      ]
    }
  );
}
function StepBadge({ n }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary/15 text-primary border border-primary/30 text-sm font-bold font-mono shrink-0", children: n });
}
function CodeBlock({ code, label }) {
  const lines = code.split("\n");
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative rounded-lg overflow-hidden border border-border/60", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between px-4 py-2 bg-muted/60 border-b border-border/60", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs font-mono text-muted-foreground uppercase tracking-wider", children: label }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(CopyButton, { text: code })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("pre", { className: "overflow-x-auto bg-card p-4 text-xs leading-relaxed font-mono whitespace-pre", children: /* @__PURE__ */ jsxRuntimeExports.jsx("code", { children: lines.map((line, idx) => {
      const isComment = line.trimStart().startsWith("//");
      const isDecl = line.trimStart().startsWith("import") || line.trimStart().startsWith("let ") || line.trimStart().startsWith("const ") || line.trimStart().startsWith("use ");
      const isKeyword = /^\s*(case|switch|await|return|if|function|pub|async|fn|match)\b/.test(
        line
      );
      let cls = "text-foreground/80";
      if (isComment) cls = "text-muted-foreground/60 italic";
      else if (isDecl) cls = "text-primary/90";
      else if (isKeyword) cls = "text-accent-foreground";
      const isLast = idx === lines.length - 1;
      return (
        // biome-ignore lint/suspicious/noArrayIndexKey: line order is stable, code is static
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: cls, children: [
          line,
          !isLast ? "\n" : ""
        ] }, `ln-${idx}`)
      );
    }) }) })
  ] });
}
function InfoBox({
  variant,
  children
}) {
  const colors = variant === "info" ? "border-primary/50 bg-primary/5 text-foreground" : "border-[oklch(0.65_0.2_55/0.5)] bg-[oklch(0.65_0.2_55/0.05)] text-foreground";
  const Icon = variant === "info" ? Info : ShieldAlert;
  const iconColor = variant === "info" ? "text-primary" : "text-[oklch(0.65_0.2_55)]";
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: `flex gap-3 border-l-4 rounded-r-lg px-4 py-3 ${colors}`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Icon, { className: `h-4 w-4 mt-0.5 shrink-0 ${iconColor}` }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "text-sm leading-relaxed", children })
  ] });
}
function C({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "text-xs bg-muted px-1 py-0.5 rounded font-mono", children });
}
function GuidePage() {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(
    "div",
    {
      className: "max-w-3xl mx-auto px-4 py-8 space-y-10",
      "data-ocid": "guide-page",
      children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(BookOpen, { className: "h-6 w-6 text-primary shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-display font-bold text-foreground", children: "Integration Guide" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-0.5", children: "How to upload files from a Rust backend canister and display images in an external JSX frontend." })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "bg-card border border-border rounded-xl p-6 space-y-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold text-foreground", children: "Overview" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: "This blob storage system is write-protected. File uploads are accepted only from two sources:" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("ul", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2 text-sm text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "h-4 w-4 mt-0.5 shrink-0 text-primary" }),
              "Approved backend canisters via inter-canister calls — your canister principal must be on the whitelist before any upload is accepted."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2 text-sm text-muted-foreground", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(CircleCheckBig, { className: "h-4 w-4 mt-0.5 shrink-0 text-primary" }),
              "The admin principal via this dashboard — used for direct management and testing."
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
            "Read queries (",
            /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getUploadHistory" }),
            ", ",
            /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getBlobMetadata" }),
            ") are",
            " ",
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "public" }),
            " — no authentication required."
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4", "data-ocid": "guide-step-1", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(StepBadge, { n: 1 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold text-foreground", children: "Get Your Canister Whitelisted" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ml-10 space-y-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
              "Before your Rust backend canister can call ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "uploadBlob" }),
              ", it must be approved by an admin. The caller principal is verified on every upload — unapproved canisters are rejected immediately."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("ol", { className: "space-y-2", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4", children: "1." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Navigate to the",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "Registry" }),
                  " ",
                  "tab in this dashboard."
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4", children: "2." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Submit your backend canister's",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "principal ID" }),
                  " ",
                  "(e.g. ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "YOUR_BACKEND_CANISTER_ID" }),
                  ")."
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4", children: "3." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "An admin will review and",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "approve" }),
                  " ",
                  "your registration."
                ] })
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { className: "flex gap-2 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4", children: "4." }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                  "Once approved, your canister can call ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "uploadBlob" }),
                  " directly via inter-canister call."
                ] })
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4", "data-ocid": "guide-step-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(StepBadge, { n: 2 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold text-foreground", children: "Upload a File from Your Rust Backend" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ml-10 space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
              "Add these dependencies to your ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "Cargo.toml" }),
              ":"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CodeBlock, { code: RUST_CARGO_DEPS, label: "Cargo.toml" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
              "Call ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "uploadBlob" }),
              " via ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "ic_cdk::call" }),
              ". The argument order must match the Candid interface exactly:",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "(filename, mimeType, sizeBytes, fileBytes)" }),
              ". The",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "4th argument is raw file bytes" }),
              " ",
              "(",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "Vec<u8>" }),
              ") — not a path string. The",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "3rd argument" }),
              " (",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "sizeBytes" }),
              ") is a Candid ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "nat" }),
              " — wrap it with",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "Nat::from()" }),
              ", not a plain ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "u64" }),
              "."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CodeBlock, { code: RUST_UPLOAD_CODE, label: "rust" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(InfoBox, { variant: "warning", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-1.5", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Common IDL error:" }),
              " If you see",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "IDL error: unexpected IDL type when parsing Text" }),
              ", it almost always means the argument order or types are wrong. Double-check: (1) ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "sizeBytes" }),
              " is",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "candid::Nat::from(u64)" }),
              ", not a raw ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "u64" }),
              "; (2) the 4th arg is ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "Vec<u8>" }),
              " bytes, not a ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "String" }),
              "."
            ] }) }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs(InfoBox, { variant: "info", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Authorization:" }),
              " The caller principal is checked on every upload. If your canister is not yet on the whitelist the call returns ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: 'Err("Unauthorized")' }),
              " immediately — no bytes are stored."
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4", "data-ocid": "guide-step-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(StepBadge, { n: 3 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold text-foreground", children: "Display Uploaded Files in Your JSX Frontend" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ml-10 space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
              "Call ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "actor.getUploadHistory()" }),
              " to retrieve all uploaded files. Each item has a ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: ".blob" }),
              " field of type ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "ExternalBlob" }),
              " — call",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "blob.getDirectURL()" }) }),
              " ",
              "to get the CDN URL. Do",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: "not" }),
              " try to construct URLs manually — always use ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getDirectURL()" }),
              "."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CodeBlock, { code: JSX_DISPLAY_CODE, label: "jsx" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
              "To fetch a single item by ID, use ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getBlobMetadata(id)" }),
              ":"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CodeBlock, { code: JSX_SINGLE_CODE, label: "jsx" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(InfoBox, { variant: "info", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("strong", { children: [
                  /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getDirectURL()" }),
                  " is synchronous"
                ] }),
                " ",
                "— no ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "await" }),
                " needed. It returns a stable, CDN-backed URL safe to use directly as an ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "img src" }),
                "."
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
                "Always guard with ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "blob?.getDirectURL?.()" }),
                " to handle any records uploaded before a migration or with a corrupted path — those will return ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "null" }),
                " / ",
                /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "undefined" }),
                " and should fall back to a placeholder."
              ] })
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-4", "data-ocid": "guide-step-4", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(StepBadge, { n: 4 }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold text-foreground", children: "Candid Interface Reference" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "ml-10 space-y-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm text-muted-foreground leading-relaxed", children: [
              "The exact method signatures as they appear in the canister's",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: ".did" }),
              " file. Use this when building actor bindings in any language or verifying argument types."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(CodeBlock, { code: CANDID_INTERFACE, label: "candid (.did)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(InfoBox, { variant: "warning", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              "The",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-foreground font-medium", children: /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "blob : blob" }) }),
              " ",
              "field in the returned record is an ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "ExternalBlob" }),
              " in the generated TypeScript bindings. Never try to cast it to a string or use it directly as an image URL. Always call",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "blob.getDirectURL()" }),
              " from the actor bindings to obtain a stable, CDN-backed URL."
            ] }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs(
          "section",
          {
            className: "bg-card border border-primary/30 rounded-xl p-5 space-y-3",
            "data-ocid": "guide-canister-id",
            children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-sm font-semibold text-foreground uppercase tracking-wider", children: "Canister ID Reference" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground", children: "Use this canister ID when creating actor bindings in your external frontend or referencing this canister from another backend." }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-3 bg-muted/40 border border-border rounded-lg px-4 py-2.5", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("code", { className: "flex-1 font-mono text-sm text-primary", children: CANISTER_ID }),
                /* @__PURE__ */ jsxRuntimeExports.jsx(CopyButton, { text: CANISTER_ID })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "space-y-3", "data-ocid": "guide-auth-note", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "text-base font-semibold text-foreground", children: "Authorization Summary" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(InfoBox, { variant: "warning", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Writes are restricted." }),
              " All ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "uploadBlob" }),
              " ",
              "calls are rejected unless the caller is an approved whitelisted canister or the admin principal."
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("strong", { children: "Reads are public." }),
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getUploadHistory" }),
              " and",
              " ",
              /* @__PURE__ */ jsxRuntimeExports.jsx(C, { children: "getBlobMetadata" }),
              " require no authentication and can be called from any frontend or backend without login."
            ] })
          ] }) })
        ] })
      ]
    }
  );
}
export {
  GuidePage
};
