import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { RankingBoard } from "@/components/games/ranking-board";
import { rankingCategories } from "@/data/games";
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
      title: "Ranking game",
      description: "Peringkat per kategori, penyaringan, dan perbandingan dua judul.",
      path: "/games/rankings",
    }),
  component: RankingsPage,
});

function RankingsPage() {
  const search = Route.useSearch();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Beranda", to: "/" },
          { label: "Game", to: "/games" },
          { label: "Ranking" },
        ]}
      />
      <PageHeader
        eyebrow="Ranking"
        title="Urutan yang tersimpan"
        description="Filter, urutan, dan perbandingan membaca dataset yang sama. Grafik hanya menampilkan peringkat itu, bukan angka acak."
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
