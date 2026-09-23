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
        eyebrow="Minat & Antusiasme"
        title="Aktivitas & Ketertarikan"
        description="Aktivitas rutin yang dijalani dengan antusias: olahraga, touring, membaca, tontonan, dan gaming."
      />
      <div className="grid gap-6 md:grid-cols-2">
        {hobbies.map((hobby) => (
          <article
            key={hobby.slug}
            id={hobby.slug}
            className="scroll-mt-24 rounded-3xl border-2 border-border/80 bg-card p-6 shadow-xs transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between border-b-2 border-dashed border-border pb-3">
                <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-black text-primary border border-orange-200">
                  {hobby.group}
                </span>
                <span className="text-xs font-bold text-amber-500">★★★★★</span>
              </div>
              <h2 className="mt-3 text-2xl font-black text-foreground">{hobby.title}</h2>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{hobby.body}</p>
            </div>

            <div className="mt-5">
              {hobby.points ? (
                <ul className="flex flex-wrap gap-1.5 pt-3 border-t border-dashed border-border">
                  {hobby.points.map((point) => (
                    <li
                      key={point}
                      className="rounded-full border border-border bg-white px-2.5 py-1 text-[11px] font-bold text-foreground shadow-2xs"
                    >
                      #{point}
                    </li>
                  ))}
                </ul>
              ) : null}
              {hobby.slug === "gaming" ? (
                <div className="mt-4 pt-3 border-t border-border">
                  <Link
                    to="/games"
                    className="inline-flex items-center gap-1 text-xs font-black text-primary hover:underline"
                  >
                    🎮 Buka profil preferensi game ↗
                  </Link>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </SiteShell>
  );
}
