import { Link, createFileRoute } from "@tanstack/react-router";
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

  return (
    <article>
      <h1 className="font-serif text-4xl">Updates</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Arsip versi dan patch. Data dari dataset — bukan changelog fiktif.
      </p>
      {patches.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">
          Belum ada entri di <code className="text-xs">source/updates.json</code>.
        </p>
      ) : (
        <ul className="mt-8 space-y-3">
          {patches.map((p) => (
            <li key={p.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug/updates/$patchSlug"
                params={{ slug: p.gameSlug, patchSlug: p.slug }}
                className="font-serif text-2xl hover:underline"
              >
                {p.version}
                {p.title ? ` — ${p.title}` : ""}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: p.gameSlug }}
                  className="hover:underline"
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
