import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtListGenres, wtSearchGames } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/taxonomy")({
  loader: async () => {
    const genres = await wtListGenres();
    const counts: Record<string, number> = {};
    await Promise.all(
      genres.map(async (g) => {
        const games = await wtSearchGames({ data: { genre: g.id, sort: "title" } });
        counts[g.id] = games.length;
      }),
    );
    return { genres, counts };
  },
  head: () =>
    pageHead({
      title: "Taxonomy",
      description:
        "Taksonomi genre global Walkthruism — extensible, tidak terbatas gacha atau satu tipe game.",
      path: "/walkthruism/taxonomy",
    }),
  component: TaxonomyPage,
});

function TaxonomyPage() {
  const { genres, counts } = Route.useLoaderData();
  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Taxonomy</p>
      <h1 className="mt-2 font-serif text-4xl">Genre global</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Walkthruism adalah platform database video game global. Genre dapat ditambah lewat dataset.
        Modul (karakter, banner, deck, kendaraan) hanya muncul pada game yang mengaktifkan capability
        terkait — tidak ada asumsi universal.
      </p>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2">
        {genres.map((g) => (
          <li key={g.id} className="rounded-2xl bg-card p-4 shadow-[var(--shadow-border)]">
            <Link
              to="/walkthruism/genres/$slug"
              params={{ slug: g.id }}
              className="font-serif text-xl hover:underline"
            >
              {g.name}
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>
            <p className="mt-2 text-xs tabular-nums text-muted-foreground">
              {counts[g.id] ?? 0} game dalam dataset
            </p>
          </li>
        ))}
      </ul>
    </>
  );
}
