import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listGames } from "@/lib/walkthruism/db/client";
import { PersonalLibraryPage } from "@/components/walkthruism/personal-library";

export const Route = createFileRoute("/walkthruism/library")({
  loader: () => ({
    games: listGames().map(({ slug, title, releaseYear }) => ({ slug, title, releaseYear })),
  }),
  head: () => pageHead({
    title: "My Library",
    description: "A private, browser-only game shelf for tracking planned, active, paused, and completed games.",
    path: "/walkthruism/library",
  }),
  component: LibraryRoute,
});

function LibraryRoute() {
  const { games } = Route.useLoaderData();
  return <PersonalLibraryPage games={games} />;
}
