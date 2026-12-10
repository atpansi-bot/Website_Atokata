import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { getProject, localizeProject } from "@/data/projects";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const rawProject = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () => ({
    ...pageHead({
      title: "Botforge",
      description: `${rawProject.descriptionEn} ${rawProject.purposeEn}`.trim().slice(0, 155),
      path: "/botforge",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createProjectJsonLd({
            ...rawProject,
            description: rawProject.descriptionEn,
          }),
        ),
      },
    ],
  }),
  component: BotforgeSite,
});

function BotforgeSite() {
  const { lang, t } = useI18n();
  const project = localizeProject(rawProject, lang);

  return (
    <SiteShell variant="botforge">
      <PageHeader
        eyebrow={`${project.category} · ${t.botforge.subtitle}`}
        title={project.name}
        description={t.botforge.desc}
        actions={<Badge tone="ok">{project.statusText}</Badge>}
      />

      {/* Specs Strip */}
      <dl className="grid grid-cols-2 gap-4 border-b border-border pb-10 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.typeLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground">
            {t.botforge.typeValue}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.runtimeLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground">
            Node.js · TypeScript
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.statusLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground">
            {project.statusText}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.updatesLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground tabular-nums">
            {formatDate(project.lastUpdate, lang)}
          </dd>
        </div>
      </dl>

      {/* Core Breakdown */}
      <section className="mt-10 grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] text-muted-foreground">{t.botforge.focusEyebrow}</p>
          <h2 className="mt-1.5 text-base font-bold text-foreground">{t.botforge.targetTitle}</h2>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {t.botforge.targetDesc}
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] text-muted-foreground">{t.botforge.stateEyebrow}</p>
          <h2 className="mt-1.5 text-base font-bold text-foreground">{t.botforge.conditionTitle}</h2>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {t.botforge.conditionDesc}
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] text-muted-foreground">{t.botforge.notesEyebrow}</p>
          <h2 className="mt-1.5 text-base font-bold text-foreground">
            {t.botforge.lastUpdateHeading}
          </h2>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {formatDate(project.lastUpdate, lang)} — {project.displayLastUpdateNote}
          </p>
        </article>
      </section>

      <section
        aria-labelledby="public-evidence-heading"
        className="mt-10 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="public-evidence-heading" className="text-base font-bold text-foreground">
            {lang === "id" ? "Status bukti publik" : "Public evidence status"}
          </h2>
          <span className="rounded-md border border-border bg-secondary px-2 py-1 font-mono text-[10px] text-muted-foreground">
            {lang === "id" ? "Dokumentasi proyek" : "Project documentation"}
          </span>
        </div>
        <p className="mt-3 max-w-prose text-xs leading-relaxed text-muted-foreground">
          {lang === "id"
            ? "Halaman ini mendokumentasikan arah arsitektur dan daftar utilitas atau eksperimen. Saat ini belum ada katalog rilis bot produksi, statistik penggunaan, atau catatan uptime publik yang dapat diverifikasi. Entri di bawah sebaiknya dibaca sebagai dokumentasi kerja, bukan bukti bahwa layanan telah berjalan di lingkungan pihak ketiga."
            : "This page documents the architecture direction and a list of utilities or experiments. It does not currently publish a production bot release catalog, usage statistics, or verifiable public uptime records. Entries below should be read as project documentation, not proof that a service is running in a third-party environment."}
        </p>
      </section>

      {/* Architecture Notes & Catalog */}
      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
            {t.botforge.architectureHeading}
          </h2>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-muted-foreground">
            {project.displayArchitectureNotes.map((note, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-mono text-[11px] text-primary tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <h2 className="text-base font-bold text-foreground">{t.botforge.catalogTitle}</h2>
            <span className="font-mono text-[11px] text-muted-foreground">{project.category}</span>
          </div>
          <div className="mt-4 space-y-4">
            {project.displayExperiments.map((exp) => (
              <div key={exp.title} className="rounded-lg border border-border/80 bg-background p-4">
                <p className="font-mono text-[11px] text-muted-foreground">{exp.kind}</p>
                <p className="mt-1 text-sm font-semibold text-foreground">{exp.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{exp.summary}</p>
              </div>
            ))}
            <p className="pt-2 text-xs text-muted-foreground">{t.botforge.noBotsYet}</p>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
