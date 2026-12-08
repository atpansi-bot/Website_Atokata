import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
        "Extensible Walkthruism taxonomy covering genres, platforms, modes, tags, and structural axes.",
      path: "/walkthruism/taxonomy",
    }),
  component: TaxonomyPage,
});

function TaxonomyPage() {
  const { dimensions, version } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.nav.taxonomy}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.taxonomyTitle}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.taxonomyDesc}
      </p>
      <p className="mt-1 font-mono text-xs text-muted-foreground">
        {t.walkthruism.taxonomyVersion}: {version}
      </p>

      <nav className="mt-8 flex flex-wrap gap-2" aria-label={t.nav.taxonomy}>
        {dimensions.map((d) => (
          <a
            key={d.id}
            href={`#${d.id}`}
            className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
          >
            {d.name}
            <span className="ml-1.5 font-mono tabular-nums text-muted-foreground/80">{d.count}</span>
          </a>
        ))}
      </nav>

      <div className="mt-12 space-y-12">
        {dimensions.map((d) => (
          <section key={d.id} id={d.id} aria-labelledby={`h-${d.id}`}>
            <div className="border-b border-border pb-3">
              <h2 id={`h-${d.id}`} className="text-xl font-bold tracking-tight text-foreground">
                {d.name}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{d.description}</p>
              {d.hierarchical ? (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {t.walkthruism.hierarchicalNote}
                </p>
              ) : null}
            </div>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {d.terms.map((item) => (
                <li key={item.id} className="rounded-xl border border-border bg-card p-4">
                  <p className="text-sm font-bold text-foreground">{item.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{item.id}</p>
                  {item.parentId ? (
                    <p className="mt-1 font-mono text-[11px] text-muted-foreground">parent: {item.parentId}</p>
                  ) : null}
                  {item.description ? (
                    <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                  ) : null}
                  {d.id === "genre" ? (
                    <Link
                      to="/walkthruism/games"
                      search={{ genre: item.id } as never}
                      className="mt-2 inline-block font-mono text-xs text-primary hover:underline"
                    >
                      {t.walkthruism.filterInSearch} ↗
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
