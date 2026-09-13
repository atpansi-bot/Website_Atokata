import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/walkthruism/genres")({
  component: () => <Outlet />,
});
