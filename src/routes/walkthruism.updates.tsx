import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { listAllPatches } from "@/lib/walkthruism/updates";

export const Route = createFileRoute("/walkthruism/updates")({
  loader: () => ({ patches: listAllPatches() }),
  head: () =>
    pageHead({
      title: "Updates",
      description: "Version and patch archive across Walkthruism catalog games.",
      path: "/walkthruism/updates",
    }),
  component: UpdatesIndex,
});

function UpdatesIndex() {
  const { patches } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <article>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.walkthruism.title}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{t.nav.updates}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.updatesPageDesc}
      </p>
      {patches.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{t.walkthruism.noPatchesYet}</p>
      ) : (
        <ul className="mt-8 space-y-3">
          {patches.map((p) => (
            <li key={p.id} className="rounded-xl border border-border bg-card p-5">
              <Link
                to="/walkthruism/games/$slug/updates/$patchSlug"
                params={{ slug: p.gameSlug, patchSlug: p.slug }}
                className="text-lg font-bold text-foreground hover:text-primary hover:underline"
              >
                {p.version}
                {p.title ? ` — ${p.title}` : ""}
              </Link>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: p.gameSlug }}
                  className="text-primary hover:underline"
                >
                  {p.gameSlug}
                </Link>
                {p.releasedAt ? ` · ${p.releasedAt.slice(0, 10)}` : ""}
                {p.kind ? ` · ${p.kind}` : ""}
              </p>
              {p.summary ? <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
