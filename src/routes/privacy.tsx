import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      title: "Privacy",
      description: "What this site collects and what stays strictly on your device.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { lang, t } = useI18n();
  const isId = lang === "id";

  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.privacy }]} />
      <PageHeader eyebrow={t.nav.privacy} title={t.legal.privacyTitle} />
      {isId ? (
        <article className="max-w-prose space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Situs ini tidak membuat akun pengunjung. Tidak ada proses masuk, tidak ada profil
            pengunjung, dan tidak ada pelacakan lintas situs sebagai layanan analitik.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Formulir Kontak</h2>
          <p>
            Saat Anda mengirim catatan, server menerima nama, identitas kontak opsional, subjek,
            kategori, proyek terkait, dan isi pesan. Informasi tersebut diteruskan ke tujuan yang
            dikonfigurasi di server. Alamat pribadi tidak pernah ditampilkan di situs.
          </p>
          <p>
            Untuk membatasi spam, alamat IP diproses sementara di memori server sebagai kunci
            pembatasan laju. Alamat tersebut tidak disimpan sebagai profil pengunjung atau
            ditampilkan secara publik. Pesan yang berhasil diteruskan tunduk pada kebijakan retensi
            layanan tujuan yang dikonfigurasi.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Penyimpanan Peramban</h2>
          <p>
            Riwayat pencarian terakhir disimpan secara lokal di localStorage peramban Anda dan tidak
            pernah dikirim ke server.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Layanan Pihak Ketiga</h2>
          <p>
            Statistik sosial diambil di sisi server dari GitHub REST API, serta bila tersedia dari
            Reddit dan Jikan. Data yang dikirim ke peramban sudah disaring: tanpa token, tanpa
            kredensial, dan tanpa payload internal.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Kuki &amp; Retensi</h2>
          <p>
            Situs ini tidak menggunakan kuki pelacak. Cache statistik eksternal tersimpan sementara di
            memori server selama beberapa menit sebelum kedaluwarsa.
          </p>
        </article>
      ) : (
        <article className="max-w-prose space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            This site has no visitor accounts. There is no sign-in flow, no user profiling, and no
            cross-site analytics tracking.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Contact Form</h2>
          <p>
            When you submit a note, the server receives your name, optional reply contact, subject,
            category, and message body. Submissions forward directly to configured server endpoints.
            Private email addresses are never published.
          </p>
          <p>
            To limit spam, the server temporarily processes the request IP address in application
            memory as a rate-limit key. It is not used to build visitor profiles or shown publicly.
            Messages successfully forwarded to a configured destination are subject to that
            destination's retention policy.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Browser Storage</h2>
          <p>
            Recent search terms and theme/language preferences stay strictly inside your browser&apos;s
            localStorage and are never uploaded to the server.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Third-Party Endpoints</h2>
          <p>
            Public social metrics are fetched server-side from the GitHub REST API and, when
            responsive, Reddit or Jikan. Responses sent to the browser are trimmed to public counts
            without exposing credentials.
          </p>
          <h2 className="pt-2 text-lg font-bold text-foreground">Cookies &amp; Retention</h2>
          <p>
            No tracking cookies are used. External profile stats stay cached briefly in process
            memory before expiring automatically.
          </p>
        </article>
      )}
    </SiteShell>
  );
}
