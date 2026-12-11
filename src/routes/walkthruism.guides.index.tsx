import { useEffect, useState, type FormEvent } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageHeader } from "@/components/layout/page-header";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";
import { wtListGuides } from "@/lib/walkthruism/functions";

type GuideSearch = { q?: string; kind?: string };

export const Route = createFileRoute("/walkthruism/guides/")({
  validateSearch: (search: Record<string, unknown>): GuideSearch => ({
    q: typeof search.q === "string" ? search.q.slice(0, 120) : undefined,
    kind: typeof search.kind === "string" ? search.kind.slice(0, 40) : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const allGuides = await wtListGuides();
    const query = (deps.q ?? "").trim().toLocaleLowerCase();
    const guides = allGuides
      .filter((guide) => !deps.kind || guide.content_kind === deps.kind)
      .filter((guide) => {
        if (!query) return true;
        return [guide.title, guide.summary, guide.gameTitle, guide.content_kind, guide.difficulty]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase()
          .includes(query);
      })
      .sort((a, b) => a.title.localeCompare(b.title));
    return { guides, total: allGuides.length, availableKinds: [...new Set(allGuides.map((guide) => guide.content_kind).filter(Boolean))].sort(), query: deps.q ?? "", kind: deps.kind ?? "" };
  },
  head: () =>
    pageHead({
      title: "Game Guides",
      description:
        "Practical, source-linked game walkthroughs and reference guides, organized by title, topic, and difficulty.",
      path: "/walkthruism/guides",
    }),
  component: GuidesIndexPage,
});

function GuidesIndexPage() {
  const { guides, total, availableKinds, query, kind } = Route.useLoaderData();
  const { lang } = useI18n();
  const navigate = useNavigate({ from: "/walkthruism/guides/" });
  const [searchText, setSearchText] = useState(query);
  const [contentKind, setContentKind] = useState(kind || "all");
  const isId = lang === "id";

  useEffect(() => setSearchText(query), [query]);
  useEffect(() => setContentKind(kind || "all"), [kind]);

  const kinds = availableKinds;

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate({
      search: {
        q: searchText.trim() || undefined,
        kind: contentKind === "all" ? undefined : contentKind,
      },
    });
  }

  function clearFilters() {
    setSearchText("");
    setContentKind("all");
    void navigate({ search: {} });
  }

  return (
    <article className="space-y-8">
      <PageHeader
        eyebrow={isId ? "Walkthruism · Panduan" : "Walkthruism · Guides"}
        title={isId ? "Panduan game" : "Game guides"}
        description={
          isId
            ? "Panduan praktis yang disusun dari langkah, persyaratan, catatan penting, dan sumber rujukan. Setiap judul hanya ditampilkan setelah kontennya tersedia."
            : "Practical guides built around requirements, preparation, clear steps, cautions, and references. A title appears here only when its content is available."
        }
      />

      <section aria-label={isId ? "Pencarian panduan" : "Guide search"} className="rounded-xl border border-border bg-card p-4">
        <form onSubmit={submitSearch} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
          <label className="grid gap-1.5 text-xs font-medium text-foreground">
            {isId ? "Cari panduan" : "Search guides"}
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder={isId ? "Judul, game, topik..." : "Title, game, topic..."}
              className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
              maxLength={120}
            />
          </label>
          <label className="grid gap-1.5 text-xs font-medium text-foreground">
            {isId ? "Jenis konten" : "Content type"}
            <select
              value={contentKind}
              onChange={(event) => setContentKind(event.target.value)}
              className="min-h-11 rounded-lg border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <option value="all">{isId ? "Semua jenis" : "All types"}</option>
              {kinds.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className="min-h-11 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:opacity-90">
              {isId ? "Cari" : "Search"}
            </button>
            <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg border border-border px-3 text-sm text-foreground hover:bg-secondary">
              {isId ? "Reset" : "Reset"}
            </button>
          </div>
        </form>
        <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
          {guides.length} {isId ? "dari" : "of"} {total} {isId ? "panduan" : "published guides"}
          {query ? (isId ? ` · Pencarian: “${query}”` : ` · Search: “${query}”`) : ""}
        </p>
      </section>

      {guides.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {guides.map((guide) => (
            <li key={guide.slug} className="flex min-w-0 flex-col rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="rounded-md border border-border bg-secondary px-2 py-1 font-mono text-muted-foreground">
                  {guide.content_kind || "guide"}
                </span>
                <span className="font-mono text-muted-foreground">
                  {guide.difficulty || (isId ? "Belum ditentukan" : "Difficulty not set")}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold leading-snug text-foreground">
                <Link to="/walkthruism/guides/$slug" params={{ slug: guide.slug }} className="hover:text-primary hover:underline">
                  {guide.title}
                </Link>
              </h2>
              {guide.gameTitle ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {isId ? "Game:" : "Game:"} {guide.gameTitle}
                </p>
              ) : null}
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {guide.summary || (isId ? "Ringkasan belum tersedia." : "No summary has been provided.")}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-border pt-3">
                <span className="font-mono text-[10px] text-muted-foreground">{guide.slug}</span>
                <Link to="/walkthruism/guides/$slug" params={{ slug: guide.slug }} className="text-xs font-semibold text-primary hover:underline">
                  {isId ? "Buka panduan" : "Read guide"} →
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <section className="rounded-xl border border-dashed border-border p-8 text-center">
          <h2 className="text-base font-semibold text-foreground">
            {isId ? "Tidak ada panduan yang cocok" : "No matching guides"}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
            {isId
              ? "Ubah kata kunci atau hapus filter. Panduan yang belum ditulis tidak ditampilkan sebagai konten kosong."
              : "Change the search term or remove the filter. Guides without published content are not shown as empty entries."}
          </p>
          <button type="button" onClick={clearFilters} className="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary">
            {isId ? "Tampilkan semua panduan" : "Show all guides"}
          </button>
        </section>
      )}
    </article>
  );
}
