import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { helpArticles, helpCategories, localizeHelpArticle, localizeHelpCategory } from "@/data/help";
import { pageHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/help/")({
  head: () => pageHead({
    title: "Atokata Help Center — Guides & Support",
    description: "Documentation, troubleshooting, service status, and contact information for the Atokata sites.",
    path: "/help",
  }),
  component: HelpHome,
});

function HelpHome() {
  const { lang } = useI18n();
  const isId = lang === "id";
  const [query, setQuery] = useState("");
  const articles = useMemo(() => helpArticles.map((article) => localizeHelpArticle(article, lang)), [lang]);
  const normalized = query.trim().toLocaleLowerCase();
  const results = useMemo(() => {
    if (!normalized) return [];
    return articles.filter((article) =>
      [article.displayTitle, article.displaySummary, ...article.displayBody, article.category]
        .join(" ").toLocaleLowerCase().includes(normalized),
    ).slice(0, 8);
  }, [articles, normalized]);
  const copy = isId ? {
    tagline: "Dokumentasi, status layanan, dan bantuan Atokata.",
    title: "PUSAT BANTUAN",
    intro: "Panduan penggunaan, jawaban umum, dan pemecahan masalah untuk situs Atokata.",
    placeholder: "Cari artikel, fitur, atau kendala",
    search: "Cari di pusat bantuan",
    hint: "Hasil diperbarui saat kamu mengetik.",
    result: "HASIL PENCARIAN",
    noResult: "Tidak ada artikel yang cocok. Coba istilah lain atau kirim pertanyaan melalui halaman kontak.",
    topics: "TOPIK BANTUAN",
    topicsTitle: "Jelajahi panduan",
    featured: "ARTIKEL PILIHAN",
    featuredTitle: "Mulai dari sini",
    all: "Semua FAQ",
    status: "STATUS LAYANAN",
    statusTitle: "Ketersediaan dan kondisi layanan",
    statusText: "Lihat ringkasan status dan batasan fitur yang sedang berjalan.",
    contact: "KONTAK",
    contactTitle: "Butuh bantuan lebih lanjut?",
    contactText: "Sertakan halaman yang bermasalah dan langkah yang sudah dicoba agar kami bisa menelusurinya.",
    contactLink: "Buka halaman kontak",
    count: "artikel",
  } : {
    tagline: "Documentation, service status, and direct support for Atokata.",
    title: "HELP CENTER",
    intro: "Guides, common answers, and troubleshooting for the Atokata websites.",
    placeholder: "Search articles, features, or issues",
    search: "Search the Help Center",
    hint: "Results update as you type.",
    result: "SEARCH RESULTS",
    noResult: "No matching article. Try another term or send a question through the contact page.",
    topics: "HELP TOPICS",
    topicsTitle: "Browse the documentation",
    featured: "FEATURED ARTICLES",
    featuredTitle: "Start here",
    all: "All FAQs",
    status: "SERVICE STATUS",
    statusTitle: "Availability and service notes",
    statusText: "Review the current status summary and known feature limitations.",
    contact: "CONTACT",
    contactTitle: "Need more help?",
    contactText: "Include the page you were using and the steps you already tried so we can investigate it.",
    contactLink: "Open the contact page",
    count: "articles",
  };
  const featured = articles.slice(0, 4);

  return (
    <div className="template-page template-help">
      <section className="template-art-hero" aria-label="Artwork by ATART">
        <img src="/images/atart-header-collage.webp" alt="Four illustrations from the @atart_tm drawing archive" width="1024" height="228" fetchPriority="high" />
      </section>
      <div className="template-tagline"><p>{copy.tagline}</p></div>

      <section className="template-help-intro" aria-labelledby="help-title">
        <span className="template-section-kicker">ATOKATA / SUPPORT & DOCUMENTATION</span>
        <h1 id="help-title">{copy.title}</h1>
        <p>{copy.intro}</p>
        <div className="template-help-search">
          <Search aria-hidden="true" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.placeholder} aria-label={copy.search} aria-describedby="template-search-hint" />
          {query ? <button type="button" onClick={() => setQuery("")}>{isId ? "Hapus" : "Clear"}</button> : null}
        </div>
        <p id="template-search-hint" className="template-help-search__hint">{copy.hint}</p>
        {normalized ? (
          <div className="template-help-results" aria-live="polite">
            <div className="template-help-results__head"><span>{copy.result}</span><strong>{results.length}</strong></div>
            {results.length ? results.map((article, index) => (
              <Link key={article.slug} to="/help/$slug" params={{ slug: article.slug }} className="template-help-result">
                <span>{String(index + 1).padStart(2,"0")}</span>
                <span><strong>{article.displayTitle}</strong><small>{article.displaySummary}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            )) : <p className="template-help-empty">{copy.noResult}</p>}
          </div>
        ) : null}
      </section>

      <div className="template-help-grid">
        <section className="template-help-topics" aria-labelledby="help-topics-title">
          <header className="template-section__header">
            <div><span className="template-section-kicker">01 / {copy.topics}</span><h2 id="help-topics-title">{copy.topicsTitle}</h2></div>
          </header>
          <div className="template-help-topic-list">
            {helpCategories.map((rawCategory, index) => {
              const category = localizeHelpCategory(rawCategory, lang);
              const count = articles.filter((article) => article.category === category.id).length;
              return (
                <Link key={category.id} to="/help/search" search={{ q: category.displayName }} className="template-help-topic">
                  <span className="template-help-topic__number">{String(index + 1).padStart(2,"0")}</span>
                  <span><strong>{category.displayName}</strong><small>{category.displayDescription}</small></span>
                  <em>{count} {copy.count}</em>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>
        <aside className="template-help-featured" aria-labelledby="help-featured-title">
          <header className="template-section__header">
            <div><span className="template-section-kicker">02 / {copy.featured}</span><h2 id="help-featured-title">{copy.featuredTitle}</h2></div>
          </header>
          <div className="template-help-featured-list">
            {featured.map((article, index) => (
              <Link key={article.slug} to="/help/$slug" params={{ slug: article.slug }} className="template-help-featured-row">
                <span>{String(index + 1).padStart(2,"0")}</span>
                <span><strong>{article.displayTitle}</strong><small>{article.displaySummary}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link to="/help/faq" className="template-outline-link">{copy.all}<ArrowUpRight aria-hidden="true" /></Link>
        </aside>
      </div>

      <section className="template-help-actions" aria-label={isId ? "Status dan kontak" : "Status and contact"}>
        <article className="template-help-action">
          <span className="template-section-kicker">03 / {copy.status}</span>
          <h2>{copy.statusTitle}</h2>
          <p>{copy.statusText}</p>
          <Link to="/help/status">{isId ? "LIHAT STATUS" : "VIEW SERVICE STATUS"}<ArrowUpRight aria-hidden="true" /></Link>
        </article>
        <article className="template-help-action">
          <span className="template-section-kicker">04 / {copy.contact}</span>
          <h2>{copy.contactTitle}</h2>
          <p>{copy.contactText}</p>
          <Link to="/help/contact">{copy.contactLink}<ArrowUpRight aria-hidden="true" /></Link>
        </article>
      </section>
    </div>
  );
}
