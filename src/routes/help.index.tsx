import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { helpArticles, helpCategories } from "@/data/help";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/")({
  head: () =>
    pageHead({
      title: "Pusat Bantuan",
      description: "FAQ, pemecahan masalah, status sistem, dan kontak dukungan Atokata.",
      path: "/help",
    }),
  component: HelpHome,
});

function HelpHome() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Hub Atokata", href: "https://atokata.my.id" }, { label: "Bantuan" }]} />
      
      {/* Help Hero Card */}
      <div className="relative overflow-hidden rounded-3xl border-3 border-[#1e2025] bg-card p-6 shadow-[5px_6px_0px_#1e2025] md:p-8 bg-shindan-blue-grid">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-dashed border-border pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-black text-sky-800 border border-sky-300">
            <span>💡</span> PUSAT BANTUAN & FAQ DOKUMENTASI
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700 border border-emerald-200">
            <span className="size-2 rounded-full bg-emerald-500" />
            Layanan Normal
          </span>
        </div>

        <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-xs font-black tracking-widest text-sky-600 uppercase">
              Atokata Ecosystem Support
            </p>
            <h1 className="mt-1 text-3xl font-black text-foreground sm:text-5xl">
              Bantuan & FAQ
            </h1>
            <div className="mt-2 inline-block rounded-xl bg-sky-600 px-3.5 py-1 text-xs font-black text-white shadow-xs">
              お困りですか？問題解決＆公式ドキュメント
            </div>
            <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted-foreground">
              Dokumentasi terstruktur, panduan pemecahan kendala teknis, status sistem real-time, dan formulir komunikasi resmi.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2 justify-center">
        <Link to="/help/faq" className="rounded-full bg-primary px-5 py-2 text-xs font-bold text-white shadow-xs hover:opacity-90 active:scale-95">
          ★ Tanya Jawab (FAQ)
        </Link>
        <Link to="/help/search" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          🔍 Cari Topik
        </Link>
        <Link to="/help/troubleshooting" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          🛠 Pemecahan Masalah
        </Link>
        <Link to="/help/contact" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          ✉️ Hubungi Kami
        </Link>
        <Link to="/help/status" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          📊 Status Sistem
        </Link>
        <Link to="/help/projects" className="rounded-full border border-border bg-white px-5 py-2 text-xs font-bold text-foreground shadow-2xs hover:bg-secondary active:scale-95">
          📁 Bantuan Proyek
        </Link>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {helpCategories.map((category) => {
          const articles = helpArticles.filter((article) => article.category === category.id);
          return (
            <section
              key={category.id}
              className="rounded-3xl border-2 border-border/80 bg-card p-6 shadow-xs transition-all hover:border-primary/50 hover:shadow-md"
            >
              <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
                <h2 className="text-xl font-black text-foreground">{category.name}</h2>
                <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                  {articles.length} panduan
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{category.description}</p>
              <ul className="mt-4 space-y-2 text-xs font-bold">
                {articles.map((article) => (
                  <li key={article.slug}>
                    <Link
                      to="/help/$slug"
                      params={{ slug: article.slug }}
                      className="flex items-center justify-between rounded-xl border border-border/70 bg-white p-3 shadow-2xs hover:border-primary/60 hover:text-primary transition-colors"
                    >
                      <span>• {article.title}</span>
                      <span className="text-primary font-bold">Baca ↗</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
