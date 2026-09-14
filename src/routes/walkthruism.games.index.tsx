import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listGenres, listPlatforms } from "@/lib/walkthruism/db/client";
import { validateFilterSearch } from "@/lib/walkthruism/filter";

const LazyGlobalGameSearch = lazy(() =>
  import("@/components/walkthruism/global-game-search").then((m) => ({
    default: m.GlobalGameSearch,
  })),
);

export const Route = createFileRoute("/walkthruism/games/")({
  validateSearch: (s: Record<string, unknown>) => validateFilterSearch(s),
  loader: async () => ({
    genres: listGenres().map((g) => ({ id: g.id, name: g.name })),
    platforms: listPlatforms().map((p) => ({ id: p.id, name: p.name })),
  }),
  head: () =>
    pageHead({
      title: "Cari game",
      description:
        "Pencarian & filter global Walkthruism dengan AND/OR/NOT dan URL yang dapat di-bookmark.",
      path: "/walkthruism/games",
    }),
  component: GamesSearchPage,
});

function GamesSearchPage() {
  const { genres, platforms } = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <>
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
          <LazyGlobalGameSearch genres={genres} platforms={platforms} initialSearch={search} />
        </Suspense>
      </div>
    </>
  );
}
