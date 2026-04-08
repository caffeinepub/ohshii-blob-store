import type { backendInterface } from "../backend.d";
import { CanisterStatus, ExternalBlob } from "../backend";

const mockPrincipal = {
  toText: () => "aaaaa-aa",
  toString: () => "aaaaa-aa",
  toUint8Array: () => new Uint8Array(29),
  compareTo: () => "eq" as const,
  isAnonymous: () => false,
} as unknown as import("@icp-sdk/core/principal").Principal;

const mockBlob = ExternalBlob.fromURL("https://example.com/mock-blob");

export const mockBackend: backendInterface = {
  approveCanister: async (_target) => ({ __kind__: "ok", ok: null }),
  rejectCanister: async (_target) => ({ __kind__: "ok", ok: null }),
  revokeCanister: async (_target) => ({ __kind__: "ok", ok: null }),
  registerCanister: async (_target) => ({ __kind__: "ok", ok: null }),
  getBlobMetadata: async (_id) => null,
  getAdminPrincipal: async () => mockPrincipal,
  initialize: async (_admin) => {},

  getRegisteredCanisters: async () => [
    {
      status: CanisterStatus.pending,
      principal: mockPrincipal,
      updatedAt: BigInt(1705497600000),
      registeredAt: BigInt(1705497600000),
    },
    {
      status: CanisterStatus.approved,
      principal: mockPrincipal,
      updatedAt: BigInt(1705756800000),
      registeredAt: BigInt(1705756800000),
    },
    {
      status: CanisterStatus.rejected,
      principal: mockPrincipal,
      updatedAt: BigInt(1706016000000),
      registeredAt: BigInt(1706016000000),
    },
    {
      status: CanisterStatus.revoked,
      principal: mockPrincipal,
      updatedAt: BigInt(1706275200000),
      registeredAt: BigInt(1706275200000),
    },
  ],

  getUploadHistory: async () => [
    {
      id: "blob-001",
      blob: mockBlob,
      mimeType: "image/png",
      filename: "ohshii-banner-001.png",
      uploaderPrincipal: mockPrincipal,
      sizeBytes: BigInt(245760),
      uploadedAt: BigInt(1706400000000),
    },
    {
      id: "blob-002",
      blob: mockBlob,
      mimeType: "image/webp",
      filename: "token-launch-banner.webp",
      uploaderPrincipal: mockPrincipal,
      sizeBytes: BigInt(102400),
      uploadedAt: BigInt(1706486400000),
    },
    {
      id: "blob-003",
      blob: mockBlob,
      mimeType: "image/svg+xml",
      filename: "ico-logo.svg",
      uploaderPrincipal: mockPrincipal,
      sizeBytes: BigInt(8192),
      uploadedAt: BigInt(1706572800000),
    },
  ],

  uploadBlob: async (_filename, _mimeType, _sizeBytes, _blob) => ({
    __kind__: "ok",
    ok: {
      id: "blob-new",
      blob: mockBlob,
      mimeType: "image/png",
      filename: _filename,
      uploaderPrincipal: mockPrincipal,
      sizeBytes: _sizeBytes,
      uploadedAt: BigInt(Date.now()),
    },
  }),

  deleteBlob: async (_id) => ({ __kind__: "ok", ok: null }),

  getStorageStats: async () => ({
    totalFiles: 3n,
    totalBytes: BigInt(245760 + 102400 + 8192),
    filesByCanister: [[mockPrincipal, 3n]] as Array<
      [import("@icp-sdk/core/principal").Principal, bigint]
    >,
    bytesByCanister: [
      [mockPrincipal, BigInt(245760 + 102400 + 8192)],
    ] as Array<[import("@icp-sdk/core/principal").Principal, bigint]>,
  }),
};
