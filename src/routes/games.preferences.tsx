import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { rankingCategories } from "@/data/games";
import { maxWeightedScore, pointsForRank } from "@/lib/games/ranking";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/games/preferences")({
  head: () =>
    pageHead({
      title: "Preferensi game",
      description: "Urutan prioritas penilaian dan cara skor keseluruhan dihitung.",
      path: "/games/preferences",
    }),
  component: PreferencesPage,
});

function PreferencesPage() {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Beranda", to: "/" },
          { label: "Game", to: "/games" },
          { label: "Preferensi" },
        ]}
      />
      <PageHeader
        eyebrow="Preferensi"
        title="Urutan yang dipakai"
        description="Gameplay lebih penting daripada cerita, cerita lebih penting daripada visual, dan mutu teknis ada di urutan terakhir."
      />
      <ol className="grid gap-3">
        {rankingCategories.map((category) => (
          <li key={category.id} className="rounded-2xl bg-card px-5 py-4 shadow-[var(--shadow-border)]">
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              {category.priority} · bobot {category.weight}
            </p>
            <h2 className="mt-1 font-serif text-2xl">{category.name}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
          </li>
        ))}
      </ol>
      <section className="mt-10 max-w-2xl text-sm text-muted-foreground">
        <h2 className="font-serif text-2xl text-foreground">Cara hitung</h2>
        <p className="mt-3">
          Peringkat 1 di sebuah kategori mendapat {pointsForRank(1)} poin, peringkat terakhir mendapat 1
          poin. Poin itu dikalikan bobot kategori, lalu dijumlahkan. Skor maksimum teoretis adalah{" "}
          {maxWeightedScore()}.
        </p>
        <p className="mt-3">
          Rumus ini ada di kode, diuji, dan tidak dihitung dari tinggi batang pada grafik.
        </p>
        <p className="mt-4">
          <Link to="/games/rankings" className="text-foreground hover:underline">
            Buka ranking
          </Link>
        </p>
      </section>
    </>
  );
}
