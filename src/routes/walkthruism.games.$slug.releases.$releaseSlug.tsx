import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import { getRelease, deriveStatus } from "@/lib/walkthruism/releases-tracker";

export const Route = createFileRoute("/walkthruism/games/$slug/releases/$releaseSlug")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const release = getRelease(params.slug, params.releaseSlug);
    if (!release) throw notFound();
    return { game, release };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.release
        ? `${loaderData.release.title} — ${loaderData.game.title}`
        : "Release",
      description: loaderData?.release.summary ?? "",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/releases/${loaderData?.release.slug ?? ""}`,
    }),
  component: ReleaseDetail,
});

function ReleaseDetail() {
  const { game, release: r } = Route.useLoaderData();
  const status = deriveStatus(r);

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
        {" / "}
        <Link
          to="/walkthruism/games/$slug/releases"
          params={{ slug: game.slug }}
          className="hover:underline"
        >
          Releases
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-5xl">{r.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {[r.kind, r.version, status].filter(Boolean).join(" · ")}
      </p>
      {r.summary ? <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{r.summary}</p> : null}

      <Section title="Schedule">
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Start</dt>
            <dd>{r.start || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">End</dt>
            <dd>{r.end || "—"}</dd>
          </div>
          {r.seasonLabel ? (
            <div>
              <dt className="text-muted-foreground">Season</dt>
              <dd>{r.seasonLabel}</dd>
            </div>
          ) : null}
          {r.phase != null ? (
            <div>
              <dt className="text-muted-foreground">Phase</dt>
              <dd>{r.phase}</dd>
            </div>
          ) : null}
          {r.banner ? (
            <div>
              <dt className="text-muted-foreground">Banner</dt>
              <dd>{r.banner}</dd>
            </div>
          ) : null}
          {r.isRerun != null ? (
            <div>
              <dt className="text-muted-foreground">Rerun</dt>
              <dd>{r.isRerun ? "yes" : "no"}</dd>
            </div>
          ) : null}
        </dl>
      </Section>

      {r.characterSlugs?.length ? (
        <Section title="Characters">
          <ul className="space-y-1 text-sm">
            {r.characterSlugs.map((c) => (
              <li key={c}>
                <Link
                  to="/walkthruism/games/$slug/characters/$characterSlug"
                  params={{ slug: game.slug, characterSlug: c }}
                  className="hover:underline"
                >
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {r.weaponSlugs?.length ? (
        <Section title="Weapons">
          <p className="text-sm">{r.weaponSlugs.join(", ")}</p>
        </Section>
      ) : null}

      {r.sources?.length ? (
        <Section title="Sources">
          <ul className="space-y-1 text-sm">
            {r.sources.map((s, i) => (
              <li key={i}>
                {s.href ? (
                  <a href={s.href} className="hover:underline" rel="noopener noreferrer" target="_blank">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
      <h2 className="font-serif text-2xl">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
