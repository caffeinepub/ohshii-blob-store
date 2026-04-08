import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";

interface DeleteCallbacks {
  onSuccess?: () => void;
  onError?: (err: Error) => void;
}

export function useDeleteBlob() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.deleteBlob(id);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["uploadHistory"] });
      queryClient.invalidateQueries({ queryKey: ["storageStats"] });
    },
  });

  return {
    deleteBlob: (id: string, callbacks?: DeleteCallbacks) =>
      mutation.mutate(id, {
        onSuccess: callbacks?.onSuccess,
        onError: (err) =>
          callbacks?.onError?.(
            err instanceof Error ? err : new Error(String(err)),
          ),
      }),
    isDeleting: mutation.isPending,
  };
}
