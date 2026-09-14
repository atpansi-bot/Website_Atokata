import { lazy, Suspense } from "react";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { listGenres, listPlatforms } from "@/lib/walkthruism/db/client";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { validateFilterSearch } from "@/lib/walkthruism/filter";
import { pageHead } from "@/lib/seo";

const LazyGlobalGameSearch = lazy(() =>
  import("@/components/walkthruism/global-game-search").then((m) => ({
    default: m.GlobalGameSearch,
  })),
);

export const Route = createFileRoute("/games")({
  validateSearch: (raw: Record<string, unknown>) => validateFilterSearch(raw ?? {}),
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
          <Suspense
            fallback={
              <div className="flex h-48 items-center justify-center rounded-xl border border-border/50 bg-card/40">
                <span className="text-sm text-muted-foreground animate-pulse">
                  Memuat pencarian game…
                </span>
              </div>
            }
          >
            <LazyGlobalGameSearch
              genres={data.genres}
              platforms={data.platforms}
              initialSearch={search}
            />
          </Suspense>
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
