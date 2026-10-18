import { Link, createFileRoute, redirect } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Code2, Compass, Gamepad2, Globe2, Layers3, Sparkles } from "lucide-react";
import { EcosystemLink } from "@/components/layout/ecosystem-link";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { profile } from "@/data/profile";
import { projects, statusLabel } from "@/data/projects";
import { socialPlatforms } from "@/data/social";
import { games } from "@/data/games";
import { subdomains } from "@/data/site";
import { overallRanking } from "@/lib/games/ranking";
import { pageHead, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { resolveSiteVariantAsync } from "@/lib/request-site";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  loader: async () => {
    const site = await resolveSiteVariantAsync();
    if (site === "walkthruism") throw redirect({ to: "/walkthruism" });
    if (site === "help") throw redirect({ to: "/help" });
    if (site === "botforge") throw redirect({ to: "/botforge" });
    return { site: "main" as const };
  },
  head: () => ({
    ...pageHead({ title: "Atokata", description: profile.statement, path: "/" }),
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(personJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(websiteJsonLd) },
    ],
  }),
  component: Home,
});

function Home() {
  const topGames = overallRanking().slice(0, 3);
  const { t } = useI18n();

  return (
    <SiteShell>
      <div className="home-page">
        <section className="home-hero">
          <div className="home-hero-copy">
            <div className="home-eyebrow"><span className="home-eyebrow-mark" /> PERSONAL SPACE <span className="home-eyebrow-divider" /> DIGITAL PROJECTS & INTERESTS</div>
            <h1>{t.home.introTitle}</h1>
            <p className="home-hero-description">{t.home.introBio}</p>
            <div className="home-hero-actions">
              <Link to="/profile" className="home-button home-button-primary">{t.home.viewProfile}<ArrowRight aria-hidden="true" size={16} /></Link>
              <Link to="/projects" className="home-button home-button-secondary">{t.home.exploreProjects}<ArrowUpRight aria-hidden="true" size={16} /></Link>
            </div>
            <div className="home-proof-row" aria-label="Site overview">
              <div><strong>{projects.length}</strong><span>Projects</span></div>
              <div><strong>{socialPlatforms.length}</strong><span>Social links</span></div>
              <div><strong>{games.length}</strong><span>Game entries</span></div>
            </div>
          </div>
          <aside className="home-hero-aside">
            <div className="home-aside-top"><span className="home-aside-index">A / 01</span><span className="home-aside-status"><span /> {t.common.online}</span></div>
            <div className="home-monogram" aria-hidden="true">A<span>.</span></div>
            <p className="home-aside-label">A NOTE TO SELF</p>
            <blockquote>{t.home.quote}</blockquote>
            <div className="home-aside-bottom"><span>ATOKATA</span><span>EST. ONLINE</span></div>
          </aside>
        </section>

        <section className="home-section home-projects-section">
          <div className="home-section-heading">
            <div><p className="home-kicker">SELECTED WORK</p><h2>{t.home.recentProjectsTitle}</h2><p className="home-section-description">A collection of tools, resources, and spaces built around practical use.</p></div>
            <Link to="/projects" className="home-text-link">{t.home.exploreProjects}<ArrowUpRight aria-hidden="true" size={16} /></Link>
          </div>
          <div className="home-project-grid">
            {projects.map((project, index) => (
              <EcosystemLink key={project.slug} site={project.slug} className="home-project-card group">
                <div className="home-project-card-top"><span className="home-project-number">0{index + 1}</span><ArrowUpRight aria-hidden="true" className="home-card-arrow" size={18} /></div>
                <div className="home-project-icon" aria-hidden="true">
                  {project.slug === "walkthruism" ? <Gamepad2 size={22} strokeWidth={1.7} /> : project.slug === "botforge" ? <Code2 size={22} strokeWidth={1.7} /> : <Layers3 size={22} strokeWidth={1.7} />}
                </div>
                <div className="home-project-card-body"><div className="home-project-title-row"><h3>{project.name}</h3><Badge tone="ok">{statusLabel[project.status]}</Badge></div>
                  <p>{project.slug === "walkthruism" ? t.walkthruism.desc : project.slug === "botforge" ? t.botforge.desc : project.description}</p>
                </div>
                <div className="home-project-card-footer"><span>{project.slug.replaceAll("-", " ")}</span><span>Explore <ArrowRight aria-hidden="true" size={14} /></span></div>
              </EcosystemLink>
            ))}
            <EcosystemLink site="help" className="home-project-card home-support-card group">
              <div className="home-project-card-top"><span className="home-project-number">04</span><ArrowUpRight aria-hidden="true" className="home-card-arrow" size={18} /></div>
              <div className="home-project-icon"><Compass size={22} strokeWidth={1.7} /></div>
              <div className="home-project-card-body"><div className="home-project-title-row"><h3>{subdomains.help.brand}</h3><Badge tone="blue">SUPPORT</Badge></div><p>{t.help.desc}</p></div>
              <div className="home-project-card-footer"><span>Documentation</span><span>Get help <ArrowRight aria-hidden="true" size={14} /></span></div>
            </EcosystemLink>
          </div>
        </section>

        <section className="home-ecosystem-band">
          <div className="home-band-symbol"><Globe2 aria-hidden="true" size={24} strokeWidth={1.6} /></div>
          <div><p className="home-kicker">ONE CONNECTED ECOSYSTEM</p><h2>Different projects. One place to start.</h2><p>Move between the portfolio, game reference library, development tools, and support resources without losing your way.</p></div>
          <EcosystemLink site="help" className="home-band-link">{t.nav.help}<ArrowUpRight aria-hidden="true" size={16} /></EcosystemLink>
        </section>

        <section className="home-section home-secondary-grid">
          <div className="home-panel">
            <div className="home-section-heading home-panel-heading"><div><p className="home-kicker">AROUND THE WEB</p><h2>{t.home.socialLinks}</h2></div><Link to="/social" aria-label={t.home.socialLinks} className="home-icon-link"><ArrowUpRight size={18} /></Link></div>
            <div className="home-social-list">
              {socialPlatforms.slice(0, 6).map((platform, index) => (
                <Link key={platform.id} to="/social/$platform" params={{ platform: platform.id }} className="home-social-item">
                  <span className="home-social-index">0{index + 1}</span><span className="home-social-copy"><strong>{platform.name}</strong><small>{platform.identity}</small></span><ArrowUpRight aria-hidden="true" size={15} className="home-social-arrow" />
                </Link>
              ))}
            </div>
            <Link to="/social" className="home-panel-footer">{t.common.viewDetails}<ArrowRight aria-hidden="true" size={15} /></Link>
          </div>

          <div className="home-panel">
            <div className="home-section-heading home-panel-heading"><div><p className="home-kicker">CURRENT INTERESTS</p><h2>{t.home.topGamesTitle}</h2></div><Link to="/games/rankings" aria-label={t.home.topGamesTitle} className="home-icon-link"><ArrowUpRight size={18} /></Link></div>
            <ol className="home-ranking-list">
              {topGames.map((game, index) => (
                <li key={game.slug}><Link to="/games/$slug" params={{ slug: game.slug }} className="home-ranking-item"><span className="home-ranking-number">0{index + 1}</span><span className="home-ranking-copy"><strong>{game.title}</strong><small>Personal ranking</small></span><span className="home-ranking-score">{game.total}<small>pt</small></span><ArrowUpRight aria-hidden="true" size={15} className="home-social-arrow" /></Link></li>
              ))}
            </ol>
            <p className="home-data-note"><Sparkles aria-hidden="true" size={14} /> {games.length ? `${games.length} game titles in the collection` : "The game collection is being updated."}</p>
            <Link to="/games/rankings" className="home-panel-footer">{t.common.viewDetails}<ArrowRight aria-hidden="true" size={15} /></Link>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
