import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { listOrgsWithGames } from "@/lib/walkthruism/orgs";

export const Route = createFileRoute("/walkthruism/studios/")({
  loader: () => ({ orgs: listOrgsWithGames("studio") }),
  head: () =>
    pageHead({
      title: "Studios",
      description: "Walkthruism studio directory.",
      path: "/walkthruism/studios",
    }),
  component: StudiosIndex,
});

function StudiosIndex() {
  const { orgs } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.walkthruism.studiosLabel}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.walkthruism.studiosLabel}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.studiosPageDesc}
      </p>
      {orgs.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{t.walkthruism.noTitlesForItem}</p>
      ) : (
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {orgs.map((o) => (
            <li key={o.id} className="rounded-xl border border-border bg-card p-4">
              <Link
                to="/walkthruism/studios/$slug"
                params={{ slug: o.slug }}
                className="text-base font-bold text-foreground hover:text-primary hover:underline"
              >
                {o.name}
              </Link>
              <Link
                to="/walkthruism/games"
                search={{ studio: o.id } as never}
                className="mt-2 block font-mono text-xs text-primary hover:underline"
              >
                {t.walkthruism.filterGames} ↗
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
