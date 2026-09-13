import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtSearchGames } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s.q === "string" ? s.q : "",
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    if (!deps.q.trim()) return { games: [], q: deps.q };
    const games = await wtSearchGames({ data: { q: deps.q, sort: "title" } });
    return { games, q: deps.q };
  },
  head: () =>
    pageHead({
      title: "Cari",
      description: "Pencarian game di basis data Walkthruism.",
      path: "/walkthruism/search",
    }),
  component: function SearchPage() {
    const { games, q } = Route.useLoaderData();
    return (
      <>
        <h1 className="font-serif text-4xl">Cari</h1>
        <form method="get" className="mt-6 flex flex-wrap gap-2">
          <input
            name="q"
            defaultValue={q}
            placeholder="Judul, developer, kata dalam ringkasan"
            className="h-11 min-w-[16rem] flex-1 rounded-md bg-secondary px-3 text-sm shadow-[var(--shadow-border)]"
            autoFocus
          />
          <button type="submit" className="h-11 rounded-md bg-primary px-4 text-sm text-primary-foreground">
            Cari
          </button>
        </form>
        {q.trim() ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {games.length} hasil untuk “{q}”
          </p>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Masukkan kata kunci untuk mencari di basis data.</p>
        )}
        <ul className="mt-6 space-y-3">
          {games.map((g) => (
            <li key={g.id} className="rounded-xl bg-card p-4 shadow-[var(--shadow-border)]">
              <Link to="/walkthruism/games/$slug" params={{ slug: g.slug }} className="font-medium hover:underline">
                {g.title}
              </Link>
              <p className="text-sm text-muted-foreground">
                {g.release_year} · {g.developer}
              </p>
            </li>
          ))}
        </ul>
      </>
    );
  },
});
