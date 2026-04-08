import Map "mo:core/Map";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Types "types/blob-storage";
import BlobStorageApi "mixins/blob-storage-api";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Whitelist of registered canisters (principal → entry)
  let canisters = Map.empty<Principal, Types.CanisterEntry>();

  // Local blob metadata store (id → metadata)
  let metadataStore = Map.empty<Types.BlobId, Types.BlobMetadata>();

  // Object storage infrastructure (required by extension)
  include MixinObjectStorage();

  // Blob storage public API (adminPrincipal managed inside mixin via initialize())
  include BlobStorageApi(canisters, metadataStore);
};
