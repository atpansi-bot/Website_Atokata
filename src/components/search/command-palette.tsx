import { Command } from "cmdk";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Box,
  CornerDownLeft,
  ExternalLink,
  FolderGit2,
  Gamepad2,
  Heart,
  HelpCircle,
  History,
  LifeBuoy,
  Mail,
  Search,
  Share2,
  Trash2,
  User,
  Wrench,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { resolveNavHref } from "@/data/site";
import {
  clearRecentSearches,
  readRecentSearches,
  searchItems,
  writeRecentSearch,
  type SearchHit,
} from "@/lib/search";
import { useUiStore } from "@/lib/ui-store";
import { useI18n } from "@/lib/i18n";

export type FilterCategory = "all" | "profile" | "project" | "help" | "game";

interface QuickTarget {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "profile" | "project" | "help";
  iconType:
    | "profile"
    | "project"
    | "walkthruism"
    | "botforge"
    | "help"
    | "faq"
    | "troubleshooting"
    | "status"
    | "contact"
    | "game"
    | "hobby"
    | "social";
  badge: string;
  keywords: string[];
}

const QUICK_TARGETS: QuickTarget[] = [
  // Profile
  {
    id: "nav-profile-main",
    title: "Atokata Profile",
    description: "About me, focus, and projects.",
    href: "/profile",
    category: "profile",
    iconType: "profile",
    badge: "Profile",
    keywords: ["profil", "profile", "tentang", "about", "bio", "atokata"],
  },
  {
    id: "nav-gallery",
    title: "Visual Gallery",
    description: "Line illustrations, sketches, and quiet pixel art studies.",
    href: "/gallery",
    category: "profile",
    iconType: "hobby",
    badge: "Gallery",
    keywords: ["galeri", "gallery", "ilustrasi", "pixel art", "sketsa", "gambar", "seni"],
  },
  {
    id: "nav-lab",
    title: "Lab & Experiments",
    description: "Standalone utilities, WIP sketches, and informal scratch notes.",
    href: "/lab",
    category: "project",
    iconType: "project",
    badge: "Lab",
    keywords: ["lab", "experiment", "eksperimen", "sketsa", "scratchpad", "prototype"],
  },
  {
    id: "nav-logbook",
    title: "Logbook & Field Notes",
    description: "Solo trip notes, coding experiment logs, and visual archive notes.",
    href: "/logbook",
    category: "profile",
    iconType: "profile",
    badge: "Logbook",
    keywords: ["logbook", "field notes", "catatan", "perjalanan", "eksperimen", "arsip"],
  },
  {
    id: "nav-social",
    title: "Social Links",
    description: "Where to find me across GitHub, Discord, and other channels.",
    href: "/social",
    category: "profile",
    iconType: "social",
    badge: "Social",
    keywords: ["sosial", "social", "github", "discord", "link", "kontak"],
  },
  {
    id: "nav-hobbies",
    title: "Hobbies & Notes",
    description: "Games, mechanical keyboards, and things I enjoy.",
    href: "/hobbies",
    category: "profile",
    iconType: "profile",
    badge: "Hobbies",
    keywords: ["hobi", "hobbies", "keyboard", "audio", "minat"],
  },
  {
    id: "nav-games",
    title: "Game Rankings",
    description: "Notes and ratings for video games.",
    href: "/games",
    category: "profile",
    iconType: "game",
    badge: "Games",
    keywords: ["game", "games", "ranking", "tier", "favorit"],
  },
  {
    id: "nav-activity",
    title: "Activity Log",
    description: "Recent updates and progress notes.",
    href: "/activity",
    category: "profile",
    iconType: "profile",
    badge: "Activity",
    keywords: ["aktivitas", "activity", "log", "changelog", "status"],
  },

  // Projects
  {
    id: "nav-projects-index",
    title: "Projects",
    description: "Overview of active tools and sites.",
    href: "/projects",
    category: "project",
    iconType: "project",
    badge: "Projects",
    keywords: ["proyek", "projects", "katalog", "daftar"],
  },
  {
    id: "nav-walkthruism",
    title: "Walkthruism",
    description: "Video game database and guide archive.",
    href: "/walkthruism",
    category: "project",
    iconType: "walkthruism",
    badge: "Walkthruism",
    keywords: ["walkthruism", "game", "database", "guide", "panduan", "rpg"],
  },
  {
    id: "nav-walkthruism-games",
    title: "Walkthruism - Game Catalog",
    description: "Browse and search all logged games.",
    href: "/walkthruism/games",
    category: "project",
    iconType: "walkthruism",
    badge: "Walkthruism",
    keywords: ["games", "katalog game", "search", "filter", "genre"],
  },
  {
    id: "nav-walkthruism-guides",
    title: "Walkthruism - Guides",
    description: "Walkthroughs and gameplay tips.",
    href: "/walkthruism/guides",
    category: "project",
    iconType: "walkthruism",
    badge: "Walkthruism",
    keywords: ["panduan", "guides", "walkthrough", "tips"],
  },
  {
    id: "nav-botforge",
    title: "Botforge",
    description: "Simple bots built for daily workflows.",
    href: "/botforge",
    category: "project",
    iconType: "botforge",
    badge: "Botforge",
    keywords: ["botforge", "bot", "tools", "discord bot", "otomatisasi"],
  },

  // Help
  {
    id: "nav-help-home",
    title: "Help Center",
    description: "Documentation, troubleshooting, and support.",
    href: "/help",
    category: "help",
    iconType: "help",
    badge: "Help",
    keywords: ["help", "bantuan", "support", "pusat bantuan"],
  },
  {
    id: "nav-help-faq",
    title: "Frequently Asked Questions",
    description: "Common questions answered clearly.",
    href: "/help/faq",
    category: "help",
    iconType: "faq",
    badge: "FAQ",
    keywords: ["faq", "tanya jawab", "pertanyaan", "jawaban"],
  },
  {
    id: "nav-help-troubleshooting",
    title: "Troubleshooting",
    description: "Fix common issues step by step.",
    href: "/help/troubleshooting",
    category: "help",
    iconType: "troubleshooting",
    badge: "Troubleshooting",
    keywords: ["kendala", "troubleshooting", "error", "perbaikan", "solusi"],
  },
  {
    id: "nav-help-projects",
    title: "Project Help",
    description: "Guides and notes for specific tools.",
    href: "/help/projects",
    category: "help",
    iconType: "help",
    badge: "Help",
    keywords: ["bantuan proyek", "project help", "panduan proyek"],
  },
  {
    id: "nav-help-status",
    title: "Service Status",
    description: "Real-time uptime status for all sites.",
    href: "/help/status",
    category: "help",
    iconType: "status",
    badge: "Status",
    keywords: ["status", "kesehatan", "uptime", "server", "koneksi"],
  },
  {
    id: "nav-help-contact",
    title: "Contact",
    description: "Direct message form to get in touch.",
    href: "/help/contact",
    category: "help",
    iconType: "contact",
    badge: "Contact",
    keywords: ["kontak", "contact", "kirim pesan", "hubungi", "pesan"],
  },
];

function TargetIcon({ type }: { type: QuickTarget["iconType"] | string }) {
  switch (type) {
    case "profile":
      return <User className="size-4 text-orange-600 dark:text-orange-400" />;
    case "project":
      return <FolderGit2 className="size-4 text-primary" />;
    case "walkthruism":
      return <BookOpen className="size-4 text-sky-600 dark:text-sky-400" />;
    case "botforge":
      return <Box className="size-4 text-purple-600 dark:text-purple-400" />;
    case "help":
      return <HelpCircle className="size-4 text-emerald-600 dark:text-emerald-400" />;
    case "faq":
      return <LifeBuoy className="size-4 text-blue-600 dark:text-blue-400" />;
    case "troubleshooting":
      return <Wrench className="size-4 text-amber-600 dark:text-amber-400" />;
    case "status":
      return <CornerDownLeft className="size-4 text-emerald-600 dark:text-emerald-400" />;
    case "contact":
      return <Mail className="size-4 text-emerald-600 dark:text-emerald-400" />;
    case "game":
      return <Gamepad2 className="size-4 text-indigo-600 dark:text-indigo-400" />;
    case "hobby":
      return <Heart className="size-4 text-rose-500" />;
    case "social":
      return <Share2 className="size-4 text-pink-600" />;
    default:
      return <Search className="size-4 text-primary" />;
  }
}

function getBadgeStyle(category: string) {
  switch (category.toLowerCase()) {
    case "profile":
      return "bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-800/50";
    case "project":
    case "walkthruism":
      return "bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800/50";
    case "botforge":
      return "bg-purple-100 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800/50";
    case "help":
    case "faq":
    case "troubleshooting":
    case "status":
    case "contact":
      return "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/50";
    case "game":
      return "bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800/50";
    default:
      return "bg-secondary text-foreground border-border";
  }
}

export function CommandPalette() {
  const isOpen = useUiStore((s) => s.searchOpen);
  const setIsOpen = useUiStore((s) => s.setSearchOpen);
  const navigate = useNavigate();
  const { t } = useI18n();

  const [search, setSearch] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<FilterCategory>("all");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      setRecentSearches(readRecentSearches());
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      const isInput =
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement ||
        (activeElement as HTMLElement)?.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsOpen(!isOpen);
        return;
      }

      if (e.key === "/" && !isInput && !isOpen) {
        e.preventDefault();
        setIsOpen(true);
        return;
      }

      if (e.key === "Escape" && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);

  const handleNavigate = (href: string, title?: string) => {
    if (search.trim()) {
      writeRecentSearch(search.trim());
    } else if (title) {
      writeRecentSearch(title);
    }
    setIsOpen(false);
    setSearch("");

    const target = resolveNavHref(href);
    if (target.startsWith("http://") || target.startsWith("https://")) {
      window.location.href = target;
    } else {
      navigate({ to: target as never });
    }
  };

  const handleClearHistory = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const filteredQuickTargets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return QUICK_TARGETS.filter((target) => {
      if (selectedFilter !== "all" && target.category !== selectedFilter) {
        if (selectedFilter === "game" && target.iconType !== "game") return false;
      }
      if (!q) return true;
      const inTitle = target.title.toLowerCase().includes(q);
      const inDesc = target.description.toLowerCase().includes(q);
      const inKeywords = target.keywords.some((k) => k.toLowerCase().includes(q));
      return inTitle || inDesc || inKeywords;
    });
  }, [search, selectedFilter]);

  const dynamicSearchResults: SearchHit[] = useMemo(() => {
    const q = search.trim();
    if (!q) return [];
    const hits = searchItems(q, { limit: 12 });
    if (selectedFilter === "all") return hits;

    return hits.filter((h) => {
      if (selectedFilter === "profile") {
        return h.category === "page" && (h.id === "profile" || h.id === "social" || h.id === "hobbies");
      }
      if (selectedFilter === "project") {
        return h.category === "project" || h.id.startsWith("wt-") || h.id.startsWith("bot-");
      }
      if (selectedFilter === "help") {
        return h.category === "help" || h.category === "faq";
      }
      if (selectedFilter === "game") {
        return h.category === "game";
      }
      return true;
    });
  }, [search, selectedFilter]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent
        className="max-w-2xl overflow-hidden p-0 border-2 border-border/80 bg-background shadow-2xl rounded-2xl"
        aria-describedby="command-palette-desc"
      >
        <DialogTitle className="sr-only">Search</DialogTitle>
        <DialogDescription id="command-palette-desc" className="sr-only">
          Quick search across profile, projects, and help.
        </DialogDescription>

        <Command
          className="flex h-full w-full flex-col overflow-hidden bg-transparent"
          shouldFilter={false}
        >
          {/* Search Input Bar */}
          <div className="flex items-center border-b-2 border-border/70 px-4 py-3 bg-card">
            <Search className="mr-3 size-5 shrink-0 text-primary" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder={t.common.searchPlaceholder}
              className="flex h-8 w-full rounded-md bg-transparent text-sm font-semibold outline-hidden placeholder:text-muted-foreground/70 text-foreground"
              autoFocus
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                aria-label={t.common.clear}
              >
                <X className="size-4" />
              </button>
            ) : null}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 border-b border-border/60 bg-secondary/30 px-4 py-2 overflow-x-auto no-scrollbar">
            {[
              { id: "all", label: t.common.all },
              { id: "profile", label: t.nav.profile },
              { id: "project", label: t.nav.projects },
              { id: "help", label: t.nav.help },
              { id: "game", label: t.nav.games },
            ].map((tab) => {
              const active = selectedFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedFilter(tab.id as FilterCategory)}
                  className={`rounded-full px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? "bg-primary text-white shadow-2xs"
                      : "bg-card text-muted-foreground hover:bg-secondary hover:text-foreground border border-border/60"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Results List */}
          <Command.List className="max-h-96 overflow-y-auto p-2 scroll-py-2">
            <Command.Empty className="py-12 text-center text-xs font-medium text-muted-foreground">
              <p>{t.common.noResults}</p>
            </Command.Empty>

            {/* Recent Searches */}
            {!search && recentSearches.length > 0 ? (
              <Command.Group
                heading={
                  <div className="flex items-center justify-between px-2 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <History className="size-3.5" />
                      {t.common.recentSearches}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="size-3" />
                      {t.common.clear}
                    </button>
                  </div>
                }
              >
                <div className="flex flex-wrap gap-1.5 px-2 py-1">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setSearch(term)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 py-1 text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-secondary transition-all"
                    >
                      <span>{term}</span>
                      <ArrowRight className="size-3 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </Command.Group>
            ) : null}

            {/* Quick Navigation Targets */}
            {filteredQuickTargets.length > 0 ? (
              <Command.Group
                heading={
                  <div className="px-2 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {t.common.quickTargets}
                  </div>
                }
              >
                {filteredQuickTargets.map((target) => (
                  <Command.Item
                    key={target.id}
                    value={target.id}
                    onSelect={() => handleNavigate(target.href, target.title)}
                    className="group flex min-h-12 cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition-all aria-selected:bg-secondary data-[selected=true]:bg-secondary hover:bg-secondary"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card shadow-2xs group-aria-selected:border-primary/50">
                        <TargetIcon type={target.iconType} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold text-foreground group-aria-selected:text-primary">
                            {target.title}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.2 text-[9px] font-bold uppercase tracking-wider ${getBadgeStyle(
                              target.badge,
                            )}`}
                          >
                            {target.badge}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground mt-0.5">
                          {target.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}

            {/* Dynamic Search Hits */}
            {dynamicSearchResults.length > 0 ? (
              <Command.Group
                heading={
                  <div className="px-2 pb-1.5 pt-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    {t.common.otherResults} ({dynamicSearchResults.length})
                  </div>
                }
              >
                {dynamicSearchResults.map((hit) => (
                  <Command.Item
                    key={hit.id}
                    value={`hit-${hit.id}`}
                    onSelect={() => handleNavigate(hit.href, hit.title)}
                    className="group flex min-h-12 cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition-all aria-selected:bg-secondary data-[selected=true]:bg-secondary hover:bg-secondary"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card shadow-2xs group-aria-selected:border-primary/50">
                        <TargetIcon type={hit.category} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold text-foreground group-aria-selected:text-primary">
                            {hit.title}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.2 text-[9px] font-bold uppercase tracking-wider ${getBadgeStyle(
                              hit.category,
                            )}`}
                          >
                            {hit.category}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground mt-0.5">
                          {hit.description}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:text-primary" />
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}
          </Command.List>

          {/* Footer Navigation Bar */}
          <div className="flex items-center justify-between border-t-2 border-border/70 bg-card px-4 py-2.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ↑
                </kbd>
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ↓
                </kbd>
                <span>{t.common.select}</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ↵
                </kbd>
                <span>{t.common.open}</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ESC
                </kbd>
                <span>{t.common.close}</span>
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
              <span>{t.common.shortcut}:</span>
              <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                Ctrl+K
              </kbd>
              <span>/</span>
              <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                /
              </kbd>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
