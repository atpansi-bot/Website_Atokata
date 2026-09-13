import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { getGameBySlug } from "@/lib/walkthruism/db/client";
import {
  getCurrencyProfile,
  shouldShowCurrencyModule,
} from "@/lib/walkthruism/currency";
import { CurrencyCalculator } from "@/components/walkthruism/currency-calculator";

export const Route = createFileRoute("/walkthruism/games/$slug/currency")({
  loader: ({ params }) => {
    const game = getGameBySlug(params.slug);
    if (!game) throw notFound();
    const explicit = (game.extensions as { capabilities?: import("@/lib/walkthruism/types").WtGameCapabilities })
      ?.capabilities;
    const show = shouldShowCurrencyModule(game.slug, explicit);
    const profile = show ? getCurrencyProfile(game.slug) : undefined;
    return { game, show, profile };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.game ? `Currency — ${loaderData.game.title}` : "Currency",
      description: "Currency / pull income calculator from dataset rates.",
      path: `/walkthruism/games/${loaderData?.game.slug ?? ""}/currency`,
    }),
  component: CurrencyPage,
});

function CurrencyPage() {
  const { game, show, profile } = Route.useLoaderData();

  if (!show || !profile) {
    return (
      <article>
        <p className="text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 font-serif text-4xl">Currency</h1>
        <p className="mt-4 text-sm text-muted-foreground">
          Modul currency/gacha tidak aktif untuk judul ini (non-gacha atau belum ada profile +
          capability hasCurrency/hasBanners).
        </p>
      </article>
    );
  }

  return (
    <article>
      <p className="text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
      </p>
      <h1 className="mt-2 font-serif text-4xl">Currency — {profile.currencyName}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Semua angka dari dataset profile. {profile.currencyPerPull} {profile.currencyName} = 1 pull.
      </p>

      <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
        <h2 className="font-serif text-2xl">Income sources</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {(
            [
              ["daily", profile.daily],
              ["weekly", profile.weekly],
              ["event", profile.event],
              ["endgame", profile.endgame],
              ["maintenance", profile.maintenance],
              ["mail", profile.mail],
              ["achievement", profile.achievement],
              ["permanent", profile.permanent],
              ["other", profile.other],
            ] as const
          ).map(([k, v]) =>
            v ? (
              <li key={k}>
                <span className="text-muted-foreground">{k}:</span> {v.amount}
                {v.note ? ` — ${v.note}` : ""}
              </li>
            ) : null,
          )}
        </ul>
        {profile.versionPeriod ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Version period: {profile.versionPeriod.amount} over{" "}
            {profile.versionPeriod.days ?? "?"} days
            {profile.versionPeriod.note ? ` (${profile.versionPeriod.note})` : ""}
          </p>
        ) : null}
      </section>

      <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
        <h2 className="font-serif text-2xl">Calculator</h2>
        <div className="mt-4">
          <CurrencyCalculator profile={profile} />
        </div>
      </section>
    </article>
  );
}
