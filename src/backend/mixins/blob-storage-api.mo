import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "../types/blob-storage";
import BlobStorageLib "../lib/blob-storage";

mixin (
  canisters : Map.Map<Principal, Types.CanisterEntry>,
  metadataStore : Map.Map<Types.BlobId, Types.BlobMetadata>,
) {

  // Admin principal is hardcoded — no initialization required
  var adminPrincipal : Principal = Principal.fromText("5dqxi-pb2uk-ggvha-et5k7-w6kjt-xa5mo-tffpk-rjgkw-bxalx-fb4ln-oqe");

  var blobIdCounter : Nat = 0;

  // --- Initialization ---

  /// Kept for Candid compatibility. Only the hardcoded admin may call this.
  public shared ({ caller }) func initialize(_ : Principal) : async () {
    if (not Principal.equal(caller, adminPrincipal)) {
      Runtime.trap("Access denied: only admin can call initialize");
    };
    // intentionally empty — admin is hardcoded, no initialization needed
  };

  /// Returns the current admin principal so the frontend can verify configuration.
  public query func getAdminPrincipal() : async Principal {
    adminPrincipal;
  };

  // --- Inter-canister / admin upload ---

  public shared ({ caller }) func uploadBlob(
    filename : Text,
    mimeType : Text,
    sizeBytes : Nat,
    blob : Storage.ExternalBlob,
  ) : async { #ok : Types.BlobMetadata; #err : Text } {
    if (not BlobStorageLib.isAuthorizedUploader(canisters, caller, adminPrincipal)) {
      return #err("Unauthorized: caller is not an approved canister or admin");
    };
    let (metadata, newCounter) = BlobStorageLib.storeBlob(
      metadataStore,
      blobIdCounter,
      filename,
      mimeType,
      sizeBytes,
      caller,
      blob,
    );
    blobIdCounter := newCounter;
    #ok(metadata);
  };

  // --- Whitelist management (admin only) ---

  public shared ({ caller }) func registerCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.registerCanister(canisters, caller, adminPrincipal, target);
  };

  public shared ({ caller }) func approveCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.approveCanister(canisters, caller, adminPrincipal, target);
  };

  public shared ({ caller }) func rejectCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.rejectCanister(canisters, caller, adminPrincipal, target);
  };

  public shared ({ caller }) func revokeCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.revokeCanister(canisters, caller, adminPrincipal, target);
  };

  // --- Query APIs ---

  public query func getRegisteredCanisters() : async [Types.CanisterEntry] {
    BlobStorageLib.getRegisteredCanisters(canisters);
  };

  public query func getUploadHistory() : async [Types.BlobMetadata] {
    BlobStorageLib.getUploadHistory(metadataStore);
  };

  public query func getBlobMetadata(id : Types.BlobId) : async ?Types.BlobMetadata {
    BlobStorageLib.getBlobMetadata(metadataStore, id);
  };

  // --- Storage management (admin only) ---

  public shared ({ caller }) func deleteBlob(id : Types.BlobId) : async { #ok; #err : Text } {
    BlobStorageLib.deleteBlob(metadataStore, caller, adminPrincipal, id);
  };

  public query ({ caller }) func getStorageStats() : async Types.StorageStats {
    if (not Principal.equal(caller, adminPrincipal)) {
      Runtime.trap("unauthorized");
    };
    BlobStorageLib.getStorageStats(metadataStore);
  };
};
