import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { GlobalGameSearch } from "@/components/walkthruism/global-game-search";
import { listGenres, listPlatforms } from "@/lib/walkthruism/db/client";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { validateFilterSearch } from "@/lib/walkthruism/filter";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games")({
  validateSearch: (s: Record<string, unknown>) => {
    // only apply WT search validation on walkthruism host — hub games uses different search
    return s as Record<string, unknown>;
  },
  loader: async ({ location }) => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") {
      return {
        site,
        genres: listGenres().map((g) => ({ id: g.id, name: g.name })),
        platforms: listPlatforms().map((p) => ({ id: p.id, name: p.name })),
        search: validateFilterSearch(
          Object.fromEntries(new URLSearchParams(location.search.replace(/^\?/, ""))),
        ),
      } as const;
    }
    return { site: "main" as const };
  },
  head: ({ loaderData }) => {
    if (loaderData?.site === "walkthruism") {
      return pageHead({
        title: "Cari game",
        description: "Pencarian dan filter katalog Walkthruism.",
        path: "/walkthruism/games",
      });
    }
    return pageHead({
      title: "Game",
      description: "Preferensi dan ranking game Atokata.",
      path: "/games",
    });
  },
  component: GamesRoot,
});

function GamesRoot() {
  const data = Route.useLoaderData();
  if (data.site === "walkthruism") {
    return (
      <WalkthruismChrome>
        <GlobalGameSearch
          genres={data.genres}
          platforms={data.platforms}
          initialSearch={data.search}
        />
      </WalkthruismChrome>
    );
  }
  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}
