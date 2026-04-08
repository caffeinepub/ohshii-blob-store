import { useActor } from "@caffeineai/core-infrastructure";
import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { CanisterEntry } from "../types";

export function useRegisteredCanisters() {
  const { actor, isFetching } = useActor(createActor);

  return useQuery<CanisterEntry[]>({
    queryKey: ["registeredCanisters"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRegisteredCanisters() as Promise<CanisterEntry[]>;
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 30_000,
  });
}

export function useApproveCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (target: Principal) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.approveCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    },
  });
}

export function useRejectCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (target: Principal) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.rejectCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    },
  });
}

export function useRevokeCanister() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (target: Principal) => {
      if (!actor) throw new Error("Actor not ready");
      const result = await actor.revokeCanister(target);
      if (result.__kind__ === "err") throw new Error(result.err);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["registeredCanisters"] });
    },
  });
}
