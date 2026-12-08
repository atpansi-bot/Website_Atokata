import { lazy, Suspense } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
      title: "Browse Games",
      description:
        "Walkthruism global game search and schema-driven filter with shareable URL parameters.",
      path: "/walkthruism/games",
    }),
  component: GamesSearchPage,
});

function GamesSearchPage() {
  const { genres, platforms } = Route.useLoaderData();
  const search = Route.useSearch();
  const { t } = useI18n();

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.searchPageTitle}
      </h1>
      <div className="mt-6">
        <Suspense
          fallback={
            <div className="flex h-48 items-center justify-center rounded-xl border border-border bg-card">
              <span className="text-sm text-muted-foreground">
                {t.walkthruism.searchPageLoading}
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
