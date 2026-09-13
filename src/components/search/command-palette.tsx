import { Command } from "cmdk";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { resolveNavHref } from "@/data/site";
import { searchItems, writeRecentSearch, readRecentSearches, type SearchHit } from "@/lib/search";
import { useUiStore } from "@/lib/ui-store";

const categoryLabel: Record<SearchHit["category"], string> = {
  page: "Halaman",
  project: "Proyek",
  social: "Sosial",
  hobby: "Minat",
  game: "Game",
  help: "Bantuan",
  faq: "FAQ",
};

export function CommandPalette() {
  const open = useUiStore((s) => s.searchOpen);
  const setOpen = useUiStore((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (open) setRecent(readRecentSearches());
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !typing) {
        event.preventDefault();
        setOpen(true);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!open);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const results = useMemo(() => searchItems(query, { limit: 12 }), [query]);

  function go(href: string, title?: string) {
    if (query.trim()) setRecent(writeRecentSearch(query.trim()));
    else if (title) setRecent(writeRecentSearch(title));
    setOpen(false);
    setQuery("");
    const resolved = resolveNavHref(href, window.location.hostname);
    if (resolved.startsWith("http://") || resolved.startsWith("https://")) {
      window.location.assign(resolved);
      return;
    }
    void navigate({ to: resolved });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[12%] max-w-xl overflow-hidden p-0">
        <DialogTitle className="sr-only">Pencarian</DialogTitle>
        <DialogDescription className="sr-only">
          Cari halaman, proyek, profil sosial, minat, game, dan bantuan.
        </DialogDescription>
        <Command label="Pencarian situs" shouldFilter={false} className="bg-transparent">
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder="Cari GitHub, Elden Ring, Walkthruism…"
            className="h-14 w-full border-b border-border bg-transparent px-5 text-base outline-none"
          />
          <Command.List className="max-h-[min(24rem,60dvh)] overflow-auto p-2">
            <Command.Empty className="px-3 py-8 text-sm text-muted-foreground">
              Tidak ada hasil untuk “{query}”.
            </Command.Empty>
            {!query && recent.length > 0 ? (
              <Command.Group heading="Terakhir dicari" className="px-2 py-2 text-xs text-muted-foreground">
                {recent.map((item) => (
                  <Command.Item
                    key={item}
                    value={`recent-${item}`}
                    className="flex min-h-11 cursor-pointer items-center rounded-md px-3 text-sm text-foreground aria-selected:bg-accent"
                    onSelect={() => setQuery(item)}
                  >
                    {item}
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}
            {results.map((hit) => (
              <Command.Item
                key={hit.id}
                value={hit.id}
                onSelect={() => go(hit.href, hit.title)}
                className="flex min-h-12 cursor-pointer flex-col rounded-md px-3 py-2 aria-selected:bg-accent"
              >
                <span className="text-sm text-foreground">{hit.title}</span>
                <span className="text-xs text-muted-foreground">
                  {categoryLabel[hit.category]} · {hit.description}
                </span>
              </Command.Item>
            ))}
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
