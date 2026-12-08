import { Link, createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { wtListGenres } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/genres/")({
  loader: async () => ({ genres: await wtListGenres() }),
  head: () =>
    pageHead({
      title: "Genres",
      description: "Extensible Walkthruism genre taxonomy across every supported platform and release era.",
      path: "/walkthruism/genres",
    }),
  component: GenresPage,
});

function GenresPage() {
  const { genres } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <p className="font-mono text-xs tracking-wider text-primary uppercase">{t.walkthruism.title}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.genresCount}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {t.walkthruism.genresPageDesc}
      </p>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {genres.map((g) => (
          <li key={g.id} className="rounded-xl border border-border bg-card p-5">
            <Link
              to="/walkthruism/genres/$slug"
              params={{ slug: g.id }}
              className="text-lg font-bold text-foreground hover:text-primary hover:underline"
            >
              {g.name}
            </Link>
            <p className="mt-2 text-sm text-muted-foreground">{g.description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
