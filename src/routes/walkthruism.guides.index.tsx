import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { buildActivityLog } from "@/data/walkthruism/activity-log";

export const Route = createFileRoute("/walkthruism/guides/")({
  validateSearch: (s: Record<string, unknown>): { kind?: string } => ({
    kind: typeof s.kind === "string" ? s.kind : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const all = buildActivityLog();
    const entries = deps.kind ? all.filter((e) => e.kind === deps.kind) : all;
    return { entries, kind: deps.kind };
  },
  head: () =>
    pageHead({
      title: "Log katalog",
      description:
        "Catatan pembaruan katalog Walkthruism: entri game, sinkronisasi dataset, dan perubahan terkait — diurutkan dari yang terbaru.",
      path: "/walkthruism/guides",
    }),
  component: LogPage,
});

function LogPage() {
  const { entries, kind } = Route.useLoaderData();
  const kinds = [
    { id: undefined as string | undefined, label: "Semua" },
    { id: "catalog", label: "Katalog" },
    { id: "game", label: "Game" },
  ] as const;

  return (
    <>
      <h1 className="font-serif text-4xl">Log pembaruan</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Riwayat yang mengacu pada data aktual di katalog (bukan daftar panduan placeholder). Diurutkan
        dari pembaruan terakhir.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        {kinds.map((k) => {
          const active = (kind ?? undefined) === k.id || (!kind && !k.id);
          return (
            <Link
              key={k.label}
              to="/walkthruism/guides"
              search={k.id ? { kind: k.id } : {}}
              className={
                active
                  ? "rounded-full bg-primary px-3 py-1.5 text-sm text-primary-foreground"
                  : "rounded-full bg-secondary px-3 py-1.5 text-sm"
              }
            >
              {k.label}
            </Link>
          );
        })}
      </div>
      <ul className="mt-8 space-y-3">
        {entries.map((entry) => (
          <li key={entry.id} className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-border)]">
            <p className="text-xs tabular-nums text-muted-foreground">
              {new Date(entry.at).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: entry.kind === "catalog" ? "short" : undefined,
              })}
              {" · "}
              {entry.kind}
            </p>
            {entry.gameSlug ? (
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: entry.gameSlug }}
                className="mt-1 block font-serif text-xl hover:underline"
              >
                {entry.title}
              </Link>
            ) : (
              <p className="mt-1 font-serif text-xl">{entry.title}</p>
            )}
            <p className="mt-2 text-sm text-muted-foreground">{entry.summary}</p>
          </li>
        ))}
      </ul>
      {entries.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">Tidak ada entri untuk filter ini.</p>
      ) : null}
    </>
  );
}
