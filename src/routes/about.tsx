import { createFileRoute, redirect } from "@tanstack/react-router";

/** Preserve the former About URL while keeping the profile as the canonical destination. */
export const Route = createFileRoute("/about")({
  beforeLoad: () => {
    throw redirect({ to: "/profile", statusCode: 301 });
  },
});
