import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { StorageStats } from "../backend.d";

export function useStorageStats() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<StorageStats>({
    queryKey: ["storageStats"],
    queryFn: async () => {
      if (!actor) {
        return {
          totalFiles: 0n,
          totalBytes: 0n,
          filesByCanister: [],
          bytesByCanister: [],
        };
      }
      return actor.getStorageStats();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}
