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
  const [{ getGithubBundle }, { loadStats }] = await Promise.all([
    import("@/lib/social/github.server"),
    import("@/lib/walkthruism/static-data"),
  ]);
  const [github, wt] = await Promise.all([getGithubBundle(), loadStats()]);

  return {
    ok: true,
    service: "atokata",
    checkedAt: new Date().toISOString(),
    sources: {
      github: {
        status: github.stats.status,
        source: "GitHub public profile",
      },
      walkthruism: {
        status: wt.isSnapshotFallback ? "unavailable" : "ok",
        source: "Walkthruism game catalog",
      },
    },
  };
});

export const submitContact = createServerFn({ method: "POST" })
  .validator((input: unknown) => input)
  .handler(async ({ data }) => {
    const request = getRequest();
    const { handleContact } = await import("@/lib/contact/submit.server");
    return handleContact(request, data);
  });
