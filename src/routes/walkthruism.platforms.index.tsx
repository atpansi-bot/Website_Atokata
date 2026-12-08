import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { platformsByFamily } from "@/lib/walkthruism/platforms";

export const Route = createFileRoute("/walkthruism/platforms/")({
  loader: () => ({ groups: platformsByFamily() }),
  head: () =>
    pageHead({
      title: "Platforms",
      description: "Walkthruism platforms archive grouped by hardware family.",
      path: "/walkthruism/platforms",
    }),
  component: PlatformsIndex,
});

function PlatformsIndex() {
  const { groups } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.nav.platforms}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.platforms}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.platformsPageDesc}
      </p>
      <div className="mt-10 space-y-10">
        {groups.map((g) => (
          <section key={g.family}>
            <h2 className="border-b border-border pb-2 text-lg font-bold capitalize text-foreground">
              {g.family}
            </h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {g.platforms.map((p) => (
                <li key={p.id} className="rounded-xl border border-border bg-card p-4">
                  <Link
                    to="/walkthruism/platforms/$slug"
                    params={{ slug: p.slug }}
                    className="text-base font-bold text-foreground hover:text-primary hover:underline"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {p.gameCount} {t.walkthruism.titlesUnit} · {p.id}
                  </p>
                  <Link
                    to="/walkthruism/games"
                    search={{ platform: p.id } as never}
                    className="mt-2 inline-block font-mono text-xs text-primary hover:underline"
                  >
                    {t.walkthruism.filterGames} ↗
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
