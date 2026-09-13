import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/walkthruism/game/$slug/updates")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/walkthruism/games/$slug/updates",
      params: { slug: params.slug },
    });
  },
});
