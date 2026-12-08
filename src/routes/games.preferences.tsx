import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { localizeCategory, rankingCategories } from "@/data/games";
import { maxWeightedScore, pointsForRank } from "@/lib/games/ranking";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games/preferences")({
  head: () =>
    pageHead({
      title: "Game Preferences",
      description: "Evaluation priority order and how overall weighted scores are computed.",
      path: "/games/preferences",
    }),
  component: PreferencesPage,
});

function PreferencesPage() {
  const { lang, t } = useI18n();

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.home, to: "/" },
          { label: t.nav.games, to: "/games" },
          { label: t.games.preferencesButton },
        ]}
      />
      <PageHeader
        eyebrow={t.home.preferencesEyebrow}
        title={resolveLocalized(lang, "Priority Order", "Urutan Prioritas")}
        description={resolveLocalized(
          lang,
          "Gameplay outweighs narrative, narrative outweighs visual fidelity, and raw technical polish sits last.",
          "Gameplay lebih diutamakan daripada cerita, cerita lebih diutamakan daripada arah visual, dan kualitas teknis berada di urutan terakhir.",
        )}
      />
      <ol className="grid gap-3">
        {rankingCategories.map((rawCategory) => {
          const category = localizeCategory(rawCategory, lang);
          return (
            <li key={category.id} className="rounded-xl border border-border bg-card px-5 py-4">
              <p className="font-mono text-xs text-muted-foreground tabular-nums">
                {category.priority} · {resolveLocalized(lang, "weight", "bobot")} {category.weight}
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-foreground">{category.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{category.displayDescription}</p>
            </li>
          );
        })}
      </ol>
      <section className="mt-10 max-w-2xl text-sm text-muted-foreground">
        <h2 className="text-xl font-bold tracking-tight text-foreground">{t.games.bordaHeading}</h2>
        <p className="mt-3">
          {resolveLocalized(
            lang,
            `First place in a category scores ${pointsForRank(1)} points, while last place scores 1 point. Each placement is multiplied by the category weight and summed. The theoretical maximum score is ${maxWeightedScore()}.`,
            `Peringkat pertama di sebuah kategori memperoleh ${pointsForRank(1)} poin, sedangkan peringkat terakhir memperoleh 1 poin. Poin dikalikan bobot kategori lalu dijumlahkan. Skor maksimum teoretis adalah ${maxWeightedScore()}.`,
          )}
        </p>
        <p className="mt-3">
          {resolveLocalized(
            lang,
            "This formula is implemented directly in code, covered by unit tests, and never approximated from chart dimensions.",
            "Rumus ini ditulis langsung di dalam kode, diuji, dan tidak pernah ditaksir dari tinggi grafik.",
          )}
        </p>
        <p className="mt-4">
          <Link to="/games/rankings" className="text-foreground hover:underline">
            {t.games.rankingsButton}
          </Link>
        </p>
      </section>
    </>
  );
}
