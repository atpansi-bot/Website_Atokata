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
      description: "Terms of use for the Atokata site.",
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
            Situs ini adalah ruang personal milik Atokata. Daftar peringkat game mencerminkan
            preferensi pribadi, bukan tinjauan industri atau tolok ukur objektif.
          </p>
          <p>
            Tautan menuju GitHub, Discord, dan layanan eksternal lain tunduk pada ketentuan masing-masing
            platform.
          </p>
          <p>
            Mohon tidak menyalahgunakan formulir kontak untuk spam atau pengiriman berulang yang
            berlebihan; pembatasan laju diterapkan di sisi server.
          </p>
          <p>
            Walkthruism dan Botforge beroperasi dalam ekosistem yang sama dengan domain terpisah.
            Untuk rincian data, lihat{" "}
            <Link to="/privacy" className="text-foreground underline hover:text-primary">
              halaman privasi
            </Link>
            .
          </p>
        </article>
      ) : (
        <article className="max-w-prose space-y-5 text-sm leading-relaxed text-muted-foreground">
          <p>
            This is a personal site maintained by Atokata. Game rankings reflect personal evaluation
            across fixed categories rather than commercial reviews or industry standings.
          </p>
          <p>
            Links pointing to GitHub, Discord, and third-party services follow each external
            platform&apos;s own terms.
          </p>
          <p>
            Please do not use the contact form for automated spam or repeated bursts; rate limiting is
            enforced server-side.
          </p>
          <p>
            Walkthruism and Botforge share this ecosystem under dedicated subdomains. For data
            handling details, read the{" "}
            <Link to="/privacy" className="text-foreground underline hover:text-primary">
              privacy page
            </Link>
            .
          </p>
        </article>
      )}
    </SiteShell>
  );
}
