import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageHead({
      title: "Terms",
      description: "Terms of use, content scope, and service limitations for Atokata.",
      path: "/terms",
    }),
  component: TermsPage,
});

function TermsPage() {
  const { lang, t } = useI18n();
  const isId = lang === "id";

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.terms }]} />
      <PageHeader eyebrow={t.nav.terms} title={t.legal.termsTitle} />
      {isId ? (
        <article className="max-w-prose space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Situs Atokata, Help, Botforge, dan Walkthruism menyediakan informasi, dokumentasi,
            katalog, dan utilitas untuk penggunaan referensi. Penggunaan situs berarti Anda setuju
            untuk mematuhi ketentuan ini serta kebijakan privasi.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Konten dan Akurasi</h2>
          <p>
            Peringkat game di situs utama mencerminkan penilaian pribadi Atokata, bukan ulasan
            industri atau tolok ukur objektif. Data game dan panduan dapat berasal dari sumber
            pihak ketiga atau dokumentasi komunitas. Informasi dapat tidak lengkap, berubah, atau
            tertinggal dari versi game terbaru. Skor Metacritic, ketika ditampilkan, merupakan
            data agregat pihak ketiga dan bukan skor buatan Atokata.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Penggunaan yang Diperbolehkan</h2>
          <p>
            Anda tidak boleh menggunakan situs untuk spam, mengirim konten ilegal atau berbahaya,
            mencoba mengakses sistem tanpa izin, mengganggu layanan, menghindari batas keamanan,
            atau menyalahgunakan formulir dan endpoint. Akses dapat dibatasi untuk melindungi
            layanan dan pengunjung.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Layanan Eksternal dan Hak Kekayaan Intelektual</h2>
          <p>
            Tautan menuju GitHub, Discord, Reddit, Jikan, dan layanan eksternal lain tunduk pada
            ketentuan serta kebijakan masing-masing penyedia. Nama game, merek, logo, dan materi
            pihak ketiga tetap menjadi hak pemiliknya. Pencantuman informasi tidak menyiratkan
            afiliasi atau dukungan resmi.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Ketersediaan dan Perubahan</h2>
          <p>
            Situs, katalog, endpoint, dan fitur dapat berubah, dihentikan sementara, atau tidak
            tersedia karena pemeliharaan maupun gangguan penyedia. Tidak ada jaminan uptime,
            ketepatan tanpa kesalahan, atau kesesuaian untuk keputusan penting. Gunakan sumber
            resmi penerbit atau pengembang untuk keputusan yang memerlukan kepastian.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Formulir Kontak</h2>
          <p>
            Formulir kontak hanya dianggap berhasil ketika endpoint tujuan menerima permintaan
            dengan respons HTTP sukses. Hal itu tidak menjamin pesan telah dibaca atau akan
            mendapat balasan. Jangan kirim kata sandi, token, informasi pembayaran, atau data
            rahasia melalui formulir.
          </p>
          <p>
            Untuk rincian pengelolaan data, baca{" "}
            <Link to="/privacy" className="text-foreground underline hover:text-primary">
              halaman privasi
            </Link>
            . Ditinjau terakhir: 11 Desember 2026.
          </p>
        </article>
      ) : (
        <article className="max-w-prose space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Atokata, Help, Botforge, and Walkthruism provide information, documentation, catalogs,
            and utilities for reference use. By using the sites, you agree to follow these terms
            and the privacy notice.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Content and Accuracy</h2>
          <p>
            Game rankings on the main site reflect Atokata's personal evaluations, not industry
            reviews or objective benchmarks. Game data and guides may come from third-party
            sources or community documentation. Information may be incomplete, change, or lag
            behind current game versions. Metacritic scores, when displayed, are third-party
            aggregate data and are not ratings created by Atokata.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Acceptable Use</h2>
          <p>
            You may not use the sites to send spam, submit unlawful or harmful content, attempt
            unauthorized access, disrupt services, bypass security limits, or abuse forms and
            endpoints. Access may be restricted to protect the service and its visitors.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">External Services and Intellectual Property</h2>
          <p>
            Links to GitHub, Discord, Reddit, Jikan, and other external services are subject to
            each provider's own terms and policies. Third-party game names, trademarks, logos, and
            materials remain the property of their respective owners. Their inclusion does not
            imply official affiliation or endorsement.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Availability and Changes</h2>
          <p>
            The sites, catalogs, endpoints, and features may change, be temporarily suspended, or
            become unavailable due to maintenance or provider outages. No uptime, error-free
            accuracy, or suitability for important decisions is guaranteed. Consult official
            publisher or developer sources when certainty is required.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Contact Form</h2>
          <p>
            A contact submission is reported as successful only after the destination endpoint
            accepts it with a successful HTTP response. This does not guarantee that a person has
            read the message or will reply. Do not submit passwords, tokens, payment information,
            or confidential data through the form.
          </p>
          <p>
            For details on data handling, read the{" "}
            <Link to="/privacy" className="text-foreground underline hover:text-primary">
              privacy page
            </Link>
            . Last reviewed: 11 December 2026.
          </p>
        </article>
      )}
    </SiteShell>
  );
}
