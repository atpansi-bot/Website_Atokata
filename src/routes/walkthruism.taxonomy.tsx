import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getTaxonomyBundle } from "@/lib/walkthruism/taxonomy";

export const Route = createFileRoute("/walkthruism/taxonomy")({
  loader: () => {
    const bundle = getTaxonomyBundle();
    return {
      version: bundle.version,
      dimensions: bundle.dimensions.map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description,
        hierarchical: d.hierarchical,
        count: d.terms.length,
        terms: d.terms,
      })),
    };
  },
  head: () =>
    pageHead({
      title: "Taxonomy",
      description:
        "Taksonomi global Walkthruism: genre, platform, mode, tags, dan dimensi lain yang dapat diperluas.",
      path: "/walkthruism/taxonomy",
    }),
  component: TaxonomyPage,
});

function TaxonomyPage() {
  const { dimensions, version } = Route.useLoaderData();

  return (
    <>
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Taxonomy</p>
      <h1 className="mt-2 font-serif text-4xl">Taksonomi global</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Daftar dimensi yang dapat diperluas. Bukan daftar tetap untuk beberapa judul populer —
        term baru ditambahkan lewat dataset taxonomy tanpa mengubah schema game.
      </p>
      <p className="mt-1 text-xs text-muted-foreground">Versi bundle: {version}</p>

      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Dimensi">
        {dimensions.map((d) => (
          <a
            key={d.id}
            href={`#${d.id}`}
            className="rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            {d.name}
            <span className="ml-1 tabular-nums opacity-70">{d.count}</span>
          </a>
        ))}
      </nav>

      <div className="mt-12 space-y-16">
        {dimensions.map((d) => (
          <section key={d.id} id={d.id} aria-labelledby={`h-${d.id}`}>
            <h2 id={`h-${d.id}`} className="font-serif text-3xl">
              {d.name}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{d.description}</p>
            {d.hierarchical ? (
              <p className="mt-1 text-xs text-muted-foreground">Hierarkis — term dapat punya parent.</p>
            ) : null}
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {d.terms.map((t) => (
                <li key={t.id} className="rounded-2xl border border-border bg-card/40 p-4">
                  <p className="font-medium">{t.name}</p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">{t.id}</p>
                  {t.parentId ? (
                    <p className="mt-1 text-xs text-muted-foreground">parent: {t.parentId}</p>
                  ) : null}
                  {t.description ? (
                    <p className="mt-2 text-sm text-muted-foreground">{t.description}</p>
                  ) : null}
                  {d.id === "genre" ? (
                    <Link
                      to="/walkthruism/games"
                      search={{ genre: t.id } as never}
                      className="mt-2 inline-block text-xs hover:underline"
                    >
                      Filter di pencarian
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
