import { useState, useMemo } from "react";
import { gameModuleRegistry, type FilterDefinition, type GameModule } from "@/lib/walkthruism/modules/game-module";
import { Filter, SlidersHorizontal, Check, X, RotateCcw } from "lucide-react";

export interface GlobalFilterValues {
  platform?: string;
  genre?: string;
  publisher?: string;
  developer?: string;
  engine?: string;
  ratingMin?: number;
  releaseDateFrom?: string;
  releaseDateTo?: string;
  status?: string;
  tag?: string;
}

export interface GameSpecificFilterValues {
  [filterId: string]: string | undefined;
}

interface GameFiltersProps {
  activeGameId?: string;
  globalFilters: GlobalFilterValues;
  gameSpecificFilters: GameSpecificFilterValues;
  onGlobalChange: (filters: GlobalFilterValues) => void;
  onGameSpecificChange: (filters: GameSpecificFilterValues) => void;
  onReset: () => void;
  // Available global option collections
  availablePlatforms?: string[];
  availableGenres?: string[];
  availableDevelopers?: string[];
  availablePublishers?: string[];
  availableEngines?: string[];
}

/**
 * Universal + Game-Specific Filter Component
 * - Global filters: platform, genre, publisher, developer, engine, rating, release date, status, tags
 * - Game-specific filters: element, weapon, rarity, class, role, banner, boss mechanic, etc.
 * - Game-specific filters are ONLY displayed when the active game module supports them.
 */
export function GameFilters({
  activeGameId,
  globalFilters,
  gameSpecificFilters,
  onGlobalChange,
  onGameSpecificChange,
  onReset,
  availablePlatforms = ["PC", "PlayStation 5", "Xbox Series X/S", "Nintendo Switch", "iOS", "Android"],
  availableGenres = ["Action RPG", "Roguelike", "Platformer", "JRPG", "Metroidvania", "Turn-Based RPG"],
  availableDevelopers = ["FromSoftware", "Supergiant Games", "miHoYo / HoYoverse", "Maddy Makes Games", "Team Cherry"],
  availablePublishers = ["Bandai Namco", "Supergiant Games", "HoYoverse", "Nintendo", "Capcom"],
  availableEngines = ["Proprietary Engine", "Custom C++ Engine", "Unity", "Unreal Engine 5"],
}: GameFiltersProps) {
  // Resolve game module for active game
  const activeModule: GameModule | undefined = useMemo(() => {
    if (!activeGameId) return undefined;
    return gameModuleRegistry.get(activeGameId);
  }, [activeGameId]);

  // Determine game-specific filters supported by this game's capabilities
  const supportedGameFilters: FilterDefinition[] = useMemo(() => {
    if (!activeModule || !activeModule.filters) return [];
    return activeModule.filters.filter((f) => {
      if (!f.capabilityRequired) return true;
      return Boolean(activeModule.capabilities[f.capabilityRequired]);
    });
  }, [activeModule]);

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-border/60">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold tracking-tight text-foreground">Universal & Game-Specific Filters</h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset All
        </button>
      </div>

      {/* 1. UNIVERSAL GLOBAL FILTERS */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Filter Global
        </h4>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {/* Platform */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Platform</label>
            <select
              value={globalFilters.platform || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, platform: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Platform</option>
              {availablePlatforms.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Genre */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Genre</label>
            <select
              value={globalFilters.genre || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, genre: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Genre</option>
              {availableGenres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          {/* Developer */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Developer</label>
            <select
              value={globalFilters.developer || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, developer: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Developer</option>
              {availableDevelopers.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Publisher */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Publisher</label>
            <select
              value={globalFilters.publisher || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, publisher: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Publisher</option>
              {availablePublishers.map((pub) => (
                <option key={pub} value={pub}>{pub}</option>
              ))}
            </select>
          </div>

          {/* Engine */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Game Engine</label>
            <select
              value={globalFilters.engine || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, engine: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Engine</option>
              {availableEngines.map((eng) => (
                <option key={eng} value={eng}>{eng}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Status Rilis</label>
            <select
              value={globalFilters.status || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, status: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Status</option>
              <option value="released">Released / Tersedia</option>
              <option value="early-access">Early Access</option>
              <option value="upcoming">Akan Datang</option>
            </select>
          </div>

          {/* Rating Min */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Rating Minimum</label>
            <select
              value={globalFilters.ratingMin != null ? String(globalFilters.ratingMin) : ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, ratingMin: e.target.value ? Number(e.target.value) : undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Semua Skor</option>
              <option value="90">90+ (Masterpiece)</option>
              <option value="80">80+ (Sangat Bagus)</option>
              <option value="70">70+ (Bagus)</option>
            </select>
          </div>

          {/* Release Date Range */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Tahun Rilis Dari</label>
            <input
              type="number"
              placeholder="Contoh: 2020"
              value={globalFilters.releaseDateFrom || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, releaseDateFrom: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="text-xs font-medium text-foreground mb-1 block">Tag Tematik</label>
            <input
              type="text"
              placeholder="Contoh: soulslike, dark fantasy"
              value={globalFilters.tag || ""}
              onChange={(e) => onGlobalChange({ ...globalFilters, tag: e.target.value || undefined })}
              className="h-9 w-full rounded-lg border border-border/60 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* 2. GAME-SPECIFIC FILTERS (Hanya Ditampilkan Ketika Game Mendukungnya) */}
      {supportedGameFilters.length > 0 && (
        <div className="pt-4 border-t border-border/40">
          <div className="flex items-center gap-2 mb-3">
            <span className="h-2 w-2 rounded-full bg-primary" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-primary">
              Filter Khusus {activeModule?.title} ({supportedGameFilters.length} Kriteria Didukung)
            </h4>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {supportedGameFilters.map((def) => (
              <div key={def.id}>
                <label className="text-xs font-medium text-foreground mb-1 block">
                  {def.label}
                </label>
                {def.kind === "select" && def.options ? (
                  <select
                    value={gameSpecificFilters[def.id] || ""}
                    onChange={(e) =>
                      onGameSpecificChange({
                        ...gameSpecificFilters,
                        [def.id]: e.target.value || undefined,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-primary/40 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Semua {def.label}</option>
                    {def.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={gameSpecificFilters[def.id] || ""}
                    onChange={(e) =>
                      onGameSpecificChange({
                        ...gameSpecificFilters,
                        [def.id]: e.target.value || undefined,
                      })
                    }
                    placeholder={`Filter ${def.label}...`}
                    className="h-9 w-full rounded-lg border border-primary/40 bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
