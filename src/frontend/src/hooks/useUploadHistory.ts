import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { BlobMetadata } from "../types";

export function useUploadHistory() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<BlobMetadata[], Error>({
    queryKey: ["uploadHistory"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const result = await actor.getUploadHistory();
        return result as BlobMetadata[];
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(
          "[useUploadHistory] getUploadHistory failed:",
          message,
          err,
        );
        throw err instanceof Error
          ? err
          : new Error(message || "Unknown error fetching upload history");
      }
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
    retry: 1,
    retryDelay: 2_000,
  });
}
