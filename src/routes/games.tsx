import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { GlobalGameSearch } from "@/components/walkthruism/global-game-search";
import { listGenres, listPlatforms } from "@/lib/walkthruism/db/client";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { validateFilterSearch } from "@/lib/walkthruism/filter";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games")({
  validateSearch: (raw: Record<string, unknown>) => {
    // Hub child routes ignore unknown params; Walkthruism uses filter schema.
    try {
      return validateFilterSearch(raw ?? {});
    } catch {
      return {};
    }
  },
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") {
      return {
        site,
        genres: listGenres().map((g) => ({ id: g.id, name: g.name })),
        platforms: listPlatforms().map((p) => ({ id: p.id, name: p.name })),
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
  const search = Route.useSearch();

  if (data.site === "walkthruism") {
    return (
      <WalkthruismChrome>
        <h1 className="font-serif text-4xl">Cari game</h1>
        <div className="mt-6">
          <GlobalGameSearch
            genres={data.genres}
            platforms={data.platforms}
            initialSearch={search}
          />
        </div>
      </WalkthruismChrome>
    );
  }

  return (
    <SiteShell>
      <Outlet />
    </SiteShell>
  );
}
