import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listAllReleases, deriveStatus } from "@/lib/walkthruism/releases-tracker";

export const Route = createFileRoute("/walkthruism/releases")({
  loader: () => ({ releases: listAllReleases() }),
  head: () =>
    pageHead({
      title: "Releases",
      description: "Universal release tracker — gacha banners and non-gacha DLC/patch calendars.",
      path: "/walkthruism/releases",
    }),
  component: ReleasesPage,
});

function ReleasesPage() {
  const { releases } = Route.useLoaderData();

  return (
    <article>
      <h1 className="font-serif text-4xl">Release tracker</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Kalender rilis lintas game: patch, DLC, season, early access, serta banner/phase/rerun bila
        relevan — bukan tracker rerun saja.
      </p>
      {releases.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Belum ada entri di <code className="text-xs">source/releases-tracker.json</code>.
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {releases.map((r) => {
            const status = deriveStatus(r);
            return (
              <li key={r.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
                <Link
                  to="/walkthruism/games/$slug/releases/$releaseSlug"
                  params={{ slug: r.gameSlug, releaseSlug: r.slug }}
                  className="font-serif text-2xl hover:underline"
                >
                  {r.title}
                </Link>
                <p className="mt-1 text-sm text-muted-foreground">
                  <Link to="/walkthruism/games/$slug" params={{ slug: r.gameSlug }} className="hover:underline">
                    {r.gameSlug}
                  </Link>
                  {" · "}
                  {r.kind}
                  {r.version ? ` · ${r.version}` : ""}
                  {status ? ` · ${status}` : ""}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {[r.start?.slice(0, 10), r.end?.slice(0, 10)].filter(Boolean).join(" → ") || "Jadwal TBD"}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}
