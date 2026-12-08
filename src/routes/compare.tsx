import { useState, useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { SiteShell } from "@/components/layout/site-shell";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ComparePanel } from "@/components/common/compare-panel";
import { Tabs } from "@/components/common/tabs";
import { ExportModal } from "@/components/common/export-modal";
import { pageHead } from "@/lib/seo";
import {
  getComparison,
  listGameComparisonOptions,
  listCharacterComparisonOptions,
  listWeaponComparisonOptions,
  type ComparisonType,
} from "@/lib/comparison";
import { ArrowLeftRight, Gamepad2, User, Sword, Download } from "lucide-react";
import { resolveLocalized, useI18n } from "@/lib/i18n";

const searchSchema = z.object({
  type: z.enum(["game", "character", "weapon"]).optional().default("game"),
  a: z.string().optional(),
  b: z.string().optional(),
});

export const Route = createFileRoute("/compare")({
  validateSearch: searchSchema,
  head: () =>
    pageHead({
      title: "Entity Comparison — Games, Characters & Weapons",
      description: "Compare games, characters, and weapons side by side.",
      path: "/compare",
    }),
  component: ComparePage,
});

function ComparePage() {
  const { lang, t } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [exportOpen, setExportOpen] = useState(false);

  const activeType: ComparisonType = (search.type as ComparisonType) || "game";

  // Provide sensible default pairs for each entity type
  const defaultPairs: Record<ComparisonType, { a: string; b: string }> = {
    game: { a: "elden-ring", b: "hades" },
    character: { a: "tarnished", b: "zagreus" },
    weapon: { a: "moonveil", b: "rivers-of-blood" },
  };

  const entityA = search.a || defaultPairs[activeType].a;
  const entityB = search.b || defaultPairs[activeType].b;

  // Options list for the active entity type
  const options = useMemo(() => {
    switch (activeType) {
      case "game":
        return listGameComparisonOptions();
      case "character":
        return listCharacterComparisonOptions();
      case "weapon":
        return listWeaponComparisonOptions();
      default:
        return [];
    }
  }, [activeType]);

  // Compute dynamic comparison result
  const comparisonResult = useMemo(() => {
    return getComparison(activeType, entityA, entityB);
  }, [activeType, entityA, entityB]);

  // Update URL state
  const handleTypeChange = (newType: string) => {
    const t = newType as ComparisonType;
    const pair = defaultPairs[t];
    void navigate({
      search: {
        type: t,
        a: pair.a,
        b: pair.b,
      } as never,
    });
  };

  const handleEntityAChange = (newA: string) => {
    void navigate({
      search: {
        type: activeType,
        a: newA,
        b: entityB,
      } as never,
    });
  };

  const handleEntityBChange = (newB: string) => {
    void navigate({
      search: {
        type: activeType,
        a: entityA,
        b: newB,
      } as never,
    });
  };

  const handleSwap = () => {
    void navigate({
      search: {
        type: activeType,
        a: entityB,
        b: entityA,
      } as never,
    });
  };

  const tabItems = [
    { id: "game", label: resolveLocalized(lang, "Game vs Game", "Game vs Game", "Game vs Game", "ゲーム比較"), icon: Gamepad2 },
    { id: "character", label: resolveLocalized(lang, "Character vs Character", "Karakter vs Karakter", "Karakter vs Karakter", "キャラクター比較"), icon: User },
    { id: "weapon", label: resolveLocalized(lang, "Weapon vs Weapon", "Senjata vs Senjata", "Gaman vs Gaman", "武器比較"), icon: Sword },
  ];

  return (
    <SiteShell>
      <article className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[
              { label: t.nav.home, to: "/" },
              { label: resolveLocalized(lang, "Compare", "Perbandingan", "Bandhingna", "比較") },
            ]}
          />
          {comparisonResult && (
            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary active:scale-95 transition-all"
            >
              <Download className="h-3.5 w-3.5 text-primary" />
              {resolveLocalized(lang, "Export Comparison", "Ekspor Hasil Perbandingan", "Ekspor Bandhingan", "比較結果をエクスポート")}
            </button>
          )}
        </div>

        <PageHeader
          eyebrow={resolveLocalized(lang, "Comparison", "Komparasi", "Bandhingan", "比較")}
          title={resolveLocalized(lang, "Compare Entities Side by Side", "Bandingkan Entitas Berdampingan", "Bandhingna Entitas Sisi-Sisian", "エンティティを並べて比較")}
          description={resolveLocalized(
            lang,
            "Multi-category comparison for games, characters, and weapons with structured metrics.",
            "Perbandingan multi-kategori: Game vs Game, Karakter vs Karakter, dan Senjata vs Senjata dengan parameter terperinci.",
            "Bandhingan multi-kategori kanggo game, karakter, lan gaman kanthi paramèter rinci.",
            "ゲーム・キャラクター・武器の各種指標を並べて比較できます。",
          )}
        />

        {/* 1. Category Switcher Tabs */}
        <div className="flex justify-center sm:justify-start">
          <Tabs
            tabs={tabItems}
            activeTab={activeType}
            onChange={handleTypeChange}
            size="lg"
          />
        </div>

        {/* 2. Entity Selector Bar */}
        <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            {resolveLocalized(lang, "Select 2 Entities to Compare", "Pilih 2 Entitas untuk Dibandingkan", "Pilih 2 Entitas kanggo Dibandhingke", "比較する2つのエンティティを選択")}
          </h2>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Selector A */}
            <div className="w-full sm:flex-1">
              <label htmlFor="compare-entity-a" className="block text-xs font-medium text-foreground mb-1">
                {resolveLocalized(lang, "First Entity (A)", "Entitas Pertama (A)", "Entitas Kapisan (A)", "1つ目 (A)")}
              </label>
              <select
                id="compare-entity-a"
                value={entityA}
                onChange={(e) => handleEntityAChange(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap compared entities"
              title="Swap A and B"
              className="mt-5 sm:mt-5 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-border bg-secondary text-foreground hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            {/* Selector B */}
            <div className="w-full sm:flex-1">
              <label htmlFor="compare-entity-b" className="block text-xs font-medium text-foreground mb-1">
                {resolveLocalized(lang, "Second Entity (B)", "Entitas Kedua (B)", "Entitas Kapindho (B)", "2つ目 (B)")}
              </label>
              <select
                id="compare-entity-b"
                value={entityB}
                onChange={(e) => handleEntityBChange(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 3. Comparison Results Table Panel */}
        {comparisonResult ? (
          <ComparePanel
            entityType={comparisonResult.type}
            entityA={comparisonResult.entityA}
            entityB={comparisonResult.entityB}
            attributes={comparisonResult.attributes}
          />
        ) : (
          <div className="rounded-xl border border-border bg-card p-12 text-center text-muted-foreground">
            {resolveLocalized(
              lang,
              "Choose two valid entities to see the side-by-side comparison table.",
              "Pilih dua entitas yang valid untuk melihat tabel perbandingan berdampingan.",
              "Pilih rong entitas sing bener kanggo ndeleng tabel bandhingan.",
              "比較表を表示するには有効な2つのエンティティを選択してください。",
            )}
          </div>
        )}

        {/* Client-Side Export Modal */}
        {comparisonResult && (
          <ExportModal
            open={exportOpen}
            onClose={() => setExportOpen(false)}
            payload={{
              kind: "comparison",
              entityType: comparisonResult.type,
              titleA: comparisonResult.entityA.title,
              titleB: comparisonResult.entityB.title,
              subtitleA: comparisonResult.entityA.subtitle,
              subtitleB: comparisonResult.entityB.subtitle,
              attributes: comparisonResult.attributes.map((a) => ({
                label: a.label,
                valueA: typeof a.valueA === "string" || typeof a.valueA === "number" ? a.valueA : String(a.valueA),
                valueB: typeof a.valueB === "string" || typeof a.valueB === "number" ? a.valueB : String(a.valueB),
                winner: a.winner,
              })),
              summary: `${comparisonResult.entityA.title} vs ${comparisonResult.entityB.title}`,
            }}
          />
        )}
      </article>
    </SiteShell>
  );
}
