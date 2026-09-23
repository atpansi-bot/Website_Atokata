import { Command } from "cmdk";
import { useNavigate } from "@tanstack/react-router";
import {
  Activity,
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
  Sparkles,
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
  type SearchCategory,
  type SearchHit,
} from "@/lib/search";
import { useUiStore } from "@/lib/ui-store";

export type FilterCategory = "all" | "profile" | "project" | "help" | "game";

interface QuickTarget {
  id: string;
  title: string;
  description: string;
  href: string;
  category: "profile" | "project" | "help";
  iconType: "profile" | "project" | "walkthruism" | "botforge" | "help" | "faq" | "troubleshooting" | "status" | "contact" | "game";
  badge: string;
  keywords: string[];
}

/** Pre-curated instant quick-navigation targets for Profile, Projects, and Help pages. */
const QUICK_TARGETS: QuickTarget[] = [
  // --- PROFIL ---
  {
    id: "nav-profile-main",
    title: "Profil Atokata",
    description: "Identitas resmi, filosofi kerja, status kehadiran & metrik.",
    href: "/profile",
    category: "profile",
    iconType: "profile",
    badge: "Profil",
    keywords: ["profil", "profile", "tentang", "about", "atokata", "karakter", "identitas"],
  },
  {
    id: "nav-profile-statement",
    title: "Pernyataan & Prinsip Rekayasa",
    description: "Filosofi kerja, integritas kode, dan prioritas sistem.",
    href: "/profile",
    category: "profile",
    iconType: "profile",
    badge: "Profil",
    keywords: ["pernyataan", "statement", "filosofi", "prinsip", "rekayasa", "standar"],
  },
  {
    id: "nav-social",
    title: "Jejaring Sosial Terverifikasi",
    description: "Tautan profil publik: GitHub, Discord, Twitch, X, dan lainnya.",
    href: "/social",
    category: "profile",
    iconType: "profile",
    badge: "Profil",
    keywords: ["sosial", "social", "github", "discord", "twitch", "x", "twitter", "reddit"],
  },
  {
    id: "nav-hobbies",
    title: "Minat & Hobi Pilihan",
    description: "Olahraga, touring, literatur, sinema, dan referensi.",
    href: "/hobbies",
    category: "profile",
    iconType: "profile",
    badge: "Profil",
    keywords: ["minat", "hobi", "hobby", "touring", "olahraga", "bacaan"],
  },

  // --- PROYEK ---
  {
    id: "nav-projects-index",
    title: "Direktori Proyek",
    description: "Katalog sistem publik terawat: Walkthruism dan Botforge.",
    href: "/projects",
    category: "project",
    iconType: "project",
    badge: "Proyek",
    keywords: ["proyek", "project", "direktori", "katalog", "ekosistem", "repositori"],
  },
  {
    id: "nav-project-walkthruism",
    title: "Walkthruism Portal",
    description: "Global Video Game Database, Guide & Interactive Archive.",
    href: "/walkthruism",
    category: "project",
    iconType: "walkthruism",
    badge: "Walkthruism",
    keywords: ["walkthruism", "game", "database", "arsip", "ensiklopedia", "pustaka"],
  },
  {
    id: "nav-walkthruism-games",
    title: "Walkthruism: Katalog Game Global",
    description: "Eksplorasi ribuan judul video game lintas genre & platform.",
    href: "/walkthruism/games",
    category: "project",
    iconType: "game",
    badge: "Walkthruism",
    keywords: ["games", "katalog", "judul", "rpg", "action", "steam", "playstation"],
  },
  {
    id: "nav-walkthruism-guides",
    title: "Walkthruism: Panduan & Walkthrough",
    description: "Panduan strategi, mekanik bermain, dan analisis tahapan game.",
    href: "/walkthruism/guides",
    category: "project",
    iconType: "walkthruism",
    badge: "Walkthruism",
    keywords: ["panduan", "guides", "walkthrough", "tips", "strategi", "tutorial"],
  },
  {
    id: "nav-walkthruism-calculator",
    title: "Walkthruism: Kalkulator Game",
    description: "Kalkulator interaktif stamina, probabilitas, dan optimasi sumber daya.",
    href: "/walkthruism/calculator",
    category: "project",
    iconType: "walkthruism",
    badge: "Walkthruism",
    keywords: ["kalkulator", "calculator", "stamina", "probabilitas", "efisiensi", "alat"],
  },
  {
    id: "nav-project-botforge",
    title: "Botforge Portal",
    description: "Bengkel rekayasa dan pemeliharaan bot otomasi terverifikasi.",
    href: "/botforge",
    category: "project",
    iconType: "botforge",
    badge: "Botforge",
    keywords: ["botforge", "bot", "otomasi", "discord bot", "bengkel", "perkakas"],
  },

  // --- BANTUAN ---
  {
    id: "nav-help-hub",
    title: "Pusat Bantuan (Help Center)",
    description: "Dokumentasi, pusat dukungan, dan panduan lengkap Atokata.",
    href: "/help",
    category: "help",
    iconType: "help",
    badge: "Bantuan",
    keywords: ["bantuan", "help", "dukungan", "support", "dokumentasi", "pusat bantuan"],
  },
  {
    id: "nav-help-faq",
    title: "Pertanyaan Umum (FAQ)",
    description: "Jawaban atas pertanyaan teknis dan operasional yang sering diajukan.",
    href: "/help/faq",
    category: "help",
    iconType: "faq",
    badge: "Bantuan",
    keywords: ["faq", "pertanyaan", "tanya jawab", "bantuan", "info"],
  },
  {
    id: "nav-help-troubleshooting",
    title: "Pemecahan Masalah (Troubleshooting)",
    description: "Langkah terstruktur mengatasi kendala akses atau data ekosistem.",
    href: "/help/troubleshooting",
    category: "help",
    iconType: "troubleshooting",
    badge: "Bantuan",
    keywords: ["troubleshooting", "masalah", "error", "gangguan", "solusi", "kendala"],
  },
  {
    id: "nav-help-status",
    title: "Status Sistem & Layanan",
    description: "Kesehatan operasional real-time dari seluruh portal dan database.",
    href: "/help/status",
    category: "help",
    iconType: "status",
    badge: "Bantuan",
    keywords: ["status", "kesehatan", "uptime", "server", "konektivitas", "operasional"],
  },
  {
    id: "nav-help-projects",
    title: "Bantuan Khusus Proyek",
    description: "Dukungan teknis dan dokumentasi terkait Walkthruism & Botforge.",
    href: "/help/projects",
    category: "help",
    iconType: "help",
    badge: "Bantuan",
    keywords: ["bantuan proyek", "proyek help", "dukungan produk"],
  },
  {
    id: "nav-help-contact",
    title: "Hubungi Dukungan Langsung",
    description: "Kirim pesan dan pertanyaan ke kanal terkonfigurasi Atokata.",
    href: "/help/contact",
    category: "help",
    iconType: "contact",
    badge: "Bantuan",
    keywords: ["kontak", "contact", "hubungi", "pesan", "tiket", "dukungan"],
  },
];

function TargetIcon({ type }: { type: QuickTarget["iconType"] | SearchHit["category"] }) {
  switch (type) {
    case "profile":
    case "page":
      return <User className="size-4 text-orange-600" />;
    case "project":
      return <FolderGit2 className="size-4 text-sky-600" />;
    case "walkthruism":
      return <BookOpen className="size-4 text-sky-600" />;
    case "botforge":
      return <Box className="size-4 text-purple-600" />;
    case "help":
      return <LifeBuoy className="size-4 text-emerald-600" />;
    case "faq":
      return <HelpCircle className="size-4 text-emerald-600" />;
    case "troubleshooting":
      return <Wrench className="size-4 text-amber-600" />;
    case "status":
      return <Activity className="size-4 text-blue-600" />;
    case "contact":
      return <Mail className="size-4 text-emerald-600" />;
    case "game":
      return <Gamepad2 className="size-4 text-indigo-600" />;
    case "hobby":
      return <Heart className="size-4 text-rose-500" />;
    case "social":
      return <Share2 className="size-4 text-pink-600" />;
    default:
      return <Sparkles className="size-4 text-orange-600" />;
  }
}

function getBadgeStyle(category: string) {
  switch (category) {
    case "profile":
    case "page":
    case "Profil":
      return "bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300 border-orange-300 dark:border-orange-800/50";
    case "project":
    case "Proyek":
    case "Walkthruism":
      return "bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-800/50";
    case "Botforge":
      return "bg-purple-100 dark:bg-purple-950/50 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800/50";
    case "help":
    case "faq":
    case "Bantuan":
      return "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/50";
    case "game":
    case "Game":
      return "bg-indigo-100 dark:bg-indigo-950/50 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800/50";
    case "hobby":
    case "Minat":
      return "bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800/50";
    case "social":
    case "Sosial":
      return "bg-pink-100 dark:bg-pink-950/50 text-pink-800 dark:text-pink-300 border-pink-300 dark:border-pink-800/50";
    default:
      return "bg-secondary text-foreground border-border";
  }
}

export function CommandPalette() {
  const open = useUiStore((s) => s.searchOpen);
  const setOpen = useUiStore((s) => s.setSearchOpen);
  const navigate = useNavigate();

  const [query, setQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<FilterCategory>("all");
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      setRecent(readRecentSearches());
    }
  }, [open]);

  // Global keyboard shortcut listeners (Ctrl+K, ⌘K, /, Esc)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !isInput) {
        event.preventDefault();
        setOpen(true);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!open);
      }
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  // Filter Quick Targets based on search query or selected tab
  const filteredQuickTargets = useMemo(() => {
    let targets = QUICK_TARGETS;

    if (selectedFilter === "profile") {
      targets = targets.filter((t) => t.category === "profile");
    } else if (selectedFilter === "project") {
      targets = targets.filter((t) => t.category === "project");
    } else if (selectedFilter === "help") {
      targets = targets.filter((t) => t.category === "help");
    }

    if (!query.trim()) return targets;

    const lowerQ = query.toLowerCase().trim();
    return targets.filter((t) => {
      const matchesTitle = t.title.toLowerCase().includes(lowerQ);
      const matchesDesc = t.description.toLowerCase().includes(lowerQ);
      const matchesKeywords = t.keywords.some((k) => k.toLowerCase().includes(lowerQ));
      return matchesTitle || matchesDesc || matchesKeywords;
    });
  }, [query, selectedFilter]);

  // Comprehensive index search hits
  const searchResults = useMemo(() => {
    if (!query.trim()) return [];

    let searchCat: SearchCategory | "all" = "all";
    if (selectedFilter === "project") searchCat = "project";
    else if (selectedFilter === "help") searchCat = "help";
    else if (selectedFilter === "game") searchCat = "game";

    const hits = searchItems(query, { category: searchCat, limit: 14 });

    // Exclude hits already represented in filteredQuickTargets to avoid duplicates
    const quickHrefs = new Set(filteredQuickTargets.map((q) => q.href));
    return hits.filter((h) => !quickHrefs.has(h.href));
  }, [query, selectedFilter, filteredQuickTargets]);

  const handleNavigate = (href: string, title?: string) => {
    if (query.trim()) {
      setRecent(writeRecentSearch(query.trim()));
    } else if (title) {
      setRecent(writeRecentSearch(title));
    }

    setOpen(false);
    setQuery("");

    const resolved = resolveNavHref(href, window.location.hostname);
    if (resolved.startsWith("http://") || resolved.startsWith("https://")) {
      window.location.assign(resolved);
      return;
    }
    void navigate({ to: resolved });
  };

  const handleClearHistory = () => {
    clearRecentSearches();
    setRecent([]);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="top-[10%] max-w-2xl overflow-hidden p-0 rounded-3xl border-3 border-[#1e2025] bg-card text-card-foreground shadow-[6px_8px_0px_#1e2025]">
        <DialogTitle className="sr-only">Navigasi & Pencarian Atokata</DialogTitle>
        <DialogDescription className="sr-only">
          Cari dan navigasi cepat ke profil, proyek, walkthruism, botforge, dan pusat bantuan.
        </DialogDescription>

        <Command
          label="Pencarian perintah Atokata"
          shouldFilter={false}
          className="flex flex-col bg-transparent"
        >
          {/* Top Search Input Bar */}
          <div className="relative flex items-center border-b-2 border-border/80 bg-background/50 px-4">
            <Search className="size-5 shrink-0 text-primary" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Ketik tujuan: Profil, Walkthruism, Botforge, FAQ, Bantuan..."
              className="h-14 w-full bg-transparent px-3 text-sm font-semibold text-foreground placeholder:text-muted-foreground outline-none"
              autoFocus
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                aria-label="Bersihkan pencarian"
              >
                <X className="size-4" />
              </button>
            ) : null}
            <kbd className="hidden sm:inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[10px] font-bold text-muted-foreground shadow-2xs">
              ESC
            </kbd>
          </div>

          {/* Quick Filter Pills for Instant Category Scoping */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-border/60 bg-muted/30 px-4 py-2 text-xs">
            <span className="font-bold text-muted-foreground mr-1 text-[11px] uppercase tracking-wider">
              Filter:
            </span>
            {(
              [
                { id: "all", label: "Semua" },
                { id: "profile", label: "Profil" },
                { id: "project", label: "Proyek" },
                { id: "help", label: "Bantuan" },
                { id: "game", label: "Game" },
              ] as const
            ).map((filter) => {
              const active = selectedFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setSelectedFilter(filter.id)}
                  className={`rounded-full px-3 py-1 font-bold text-xs transition-all ${
                    active
                      ? "bg-primary text-white shadow-2xs scale-102"
                      : "bg-card text-muted-foreground border border-border hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>

          {/* Command Palette List */}
          <Command.List className="max-h-[min(26rem,65dvh)] overflow-y-auto overscroll-contain p-2.5">
            {/* Empty State */}
            <Command.Empty className="py-10 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-orange-100 text-primary">
                <Search className="size-6" />
              </div>
              <p className="mt-3 text-sm font-bold text-foreground">
                Tidak ada hasil untuk “{query}”
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Coba cari istilah lain seperti <span className="font-bold text-foreground">Profil</span>,{" "}
                <span className="font-bold text-foreground">Walkthruism</span>,{" "}
                <span className="font-bold text-foreground">Botforge</span>, atau{" "}
                <span className="font-bold text-foreground">FAQ</span>.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuery("Profil")}
                  className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-foreground hover:bg-secondary"
                >
                  Profil ↗
                </button>
                <button
                  type="button"
                  onClick={() => setQuery("Walkthruism")}
                  className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-foreground hover:bg-secondary"
                >
                  Walkthruism ↗
                </button>
                <button
                  type="button"
                  onClick={() => setQuery("Bantuan")}
                  className="rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-foreground hover:bg-secondary"
                >
                  Bantuan ↗
                </button>
              </div>
            </Command.Empty>

            {/* Recent Searches (shown when query is empty) */}
            {!query && recent.length > 0 ? (
              <Command.Group
                heading={
                  <div className="flex items-center justify-between px-2 pb-1.5 pt-1 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <History className="size-3.5 text-muted-foreground" />
                      Pencarian Terakhir
                    </span>
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="flex items-center gap-1 text-[10px] font-bold text-muted-foreground hover:text-destructive"
                      title="Hapus riwayat"
                    >
                      <Trash2 className="size-3" />
                      Bersihkan
                    </button>
                  </div>
                }
                className="mb-2"
              >
                <div className="flex flex-wrap gap-1.5 px-2 py-1">
                  {recent.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground hover:border-primary hover:text-primary transition-colors"
                    >
                      <span>{term}</span>
                      <CornerDownLeft className="size-3 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              </Command.Group>
            ) : null}

            {/* Quick Navigation Targets (Profile, Projects, Help) */}
            {filteredQuickTargets.length > 0 ? (
              <Command.Group
                heading={
                  <div className="px-2 pb-1.5 pt-2 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    ★ Navigasi Utama (Profil, Proyek & Bantuan)
                  </div>
                }
              >
                {filteredQuickTargets.map((target) => (
                  <Command.Item
                    key={target.id}
                    value={target.id}
                    onSelect={() => handleNavigate(target.href, target.title)}
                    className="group flex min-h-12 cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 transition-all aria-selected:bg-orange-50 dark:aria-selected:bg-orange-950/30 data-[selected=true]:bg-orange-50 dark:data-[selected=true]:bg-orange-950/30 hover:bg-orange-50/70 dark:hover:bg-orange-950/20"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card shadow-2xs group-aria-selected:border-primary/50">
                        <TargetIcon type={target.iconType} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-extrabold text-foreground group-aria-selected:text-primary">
                            {target.title}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.2 text-[9px] font-black uppercase tracking-wider ${getBadgeStyle(
                              target.badge,
                            )}`}
                          >
                            {target.badge}
                          </span>
                        </div>
                        <p className="truncate text-[11px] font-medium text-muted-foreground">
                          {target.description}
                        </p>
                      </div>
                    </div>
                    <div className="ml-3 shrink-0 flex items-center gap-1 text-muted-foreground group-aria-selected:text-primary">
                      <span className="text-[10px] font-bold hidden sm:inline">Buka</span>
                      <ArrowRight className="size-3.5 transition-transform group-aria-selected:translate-x-0.5" />
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}

            {/* Detailed Search Results */}
            {searchResults.length > 0 ? (
              <Command.Group
                heading={
                  <div className="px-2 pb-1.5 pt-3 text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                    ◎ Hasil Terkait Lainnya
                  </div>
                }
              >
                {searchResults.map((hit) => (
                  <Command.Item
                    key={hit.id}
                    value={hit.id}
                    onSelect={() => handleNavigate(hit.href, hit.title)}
                    className="group flex min-h-12 cursor-pointer items-center justify-between rounded-xl px-3 py-2 transition-all aria-selected:bg-secondary data-[selected=true]:bg-secondary hover:bg-secondary/70"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-card shadow-2xs">
                        <TargetIcon type={hit.category} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-bold text-foreground">
                            {hit.title}
                          </span>
                          <span
                            className={`rounded-full border px-1.5 py-0.2 text-[9px] font-bold ${getBadgeStyle(
                              hit.category,
                            )}`}
                          >
                            {hit.category}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {hit.description}
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="size-3.5 shrink-0 text-muted-foreground ml-2 opacity-50 group-aria-selected:opacity-100" />
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}
          </Command.List>

          {/* Bottom Footer Bar with Keyboard Shortcuts */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-border/70 bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-3 font-semibold text-[11px]">
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ↑
                </kbd>
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ↓
                </kbd>
                <span>Pilih</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ↵
                </kbd>
                <span>Buka</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] font-bold text-foreground shadow-2xs">
                  ESC
                </kbd>
                <span>Tutup</span>
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
              <span>Shortcut:</span>
              <kbd className="rounded bg-card border border-border px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                ⌘K
              </kbd>
              <span>atau</span>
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
