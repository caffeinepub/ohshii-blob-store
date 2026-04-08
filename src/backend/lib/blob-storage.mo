import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Storage "mo:caffeineai-object-storage/Storage";
import Types "../types/blob-storage";

module {
  // Helper: check if principal is in the admin array
  func isAdmin(adminPrincipals : [Principal], caller : Principal) : Bool {
    for (a in adminPrincipals.vals()) {
      if (Principal.equal(caller, a)) return true;
    };
    false;
  };

  // --- Canister whitelist management ---

  public func registerCanister(
    canisters : Map.Map<Principal, Types.CanisterEntry>,
    caller : Principal,
    adminPrincipals : [Principal],
    target : Principal,
  ) : { #ok; #err : Text } {
    if (not isAdmin(adminPrincipals, caller)) {
      return #err("Unauthorized: only admin can register canisters");
    };
    if (canisters.containsKey(target)) {
      return #err("Canister already registered");
    };
    let now = Time.now();
    let entry : Types.CanisterEntry = {
      principal = target;
      status = #pending;
      registeredAt = now;
      updatedAt = now;
    };
    canisters.add(target, entry);
    #ok;
  };

  public func approveCanister(
    canisters : Map.Map<Principal, Types.CanisterEntry>,
    caller : Principal,
    adminPrincipals : [Principal],
    target : Principal,
  ) : { #ok; #err : Text } {
    if (not isAdmin(adminPrincipals, caller)) {
      return #err("Unauthorized: only admin can approve canisters");
    };
    switch (canisters.get(target)) {
      case null { #err("Canister not found") };
      case (?entry) {
        canisters.add(target, { entry with status = #approved; updatedAt = Time.now() });
        #ok;
      };
    };
  };

  public func rejectCanister(
    canisters : Map.Map<Principal, Types.CanisterEntry>,
    caller : Principal,
    adminPrincipals : [Principal],
    target : Principal,
  ) : { #ok; #err : Text } {
    if (not isAdmin(adminPrincipals, caller)) {
      return #err("Unauthorized: only admin can reject canisters");
    };
    switch (canisters.get(target)) {
      case null { #err("Canister not found") };
      case (?entry) {
        canisters.add(target, { entry with status = #rejected; updatedAt = Time.now() });
        #ok;
      };
    };
  };

  public func revokeCanister(
    canisters : Map.Map<Principal, Types.CanisterEntry>,
    caller : Principal,
    adminPrincipals : [Principal],
    target : Principal,
  ) : { #ok; #err : Text } {
    if (not isAdmin(adminPrincipals, caller)) {
      return #err("Unauthorized: only admin can revoke canisters");
    };
    switch (canisters.get(target)) {
      case null { #err("Canister not found") };
      case (?entry) {
        canisters.add(target, { entry with status = #revoked; updatedAt = Time.now() });
        #ok;
      };
    };
  };

  public func getRegisteredCanisters(
    canisters : Map.Map<Principal, Types.CanisterEntry>,
  ) : [Types.CanisterEntry] {
    canisters.values().toArray();
  };

  // --- Upload authorization check ---

  public func isAuthorizedUploader(
    canisters : Map.Map<Principal, Types.CanisterEntry>,
    caller : Principal,
    adminPrincipals : [Principal],
  ) : Bool {
    if (isAdmin(adminPrincipals, caller)) {
      return true;
    };
    switch (canisters.get(caller)) {
      case (?entry) { entry.status == #approved };
      case null { false };
    };
  };

  // --- Blob metadata storage ---

  public func storeBlob(
    metadataStore : Map.Map<Types.BlobId, Types.BlobMetadata>,
    blobIdCounter : Nat,
    filename : Text,
    mimeType : Text,
    sizeBytes : Nat,
    uploaderPrincipal : Principal,
    blob : Storage.ExternalBlob,
  ) : (Types.BlobMetadata, Nat) {
    let newCounter = blobIdCounter + 1;
    let id : Types.BlobId = "blob-" # newCounter.toText();
    let metadata : Types.BlobMetadata = {
      id;
      filename;
      mimeType;
      sizeBytes;
      uploaderPrincipal;
      uploadedAt = Time.now();
      blob;
    };
    metadataStore.add(id, metadata);
    (metadata, newCounter);
  };

  public func getBlobMetadata(
    metadataStore : Map.Map<Types.BlobId, Types.BlobMetadata>,
    id : Types.BlobId,
  ) : ?Types.BlobMetadata {
    metadataStore.get(id);
  };

  public func getUploadHistory(
    metadataStore : Map.Map<Types.BlobId, Types.BlobMetadata>,
  ) : [Types.BlobMetadata] {
    metadataStore.values().toArray();
  };

  public func deleteBlob(
    metadataStore : Map.Map<Types.BlobId, Types.BlobMetadata>,
    caller : Principal,
    adminPrincipals : [Principal],
    id : Types.BlobId,
  ) : { #ok; #err : Text } {
    if (not isAdmin(adminPrincipals, caller)) {
      return #err("unauthorized");
    };
    if (not metadataStore.containsKey(id)) {
      return #err("not found");
    };
    metadataStore.remove(id);
    #ok;
  };

  public func getStorageStats(
    metadataStore : Map.Map<Types.BlobId, Types.BlobMetadata>,
  ) : Types.StorageStats {
    let filesMap = Map.empty<Principal, Nat>();
    let bytesMap = Map.empty<Principal, Nat>();

    for ((_, meta) in metadataStore.entries()) {
      let p = meta.uploaderPrincipal;
      let prevFiles = switch (filesMap.get(p)) { case (?n) n; case null 0 };
      let prevBytes = switch (bytesMap.get(p)) { case (?n) n; case null 0 };
      filesMap.add(p, prevFiles + 1);
      bytesMap.add(p, prevBytes + meta.sizeBytes);
    };

    let totalFiles = metadataStore.size();
    let totalBytes = bytesMap.foldLeft(0, func(acc, _k, v) = acc + v);

    {
      totalFiles;
      totalBytes;
      filesByCanister = filesMap.entries().toArray();
      bytesByCanister = bytesMap.entries().toArray();
    };
  };
};
