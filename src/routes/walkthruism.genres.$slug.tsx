import { Link, createFileRoute, notFound } from "@tanstack/react-router";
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
  component: function GenreDetail() {
    const { genre, games } = Route.useLoaderData();
    return (
      <>
        <Link to="/walkthruism/genres" className="text-sm hover:underline">
          Semua genre
        </Link>
        <h1 className="mt-2 font-serif text-4xl">{genre.name}</h1>
        <p className="mt-2 text-muted-foreground">{genre.description}</p>
        <ul className="mt-8 space-y-2">
          {games.map((g) => (
            <li key={g.id}>
              <Link to="/walkthruism/games/$slug" params={{ slug: g.slug }} className="hover:underline">
                {g.title}
              </Link>
              <span className="text-sm text-muted-foreground"> · {g.release_year}</span>
            </li>
          ))}
        </ul>
      </>
    );
  },
});
