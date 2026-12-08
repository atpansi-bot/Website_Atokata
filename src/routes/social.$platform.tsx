import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Freshness, StatusBadge } from "@/components/status/data-status";
import { getSocialPlatform, localizeSocialPlatform } from "@/data/social";
import { getSocialBundle } from "@/lib/functions";
import { resolveLocalized, useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/social/$platform")({
  loader: async ({ params }) => {
    const platform = getSocialPlatform(params.platform);
    if (!platform) throw notFound();
    const bundle = await getSocialBundle({ data: { platform: platform.id } });
    return { platform, bundle };
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData?.platform.name ?? "Social",
      description: loaderData?.platform.summary ?? "",
      path: `/social/${loaderData?.platform.id ?? ""}`,
    }),
  component: SocialDetail,
});

function SocialDetail() {
  const { platform: rawPlatform, bundle } = Route.useLoaderData();
  const { lang, t } = useI18n();
  const platform = localizeSocialPlatform(rawPlatform, lang);
  const stats = bundle?.stats;
  const profile = bundle?.profile;
  const activity = bundle?.activity ?? [];

  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.home, to: "/" },
          { label: t.nav.social, to: "/social" },
          { label: platform.name },
        ]}
      />
      <PageHeader
        eyebrow={platform.name}
        title={platform.displayIdentity}
        description={platform.displaySummary}
        actions={
          <Button asChild>
            <a href={platform.url} target="_blank" rel="noopener noreferrer">
              {resolveLocalized(lang, "Open Profile", "Buka Profil")} <ArrowUpRight className="size-4" />
            </a>
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold tracking-tight text-foreground">{resolveLocalized(lang, "Metrics", "Statistik")}</h2>
            {stats ? <StatusBadge status={stats.status} /> : null}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{stats?.message ?? platform.displayStatsNote}</p>
          <Freshness at={stats?.fetchedAt ?? null} />
          <p className="mt-1 text-xs text-muted-foreground">
            {resolveLocalized(lang, "Source:", "Sumber:")}{" "}
            {stats?.source ?? resolveLocalized(lang, "not connected", "tidak dihubungkan")}
          </p>
          {stats && stats.stats.length > 0 ? (
            <dl className="mt-5 grid gap-3 sm:grid-cols-2">
              {stats.stats.map((item) => (
                <div key={item.key} className="rounded-xl bg-secondary px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 font-mono text-lg tabular-nums">
                    {item.value == null ? "—" : item.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              {resolveLocalized(
                lang,
                "No public metrics are available from an authorized source.",
                "Tidak ada metrik publik yang dapat ditampilkan dari sumber resmi.",
              )}
            </p>
          )}
        </section>
        <aside className="grid gap-4">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold tracking-tight text-foreground">{resolveLocalized(lang, "Identity", "Identitas")}</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>Platform: {platform.name}</li>
              <li>Username: {profile?.handle ?? platform.username}</li>
              <li>
                URL:{" "}
                <a href={platform.url} className="break-all text-foreground hover:underline">
                  {platform.url}
                </a>
              </li>
              {profile?.createdAt ? (
                <li>
                  {resolveLocalized(lang, "Joined:", "Akun dibuat:")} {profile.createdAt.slice(0, 10)}
                </li>
              ) : null}
              {profile?.bio ? <li>{profile.bio}</li> : null}
            </ul>
          </section>
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold tracking-tight text-foreground">{t.nav.activity}</h2>
            {activity.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                {resolveLocalized(
                  lang,
                  "No public activity feed exposed for this platform.",
                  "Tidak ada umpan aktivitas publik untuk platform ini.",
                )}
              </p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {activity.slice(0, 8).map((item) => (
                  <li key={item.id}>
                    {item.href ? (
                      <a href={item.href} className="hover:underline" target="_blank" rel="noopener noreferrer">
                        {item.title}
                      </a>
                    ) : (
                      <span>{item.title}</span>
                    )}
                    {item.detail ? (
                      <p className="text-xs text-muted-foreground">{item.detail}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
      <p className="mt-8 text-sm">
        <Link to="/social" className="hover:underline">
          {resolveLocalized(lang, "All profiles", "Semua profil")}
        </Link>
      </p>
    </>
  );
}
