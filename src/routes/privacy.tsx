import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      title: "Privasi",
      description: "Data yang dikumpulkan situs Atokata, dan yang tidak.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Privasi" }]} />
      <PageHeader eyebrow="Privasi" title="Yang dikumpulkan, yang tidak" />
      <article className="max-w-2xl space-y-5 text-muted-foreground">
        <p>
          Situs ini tidak membuat akun pengunjung. Tidak ada login, tidak ada profil pengunjung, dan
          tidak ada pelacakan lintas situs yang dipasang sebagai produk analitik.
        </p>
        <h2 className="font-serif text-2xl text-foreground">Formulir kontak</h2>
        <p>
          Jika Anda mengirim pesan, server menerima nama, identitas kontak, subjek, kategori, proyek
          opsional, dan isi pesan. Data itu diteruskan ke tujuan yang dikonfigurasi di server (webhook)
          bila ada. Alamat email pribadi tidak ditampilkan di situs.
        </p>
        <p>
          Untuk mencegah penyalahgunaan, server menyimpan metadata terbatas: waktu kirim, kategori, dan
          penanda laju per alamat jaringan. Isi pesan tidak ditampilkan kepada pengunjung lain.
        </p>
        <h2 className="font-serif text-2xl text-foreground">Penyimpanan di peramban</h2>
        <p>
          Riwayat pencarian terakhir disimpan di localStorage peramban Anda. Itu tidak dikirim ke
          server.
        </p>
        <h2 className="font-serif text-2xl text-foreground">Layanan pihak ketiga</h2>
        <p>
          Statistik sosial diambil di server dari GitHub REST API, dan bila tersedia dari Reddit serta
          Jikan (cermin tidak resmi MyAnimeList). Respons yang ditampilkan ke peramban sudah dipangkas:
          tidak ada token, tidak ada kredensial, tidak ada payload internal.
        </p>
        <p>
          Font dimuat dari Google Fonts. Pratinjau unduhan aplikasi memakai infrastruktur platform
          tempat situs ini dijalankan.
        </p>
        <h2 className="font-serif text-2xl text-foreground">Kuki</h2>
        <p>
          Situs ini tidak memakai kuki pelacak. Kuki sesi hanya ada jika infrastruktur platform
          membutuhkannya untuk pratinjau, bukan untuk membuat profil pengunjung.
        </p>
        <h2 className="font-serif text-2xl text-foreground">Retensi</h2>
        <p>
          Cache statistik eksternal hidup singkat di memori proses (belasan hingga puluhan menit) lalu
          kedaluwarsa. Pesan kontak yang diteruskan ke webhook mengikuti kebijakan tujuan itu.
        </p>
        <h2 className="font-serif text-2xl text-foreground">Keamanan</h2>
        <p>
          Input divalidasi di server, ada pembatasan laju, honeypot, dan header keamanan. Kesalahan
          produksi tidak menampilkan jejak tumpukan.
        </p>
      </article>
    </SiteShell>
  );
}
