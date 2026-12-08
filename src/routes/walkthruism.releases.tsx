import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { listAllReleases, deriveStatus } from "@/lib/walkthruism/releases-tracker";

export const Route = createFileRoute("/walkthruism/releases")({
  loader: () => ({ releases: listAllReleases() }),
  head: () =>
    pageHead({
      title: "Releases",
      description: "Cross-game release calendar covering patches, DLC, seasons, and scheduled phases.",
      path: "/walkthruism/releases",
    }),
  component: ReleasesPage,
});

function ReleasesPage() {
  const { releases } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.walkthruism.title}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.releases}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.releasesPageDesc}
      </p>
      {releases.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{t.walkthruism.noReleasesYet}</p>
      ) : (
        <ul className="mt-8 space-y-3">
          {releases.map((r) => {
            const status = deriveStatus(r);
            return (
              <li key={r.id} className="rounded-xl border border-border bg-card p-5">
                <Link
                  to="/walkthruism/games/$slug/releases/$releaseSlug"
                  params={{ slug: r.gameSlug, releaseSlug: r.slug }}
                  className="text-lg font-bold text-foreground hover:text-primary hover:underline"
                >
                  {r.title}
                </Link>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  <Link
                    to="/walkthruism/games/$slug"
                    params={{ slug: r.gameSlug }}
                    className="text-primary hover:underline"
                  >
                    {r.gameSlug}
                  </Link>
                  {" · "}
                  {r.kind}
                  {r.version ? ` · ${r.version}` : ""}
                  {status ? ` · ${status}` : ""}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {[r.start?.slice(0, 10), r.end?.slice(0, 10)].filter(Boolean).join(" → ") || "TBD"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
