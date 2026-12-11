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
      description: "How Atokata handles contact submissions, browser storage, and technical request data.",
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
            Konten publik dapat dibaca tanpa membuat akun. Situs ini tidak menggunakan pelacakan
            iklan lintas situs atau analitik perilaku lintas situs. Fitur autentikasi opsional hanya
            berlaku pada deployment yang mengaktifkannya; ketika digunakan, data sesi dan identitas
            penyedia diproses untuk menjalankan fitur tersebut.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Formulir Kontak</h2>
          <p>
            Saat formulir dikirim, server menerima nama, alamat kontak atau cara membalas, subjek,
            kategori, dan isi pesan. Kolom proyek bersifat opsional. Data diteruskan ke endpoint
            server yang dikonfigurasi. Situs hanya menampilkan status berhasil setelah endpoint
            tersebut menerima permintaan dengan respons HTTP sukses. Status itu tidak membuktikan
            bahwa seseorang telah membaca atau membalas pesan. Jika endpoint tidak tersedia atau
            gagal, formulir menampilkan pesan kesalahan.
          </p>
          <p>
            Alamat IP dari permintaan diproses sementara di memori aplikasi sebagai kunci
            pembatasan laju. Penghitung ini bersifat sementara dan bukan profil pengunjung.
            Penyedia hosting juga dapat memproses alamat jaringan dan metadata permintaan untuk
            mengirimkan, menjaga keamanan, dan mendiagnosis layanan.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Penyimpanan Peramban</h2>
          <p>
            Riwayat pencarian, pilihan tema, dan bahasa antarmuka disimpan di localStorage pada
            peramban Anda. Data tersebut digunakan untuk mempertahankan preferensi dan tidak
            dikirim sebagai profil pengguna ke server Atokata.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Layanan Pihak Ketiga</h2>
          <p>
            Statistik publik dapat diminta dari GitHub REST API, Reddit, dan Jikan. Permintaan ini
            dilakukan oleh server, lalu respons yang diperlukan disaring sebelum dikirim ke
            peramban. Kredensial server tidak disertakan dalam respons publik. Penggunaan layanan
            eksternal tetap tunduk pada kebijakan masing-masing penyedia.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Konten Instagram yang Disematkan</h2>
          <p>
            Halaman galeri memuat postingan publik dari akun @atart_tm melalui skrip embed resmi Instagram.
            Saat embed ditampilkan, peramban Anda terhubung langsung ke layanan Instagram/Meta. Penyedia
            tersebut dapat menerima alamat IP, informasi perangkat dan peramban, serta data interaksi,
            dan dapat menggunakan kuki atau teknologi serupa sesuai kebijakan mereka. Atokata hanya
            menyematkan tautan postingan publik dan tidak menerima kredensial login Instagram atau
            mengambil statistik privat. Anda dapat membuka postingan asli atau memblokir embed melalui
            pengaturan peramban. Ketersediaan konten mengikuti status dan pengaturan masing-masing postingan.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Hosting, Kuki, dan Retensi</h2>
          <p>
            Situs di-host melalui Vercel. Infrastruktur hosting dan keamanan dapat memproses
            metadata teknis seperti alamat jaringan, waktu permintaan, informasi peramban, dan
            informasi diagnostik sesuai kebijakan penyedia. Situs tidak menetapkan kuki pelacak sendiri; embed Instagram dapat menggunakan kuki atau teknologi serupa sesuai kebijakan Meta.
            Cache statistik eksternal dan penghitung pembatasan laju aplikasi disimpan sementara di
            memori. Pesan yang diteruskan mengikuti kebijakan retensi endpoint tujuan; Atokata tidak
            mengendalikan penyimpanan pada layanan tujuan tersebut.
          </p>
          <p>
            Untuk permintaan terkait akses, koreksi, atau penghapusan pesan, hubungi melalui
            <a href="https://help.atokata.my.id/contact" className="ml-1 text-foreground underline hover:text-primary">
              halaman kontak Help
            </a>
            dan pilih kategori privasi. Salinan pesan yang telah diteruskan ke layanan eksternal
            mungkin juga perlu diminta langsung kepada penyedia tujuan.
          </p>
          <p>
            Kebijakan privasi penyedia hosting dapat dibaca di{" "}
            <a
              href="https://vercel.com/legal/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline hover:text-primary"
            >
              kebijakan privasi Vercel
            </a>
            . Ditinjau terakhir: 11 Desember 2026.
          </p>
        </article>
      ) : (
        <article className="max-w-prose space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            Public content can be read without creating an account. This site does not use
            cross-site advertising trackers or cross-site behavioral analytics. Optional
            authentication features apply only to deployments where they are enabled; when used,
            session data and provider identity are processed to operate that feature.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Contact Form</h2>
          <p>
            When the form is submitted, the server receives your name, reply address or contact
            method, subject, category, and message body. The project field is optional. Data is
            forwarded to a server endpoint configured for the site. The site reports success only
            after that endpoint accepts the request with a successful HTTP response. This does not
            prove that a person has read or replied to the message. If the endpoint is unavailable
            or rejects the request, the form reports an error.
          </p>
          <p>
            The request IP address is temporarily processed in application memory as a
            rate-limiting key. This counter is temporary and is not a visitor profile. The hosting
            provider may also process network addresses and request metadata to deliver, secure,
            and diagnose the service.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Browser Storage</h2>
          <p>
            Recent search history, theme selection, and interface language are stored in your
            browser's localStorage. They preserve local preferences and are not sent to Atokata's
            server as a user profile.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Third-Party Services</h2>
          <p>
            Public statistics may be requested from the GitHub REST API, Reddit, and Jikan. These
            requests are made server-side, and only the required response fields are returned to
            the browser. Server credentials are not included in public responses. Use of external
            services remains subject to each provider's own policies.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Embedded Instagram Content</h2>
          <p>
            The gallery loads public posts from @atart_tm through Instagram's official embed script.
            When an embed is displayed, your browser connects directly to Instagram/Meta. That provider
            may receive your IP address, device and browser information, and interaction data, and may
            use cookies or similar technologies under its own policies. Atokata only embeds public post
            links; it does not receive Instagram login credentials or collect private account metrics.
            You can open the original post or block embeds through your browser settings. Availability
            follows the status and settings of each individual post.
          </p>

          <h2 className="pt-2 text-lg font-bold text-foreground">Hosting, Cookies, and Retention</h2>
          <p>
            The site is hosted on Vercel. Hosting and security infrastructure may process technical
            metadata such as network address, request time, browser information, and diagnostic
            information under the provider's policies. The site does not set its own tracking cookies; Instagram embeds may use cookies or similar technologies under Meta's policies.
            External-stat caches and application rate-limit counters are kept temporarily in
            memory. Forwarded messages are subject to the retention policy of the destination
            endpoint; Atokata does not control storage on that external service.
          </p>
          <p>
            To request access, correction, or deletion relating to a contact message, use the{" "}
            <a href="https://help.atokata.my.id/contact" className="text-foreground underline hover:text-primary">
              Help contact page
            </a>{" "}
            and select the privacy category. A copy already forwarded to an external service may
            also need to be addressed with that destination provider.
          </p>
          <p>
            The hosting provider's privacy policy is available in{" "}
            <a
              href="https://vercel.com/legal/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline hover:text-primary"
            >
              Vercel's privacy policy
            </a>
            . Last reviewed: 11 December 2026.
          </p>
        </article>
      )}
    </SiteShell>
  );
}
