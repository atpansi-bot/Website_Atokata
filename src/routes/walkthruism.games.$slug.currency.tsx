import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";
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
  const { t } = useI18n();

  if (!show || !profile) {
    return (
      <article>
        <p className="font-mono text-xs text-muted-foreground">
          <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
            {game.title}
          </Link>
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {t.walkthruism.currencyLabel}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">{t.walkthruism.moduleNotEnabledCurrency}</p>
      </article>
    );
  }

  return (
    <article>
      <p className="font-mono text-xs text-muted-foreground">
        <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }} className="hover:underline">
          {game.title}
        </Link>
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {t.walkthruism.currencyLabel} — {profile.currencyName}
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {profile.currencyPerPull} {profile.currencyName} = 1 pull
      </p>

      <section className="mt-8 rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          {t.walkthruism.incomeSourcesHeading}
        </h2>
        <ul className="mt-3 space-y-1.5 text-sm">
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
                <span className="font-mono text-xs text-muted-foreground">{k}:</span>{" "}
                <span className="font-mono font-medium">{v.amount}</span>
                {v.note ? ` — ${v.note}` : ""}
              </li>
            ) : null,
          )}
        </ul>
        {profile.versionPeriod ? (
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            Version period: {profile.versionPeriod.amount} / {profile.versionPeriod.days ?? "?"}d
            {profile.versionPeriod.note ? ` (${profile.versionPeriod.note})` : ""}
          </p>
        ) : null}
      </section>

      <section className="mt-6 rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          {t.walkthruism.calculatorWidgetHeading}
        </h2>
        <div className="mt-4">
          <CurrencyCalculator profile={profile} />
        </div>
      </section>
    </article>
  );
}
