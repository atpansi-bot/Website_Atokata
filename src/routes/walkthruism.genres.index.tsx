import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtListGenres } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/genres/")({
  loader: async () => ({ genres: await wtListGenres() }),
  head: () =>
    pageHead({
      title: "Genre",
      description: "Taksonomi genre global Walkthruism — extensible, tidak terbatas satu tipe game.",
      path: "/walkthruism/genres",
    }),
  component: function GenresPage() {
    const { genres } = Route.useLoaderData();
    return (
      <>
        <h1 className="font-serif text-4xl">Genre</h1>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {genres.map((g) => (
            <li key={g.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link to="/walkthruism/genres/$slug" params={{ slug: g.id }} className="font-serif text-2xl hover:underline">
                {g.name}
              </Link>
              <p className="mt-2 text-sm text-muted-foreground">{g.description}</p>
            </li>
          ))}
        </ul>
      </>
    );
  },
});
