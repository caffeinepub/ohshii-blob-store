import { c as createLucideIcon, u as useActor, a as useQuery, d as createActor } from "./index-BGIHa1el.js";
/**
 * @license lucide-react v0.511.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const __iconNode = [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
];
const Upload = createLucideIcon("upload", __iconNode);
function useUploadHistory() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["uploadHistory"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        const result = await actor.getUploadHistory();
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(
          "[useUploadHistory] getUploadHistory failed:",
          message,
          err
        );
        throw err instanceof Error ? err : new Error(message || "Unknown error fetching upload history");
      }
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 3e4,
    retry: 1,
    retryDelay: 2e3
  });
}
export {
  Upload as U,
  useUploadHistory as u
};
