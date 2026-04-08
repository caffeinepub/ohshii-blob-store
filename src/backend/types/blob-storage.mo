import Storage "mo:caffeineai-object-storage/Storage";
import CommonTypes "common";

module {
  public type Timestamp = CommonTypes.Timestamp;
  public type BlobId = CommonTypes.BlobId;

  public type CanisterStatus = {
    #pending;
    #approved;
    #rejected;
    #revoked;
  };

  public type CanisterEntry = {
    principal : Principal;
    status : CanisterStatus;
    registeredAt : Timestamp;
    updatedAt : Timestamp;
  };

  public type BlobMetadata = {
    id : BlobId;
    filename : Text;
    mimeType : Text;
    sizeBytes : Nat;
    uploaderPrincipal : Principal;
    uploadedAt : Timestamp;
    blob : Storage.ExternalBlob;
  };

  public type StorageStats = {
    totalFiles : Nat;
    totalBytes : Nat;
    filesByCanister : [(Principal, Nat)];
    bytesByCanister : [(Principal, Nat)];
  };

};
