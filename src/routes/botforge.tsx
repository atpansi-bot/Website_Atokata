import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { getProject, statusLabel } from "@/data/projects";
import { pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

const project = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () =>
    pageHead({
      title: "Botforge",
      description: project.description,
      path: "/botforge",
    }),
  component: BotforgeSite,
});

function BotforgeSite() {
  return (
    <SiteShell variant="botforge">
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">Proyek Atokata</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl md:text-6xl">{project.name}</h1>
        <Badge tone="ok">{statusLabel[project.status]}</Badge>
      </div>
      <p className="mt-6 max-w-2xl text-lg text-muted-foreground">{project.longDescription}</p>
      <section className="mt-12 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Tujuan</h2>
          <p className="mt-3 text-sm text-muted-foreground">{project.purpose}</p>
        </article>
        <article className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Status</h2>
          <p className="mt-3 text-sm text-muted-foreground">{project.developmentState}</p>
        </article>
        <article className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-serif text-2xl">Pembaruan</h2>
          <p className="mt-3 text-sm text-muted-foreground">
            {formatDate(project.lastUpdate)}. {project.lastUpdateNote}
          </p>
        </article>
      </section>
      <section className="mt-12 rounded-2xl bg-card p-6 shadow-[var(--shadow-border)]">
        <h2 className="font-serif text-2xl">Katalog</h2>
        <p className="mt-3 max-w-xl text-sm text-muted-foreground">
          Belum ada bot yang dipublikasikan di rumah ini. Tidak ada daftar fiktif. Entri akan muncul
          ketika memang siap dipakai.
        </p>
      </section>
      <p className="mt-8 flex flex-wrap gap-4 text-sm">
        <a href="https://help.atokata.my.id/projects" className="hover:underline" rel="noopener">
          Bantuan proyek
        </a>
        <a href="https://help.atokata.my.id/contact" className="hover:underline" rel="noopener">
          Hubungi
        </a>
        <a href="https://atokata.my.id" className="hover:underline" rel="noopener">
          Kembali ke Atokata
        </a>
      </p>
    </SiteShell>
  );
}
