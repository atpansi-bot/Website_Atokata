import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { wtListPlatforms } from "@/lib/walkthruism/functions";

export const Route = createFileRoute("/walkthruism/platforms/")({
  loader: async () => ({ platforms: await wtListPlatforms() }),
  head: () =>
    pageHead({
      title: "Platform",
      description: "Platform rilis dalam basis data Walkthruism.",
      path: "/walkthruism/platforms",
    }),
  component: function PlatformsPage() {
    const { platforms } = Route.useLoaderData();
    return (
      <>
        <h1 className="font-serif text-4xl">Platform</h1>
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {platforms.map((p) => (
            <li key={p.id} className="rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/platforms/$slug"
                params={{ slug: p.id }}
                className="font-serif text-2xl hover:underline"
              >
                {p.name}
              </Link>
              <p className="mt-1 text-sm text-muted-foreground">{p.family}</p>
            </li>
          ))}
        </ul>
      </>
    );
  },
});
