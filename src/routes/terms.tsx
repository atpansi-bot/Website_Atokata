import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead({
      title: "Ketentuan",
      description: "Ketentuan pemakaian situs Atokata.",
      path: "/terms",
    }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Ketentuan" }]} />
      <PageHeader eyebrow="Ketentuan" title="Pemakaian situs" />
      <article className="max-w-2xl space-y-5 text-muted-foreground">
        <p>
          Situs ini adalah identitas digital personal Atokata. Konten ranking game adalah preferensi
          pribadi, bukan ulasan profesional dan bukan peringkat industri.
        </p>
        <p>
          Tautan ke Discord, GitHub, dan platform lain mengarah ke layanan pihak ketiga dengan
          ketentuannya sendiri.
        </p>
        <p>
          Jangan memakai formulir kontak untuk spam, pelecehan, atau muatan yang melanggar hukum.
          Pengiriman berulang yang berlebihan dapat ditolak.
        </p>
        <p>
          Proyek Walkthruism dan Botforge adalah bagian dari ekosistem yang sama, dengan rumah di
          subdomain masing-masing.
        </p>
        <p>
          Soal data, lihat{" "}
          <Link to="/privacy" className="text-foreground hover:underline">
            halaman privasi
          </Link>
          .
        </p>
      </article>
    </SiteShell>
  );
}
