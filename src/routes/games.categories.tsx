import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { games, rankingCategories, rankings } from "@/data/games";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games/categories")({
  head: () =>
    pageHead({
      title: "Kategori penilaian",
      description: "Enam kategori ranking beserta judul di peringkat pertama.",
      path: "/games/categories",
    }),
  component: CategoriesPage,
});

function CategoriesPage() {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Beranda", to: "/" },
          { label: "Game", to: "/games" },
          { label: "Kategori" },
        ]}
      />
      <PageHeader
        eyebrow="Kategori"
        title="Enam sumbu penilaian"
        description="Setiap kategori punya ranking sendiri. Satu judul bisa tinggi di satu sumbu dan rendah di sumbu lain."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {rankingCategories.map((category) => {
          const leaderSlug = rankings[category.id][0];
          const leader = games.find((game) => game.slug === leaderSlug);
          return (
            <article key={category.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <h2 className="font-serif text-2xl">{category.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
              <p className="mt-4 text-sm">
                Peringkat 1:{" "}
                {leader ? (
                  <Link
                    to="/games/$slug"
                    params={{ slug: leader.slug }}
                    className="text-foreground hover:underline"
                  >
                    {leader.title}
                  </Link>
                ) : null}
              </p>
              <p className="mt-2 text-sm">
                <Link
                  to="/games/rankings"
                  search={{ category: category.id }}
                  className="hover:underline"
                >
                  Lihat ranking kategori ini
                </Link>
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}
