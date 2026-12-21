import { useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowDownToLine, ArrowUpFromLine, Search, Trash2 } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { getLibraryCopy } from "@/lib/walkthruism/library-copy";
import { createLibraryBackup, LIBRARY_STATUSES, type LibraryStatus } from "@/lib/walkthruism/library";
import { usePersonalLibrary } from "@/lib/walkthruism/use-personal-library";

type CatalogGame = { slug: string; title: string; releaseYear?: number | null };
const statuses: LibraryStatus[] = ["planned", "playing", "paused", "completed"];

export function PersonalLibraryPage({ games }: { games: CatalogGame[] }) {
  const { lang } = useI18n();
  const copy = getLibraryCopy(lang);
  const { entries, setStatus, remove, importBackup } = usePersonalLibrary();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LibraryStatus | "all">("all");
  const [notice, setNotice] = useState("");
  const [storageWarning, setStorageWarning] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const catalog = useMemo(() => new Map(games.map((game) => [game.slug, game])), [games]);
  const rows = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return Object.values(entries)
      .filter((entry) => filter === "all" || entry.status === filter)
      .map((entry) => ({ entry, game: catalog.get(entry.slug) }))
      .filter(({ entry, game }) => !q || (game?.title ?? entry.slug).toLocaleLowerCase().includes(q))
      .sort((a, b) => b.entry.updatedAt.localeCompare(a.entry.updatedAt));
  }, [catalog, entries, filter, query]);

  function exportBackup() {
    const blob = new Blob([createLibraryBackup(entries)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `walkthruism-library-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function importFile(file?: File) {
    if (!file) return;
    setNotice("");
    try {
      if (file.size > 1_000_000) throw new Error("oversize");
      setStorageWarning(!importBackup(await file.text()));
      setNotice(copy.imported);
    } catch {
      setNotice(copy.invalidBackup);
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <section className="wt-library" aria-labelledby="wt-library-title">
      <header className="wt-library__header">
        <p className="wt-eyebrow">{copy.eyebrow}</p>
        <h1 id="wt-library-title">{copy.title}</h1>
        <p className="wt-library__description">{copy.description}</p>
        <p className="wt-library__privacy">{copy.privacy}</p>
      </header>
      <div className="wt-library__toolbar">
        <label className="wt-library__search">
          <Search aria-hidden="true" />
          <span className="sr-only">{copy.search}</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.search} />
        </label>
        <label className="wt-library__filter">
          <span className="sr-only">{copy.statusLabel}</span>
          <select value={filter} onChange={(event) => setFilter(event.target.value as LibraryStatus | "all")}>
            <option value="all">{copy.all}</option>
            {statuses.map((status) => <option key={status} value={status}>{copy[status]}</option>)}
          </select>
        </label>
        <span className="wt-library__count">{rows.length} / {Object.keys(entries).length} {copy.count}</span>
      </div>
      <div className="wt-library__backup">
        <p>{copy.mergeNote}</p>
        <div className="wt-library__backup-actions">
          <button type="button" onClick={exportBackup} disabled={!Object.keys(entries).length}>
            <ArrowDownToLine aria-hidden="true" /> {copy.export}
          </button>
          <button type="button" onClick={() => fileInput.current?.click()}>
            <ArrowUpFromLine aria-hidden="true" /> {copy.import}
          </button>
          <input ref={fileInput} className="sr-only" type="file" accept="application/json,.json"
            onChange={(event) => void importFile(event.currentTarget.files?.[0])} aria-label={copy.import} />
        </div>
      </div>
      {storageWarning ? <p className="wt-library__notice" role="status">{copy.storageWarning}</p> : null}
      {notice ? <p className="wt-library__notice" role="status">{notice}</p> : null}
      {rows.length ? (
        <ol className="wt-library__list">
          {rows.map(({ entry, game }, index) => (
            <li className="wt-library__row" key={entry.slug}>
              <span className="wt-library__index">{String(index + 1).padStart(2, "0")}</span>
              <div className="wt-library__game">
                {game ? (
                  <Link to="/walkthruism/games/$slug" params={{ slug: game.slug }}>{game.title}</Link>
                ) : <strong>{entry.slug}</strong>}
                <small>{game?.releaseYear ?? (game ? "—" : copy.unknownGame)}</small>
              </div>
              <label className="wt-library__status">
                <span className="sr-only">{copy.statusLabel}: {game?.title ?? entry.slug}</span>
                <select value={entry.status} onChange={(event) => setStorageWarning(!setStatus(entry.slug, event.target.value as LibraryStatus))}>
                  {LIBRARY_STATUSES.map((status) => <option key={status} value={status}>{copy[status]}</option>)}
                </select>
              </label>
              <button className="wt-library__remove" type="button" onClick={() => setStorageWarning(!remove(entry.slug))}
                aria-label={`${copy.remove}: ${game?.title ?? entry.slug}`}>
                <Trash2 aria-hidden="true" />
              </button>
            </li>
          ))}
        </ol>
      ) : (
        <div className="wt-library__empty">
          <span aria-hidden="true">✳</span>
          <h2>{Object.keys(entries).length ? copy.noMatches : copy.emptyTitle}</h2>
          <p>{Object.keys(entries).length ? copy.search : copy.emptyBody}</p>
          {!Object.keys(entries).length ? <Link to="/walkthruism/games">{lang === "id" ? "Telusuri katalog" : "Browse the catalog"}</Link> : null}
        </div>
      )}
    </section>
  );
}

export function LibraryGameControl({ slug, title }: { slug: string; title: string }) {
  const { lang } = useI18n();
  const copy = getLibraryCopy(lang);
  const { entries, setStatus, remove } = usePersonalLibrary();
  const [storageWarning, setStorageWarning] = useState(false);
  const entry = entries[slug];
  const changeStatus = (status: LibraryStatus) => setStorageWarning(!setStatus(slug, status));
  const removeEntry = () => setStorageWarning(!remove(slug));

  if (!entry) {
    return (
      <div className="wt-library-control__wrap">
        <button className="wt-library-control" type="button" onClick={() => changeStatus("planned")}>
          {copy.add}
        </button>
        {storageWarning ? <p className="wt-library__notice" role="status">{copy.storageWarning}</p> : null}
      </div>
    );
  }

  return (
    <div className="wt-library-control__group">
      <label>
        <span className="sr-only">{copy.statusLabel}: {title}</span>
        <select value={entry.status} onChange={(event) => changeStatus(event.target.value as LibraryStatus)}>
          {statuses.map((status) => <option key={status} value={status}>{copy[status]}</option>)}
        </select>
      </label>
      <button type="button" onClick={removeEntry}>{copy.remove}</button>
      {storageWarning ? <p className="wt-library__notice" role="status">{copy.storageWarning}</p> : null}
    </div>
  );
}
