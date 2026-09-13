import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { socialPlatforms } from "@/data/social";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/social/")({
  head: () =>
    pageHead({
      title: "Sosial",
      description: "Pusat tautan dan profil publik Atokata.",
      path: "/social",
    }),
  component: SocialIndex,
});

function SocialIndex() {
  return (
    <>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Sosial" }]} />
      <PageHeader
        eyebrow="Social Hub"
        title="Profil publik"
        description="Setiap platform punya halaman sendiri. Statistik hanya muncul jika sumbernya tersedia. Tidak ada angka contoh."
      />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {socialPlatforms.map((platform) => (
          <li key={platform.id}>
            <Link
              to="/social/$platform"
              params={{ platform: platform.id }}
              className="block h-full rounded-2xl bg-card p-5 shadow-[var(--shadow-border)] transition-transform duration-150 hover:-translate-y-0.5"
            >
              <p className="text-xs text-muted-foreground">{platform.name}</p>
              <h2 className="mt-1 font-serif text-2xl">{platform.identity}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{platform.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
