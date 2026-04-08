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

  // Admin principals are hardcoded — no initialization required
  let adminPrincipals : [Principal] = [
    Principal.fromText("5dqxi-pb2uk-ggvha-et5k7-w6kjt-xa5mo-tffpk-rjgkw-bxalx-fb4ln-oqe"),
    Principal.fromText("rnqmi-qf4qv-w7pf3-dtpzx-mfmz7-324qz-a5w2k-nomgs-jrqcg-zg6wo-5ae"),
  ];

  func isAdmin(p : Principal) : Bool {
    for (a in adminPrincipals.vals()) {
      if (Principal.equal(p, a)) return true;
    };
    false;
  };

  var blobIdCounter : Nat = 0;

  // --- Initialization ---

  /// Kept for Candid compatibility. Only hardcoded admins may call this.
  public shared ({ caller }) func initialize(_ : Principal) : async () {
    if (not isAdmin(caller)) {
      Runtime.trap("Access denied: only admin can call initialize");
    };
    // intentionally empty — admins are hardcoded, no initialization needed
  };

  /// Returns the admin principals so the frontend can verify configuration.
  public query func getAdminPrincipal() : async Principal {
    adminPrincipals[0];
  };

  // --- Inter-canister / admin upload ---

  public shared ({ caller }) func uploadBlob(
    filename : Text,
    mimeType : Text,
    sizeBytes : Nat,
    blob : Storage.ExternalBlob,
  ) : async { #ok : Types.BlobMetadata; #err : Text } {
    if (not BlobStorageLib.isAuthorizedUploader(canisters, caller, adminPrincipals)) {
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
    BlobStorageLib.registerCanister(canisters, caller, adminPrincipals, target);
  };

  public shared ({ caller }) func approveCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.approveCanister(canisters, caller, adminPrincipals, target);
  };

  public shared ({ caller }) func rejectCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.rejectCanister(canisters, caller, adminPrincipals, target);
  };

  public shared ({ caller }) func revokeCanister(
    target : Principal,
  ) : async { #ok; #err : Text } {
    BlobStorageLib.revokeCanister(canisters, caller, adminPrincipals, target);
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
    BlobStorageLib.deleteBlob(metadataStore, caller, adminPrincipals, id);
  };

  public query ({ caller }) func getStorageStats() : async Types.StorageStats {
    if (not isAdmin(caller)) {
      Runtime.trap("unauthorized");
    };
    BlobStorageLib.getStorageStats(metadataStore);
  };
};
