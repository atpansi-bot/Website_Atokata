import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { buildActivityLog } from "@/data/walkthruism/activity-log";
import { formatDateTime } from "@/lib/utils";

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
      title: "Catalog Log",
      description:
        "Actual Walkthruism catalog entries, dataset builds, and related updates ordered from most recent.",
      path: "/walkthruism/guides",
    }),
  component: LogPage,
});

function LogPage() {
  const { entries, kind } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const kinds = [
    { id: undefined as string | undefined, label: t.walkthruism.kindAll },
    { id: "catalog", label: t.walkthruism.kindCatalog },
    { id: "game", label: t.walkthruism.kindGame },
  ] as const;

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.logsTitle}
      </h1>
      <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.logsDesc}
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
                  ? "inline-flex min-h-10 items-center rounded-lg border border-primary bg-primary px-4 text-xs font-medium text-primary-foreground"
                  : "inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-muted-foreground hover:text-foreground"
              }
            >
              {k.label}
            </Link>
          );
        })}
      </div>
      <ul className="mt-8 divide-y divide-border rounded-xl border border-border bg-card">
        {entries.map((entry) => (
          <li key={entry.id} className="p-5">
            <p className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {formatDateTime(entry.at, lang)} · {entry.kind}
            </p>
            {entry.gameSlug ? (
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: entry.gameSlug }}
                className="mt-1.5 block text-base font-bold text-foreground hover:text-primary transition-colors"
              >
                {entry.title}
              </Link>
            ) : (
              <p className="mt-1.5 text-base font-bold text-foreground">{entry.title}</p>
            )}
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{entry.summary}</p>
          </li>
        ))}
      </ul>
      {entries.length === 0 ? (
        <p className="mt-8 text-sm text-muted-foreground">{t.walkthruism.logsEmpty}</p>
      ) : null}
    </>
  );
}
