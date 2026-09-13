import { createFileRoute, redirect } from "@tanstack/react-router";

/** Canonical detail path is /walkthruism/games/$slug; /game/$slug redirects. */
export const Route = createFileRoute("/walkthruism/game/$slug")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/walkthruism/games/$slug",
      params: { slug: params.slug },
    });
  },
});
