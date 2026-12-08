import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { listOrgsWithGames } from "@/lib/walkthruism/orgs";

export const Route = createFileRoute("/walkthruism/publishers/")({
  loader: () => ({ orgs: listOrgsWithGames("publisher") }),
  head: () =>
    pageHead({
      title: "Publishers",
      description: "Walkthruism publisher index across all logged games.",
      path: "/walkthruism/publishers",
    }),
  component: PublishersIndex,
});

function PublishersIndex() {
  const { orgs } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.nav.publishers}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.publishers}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.publishersPageDesc}
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {orgs.map((o) => (
          <li key={o.id} className="rounded-xl border border-border bg-card p-4">
            <Link
              to="/walkthruism/publishers/$slug"
              params={{ slug: o.slug }}
              className="text-base font-bold text-foreground hover:text-primary hover:underline"
            >
              {o.name}
            </Link>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {o.gameCount} {t.walkthruism.titlesUnit} · {o.id}
            </p>
            <Link
              to="/walkthruism/games"
              search={{ publisher: o.id } as never}
              className="mt-2 inline-block font-mono text-xs text-primary hover:underline"
            >
              {t.walkthruism.filterGames} ↗
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
