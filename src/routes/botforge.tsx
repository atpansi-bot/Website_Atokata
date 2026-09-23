import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { getProject, statusLabel } from "@/data/projects";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";

const project = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () => ({
    ...pageHead({
      title: "Botforge – Bengkel & Manajemen Bot Terverifikasi",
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
  return (
    <SiteShell variant="botforge">
      {/* Botforge Shindan Header Card */}
      <div className="relative overflow-hidden rounded-3xl border-3 border-[#1e2025] bg-card p-6 shadow-[5px_6px_0px_#1e2025] md:p-8 bg-shindan-lavender-grid">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-border pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-xs font-black text-purple-800 border border-purple-300">
            <span>⚙️</span> BOT ARCHITECTURE DIAGNOSIS
          </span>
          <Badge tone="ok">{statusLabel[project.status]}</Badge>
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-black tracking-widest text-purple-600 uppercase">
              Proyek Resmi Atokata
            </p>
            <h1 className="mt-1 text-3xl font-black text-foreground sm:text-5xl">
              {project.name}
            </h1>
            <div className="mt-2 inline-block rounded-xl bg-purple-600 px-3.5 py-1 text-xs font-black text-white shadow-xs">
              実用ボット開発＆自動化アーキテクチャ
            </div>
          </div>
          <div className="rounded-2xl border-2 border-border bg-white p-4 text-xs shadow-xs md:max-w-xs">
            <span className="font-black text-foreground uppercase tracking-wider text-[10px]">
              Status Pengembangan
            </span>
            <p className="mt-1 text-muted-foreground leading-relaxed">
              {project.developmentState}
            </p>
          </div>
        </div>

        <p className="mt-4 max-w-2xl text-xs leading-relaxed text-muted-foreground">
          {project.longDescription}
        </p>

        {/* Shindan Stat Grid */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl border border-purple-200 bg-white p-3 text-center">
            <span className="text-[11px] font-bold text-muted-foreground">Otomatisasi</span>
            <p className="mt-1 text-sm font-black text-purple-600">★★★★★</p>
          </div>
          <div className="rounded-xl border border-purple-200 bg-white p-3 text-center">
            <span className="text-[11px] font-bold text-muted-foreground">Stabilitas</span>
            <p className="mt-1 text-sm font-black text-purple-600">★★★★★</p>
          </div>
          <div className="rounded-xl border border-purple-200 bg-white p-3 text-center">
            <span className="text-[11px] font-bold text-muted-foreground">Keamanan API</span>
            <p className="mt-1 text-sm font-black text-purple-600">★★★★★</p>
          </div>
          <div className="rounded-xl border border-purple-200 bg-white p-3 text-center">
            <span className="text-[11px] font-bold text-muted-foreground">Pembaruan</span>
            <p className="mt-1 text-sm font-black text-purple-600">◎ Aktif</p>
          </div>
        </div>
      </div>

      {/* Detail Cards */}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <article className="rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
          <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[10px] font-black text-orange-700 border border-orange-200">
            TUJUAN
          </span>
          <h2 className="mt-2 text-lg font-black text-foreground">Target Utama</h2>
          <div className="shindan-dashed-divider-dark my-2.5" />
          <p className="text-xs leading-relaxed text-muted-foreground">{project.purpose}</p>
        </article>
        <article className="rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-black text-emerald-700 border border-emerald-200">
            STATUS
          </span>
          <h2 className="mt-2 text-lg font-black text-foreground">Kondisi Saat Ini</h2>
          <div className="shindan-dashed-divider-dark my-2.5" />
          <p className="text-xs leading-relaxed text-muted-foreground">{project.developmentState}</p>
        </article>
        <article className="rounded-2xl border-2 border-border bg-card p-5 shadow-xs">
          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-black text-blue-700 border border-blue-200">
            LOG RILIS
          </span>
          <h2 className="mt-2 text-lg font-black text-foreground">Catatan Terkini</h2>
          <div className="shindan-dashed-divider-dark my-2.5" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {formatDate(project.lastUpdate)}. {project.lastUpdateNote}
          </p>
        </article>
      </section>

      {/* Catalog Section */}
      <section className="mt-8 rounded-3xl border-2 border-border bg-card p-6 shadow-xs">
        <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
          <h2 className="text-xl font-black text-foreground">Katalog Bot Terdaftar</h2>
          <span className="rounded-full bg-secondary px-3 py-0.5 text-xs font-bold text-muted-foreground">
            0 Bot Fiktif
          </span>
        </div>
        <div className="mt-4 rounded-2xl border border-dashed border-border bg-muted/20 p-6 text-center">
          <p className="text-sm font-bold text-foreground">Belum ada bot publik fiktif.</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
            Semua bot yang akan dipublikasikan di rumah ini harus melewati pengujian stabilitas nyata sebelum didaftarkan.
          </p>
        </div>
      </section>

      <p className="mt-8 flex flex-wrap gap-2 text-xs font-bold">
        <a href="https://help.atokata.my.id/projects" className="rounded-full border border-border bg-white px-4 py-2 shadow-2xs hover:bg-secondary" rel="noopener">
          Bantuan proyek ↗
        </a>
        <a href="https://help.atokata.my.id/contact" className="rounded-full border border-border bg-white px-4 py-2 shadow-2xs hover:bg-secondary" rel="noopener">
          Hubungi kami ↗
        </a>
        <a href="https://atokata.my.id" className="rounded-full border border-border bg-white px-4 py-2 shadow-2xs hover:bg-secondary" rel="noopener">
          Kembali ke Atokata ↗
        </a>
      </p>
    </SiteShell>
  );
}
