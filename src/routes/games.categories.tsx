import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { games, localizeCategory, rankingCategories, rankings } from "@/data/games";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games/categories")({
  head: () =>
    pageHead({
      title: "Evaluation Categories",
      description: "Six ranking axes and the current top title in each.",
      path: "/games/categories",
    }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { lang, t } = useI18n();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.home, to: "/" },
          { label: t.nav.games, to: "/games" },
          { label: t.games.categoriesButton },
        ]}
      />
      <PageHeader
        eyebrow={t.games.categoriesButton}
        title={resolveLocalized(lang, "Six Evaluation Axes", "Enam Sumbu Penilaian")}
        description={resolveLocalized(
          lang,
          "Each category maintains its own ranking. A title can place high on one axis and lower on another.",
          "Setiap kategori memiliki peringkat tersendiri. Satu judul bisa unggul di satu sumbu dan berada lebih rendah di sumbu lainnya.",
        )}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {rankingCategories.map((rawCategory) => {
          const category = localizeCategory(rawCategory, lang);
          const leaderSlug = rankings[category.id][0];
          const leader = games.find((game) => game.slug === leaderSlug);
          return (
            <article key={category.id} className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-lg font-bold tracking-tight text-foreground">{category.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{category.displayDescription}</p>
              <p className="mt-4 text-sm">
                {resolveLocalized(lang, "Rank #1:", "Peringkat 1:")}{" "}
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
                  {resolveLocalized(lang, "View category ranking", "Lihat peringkat kategori ini")}
                </Link>
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}
