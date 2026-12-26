import { Link, createFileRoute } from "@tanstack/react-router";
import { ContentCarousel } from "@/components/common/content-carousel";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { wtStats } from "@/lib/walkthruism/functions";
import { highlightGames, recentActivity } from "@/data/walkthruism/activity-log";
import { getProject } from "@/data/projects";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";

const project = getProject("walkthruism")!;

export const Route = createFileRoute("/walkthruism/")({
  loader: async () => {
    const stats = await wtStats();
    return {
      stats,
      highlights: highlightGames(6),
      activity: recentActivity(4),
    };
  },
  head: () => ({
    ...pageHead({
      title: "Game database, guides and tools",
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
  const isId = lang === "id";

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
    <div className="wt-home">
      <div className="wt-masthead">
        <span>Walkthruism / Game reference</span>
        <span>{(stats.sourceUpdatedAt || stats.generatedAt) ? (isId ? "Data diperbarui " : "Data updated ") + formatDate(stats.sourceUpdatedAt || stats.generatedAt!, lang) : (isId ? "Katalog game" : "Game catalog")}</span>
      </div>

      <section className="wt-hero" aria-labelledby="wt-home-title">
        <div className="wt-hero__copy">
          <h1 id="wt-home-title">
            {isId ? <>Panduan game,<br /><em>data, dan alat.</em></> : <>Game guides,<br /><em>data, and tools.</em></>}
          </h1>
          <p className="wt-hero__description">
            {isId
              ? "Cari judul, telusuri studio dan platform, baca walkthrough, atau buka data karakter dan item untuk game yang sudah memiliki entri."
              : "Find a title, browse studios and platforms, read walkthroughs, or inspect character and item data for games with published entries."}
          </p>
          <Link to="/walkthruism/games" className="wt-heading-link">
            {isId ? "Cari dalam katalog game" : "Search the game catalog"} <span aria-hidden="true">→</span>
          </Link>
        </div>

        <aside className="wt-start-here" aria-labelledby="wt-start-heading">
          <h2 id="wt-start-heading">{isId ? "Mulai dari kebutuhanmu" : "Start with what you need"}</h2>
          <nav aria-label={isId ? "Jalur penelusuran" : "Browse by task"}>
            <Link to="/walkthruism/games">
              <strong>{isId ? "Cari game" : "Find a game"}</strong>
              <span>{isId ? "Judul, studio, genre, dan platform." : "Titles, studios, genres and platforms."}</span>
            </Link>
            <Link to="/walkthruism/guides">
              <strong>{isId ? "Baca walkthrough" : "Read a walkthrough"}</strong>
              <span>{isId ? "Panduan langkah demi langkah." : "Step-by-step game guides."}</span>
            </Link>
            <Link to="/walkthruism/updates">
              <strong>{isId ? "Lihat perubahan" : "Check game updates"}</strong>
              <span>{isId ? "Patch, rilis, dan perubahan katalog." : "Patches, releases and catalog changes."}</span>
            </Link>
            <Link to="/walkthruism/calculator">
              <strong>{isId ? "Gunakan kalkulator" : "Use a calculator"}</strong>
              <span>{isId ? "Alat yang tersedia untuk game terkait." : "Tools available for supported games."}</span>
            </Link>
          </nav>
        </aside>
      </section>

      <section className="wt-directory" aria-labelledby="wt-directory-heading">
        <div className="wt-section-heading">
          <div>
            <h2 id="wt-directory-heading">{t.walkthruism.directoryHeading}</h2>
          </div>
          <p>{isId
            ? "Telusuri katalog lewat atribut yang konsisten, bukan hanya judul game."
            : "Move through the catalog by consistent attributes, not only by game title."}</p>
        </div>
        <div className="wt-directory__list">
          {directoryLinks.map((item) => (
            <Link key={item.to} to={item.to}>
              
              <strong>{item.label}</strong>
              
            </Link>
          ))}
        </div>
        <p className="wt-directory__footnote">
          <Link to="/walkthruism/taxonomy">{isId ? "Lihat definisi dan struktur taksonomi" : "Review taxonomy definitions and structure"}</Link>
        </p>
      </section>

      <section className="wt-featured" aria-labelledby="wt-featured-heading">
        <div className="wt-section-heading">
          <div>
            <h2 id="wt-featured-heading">{t.walkthruism.featuredHeading}</h2>
          </div>
          <Link className="wt-heading-link" to="/walkthruism/games">{t.walkthruism.allGamesLink} </Link>
        </div>
        {highlights.length === 0 ? (
          <p className="wt-empty">{t.walkthruism.noFeatured}</p>
        ) : (
          <ContentCarousel label={isId ? "Game pilihan" : "Featured games"} className="wt-game-carousel">
            {highlights.map((game, index) => (
              <article key={game.slug} className="content-carousel__item wt-game-list__card">
                
                <div className="wt-game-list__detail">
                  <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }}>{game.title}</Link>
                  <p>{game.developer} <span aria-hidden="true">,</span> {game.release_year}</p>
                </div>
                {game.metacritic != null ? (
                  <span className="wt-game-list__score" aria-label={"Metacritic " + game.metacritic + " / 100"}>
                    <strong>{game.metacritic}</strong><small>Metacritic</small>
                  </span>
                ) : null}
                <Link className="wt-game-list__open" to="/walkthruism/games/$slug" params={{ slug: game.slug }} aria-label={(isId ? "Buka " : "Open ") + game.title}>{isId ? "Buka" : "Open"}</Link>
              </article>
            ))}
          </ContentCarousel>
        )}
      </section>

      <section className="wt-latest" aria-labelledby="wt-latest-heading">
        <div className="wt-section-heading">
          <div>
            <h2 id="wt-latest-heading">{t.walkthruism.recentActivityHeading}</h2>
          </div>
          <Link className="wt-heading-link" to="/walkthruism/updates">{t.nav.updates} </Link>
        </div>
        <ol className="wt-activity-list">
          {activity.map((entry) => (
            <li key={entry.id}>
              <time dateTime={new Date(entry.at).toISOString()}>{formatDate(entry.at, lang)}</time>
              <span className="wt-activity-list__kind">{entry.kind}</span>
              <div>
                {entry.href?.startsWith("/walkthruism/games/") && entry.gameSlug ? (
                  <Link to="/walkthruism/games/$slug" params={{ slug: entry.gameSlug }}>{entry.title}</Link>
                ) : <strong>{entry.title}</strong>}
                <p>{entry.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wt-method" aria-labelledby="wt-method-heading">
        <div>
          <h2 id="wt-method-heading">{isId ? "Katalog yang bisa ditelusuri." : "A catalog you can inspect."}</h2>
          <p>{isId
            ? "Data disiapkan melalui pipeline build, divalidasi, dinormalisasi, lalu diterbitkan sebagai aset terstruktur. Halaman indeks menggunakan data tersebut untuk pencarian dan penelusuran."
            : "Catalog data is prepared through a build pipeline, validated, normalized, and published as structured assets. Index pages use those assets for search and browsing."}</p>
        </div>
        <details>
          <summary>{isId ? "Bagaimana data dikelola?" : "How is the data maintained?"}</summary>
          <p>{isId
            ? "Sumber dimuat saat build, divalidasi, dinormalisasi, dihubungkan ke genre dan platform, kemudian disiapkan untuk distribusi. Versi dataset dan waktu pembaruan ditampilkan ketika tersedia."
            : "Sources are loaded during build, validated, normalized, linked to genres and platforms, and prepared for distribution. Dataset version and update time are shown when available."}</p>
          <Link to="/walkthruism/taxonomy">{isId ? "Buka dokumentasi taksonomi" : "Open taxonomy documentation"}</Link>
        </details>
      </section>
    </div>
  );
}
