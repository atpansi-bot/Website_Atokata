import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { RankingBoard } from "@/components/games/ranking-board";
import { rankingCategories } from "@/data/games";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

const categoryIds = ["overall", ...rankingCategories.map((item) => item.id)] as const;

const searchSchema = z.object({
  category: z.enum(categoryIds).optional(),
  a: z.string().optional(),
  b: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/games/rankings")({
  validateSearch: searchSchema,
  head: () =>
    pageHead({
      title: "Game Rankings",
      description: "Category rankings, filtering, and side-by-side comparison across two titles.",
      path: "/games/rankings",
    }),
  component: RankingsPage,
});

function RankingsPage() {
  const search = Route.useSearch();
  const { t } = useI18n();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.home, to: "/" },
          { label: t.nav.games, to: "/games" },
          { label: t.games.rankingsEyebrow },
        ]}
      />
      <PageHeader
        eyebrow={t.games.rankingsEyebrow}
        title={t.games.rankingsTitle}
        description={t.games.rankingsDesc}
      />
      <RankingBoard
        initialCategory={search.category ?? "overall"}
        initialA={search.a}
        initialB={search.b}
        initialQuery={search.q ?? ""}
      />
    </>
  );
}
