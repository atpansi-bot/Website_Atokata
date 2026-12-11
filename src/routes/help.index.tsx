import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { helpArticles, helpCategories, localizeHelpArticle, localizeHelpCategory } from "@/data/help";
import { pageHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";
import "@/styles/help-center.css";

export const Route = createFileRoute("/help/")({
  head: () =>
    pageHead({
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
      .slice(0, 8);
  }, [localizedArticles, normalizedQuery]);

  const copy = isId
    ? {
        eyebrow: "ATOKATA / PUSAT BANTUAN",
        title: "Pusat bantuan",
        introduction: "Panduan penggunaan, jawaban umum, dan pemecahan masalah untuk situs Atokata.",
        search: "Cari artikel, fitur, atau kendala",
        searchLabel: "Cari di pusat bantuan",
        searchHint: "Hasil akan diperbarui saat kamu mengetik.",
        results: "HASIL PENCARIAN",
        noResults: "Tidak ada artikel yang cocok. Coba istilah lain atau kirim pertanyaan melalui halaman kontak.",
        clear: "Hapus pencarian",
        browse: "JELAJAHI TOPIK",
        browseTitle: "Panduan berdasarkan topik",
        popular: "ARTIKEL PILIHAN",
        popularTitle: "Mulai dari sini",
        all: "Semua FAQ",
        service: "STATUS LAYANAN",
        serviceTitle: "Ketersediaan dan kondisi layanan",
        serviceDescription: "Lihat ringkasan status dan batasan fitur yang sedang berjalan.",
        contact: "KONTAK",
        contactTitle: "Butuh bantuan lebih lanjut?",
        contactDescription: "Sertakan halaman yang bermasalah dan langkah yang sudah dicoba agar kami bisa menelusurinya.",
        contactLink: "Buka halaman kontak",
        count: "artikel",
        open: "Buka topik",
      }
    : {
        eyebrow: "ATOKATA / SUPPORT",
        title: "Help center",
        introduction: "Guides, common answers, and troubleshooting for the Atokata websites.",
        search: "Search articles, features, or issues",
        searchLabel: "Search the Help Center",
        searchHint: "Results update as you type.",
        results: "SEARCH RESULTS",
        noResults: "No matching article. Try another term or send a question through the contact page.",
        clear: "Clear search",
        browse: "BROWSE TOPICS",
        browseTitle: "Documentation by topic",
        popular: "SELECTED ARTICLES",
        popularTitle: "Start here",
        all: "All FAQs",
        service: "SERVICE STATUS",
        serviceTitle: "Availability and service notes",
        serviceDescription: "Review the current status summary and known feature limitations.",
        contact: "CONTACT",
        contactTitle: "Need more help?",
        contactDescription: "Include the page you were using and the steps you already tried so we can investigate it.",
        contactLink: "Open the contact page",
        count: "articles",
        open: "Browse topic",
      };

  const featured = localizedArticles.slice(0, 4);

  return (
    <div className="support-home">
      <div className="support-masthead">
        <span>{copy.eyebrow}</span>
        <span>{isId ? "DOKUMENTASI & DUKUNGAN" : "DOCUMENTATION & ASSISTANCE"}</span>
      </div>

      <section className="support-intro" aria-labelledby="support-title">
        <div className="support-intro__heading">
          <div>
            <span className="support-eyebrow">01 / HELP DESK</span>
            <h1 id="support-title">{copy.title}</h1>
            <p>{copy.introduction}</p>
          </div>
          <span className="support-intro__index" aria-hidden="true">?</span>
        </div>

        <div className="support-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            aria-label={copy.searchLabel}
            aria-describedby="support-search-hint"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label={copy.clear}>
              {isId ? "Hapus" : "Clear"}
            </button>
          ) : null}
        </div>
        <p id="support-search-hint" className="support-search-hint">{copy.searchHint}</p>

        {normalizedQuery ? (
          <div className="support-search-results" aria-live="polite">
            <div className="support-search-results__heading">
              <span>{copy.results}</span>
              <span>{results.length}</span>
            </div>
            {results.length ? (
              results.map((article, index) => (
                <Link
                  key={article.slug}
                  to="/help/$slug"
                  params={{ slug: article.slug }}
                  className="support-result-row"
                >
                  <span className="support-result-row__number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="support-result-row__content">
                    <strong>{article.displayTitle}</strong>
                    <small>{article.displaySummary}</small>
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              ))
            ) : (
              <p className="support-search-empty">{copy.noResults}</p>
            )}
          </div>
        ) : null}
      </section>

      <div className="support-content-grid">
        <section className="support-topics" aria-labelledby="support-topics-title">
          <div className="support-section-heading">
            <span className="support-eyebrow">02 / {copy.browse}</span>
            <h2 id="support-topics-title">{copy.browseTitle}</h2>
          </div>

          <div className="support-topic-list">
            {helpCategories.map((rawCategory, index) => {
              const category = localizeHelpCategory(rawCategory, lang);
              const articleCount = localizedArticles.filter((article) => article.category === category.id).length;
              return (
                <Link
                  key={category.id}
                  to="/help/search"
                  search={{ q: category.displayName }}
                  className="support-topic-row"
                >
                  <span className="support-topic-row__number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="support-topic-row__body">
                    <strong>{category.displayName}</strong>
                    <small>{category.displayDescription}</small>
                  </span>
                  <span className="support-topic-row__count">{articleCount} {copy.count}</span>
                  <ArrowUpRight aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </section>

        <aside className="support-featured" aria-labelledby="support-featured-title">
          <div className="support-section-heading">
            <span className="support-eyebrow">03 / {copy.popular}</span>
            <h2 id="support-featured-title">{copy.popularTitle}</h2>
          </div>

          <div className="support-featured-list">
            {featured.map((article, index) => (
              <Link key={article.slug} to="/help/$slug" params={{ slug: article.slug }} className="support-featured-row">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span><strong>{article.displayTitle}</strong><small>{article.displaySummary}</small></span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link to="/help/faq" className="support-all-link">{copy.all}<ArrowUpRight aria-hidden="true" /></Link>
        </aside>
      </div>

      <section className="support-contact-grid" aria-label={isId ? "Status dan kontak" : "Status and contact"}>
        <div className="support-utility">
          <span className="support-eyebrow">04 / {copy.service}</span>
          <h2>{copy.serviceTitle}</h2>
          <p>{copy.serviceDescription}</p>
          <Link to="/help/status">{isId ? "Lihat status" : "View service status"}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div className="support-utility support-utility--contact">
          <span className="support-eyebrow">05 / {copy.contact}</span>
          <h2>{copy.contactTitle}</h2>
          <p>{copy.contactDescription}</p>
          <Link to="/help/contact">{copy.contactLink}<ArrowUpRight aria-hidden="true" /></Link>
        </div>
      </section>
    </div>
  );
}
