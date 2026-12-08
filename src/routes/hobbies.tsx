import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { hobbies, localizeHobby } from "@/data/hobbies";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/hobbies")({
  head: () =>
    pageHead({
      title: "Hobbies & Routine",
      description: "Swimming, solo motorcycle rides, reading, films, drawing, and games.",
      path: "/hobbies",
    }),
  component: HobbiesPage,
});

function HobbiesPage() {
  const { lang, t } = useI18n();

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.hobbies }]} />
      <PageHeader
        eyebrow={t.hobbies.eyebrow}
        title={t.hobbies.title}
        description={t.hobbies.description}
      />

      <div className="grid gap-6 md:grid-cols-2">
        {hobbies.map((rawHobby, idx) => {
          const hobby = localizeHobby(rawHobby, lang);
          return (
            <article
              key={hobby.slug}
              id={hobby.slug}
              className="flex scroll-mt-24 flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/50"
            >
              <div>
                <div className="flex items-baseline justify-between gap-2 border-b border-border/80 pb-3">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {hobby.displayGroup}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-bold tracking-tight text-foreground">
                  {hobby.displayTitle}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {hobby.displayBody}
                </p>
              </div>

              {(hobby.displayPoints && hobby.displayPoints.length > 0) || hobby.slug === "gaming" ? (
                <div className="mt-6 border-t border-border/70 pt-4">
                  {hobby.displayPoints ? (
                    <p className="font-mono text-[11px] leading-relaxed text-muted-foreground">
                      {hobby.displayPoints.join(" · ")}
                    </p>
                  ) : null}
                  {hobby.slug === "gaming" ? (
                    <Link
                      to="/games"
                      className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:underline"
                    >
                      {t.hobbies.openGameProfile} ↗
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </SiteShell>
  );
}
