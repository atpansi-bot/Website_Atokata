import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { getProject, statusLabel } from "@/data/projects";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const project = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () => ({
    ...pageHead({
      title: "Botforge – Projects",
      description: `${project.description} ${project.purpose}`.trim().slice(0, 155),
      path: "/botforge",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(createProjectJsonLd(project)),
      },
    ],
  }),
  component: BotforgeSite,
});

function BotforgeSite() {
  const { t } = useI18n();

  return (
    <SiteShell variant="botforge">
      {/* Botforge Header Card */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-border/90 bg-card p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 dark:bg-purple-950/40 px-3 py-1 text-xs font-bold text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
            {t.botforge.title}
          </span>
          <Badge tone="ok">{statusLabel[project.status]}</Badge>
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-foreground sm:text-5xl">
              {project.name}
            </h1>
            <p className="mt-2 text-sm font-semibold text-purple-600 dark:text-purple-400">
              {t.botforge.subtitle}
            </p>
            <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground">
              {t.botforge.desc}
            </p>
          </div>
          <div className="rounded-2xl border border-border/80 bg-background/60 p-4 text-xs shadow-2xs md:max-w-xs">
            <span className="font-bold text-foreground uppercase tracking-wider text-[10px]">
              {t.botforge.conditionTitle}
            </span>
            <p className="mt-1 text-muted-foreground leading-relaxed">
              {t.botforge.conditionDesc}
            </p>
          </div>
        </div>

        {/* Clean Spec Grid */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
            <span className="text-[11px] font-semibold text-muted-foreground">Type</span>
            <p className="mt-1 font-mono text-sm font-bold text-purple-600 dark:text-purple-400">Webhooks &amp; Bots</p>
          </div>
          <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
            <span className="text-[11px] font-semibold text-muted-foreground">Runtime</span>
            <p className="mt-1 font-mono text-sm font-bold text-purple-600 dark:text-purple-400">Node.js</p>
          </div>
          <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
            <span className="text-[11px] font-semibold text-muted-foreground">Status</span>
            <p className="mt-1 font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">{t.common.online}</p>
          </div>
          <div className="rounded-xl border border-border/80 bg-background/60 p-3 text-center">
            <span className="text-[11px] font-semibold text-muted-foreground">Updates</span>
            <p className="mt-1 font-mono text-sm font-bold text-purple-600 dark:text-purple-400">Continuous</p>
          </div>
        </div>
      </div>

      {/* Detail Cards */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs">
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
            {t.botforge.targetTitle}
          </span>
          <h2 className="mt-2 text-base font-bold text-foreground">{t.botforge.targetTitle}</h2>
          <div className="my-2.5 h-px bg-border/80" />
          <p className="text-xs leading-relaxed text-muted-foreground">{t.botforge.targetDesc}</p>
        </article>
        <article className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs">
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
            {t.botforge.conditionTitle}
          </span>
          <h2 className="mt-2 text-base font-bold text-foreground">{t.botforge.conditionTitle}</h2>
          <div className="my-2.5 h-px bg-border/80" />
          <p className="text-xs leading-relaxed text-muted-foreground">{t.botforge.conditionDesc}</p>
        </article>
        <article className="rounded-2xl border-2 border-border/80 bg-card p-5 shadow-xs">
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold text-foreground">
            LOG
          </span>
          <h2 className="mt-2 text-base font-bold text-foreground">Latest Update</h2>
          <div className="my-2.5 h-px bg-border/80" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {formatDate(project.lastUpdate)}. {project.lastUpdateNote}
          </p>
        </article>
      </section>

      {/* Catalog Section */}
      <section className="mt-8 rounded-3xl border-2 border-border/80 bg-card p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-border/70 pb-3">
          <h2 className="text-lg font-bold text-foreground">{t.botforge.catalogTitle}</h2>
          <span className="text-xs text-muted-foreground">{project.category}</span>
        </div>
        <div className="mt-6 rounded-2xl border border-dashed border-border/80 bg-background/40 p-8 text-center text-xs text-muted-foreground">
          <p className="max-w-md mx-auto leading-relaxed">
            {t.botforge.noBotsYet}
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
