import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ContentCarousel } from "@/components/common/content-carousel";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import {
  helpArticles,
  helpCategories,
  localizeHelpArticle,
  localizeHelpCategory,
} from "@/data/help";
import { pageHead } from "@/lib/seo";
import { useI18n } from "@/lib/i18n";
import { normalizeHelpQuery, validateHelpSearchParams } from "@/lib/help/search-params";

export const Route = createFileRoute("/help/")({
  validateSearch: validateHelpSearchParams,
  head: () =>
    pageHead({
      title: "Guides and support",
      description: "Find help articles, frequently asked questions, and contact information.",
      path: "/help",
    }),
  component: HelpHome,
});

function HelpHome() {
  const { lang } = useI18n();
  const isId = lang === "id";
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/help/" });
  const [query, setQuery] = useState(search.q ?? "");
  const activeCategory = search.category ?? "all";

  useEffect(() => {
    setQuery(search.q ?? "");
  }, [search.q]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void navigate({
        search: (previous) => ({
          ...previous,
          q: normalizeHelpQuery(query) || undefined,
        }),
        replace: true,
      });
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [navigate, query]);

  const articles = useMemo(
    () => helpArticles.map((article) => localizeHelpArticle(article, lang)),
    [lang],
  );
  const categories = useMemo(
    () => helpCategories.map((category) => localizeHelpCategory(category, lang)),
    [lang],
  );
  const normalized = query.trim().toLocaleLowerCase();
  const results = useMemo(
    () =>
      articles.filter((article) => {
        const matchesCategory =
          activeCategory === "all" || article.category === activeCategory;
        const matchesQuery =
          !normalized ||
          [
            article.displayTitle,
            article.displaySummary,
            ...article.displayBody,
            article.category,
          ]
            .join(" ")
            .toLocaleLowerCase()
            .includes(normalized);
        return matchesCategory && matchesQuery;
      }),
    [activeCategory, articles, normalized],
  );

  return (
    <div className="clean-page clean-help">
      <section className="clean-help-hero" aria-labelledby="help-title">
        
        <h1 id="help-title">{isId ? "Panduan dan bantuan." : "Guides and support."}</h1>
        <p className="clean-help-intro">
          {isId ? "Panduan untuk Atokata, BotForge, dan Walkthruism." : "Guides for Atokata, BotForge and Walkthruism."}
        </p>
        <div className="clean-help-search">
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            maxLength={120}
            placeholder={isId ? "Cari panduan..." : "Search help..."}
            aria-label={isId ? "Cari panduan" : "Search help"}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={isId ? "Hapus pencarian" : "Clear search"}
            >
              <X aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </section>

      <section className="clean-section clean-help-content" aria-labelledby="help-results-title">
        <ContentCarousel label={isId ? "Kategori bantuan" : "Help topics"} className="clean-help-topics">
          <button
            type="button"
            className={"content-carousel__item clean-help-topic" + (activeCategory === "all" ? " is-active" : "")}
            aria-pressed={activeCategory === "all"}
            onClick={() => void navigate({ search: (previous) => ({ ...previous, category: "all" }) })}
          >
            <strong>{isId ? "Semua panduan" : "All guides"}</strong>
            <small>{isId ? "Jelajahi seluruh artikel bantuan." : "Browse every help article."}</small>
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={"content-carousel__item clean-help-topic" + (activeCategory === category.id ? " is-active" : "")}
              aria-pressed={activeCategory === category.id}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, category: category.id }) })}
            >
              <strong>{category.displayName}</strong>
              <small>{category.displayDescription}</small>
            </button>
          ))}
        </ContentCarousel>

        <header className="clean-section__head">
          <h2 id="help-results-title">{isId ? "Panduan" : "Guides"}</h2>
          <span className="clean-result-count" aria-live="polite">{results.length}</span>
        </header>

        {results.length ? (
          <div className="clean-help-list">
            {results.map((article) => (
              <Link
                key={article.slug}
                to="/help/$slug"
                params={{ slug: article.slug }}
                className="clean-help-row"
              >
                <span className="clean-help-row__copy">
                  <strong>{article.displayTitle}</strong>
                  <small>{article.displaySummary}</small>
                </span>
                
              </Link>
            ))}
          </div>
        ) : (
          <p className="clean-empty-state">
            {isId ? "Tidak ada panduan yang cocok." : "No matching guides."}
          </p>
        )}
      </section>

      <nav className="clean-help-shortcuts" aria-label={isId ? "Tautan bantuan" : "Help links"}>
        <Link to="/help/faq">{isId ? "FAQ" : "FAQ"} </Link>
        <Link to="/help/status">{isId ? "Status layanan" : "Service status"} </Link>
        <Link to="/help/contact">{isId ? "Kontak" : "Contact"} </Link>
      </nav>
    </div>
  );
}
