import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";
import { getProject } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

const project = getProject("walkthruism")!;

export const Route = createFileRoute("/walkthruism/")({
  loader: async () => {
    const s = await wtStats();
    return {
      stats: s,
      highlights: highlightGames(6),
      activity: recentActivity(3),
    };
  },
  head: () => ({
    ...pageHead({
      title: "Walkthruism · Game Archive & Guides",
      description: project.descriptionEn,
      path: "/walkthruism",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createProjectJsonLd({
            ...project,
            description: project.descriptionEn,
          }),
        ),
      },
    ],
  }),
  component: WalkthruismHome,
});

function WalkthruismHome() {
  const { stats, highlights, activity } = Route.useLoaderData();
  const { lang, t } = useI18n();

  const directoryLinks = [
    { to: "/walkthruism/genres", label: t.walkthruism.genresCount },
    { to: "/walkthruism/platforms", label: t.nav.platforms },
    { to: "/walkthruism/developers", label: t.nav.developers },
    { to: "/walkthruism/publishers", label: t.nav.publishers },
    { to: "/walkthruism/studios", label: t.walkthruism.studiosLabel },
    { to: "/walkthruism/engines", label: t.nav.engines },
    { to: "/walkthruism/releases", label: t.nav.releases },
    { to: "/walkthruism/updates", label: t.nav.updates },
  ] as const;

  return (
    <>
      <PageHeader
        eyebrow={`${t.walkthruism.title} · ${t.walkthruism.subtitle}`}
        title={project.name}
        description={t.walkthruism.desc}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/walkthruism/games"
              className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              {t.walkthruism.searchButton}
            </Link>
            <Link
              to="/walkthruism/guides"
              className="inline-flex min-h-10 items-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground hover:bg-secondary"
            >
              {t.walkthruism.guidesButton}
            </Link>
          </div>
        }
      />

      {/* Catalog Overview */}
      <section aria-labelledby="stats-heading">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 id="stats-heading" className="text-base font-bold text-foreground">
            {t.walkthruism.statsHeading}
          </h2>
          {stats.generatedAt ? (
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatDate(stats.generatedAt, lang)}
            </span>
          ) : null}
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: t.walkthruism.gamesCount, value: stats.games },
            { label: t.walkthruism.genresCount, value: stats.genres },
            { label: t.walkthruism.platformsCount, value: stats.platforms },
            { label: t.walkthruism.guidesCount, value: stats.guides },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-border bg-card p-4">
              <dt className="font-mono text-[11px] text-muted-foreground">{item.label}</dt>
              <dd className="mt-1.5 font-mono text-2xl font-bold text-foreground tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        aria-labelledby="methodology-heading"
        className="mt-10 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-3">
          <h2 id="methodology-heading" className="text-base font-bold text-foreground">
            {lang === "id" ? "Metode data dan penilaian" : "Data and rating methodology"}
          </h2>
          <span className="font-mono text-[10px] text-muted-foreground">
            {stats.datasetVersion ? `Dataset ${stats.datasetVersion}` : "Dataset metadata"}
          </span>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-3">
          <article>
            <h3 className="text-xs font-semibold text-foreground">
              {lang === "id" ? "Alur dataset" : "Dataset pipeline"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {lang === "id"
                ? "Data sumber dimuat saat proses build, divalidasi, dinormalisasi, dihubungkan ke genre dan platform, lalu diterbitkan sebagai berkas JSON statis untuk distribusi CDN. Halaman katalog tidak menjalankan kueri database untuk setiap kunjungan."
                : "Source data is loaded during the build, validated, normalized, linked to genres and platforms, then emitted as static JSON for CDN delivery. Catalog page views do not run a database query."}
            </p>
          </article>
          <article>
            <h3 className="text-xs font-semibold text-foreground">
              {lang === "id" ? "Sumber dan kesegaran" : "Source and freshness"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {lang === "id"
                ? "Penanda sumber dan waktu di bawah adalah metadata tingkat dataset. Waktu pemuatan tidak membuktikan bahwa setiap kolom pada setiap game telah diperiksa ulang pada saat yg sama. Atribusi per entri ditampilkan bila tersedia."
                : "The source and time markers below describe the dataset as a whole. An import timestamp does not prove that every field in every game was rechecked at that exact time. Per-entry attribution is shown where available."}
            </p>
          </article>
          <article>
            <h3 className="text-xs font-semibold text-foreground">
              {lang === "id" ? "Arti skor" : "What the score means"}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              {lang === "id"
                ? "Skor Metacritic adalah nilai agregat pihak ketiga pada skala 0–100 jika tersedia. Angka tersebut bukan penilaian pribadi Atokata dan tidak tersedia untuk seluruh game."
                : "Metacritic is a third-party aggregate score on a 0–100 scale when available. It is not an Atokata rating and is not available for every game."}
            </p>
          </article>
        </div>

        <dl className="mt-5 grid gap-3 border-t border-border pt-4 text-xs sm:grid-cols-3">
          <div>
            <dt className="font-mono text-[10px] text-muted-foreground">
              {lang === "id" ? "Sumber saat build terakhir" : "Source used by latest build"}
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {stats.ingestionSource === "github-json"
                ? "GitHub JSON"
                : stats.ingestionSource === "google-sheets"
                  ? "Google Sheets"
                  : stats.ingestionSource || (lang === "id" ? "Tidak tercatat" : "Not recorded")}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] text-muted-foreground">
              {lang === "id" ? "Pembaruan data tercatat" : "Latest recorded data update"}
            </dt>
            <dd className="mt-1 font-medium text-foreground tabular-nums">
              {stats.sourceUpdatedAt ? formatDate(stats.sourceUpdatedAt, lang) : (lang === "id" ? "Tidak tersedia" : "Unavailable")}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] text-muted-foreground">
              {lang === "id" ? "Status pipeline" : "Pipeline status"}
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {stats.freshness === "snapshot-fallback"
                ? (lang === "id" ? "Snapshot cadangan" : "Snapshot fallback")
                : stats.sourceStatus === "ok"
                  ? (lang === "id" ? "Sumber berhasil dimuat saat build" : "Source loaded during build")
                  : (lang === "id" ? "Status tidak tersedia" : "Status unavailable")}
            </dd>
          </div>
        </dl>
        {stats.warning ? (
          <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
            {stats.warning}
          </p>
        ) : null}

        {stats.dataQuality ? (
          <section
            aria-labelledby="data-quality-heading"
            className="mt-5 border-t border-border pt-4"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id="data-quality-heading" className="text-xs font-semibold text-foreground">
                {lang === "id" ? "Kelengkapan data katalog" : "Catalog data completeness"}
              </h3>
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {stats.dataQuality.games.completePercent.toFixed(1)}%
              </span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-secondary"
              role="img"
              aria-label={
                lang === "id"
                  ? `${stats.dataQuality.games.completePercent}% catatan game memiliki seluruh field wajib`
                  : `${stats.dataQuality.games.completePercent}% of game records have all required fields`
              }
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${stats.dataQuality.games.completePercent}%` }}
              />
            </div>
            <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-muted-foreground">
                  {lang === "id" ? "Catatan lengkap" : "Complete records"}
                </dt>
                <dd className="mt-1 font-mono font-semibold tabular-nums text-foreground">
                  {stats.dataQuality.games.completeRecords} / {stats.dataQuality.games.total}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {lang === "id" ? "Skor Metacritic tidak tersedia" : "Metacritic scores unavailable"}
                </dt>
                <dd className="mt-1 font-mono font-semibold tabular-nums text-foreground">
                  {stats.dataQuality.optionalFields.metacritic.unavailable}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">
                  {lang === "id" ? "Panduan dengan sumber" : "Guides with references"}
                </dt>
                <dd className="mt-1 font-mono font-semibold tabular-nums text-foreground">
                  {stats.dataQuality.guides.withReferences} / {stats.dataQuality.guides.total}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              {lang === "id"
                ? "Kelengkapan dihitung dari field wajib yang ditentukan skema. Skor pihak ketiga yang tidak tersedia tetap kosong, bukan dianggap nol. Kelengkapan field bukan jaminan bahwa seluruh informasi telah diperiksa ulang secara independen."
                : "Completeness is calculated from the fields required by the schema. Missing third-party scores remain unavailable rather than becoming zero. Field completeness does not mean every value has been independently re-verified."}
            </p>
            <details className="mt-3 rounded-lg border border-border bg-background px-3 py-2">
              <summary className="cursor-pointer text-xs font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {lang === "id" ? "Lihat cakupan metadata tambahan" : "View optional metadata coverage"}
              </summary>
              <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1">
                  <dt className="text-muted-foreground">{lang === "id" ? "Tanggal rilis lengkap" : "Full release date"}</dt>
                  <dd className="font-mono tabular-nums text-foreground">{stats.dataQuality.optionalFields.releaseDate.available}/{stats.dataQuality.games.total}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1">
                  <dt className="text-muted-foreground">Game engine</dt>
                  <dd className="font-mono tabular-nums text-foreground">{stats.dataQuality.optionalFields.engine.available}/{stats.dataQuality.games.total}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1">
                  <dt className="text-muted-foreground">Tags</dt>
                  <dd className="font-mono tabular-nums text-foreground">{stats.dataQuality.optionalFields.tags.available}/{stats.dataQuality.games.total}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1">
                  <dt className="text-muted-foreground">{lang === "id" ? "Deskripsi panjang" : "Long description"}</dt>
                  <dd className="font-mono tabular-nums text-foreground">{stats.dataQuality.optionalFields.description.available}/{stats.dataQuality.games.total}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1">
                  <dt className="text-muted-foreground">{lang === "id" ? "Judul alternatif" : "Alternative titles"}</dt>
                  <dd className="font-mono tabular-nums text-foreground">{stats.dataQuality.optionalFields.alternativeTitles.available}/{stats.dataQuality.games.total}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1">
                  <dt className="text-muted-foreground">{lang === "id" ? "Situs resmi" : "Official website"}</dt>
                  <dd className="font-mono tabular-nums text-foreground">{stats.dataQuality.optionalFields.officialWebsite.available}/{stats.dataQuality.games.total}</dd>
                </div>
              </dl>
            </details>
          </section>
        ) : null}
      </section>

      {/* Catalog Directory Doorway */}
      <section className="mt-10 rounded-xl border border-border bg-card p-5" aria-labelledby="directory-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="directory-heading" className="text-base font-bold text-foreground">
            {t.walkthruism.directoryHeading}
          </h2>
          <Link to="/walkthruism/taxonomy" className="font-mono text-xs text-primary hover:underline">
            {t.nav.taxonomy} ↗
          </Link>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">{t.walkthruism.directoryDesc}</p>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {directoryLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:text-primary"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Games */}
      <section className="mt-12" aria-labelledby="highlights-heading">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 id="highlights-heading" className="text-lg font-bold text-foreground">
            {t.walkthruism.featuredHeading}
          </h2>
          <Link to="/walkthruism/games" className="font-mono text-xs text-primary hover:underline">
            {t.walkthruism.allGamesLink} ↗
          </Link>
        </div>

        {highlights.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">{t.walkthruism.noFeatured}</p>
        ) : (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2">
            {highlights.map((g) => (
              <li
                key={g.slug}
                className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <Link
                      to="/walkthruism/games/$slug"
                      params={{ slug: g.slug }}
                      className="text-base font-bold text-foreground hover:text-primary transition-colors"
                    >
                      {g.title}
                    </Link>
                    {g.metacritic != null ? (
                      <span
                        aria-label={`Metacritic score: ${g.metacritic} out of 100`}
                        title="Metacritic score (0–100)"
                        className="font-mono text-xs font-semibold text-foreground tabular-nums shrink-0"
                      >
                        Metacritic {g.metacritic}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                    {g.developer} · {g.release_year}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 font-mono text-xs text-primary">
                  <span>{t.common.viewDetails}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Recent Activity */}
      <section className="mt-12" aria-labelledby="log-heading">
        <div className="flex items-baseline justify-between border-b border-border pb-3">
          <h2 id="log-heading" className="text-lg font-bold text-foreground">
            {t.walkthruism.recentActivityHeading}
          </h2>
          <Link to="/walkthruism/guides" className="font-mono text-xs text-primary hover:underline">
            {t.walkthruism.allGuidesLink} ↗
          </Link>
        </div>

        <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
          {activity.map((entry) => (
            <li key={entry.id} className="p-5">
              <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                <span className="text-foreground font-medium">{entry.kind}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{formatDate(entry.at, lang)}</span>
              </div>
              {entry.href?.startsWith("/walkthruism/games/") && entry.gameSlug ? (
                <Link
                  to="/walkthruism/games/$slug"
                  params={{ slug: entry.gameSlug }}
                  className="mt-1.5 block text-sm font-bold text-foreground hover:text-primary transition-colors"
                >
                  {entry.title}
                </Link>
              ) : (
                <p className="mt-1.5 text-sm font-bold text-foreground">{entry.title}</p>
              )}
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{entry.summary}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
