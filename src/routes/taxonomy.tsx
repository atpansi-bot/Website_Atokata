import { createFileRoute, notFound } from "@tanstack/react-router";
import { WalkthruismChrome } from "@/components/walkthruism/chrome";
import { getTaxonomyBundle } from "@/lib/walkthruism/taxonomy";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { pageHead } from "@/lib/seo";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/taxonomy")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site !== "walkthruism") throw notFound();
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
      title: "Taksonomi",
      description: "Taksonomi global Walkthruism.",
      path: "/walkthruism/taxonomy",
    }),
  component: function TaxonomyShort() {
    const { dimensions, version } = Route.useLoaderData();
    return (
      <WalkthruismChrome>
        <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Taxonomy</p>
        <h1 className="mt-2 font-serif text-4xl">Taksonomi global</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
          Dimensi dapat diperluas lewat dataset — tidak dikunci pada beberapa judul populer.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Versi: {version}</p>
        <nav className="mt-8 flex flex-wrap gap-2">
          {dimensions.map((d) => (
            <a key={d.id} href={`#${d.id}`} className="rounded-full bg-secondary px-3 py-1.5 text-xs">
              {d.name} <span className="tabular-nums opacity-70">{d.count}</span>
            </a>
          ))}
        </nav>
        <div className="mt-12 space-y-14">
          {dimensions.map((d) => (
            <section key={d.id} id={d.id}>
              <h2 className="font-serif text-3xl">{d.name}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{d.description}</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {d.terms.map((t) => (
                  <li key={t.id} className="rounded-2xl border border-border p-4">
                    <p className="font-medium">{t.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">{t.id}</p>
                    {t.parentId ? (
                      <p className="mt-1 text-xs text-muted-foreground">parent: {t.parentId}</p>
                    ) : null}
                    {t.description ? (
                      <p className="mt-2 text-sm text-muted-foreground">{t.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-12 text-sm">
          <Link to="/walkthruism/games" className="hover:underline">
            Kembali ke pencarian game
          </Link>
        </p>
      </WalkthruismChrome>
    );
  },
});
