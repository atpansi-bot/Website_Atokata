/**
 * Path mapping is handled by createHostAwareHistory in src/router.tsx.
 * Do not navigate/replace here — that caused double flash and /walkthruism/walkthruism URLs.
 */
export function HostPathSync() {
  return null;
}
