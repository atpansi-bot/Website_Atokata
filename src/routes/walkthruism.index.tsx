import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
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
      title: "Walkthruism · Game database, guides and tools",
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
    { to: "/walkthruism/genres", label: t.walkthruism.genresCount, code: "GEN" },
    { to: "/walkthruism/platforms", label: t.nav.platforms, code: "PLT" },
    { to: "/walkthruism/developers", label: t.nav.developers, code: "DEV" },
    { to: "/walkthruism/publishers", label: t.nav.publishers, code: "PUB" },
    { to: "/walkthruism/studios", label: t.walkthruism.studiosLabel, code: "STD" },
    { to: "/walkthruism/engines", label: t.nav.engines, code: "ENG" },
    { to: "/walkthruism/releases", label: t.nav.releases, code: "REL" },
    { to: "/walkthruism/updates", label: t.nav.updates, code: "UPD" },
  ] as const;

  return (
    <div className="wt-home">
      <div className="wt-masthead">
        <span>WALKTHRUISM <i aria-hidden="true">/</i> GAME REFERENCE</span>
        <span>{stats.datasetVersion ? "DATASET " + stats.datasetVersion : (isId ? "KATALOG TERSTRUKTUR" : "STRUCTURED CATALOG")}</span>
      </div>

      <section className="wt-hero" aria-labelledby="wt-home-title">
        <div className="wt-hero__copy">
          <p className="wt-eyebrow">{isId ? "ARSIP GAME · PANDUAN · DATA" : "GAME ARCHIVE · GUIDES · DATA"}</p>
          <h1 id="wt-home-title">
            {isId ? <>Temukan game.<br /><em>Pahami detailnya.</em></> : <>Find the game.<br /><em>Know the details.</em></>}
          </h1>
          <p className="wt-hero__description">
            {isId
              ? "Indeks game untuk menjelajahi katalog, membaca panduan, memeriksa pembaruan, dan menggunakan alat yang relevan—disusun agar informasi mudah ditemukan."
              : "A working index for exploring the catalog, reading practical guides, checking updates, and using game-specific tools—with information arranged to be found."}
          </p>
          <div className="wt-hero__actions">
            <Link to="/walkthruism/games" className="wt-button wt-button--primary">
              {isId ? "Jelajahi katalog" : "Browse the catalog"} <ArrowUpRight aria-hidden="true" />
            </Link>
            <Link to="/walkthruism/guides" className="wt-button wt-button--secondary">
              {isId ? "Buka panduan" : "Read the guides"} <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="wt-hero__caption">
            <span>{isId ? "INDEKS YANG DAPAT DITELUSURI" : "A SEARCHABLE REFERENCE INDEX"}</span>
            <span>{stats.generatedAt ? (isId ? "Data diperbarui " : "Data updated ") + formatDate(stats.generatedAt, lang) : (isId ? "Katalog terstruktur" : "Structured catalog")}</span>
          </div>
        </div>

        <aside className="wt-catalog-card" aria-label={isId ? "Ringkasan katalog" : "Catalog overview"}>
          <div className="wt-catalog-card__top">
            <span>{isId ? "RINGKASAN KATALOG" : "CATALOG SNAPSHOT"}</span>
            <span>01 / 04</span>
          </div>
          <div className="wt-catalog-card__primary">
            <strong>{stats.games.toLocaleString(lang === "id" ? "id-ID" : "en-US")}</strong>
            <span>{isId ? "game terindeks" : "indexed games"}</span>
          </div>
          <dl className="wt-catalog-card__counts">
            <div><dt>{isId ? "Genre" : "Genres"}</dt><dd>{stats.genres.toLocaleString()}</dd></div>
            <div><dt>{isId ? "Platform" : "Platforms"}</dt><dd>{stats.platforms.toLocaleString()}</dd></div>
            <div><dt>{isId ? "Panduan" : "Guides"}</dt><dd>{stats.guides.toLocaleString()}</dd></div>
          </dl>
          <Link to="/walkthruism/games" className="wt-catalog-card__link">
            {isId ? "Buka indeks game" : "Open the game index"} <ArrowUpRight aria-hidden="true" />
          </Link>
        </aside>
      </section>

      <section className="wt-entry-points" aria-label={isId ? "Jalur penelusuran" : "Explore by task"}>
        <Link to="/walkthruism/games"><span>01</span><strong>{isId ? "Cari game" : "Find a game"}</strong><small>{isId ? "Judul, studio, genre, platform" : "Title, studio, genre, platform"}</small><ArrowUpRight aria-hidden="true" /></Link>
        <Link to="/walkthruism/guides"><span>02</span><strong>{isId ? "Baca panduan" : "Read a guide"}</strong><small>{isId ? "Langkah dan referensi praktis" : "Walkthroughs and practical notes"}</small><ArrowUpRight aria-hidden="true" /></Link>
        <Link to="/walkthruism/updates"><span>03</span><strong>{isId ? "Periksa pembaruan" : "Check updates"}</strong><small>{isId ? "Rilis, patch, dan perubahan" : "Releases, patches and changes"}</small><ArrowUpRight aria-hidden="true" /></Link>
        <Link to="/walkthruism/calculator"><span>04</span><strong>{isId ? "Gunakan alat" : "Use a tool"}</strong><small>{isId ? "Kalkulator sesuai game" : "Game-specific calculators"}</small><ArrowUpRight aria-hidden="true" /></Link>
      </section>

      <section className="wt-directory" aria-labelledby="wt-directory-heading">
        <div className="wt-section-heading">
          <div>
            <p className="wt-eyebrow">{isId ? "INDEKS TAKSONOMI" : "REFERENCE INDEX"}</p>
            <h2 id="wt-directory-heading">{t.walkthruism.directoryHeading}</h2>
          </div>
          <p>{isId
            ? "Telusuri katalog lewat atribut yang konsisten, bukan hanya judul game."
            : "Move through the catalog by consistent attributes, not only by game title."}</p>
        </div>
        <div className="wt-directory__list">
          {directoryLinks.map((item) => (
            <Link key={item.to} to={item.to}>
              <span className="wt-directory__code">{item.code}</span>
              <strong>{item.label}</strong>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
        <p className="wt-directory__footnote">
          <Link to="/walkthruism/taxonomy">{isId ? "Lihat definisi dan struktur taksonomi" : "Review taxonomy definitions and structure"} ↗</Link>
        </p>
      </section>

      <section className="wt-featured" aria-labelledby="wt-featured-heading">
        <div className="wt-section-heading">
          <div>
            <p className="wt-eyebrow">{isId ? "PILIHAN KATALOG" : "FROM THE CATALOG"}</p>
            <h2 id="wt-featured-heading">{t.walkthruism.featuredHeading}</h2>
          </div>
          <Link className="wt-heading-link" to="/walkthruism/games">{t.walkthruism.allGamesLink} <ArrowUpRight aria-hidden="true" /></Link>
        </div>
        {highlights.length === 0 ? (
          <p className="wt-empty">{t.walkthruism.noFeatured}</p>
        ) : (
          <ol className="wt-game-list">
            {highlights.map((game, index) => (
              <li key={game.slug}>
                <span className="wt-game-list__number">{String(index + 1).padStart(2, "0")}</span>
                <div className="wt-game-list__detail">
                  <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }}>{game.title}</Link>
                  <p>{game.developer} <span aria-hidden="true">·</span> {game.release_year}</p>
                </div>
                {game.metacritic != null ? (
                  <span className="wt-game-list__score" aria-label={"Metacritic " + game.metacritic + " / 100"}>
                    <strong>{game.metacritic}</strong><small>METACRITIC</small>
                  </span>
                ) : <span className="wt-game-list__score wt-game-list__score--empty">—</span>}
                <Link className="wt-game-list__open" to="/walkthruism/games/$slug" params={{ slug: game.slug }} aria-label={(isId ? "Buka " : "Open ") + game.title}><ArrowUpRight aria-hidden="true" /></Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="wt-latest" aria-labelledby="wt-latest-heading">
        <div className="wt-section-heading">
          <div>
            <p className="wt-eyebrow">{isId ? "CATATAN KATALOG" : "CATALOG LOG"}</p>
            <h2 id="wt-latest-heading">{t.walkthruism.recentActivityHeading}</h2>
          </div>
          <Link className="wt-heading-link" to="/walkthruism/updates">{t.nav.updates} <ArrowUpRight aria-hidden="true" /></Link>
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
          <p className="wt-eyebrow">{isId ? "CATATAN METODOLOGI" : "DATA NOTES"}</p>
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
          <Link to="/walkthruism/taxonomy">{isId ? "Buka dokumentasi taksonomi" : "Open taxonomy documentation"} ↗</Link>
        </details>
      </section>
    </div>
  );
}
