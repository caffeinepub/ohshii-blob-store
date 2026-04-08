import type { Principal } from "@icp-sdk/core/principal";
import type { ExternalBlob } from "./backend";

export type { ExternalBlob };

export type Timestamp = bigint;
export type BlobId = string;

export enum CanisterStatus {
  pending = "pending",
  approved = "approved",
  rejected = "rejected",
  revoked = "revoked",
}

export interface CanisterEntry {
  principal: Principal;
  status: CanisterStatus;
  registeredAt: Timestamp;
  updatedAt: Timestamp;
}

export interface BlobMetadata {
  id: BlobId;
  filename: string;
  mimeType: string;
  sizeBytes: bigint;
  uploaderPrincipal: Principal;
  uploadedAt: Timestamp;
  blob: ExternalBlob;
}
