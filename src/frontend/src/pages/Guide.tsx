import { BookOpen, CheckCircle, Copy, Info, ShieldAlert } from "lucide-react";
import { useState } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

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

// ─── Helpers ──────────────────────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-ocid="copy-btn"
      className="flex items-center gap-1 px-2 py-1 text-xs font-mono text-muted-foreground hover:text-foreground border border-border hover:border-border/70 rounded transition-colors duration-150"
      title="Copy to clipboard"
    >
      {copied ? (
        <CheckCircle className="h-3 w-3 text-primary" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function StepBadge({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary/15 text-primary border border-primary/30 text-sm font-bold font-mono shrink-0">
      {n}
    </span>
  );
}

function CodeBlock({ code, label }: { code: string; label: string }) {
  const lines = code.split("\n");

  return (
    <div className="relative rounded-lg overflow-hidden border border-border/60">
      <div className="flex items-center justify-between px-4 py-2 bg-muted/60 border-b border-border/60">
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-x-auto bg-card p-4 text-xs leading-relaxed font-mono whitespace-pre">
        <code>
          {lines.map((line, idx) => {
            const isComment = line.trimStart().startsWith("//");
            const isDecl =
              line.trimStart().startsWith("import") ||
              line.trimStart().startsWith("let ") ||
              line.trimStart().startsWith("const ") ||
              line.trimStart().startsWith("use ");
            const isKeyword =
              /^\s*(case|switch|await|return|if|function|pub|async|fn|match)\b/.test(
                line,
              );

            let cls = "text-foreground/80";
            if (isComment) cls = "text-muted-foreground/60 italic";
            else if (isDecl) cls = "text-primary/90";
            else if (isKeyword) cls = "text-accent-foreground";

            const isLast = idx === lines.length - 1;
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: line order is stable, code is static
              <span key={`ln-${idx}`} className={cls}>
                {line}
                {!isLast ? "\n" : ""}
              </span>
            );
          })}
        </code>
      </pre>
    </div>
  );
}

function InfoBox({
  variant,
  children,
}: {
  variant: "info" | "warning";
  children: React.ReactNode;
}) {
  const colors =
    variant === "info"
      ? "border-primary/50 bg-primary/5 text-foreground"
      : "border-[oklch(0.65_0.2_55/0.5)] bg-[oklch(0.65_0.2_55/0.05)] text-foreground";
  const Icon = variant === "info" ? Info : ShieldAlert;
  const iconColor =
    variant === "info" ? "text-primary" : "text-[oklch(0.65_0.2_55)]";

  return (
    <div className={`flex gap-3 border-l-4 rounded-r-lg px-4 py-3 ${colors}`}>
      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} />
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  );
}

// ─── Inline code helper ───────────────────────────────────────────────────────

function C({ children }: { children: string }) {
  return (
    <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono">
      {children}
    </code>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function GuidePage() {
  return (
    <div
      className="max-w-3xl mx-auto px-4 py-8 space-y-10"
      data-ocid="guide-page"
    >
      {/* Page heading */}
      <div className="flex items-center gap-3">
        <BookOpen className="h-6 w-6 text-primary shrink-0" />
        <div>
          <h1 className="text-xl font-display font-bold text-foreground">
            Integration Guide
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            How to upload files from a Rust backend canister and display images
            in an external JSX frontend.
          </p>
        </div>
      </div>

      {/* ── Overview ── */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-foreground">Overview</h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          This blob storage system is write-protected. File uploads are accepted
          only from two sources:
        </p>
        <ul className="space-y-2">
          <li className="flex gap-2 text-sm text-muted-foreground">
            <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
            Approved backend canisters via inter-canister calls — your canister
            principal must be on the whitelist before any upload is accepted.
          </li>
          <li className="flex gap-2 text-sm text-muted-foreground">
            <CheckCircle className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
            The admin principal via this dashboard — used for direct management
            and testing.
          </li>
        </ul>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Read queries (<C>getUploadHistory</C>, <C>getBlobMetadata</C>) are{" "}
          <span className="text-foreground font-medium">public</span> — no
          authentication required.
        </p>
      </section>

      {/* ── Step 1 — Whitelist ── */}
      <section className="space-y-4" data-ocid="guide-step-1">
        <div className="flex items-center gap-3">
          <StepBadge n={1} />
          <h2 className="text-base font-semibold text-foreground">
            Get Your Canister Whitelisted
          </h2>
        </div>
        <div className="ml-10 space-y-3">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Before your Rust backend canister can call <C>uploadBlob</C>, it
            must be approved by an admin. The caller principal is verified on
            every upload — unapproved canisters are rejected immediately.
          </p>
          <ol className="space-y-2">
            <li className="flex gap-2 text-sm text-muted-foreground">
              <span className="text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4">
                1.
              </span>
              <span>
                Navigate to the{" "}
                <span className="text-foreground font-medium">Registry</span>{" "}
                tab in this dashboard.
              </span>
            </li>
            <li className="flex gap-2 text-sm text-muted-foreground">
              <span className="text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4">
                2.
              </span>
              <span>
                Submit your backend canister's{" "}
                <span className="text-foreground font-medium">
                  principal ID
                </span>{" "}
                (e.g. <C>YOUR_BACKEND_CANISTER_ID</C>).
              </span>
            </li>
            <li className="flex gap-2 text-sm text-muted-foreground">
              <span className="text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4">
                3.
              </span>
              <span>
                An admin will review and{" "}
                <span className="text-foreground font-medium">approve</span>{" "}
                your registration.
              </span>
            </li>
            <li className="flex gap-2 text-sm text-muted-foreground">
              <span className="text-primary font-mono font-bold text-xs mt-0.5 shrink-0 w-4">
                4.
              </span>
              <span>
                Once approved, your canister can call <C>uploadBlob</C> directly
                via inter-canister call.
              </span>
            </li>
          </ol>
        </div>
      </section>

      {/* ── Step 2 — Rust backend upload ── */}
      <section className="space-y-4" data-ocid="guide-step-2">
        <div className="flex items-center gap-3">
          <StepBadge n={2} />
          <h2 className="text-base font-semibold text-foreground">
            Upload a File from Your Rust Backend
          </h2>
        </div>
        <div className="ml-10 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Add these dependencies to your <C>Cargo.toml</C>:
          </p>
          <CodeBlock code={RUST_CARGO_DEPS} label="Cargo.toml" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            Call <C>uploadBlob</C> via <C>ic_cdk::call</C>. The argument order
            must match the Candid interface exactly:{" "}
            <C>(filename, mimeType, sizeBytes, fileBytes)</C>. The{" "}
            <span className="text-foreground font-medium">
              4th argument is raw file bytes
            </span>{" "}
            (<C>Vec&lt;u8&gt;</C>) — not a path string. The{" "}
            <span className="text-foreground font-medium">3rd argument</span> (
            <C>sizeBytes</C>) is a Candid <C>nat</C> — wrap it with{" "}
            <C>Nat::from()</C>, not a plain <C>u64</C>.
          </p>
          <CodeBlock code={RUST_UPLOAD_CODE} label="rust" />
          <InfoBox variant="warning">
            <div className="space-y-1.5">
              <p>
                <strong>Common IDL error:</strong> If you see{" "}
                <C>IDL error: unexpected IDL type when parsing Text</C>, it
                almost always means the argument order or types are wrong.
                Double-check: (1) <C>sizeBytes</C> is{" "}
                <C>candid::Nat::from(u64)</C>, not a raw <C>u64</C>; (2) the 4th
                arg is <C>Vec&lt;u8&gt;</C> bytes, not a <C>String</C>.
              </p>
            </div>
          </InfoBox>
          <InfoBox variant="info">
            <strong>Authorization:</strong> The caller principal is checked on
            every upload. If your canister is not yet on the whitelist the call
            returns <C>Err("Unauthorized")</C> immediately — no bytes are
            stored.
          </InfoBox>
        </div>
      </section>

      {/* ── Step 3 — JSX frontend display ── */}
      <section className="space-y-4" data-ocid="guide-step-3">
        <div className="flex items-center gap-3">
          <StepBadge n={3} />
          <h2 className="text-base font-semibold text-foreground">
            Display Uploaded Files in Your JSX Frontend
          </h2>
        </div>
        <div className="ml-10 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Call <C>actor.getUploadHistory()</C> to retrieve all uploaded files.
            Each item has a <C>.blob</C> field of type <C>ExternalBlob</C> —
            call{" "}
            <span className="text-foreground font-medium">
              <C>blob.getDirectURL()</C>
            </span>{" "}
            to get the CDN URL. Do{" "}
            <span className="text-foreground font-medium">not</span> try to
            construct URLs manually — always use <C>getDirectURL()</C>.
          </p>
          <CodeBlock code={JSX_DISPLAY_CODE} label="jsx" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            To fetch a single item by ID, use <C>getBlobMetadata(id)</C>:
          </p>
          <CodeBlock code={JSX_SINGLE_CODE} label="jsx" />
          <InfoBox variant="info">
            <div className="space-y-1.5">
              <p>
                <strong>
                  <C>getDirectURL()</C> is synchronous
                </strong>{" "}
                — no <C>await</C> needed. It returns a stable, CDN-backed URL
                safe to use directly as an <C>img src</C>.
              </p>
              <p>
                Always guard with <C>blob?.getDirectURL?.()</C> to handle any
                records uploaded before a migration or with a corrupted path —
                those will return <C>null</C> / <C>undefined</C> and should fall
                back to a placeholder.
              </p>
            </div>
          </InfoBox>
        </div>
      </section>

      {/* ── Step 4 — Candid interface reference ── */}
      <section className="space-y-4" data-ocid="guide-step-4">
        <div className="flex items-center gap-3">
          <StepBadge n={4} />
          <h2 className="text-base font-semibold text-foreground">
            Candid Interface Reference
          </h2>
        </div>
        <div className="ml-10 space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            The exact method signatures as they appear in the canister's{" "}
            <C>.did</C> file. Use this when building actor bindings in any
            language or verifying argument types.
          </p>
          <CodeBlock code={CANDID_INTERFACE} label="candid (.did)" />
          <InfoBox variant="warning">
            <p>
              The{" "}
              <span className="text-foreground font-medium">
                <C>blob : blob</C>
              </span>{" "}
              field in the returned record is an <C>ExternalBlob</C> in the
              generated TypeScript bindings. Never try to cast it to a string or
              use it directly as an image URL. Always call{" "}
              <C>blob.getDirectURL()</C> from the actor bindings to obtain a
              stable, CDN-backed URL.
            </p>
          </InfoBox>
        </div>
      </section>

      {/* ── Canister ID Reference ── */}
      <section
        className="bg-card border border-primary/30 rounded-xl p-5 space-y-3"
        data-ocid="guide-canister-id"
      >
        <h2 className="text-sm font-semibold text-foreground uppercase tracking-wider">
          Canister ID Reference
        </h2>
        <p className="text-xs text-muted-foreground">
          Use this canister ID when creating actor bindings in your external
          frontend or referencing this canister from another backend.
        </p>
        <div className="flex items-center gap-3 bg-muted/40 border border-border rounded-lg px-4 py-2.5">
          <code className="flex-1 font-mono text-sm text-primary">
            {CANISTER_ID}
          </code>
          <CopyButton text={CANISTER_ID} />
        </div>
      </section>

      {/* ── Authorization Summary ── */}
      <section className="space-y-3" data-ocid="guide-auth-note">
        <h2 className="text-base font-semibold text-foreground">
          Authorization Summary
        </h2>
        <InfoBox variant="warning">
          <div className="space-y-1.5">
            <p>
              <strong>Writes are restricted.</strong> All <C>uploadBlob</C>{" "}
              calls are rejected unless the caller is an approved whitelisted
              canister or the admin principal.
            </p>
            <p>
              <strong>Reads are public.</strong> <C>getUploadHistory</C> and{" "}
              <C>getBlobMetadata</C> require no authentication and can be called
              from any frontend or backend without login.
            </p>
          </div>
        </InfoBox>
      </section>
    </div>
  );
}
