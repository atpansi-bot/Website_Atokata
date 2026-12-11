import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  FolderKanban,
  Gamepad2,
  LifeBuoy,
  Search,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { helpArticles, helpCategories, localizeHelpArticle, localizeHelpCategory } from "@/data/help";
import { pageHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/help/")({
  head: () =>
    pageHead({
      title: "Atokata Help Center — Answers & Support",
      description: "Find practical guides, troubleshooting steps, service information, and direct support for Atokata.",
      path: "/help",
    }),
  component: HelpHome,
});

const categoryIcons = {
  mulai: Compass,
  proyek: FolderKanban,
  sosial: ShieldCheck,
  game: Gamepad2,
  kontak: LifeBuoy,
  teknis: Wrench,
} as const;

function HelpHome() {
  const { lang, t } = useI18n();
  const isId = lang === "id";
  const [query, setQuery] = useState("");
  const localizedArticles = useMemo(
    () => helpArticles.map((article) => localizeHelpArticle(article, lang)),
    [lang],
  );
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const results = useMemo(() => {
    if (!normalizedQuery) return [];
    return localizedArticles
      .filter((article) =>
        [
          article.displayTitle,
          article.displaySummary,
          ...article.displayBody,
          article.category,
        ]
          .join(" ")
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      )
      .slice(0, 6);
  }, [localizedArticles, normalizedQuery]);

  const copy = isId
    ? {
        eyebrow: "ATOKATA / PUSAT BANTUAN",
        title: "Apa yang sedang kamu cari?",
        description: "Panduan yang jelas, langkah pemecahan masalah, dan jawaban untuk semua bagian ekosistem Atokata.",
        search: "Cari panduan, fitur, atau kendala...",
        searchHint: "Ketik kata kunci untuk menemukan jawaban secara langsung.",
        results: "HASIL PENCARIAN",
        noResults: "Belum ada panduan yang cocok. Coba kata kunci lain atau hubungi kami.",
        browse: "JELAJAHI BERDASARKAN TOPIK",
        browseTitle: "Pilih jalur yang tepat.",
        browseDesc: "Setiap topik mengumpulkan panduan terkait agar kamu tidak perlu membuka halaman satu per satu.",
        popular: "MULAI DARI SINI",
        popularTitle: "Panduan yang sering dibutuhkan.",
        allGuides: "LIHAT SEMUA FAQ",
        status: "STATUS LAYANAN",
        statusTitle: "Periksa kondisi layanan.",
        statusDesc: "Lihat snapshot deployment terakhir dan informasi ketersediaan fitur.",
        contactTitle: "Belum menemukan jawaban?",
        contactDesc: "Kirim pertanyaan langsung. Kami akan mengarahkannya ke kanal kontak yang tersedia.",
        contactButton: "Hubungi Atokata",
        guideUnit: "panduan",
        open: "Buka panduan",
        reset: "Hapus pencarian",
      }
    : {
        eyebrow: "ATOKATA / SUPPORT DESK",
        title: "What can we help you find?",
        description: "Clear guides, practical troubleshooting, and answers across the Atokata ecosystem.",
        search: "Search guides, features, or issues...",
        searchHint: "Start typing to find relevant answers instantly.",
        results: "SEARCH RESULTS",
        noResults: "No matching guide yet. Try another term or send us a message.",
        browse: "BROWSE BY TOPIC",
        browseTitle: "Choose the right path.",
        browseDesc: "Related guides are grouped together, so you can get to the answer without digging through menus.",
        popular: "START HERE",
        popularTitle: "A few useful places to begin.",
        allGuides: "EXPLORE ALL FAQS",
        status: "SERVICE STATUS",
        statusTitle: "Check service availability.",
        statusDesc: "Review the latest deployment snapshot and feature availability notes.",
        contactTitle: "Still need a hand?",
        contactDesc: "Send a direct question and use the available contact route.",
        contactButton: "Contact Atokata",
        guideUnit: "guides",
        open: "Open guide",
        reset: "Clear search",
      };

  const featured = localizedArticles.slice(0, 4);

  return (
    <div className="help-v3">
      <Breadcrumbs items={[{ label: t.nav.mainHub, href: "https://atokata.my.id" }, { label: t.nav.help }]} />

      <section className="help-hero" aria-labelledby="help-title">
        <div className="help-hero__visual" aria-hidden="true">
          <div className="help-hero__orb help-hero__orb--one" />
          <div className="help-hero__orb help-hero__orb--two" />
          <div className="help-hero__orbit">?</div>
          <span className="help-hero__cross help-hero__cross--one">✳</span>
          <span className="help-hero__cross help-hero__cross--two">✳</span>
        </div>
        <div className="help-hero__content">
          <div className="help-hero__eyebrow"><span><i aria-hidden="true" /> {copy.eyebrow}</span><span>01 — 06 / KNOWLEDGE BASE</span></div>
          <h1 id="help-title">{copy.title}</h1>
          <p>{copy.description}</p>
          <div className="help-search">
            <Search aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={copy.search}
              aria-label={copy.search}
              aria-describedby="help-search-hint"
            />
            {query ? <button type="button" onClick={() => setQuery("")} aria-label={copy.reset}>×</button> : <kbd>↵</kbd>}
          </div>
          <p id="help-search-hint" className="help-search-hint">{copy.searchHint}</p>
          {normalizedQuery ? (
            <div className="help-search-results" aria-live="polite">
              <div className="help-search-results__top"><span>{copy.results}</span><strong>{results.length}</strong></div>
              {results.length ? results.map((article) => (
                <Link key={article.slug} to="/help/$slug" params={{ slug: article.slug }} className="help-search-result">
                  <span><strong>{article.displayTitle}</strong><small>{article.displaySummary}</small></span><ArrowUpRight aria-hidden="true" />
                </Link>
              )) : <p className="help-search-empty">{copy.noResults}</p>}
            </div>
          ) : null}
          <div className="help-hero__shortcuts">
            <Link to="/help/faq"><BookOpen aria-hidden="true" /> FAQ <ArrowUpRight aria-hidden="true" /></Link>
            <Link to="/help/troubleshooting"><Wrench aria-hidden="true" /> {t.nav.troubleshooting} <ArrowUpRight aria-hidden="true" /></Link>
            <Link to="/help/contact"><LifeBuoy aria-hidden="true" /> {t.nav.contact} <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="help-hero__side-label" aria-hidden="true">HELP / ANSWERS / SUPPORT</div>
      </section>

      <section className="help-topic-section" aria-labelledby="help-topics-title">
        <div className="help-section-heading">
          <div><span>{copy.browse}</span><h2 id="help-topics-title">{copy.browseTitle}</h2><p>{copy.browseDesc}</p></div>
          <span className="help-section-count">{helpCategories.length.toString().padStart(2, "0")} <i>TOPICS</i></span>
        </div>
        <div className="help-topic-grid">
          {helpCategories.map((rawCategory, index) => {
            const category = localizeHelpCategory(rawCategory, lang);
            const articles = localizedArticles.filter((article) => article.category === category.id);
            const Icon = categoryIcons[category.id];
            return (
              <section key={category.id} className={"help-topic-card help-topic-card--" + (index + 1)}>
                <div className="help-topic-card__top"><span>0{index + 1} / {category.displayName.toLocaleUpperCase()}</span><Icon aria-hidden="true" /></div>
                <h3>{category.displayName}</h3>
                <p>{category.displayDescription}</p>
                <div className="help-topic-card__bottom"><span>{articles.length} {copy.guideUnit}</span>{articles[0] ? <Link to="/help/$slug" params={{ slug: articles[0].slug }}>{copy.open}<ArrowUpRight aria-hidden="true" /></Link> : <Link to="/help/faq">{copy.open}<ArrowUpRight aria-hidden="true" /></Link>}</div>
              </section>
            );
          })}
        </div>
      </section>

      <section className="help-featured" aria-labelledby="help-featured-title">
        <div className="help-section-heading">
          <div><span>{copy.popular}</span><h2 id="help-featured-title">{copy.popularTitle}</h2></div>
          <Link className="help-inline-link" to="/help/faq">{copy.allGuides}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div className="help-featured-list">
          {featured.map((article, index) => (
            <Link key={article.slug} to="/help/$slug" params={{ slug: article.slug }} className="help-featured-row">
              <span className="help-featured-row__index">0{index + 1}</span>
              <div><small>{article.displaySummary}</small><h3>{article.displayTitle}</h3></div>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section className="help-service-band">
        <div className="help-service-band__icon"><ShieldCheck aria-hidden="true" /></div>
        <div><span>{copy.status}</span><h2>{copy.statusTitle}</h2><p>{copy.statusDesc}</p></div>
        <Link to="/help/status" aria-label={t.help.statusButton}><ArrowUpRight aria-hidden="true" /></Link>
      </section>

      <section className="help-contact-band">
        <div><span>{isId ? "DUKUNGAN LANGSUNG" : "DIRECT SUPPORT"}</span><h2>{copy.contactTitle}</h2><p>{copy.contactDesc}</p></div>
        <Link to="/help/contact" className="help-contact-button">{copy.contactButton}<ArrowRight aria-hidden="true" /></Link>
      </section>
    </div>
  );
}
