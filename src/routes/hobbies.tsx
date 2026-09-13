import { Link, createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { hobbies } from "@/data/hobbies";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/hobbies")({
  head: () =>
    pageHead({
      title: "Minat",
      description: "Olahraga, touring, membaca, tontonan, dan gaming.",
      path: "/hobbies",
    }),
  component: HobbiesPage,
});

function HobbiesPage() {
  return (
    <SiteShell>
      <Breadcrumbs items={[{ label: "Beranda", to: "/" }, { label: "Minat" }]} />
      <PageHeader
        eyebrow="Minat"
        title="Yang memang diikuti"
        description="Bukan daftar pencapaian. Hanya hal-hal yang secara rutin ada di waktu saya."
      />
      <div className="grid gap-6">
        {hobbies.map((hobby) => (
          <article
            key={hobby.slug}
            id={hobby.slug}
            className="scroll-mt-24 rounded-2xl bg-card p-6 shadow-[var(--shadow-border)]"
          >
            <p className="text-xs tracking-[0.16em] text-muted-foreground uppercase">{hobby.group}</p>
            <h2 className="mt-2 font-serif text-3xl">{hobby.title}</h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">{hobby.body}</p>
            {hobby.points ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {hobby.points.map((point) => (
                  <li
                    key={point}
                    className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}
            {hobby.slug === "gaming" ? (
              <p className="mt-4 text-sm">
                <Link to="/games" className="hover:underline">
                  Buka profil preferensi game
                </Link>
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </SiteShell>
  );
}
