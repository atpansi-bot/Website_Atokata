import { Link, createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { localizeSocialPlatform, socialPlatforms } from "@/data/social";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/social/")({
  head: () =>
    pageHead({
      title: "Social",
      description: "Directory of Atokata public profiles and community links.",
      path: "/social",
    }),
  component: SocialIndex,
});

function SocialIndex() {
  const { lang, t } = useI18n();

  return (
    <>
      <Breadcrumbs items={[{ label: t.nav.home, to: "/" }, { label: t.nav.social }]} />
      <PageHeader
        eyebrow={t.social.eyebrow}
        title={t.social.title}
        description={t.social.description}
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {socialPlatforms.map((rawPlatform) => {
          const platform = localizeSocialPlatform(rawPlatform, lang);
          return (
            <li key={platform.id}>
              <Link
                to="/social/$platform"
                params={{ platform: platform.id }}
                className="flex h-full flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <div>
                  <p className="font-mono text-[11px] text-muted-foreground">{platform.name}</p>
                  <h2 className="mt-1 text-lg font-bold text-foreground">
                    {platform.displayIdentity}
                  </h2>
                  <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                    {platform.displaySummary}
                  </p>
                </div>
                <span className="mt-4 font-mono text-[11px] text-primary">
                  {t.common.viewDetails} ↗
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
