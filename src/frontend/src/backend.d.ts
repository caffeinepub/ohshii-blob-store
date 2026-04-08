import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface StorageStats {
    totalFiles: bigint;
    filesByCanister: Array<[Principal, bigint]>;
    bytesByCanister: Array<[Principal, bigint]>;
    totalBytes: bigint;
}
export type Timestamp = bigint;
export interface BlobMetadata {
    id: BlobId;
    blob: ExternalBlob;
    mimeType: string;
    filename: string;
    uploaderPrincipal: Principal;
    sizeBytes: bigint;
    uploadedAt: Timestamp;
}
export type BlobId = string;
export interface CanisterEntry {
    status: CanisterStatus;
    principal: Principal;
    updatedAt: Timestamp;
    registeredAt: Timestamp;
}
export enum CanisterStatus {
    revoked = "revoked",
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export interface backendInterface {
    approveCanister(target: Principal): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteBlob(id: BlobId): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getAdminPrincipal(): Promise<Principal>;
    getBlobMetadata(id: BlobId): Promise<BlobMetadata | null>;
    getRegisteredCanisters(): Promise<Array<CanisterEntry>>;
    getStorageStats(): Promise<StorageStats>;
    getUploadHistory(): Promise<Array<BlobMetadata>>;
    initialize(arg0: Principal): Promise<void>;
    registerCanister(target: Principal): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    rejectCanister(target: Principal): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    revokeCanister(target: Principal): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    uploadBlob(filename: string, mimeType: string, sizeBytes: bigint, blob: ExternalBlob): Promise<{
        __kind__: "ok";
        ok: BlobMetadata;
    } | {
        __kind__: "err";
        err: string;
    }>;
}
