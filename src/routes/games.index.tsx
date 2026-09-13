import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { rankingCategories, games } from "@/data/games";
import { overallRanking } from "@/lib/games/ranking";
import { pageHead } from "@/lib/seo";
import { ecosystemAbsolute } from "@/data/site";

export const Route = createFileRoute("/games/")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s.q === "string" ? s.q : undefined,
    genre: typeof s.genre === "string" ? s.genre : undefined,
    platform: typeof s.platform === "string" ? s.platform : undefined,
    sort: typeof s.sort === "string" ? s.sort : undefined,
  }),
  head: () =>
    pageHead({
      title: "Game",
      description: "Preferensi game Atokata: enam kategori penilaian dan ranking yang tersimpan sebagai dataset.",
      path: "/games",
    }),
  component: GamesIndex,
});

function GamesIndex() {
  const overall = overallRanking();
  const search = Route.useSearch();
  const wantsCatalog = Boolean(search.q || search.genre || search.platform);
  const catalogUrl = (() => {
    const p = new URLSearchParams();
    if (search.q) p.set("q", search.q);
    if (search.genre) p.set("genre", search.genre);
    if (search.platform) p.set("platform", search.platform);
    if (search.sort) p.set("sort", search.sort);
    const qs = p.toString();
    return `${ecosystemAbsolute("walkthruism", "/games")}${qs ? `?${qs}` : ""}`;
  })();

  return (
    <>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Game" }]} />
      <PageHeader
        eyebrow="Gaming"
        title="Preferensi, bukan daftar favorit"
        description="Sembilan judul dinilai di enam kategori. Gameplay lebih diutamakan daripada mutu teknis."
      />
      {wantsCatalog ? (
        <div className="mb-6 rounded-2xl border border-border bg-card p-4 text-sm shadow-[var(--shadow-border)]">
          <p>
            Parameter pencarian katalog (<code className="text-xs">q</code>, genre, platform) mengarah ke{" "}
            <strong>Walkthruism</strong>, database game global — bukan ranking pribadi di halaman ini.
          </p>
          <p className="mt-2">
            <a href={catalogUrl} className="font-medium text-primary underline">
              Buka hasil di Walkthruism
            </a>
          </p>
        </div>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">
          Cari di database global:{" "}
          <a href={ecosystemAbsolute("walkthruism", "/games")} className="underline">
            walkthruism.atokata.my.id/games
          </a>
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Link to="/games/rankings" className="rounded-full bg-primary px-4 py-2 text-sm text-primary-foreground">
          Ranking
        </Link>
        <Link to="/games/preferences" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Preferensi
        </Link>
        <Link to="/games/categories" className="rounded-full bg-secondary px-4 py-2 text-sm">
          Kategori
        </Link>
        <a
          href={ecosystemAbsolute("walkthruism", "/games")}
          className="rounded-full bg-secondary px-4 py-2 text-sm"
        >
          Katalog Walkthruism
        </a>
      </div>
      <ol className="mt-8 grid gap-2">
        {overall.map((game, index) => (
          <li key={game.slug} className="flex items-baseline justify-between gap-3 rounded-xl bg-card px-4 py-3 shadow-[var(--shadow-border)]">
            <div className="flex items-baseline gap-3">
              <span className="tabular-nums text-muted-foreground">{index + 1}</span>
              <Link to="/games/$slug" params={{ slug: game.slug }} className="font-medium hover:underline">
                {game.title}
              </Link>
            </div>
            <span className="tabular-nums text-sm text-muted-foreground">{game.total}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-muted-foreground">
        {games.length} judul. Skor adalah jumlah poin Borda berbobot dari {rankingCategories.length} kategori.
      </p>
    </>
  );
}
