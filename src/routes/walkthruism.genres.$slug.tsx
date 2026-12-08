import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { wtGamesByGenre, wtListGenres } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/genres/$slug")({
  loader: async ({ params }) => {
    const genres = await wtListGenres();
    const genre = genres.find((g) => g.id === params.slug);
    if (!genre) throw notFound();
    const games = await wtGamesByGenre({ data: { genreId: params.slug } });
    return { genre, games };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.genre.name ?? "Genre",
      description: loaderData?.genre.description ?? "",
      path: `/walkthruism/genres/${loaderData?.genre.id ?? ""}`,
    }),
  component: GenreDetail,
});

function GenreDetail() {
  const { genre, games } = Route.useLoaderData();
  const { t } = useI18n();

  return (
    <>
      <Link to="/walkthruism/genres" className="font-mono text-xs text-primary hover:underline">
        ← {t.walkthruism.allGenresLink}
      </Link>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">{genre.name}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{genre.description}</p>
      <ul className="mt-8 space-y-2">
        {games.map((g) => (
          <li key={g.id} className="rounded-lg border border-border bg-card px-4 py-3 text-sm">
            <Link
              to="/walkthruism/games/$slug"
              params={{ slug: g.slug }}
              className="font-medium text-foreground hover:text-primary hover:underline"
            >
              {g.title}
            </Link>
            <span className="font-mono text-xs text-muted-foreground"> · {g.release_year}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
