import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { createActor } from "../backend";

export function useAdminCheck(): {
  isAdmin: boolean;
  isInitializing: boolean;
  isAuthenticated: boolean;
  principalText: string | null;
  adminPrincipalText: string | null;
} {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor, isFetching: isActorFetching } = useActor(createActor);

  const isAuthenticated = !!identity;
  const principalText = identity ? identity.getPrincipal().toText() : null;

  const { data: adminPrincipal } = useQuery({
    queryKey: ["adminPrincipal"],
    queryFn: async () => {
      if (!actor) return null;
      const p = await actor.getAdminPrincipal();
      return p;
    },
    enabled: !!actor && !isActorFetching,
    staleTime: 30_000,
  });

  const adminPrincipalText = adminPrincipal ? adminPrincipal.toText() : null;

  const isAdmin =
    isAuthenticated &&
    !!principalText &&
    !!adminPrincipalText &&
    principalText === adminPrincipalText;

  return {
    isAdmin,
    isInitializing: isInitializing || isActorFetching,
    isAuthenticated,
    principalText,
    adminPrincipalText,
  };
}
