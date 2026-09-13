import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

export const getSocialBundle = createServerFn({ method: "GET" })
  .validator(z.object({ platform: z.string().min(1).max(40) }))
  .handler(async ({ data }) => {
    const { loadSocialById } = await import("@/lib/social/registry.server");
    return loadSocialById(data.platform);
  });

export const getAllSocialBundles = createServerFn({ method: "GET" }).handler(async () => {
  const { loadAllSocial } = await import("@/lib/social/registry.server");
  return loadAllSocial();
});

export const getGithubActivity = createServerFn({ method: "GET" }).handler(async () => {
  const { getGithubBundle } = await import("@/lib/social/github.server");
  return getGithubBundle();
});

export const getSystemStatus = createServerFn({ method: "GET" }).handler(async () => {
  const started = Date.now();
  const { loadAllSocial } = await import("@/lib/social/registry.server");
  const social = await loadAllSocial();
  return {
    ok: true,
    service: "atokata",
    checkedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    sources: Object.fromEntries(
      Object.entries(social).map(([id, bundle]) => [
        id,
        {
          status: bundle.stats.status,
          source: bundle.stats.source,
          fetchedAt: bundle.stats.fetchedAt,
        },
      ]),
    ),
  };
});

export const submitContact = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const request = getRequest();
    const { handleContact } = await import("@/lib/contact/submit.server");
    return handleContact(request, data);
  });
