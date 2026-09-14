#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const MAX_CARD_BYTES = 600 * 1024;
export const OG_PENDING_MAX_AGE_MS = 15 * 60 * 1000;
export const OG_PENDING_REL_PATH = ".app-env/og-pending";

export function projectRoot() {
  return dirname(dirname(fileURLToPath(import.meta.url)));
}

export function isMainModule(moduleUrl) {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return fileURLToPath(moduleUrl) === entry;
  } catch {
    return false;
  }
}

export function ogPendingActive(workspaceRoot = projectRoot(), now = Date.now()) {
  const marker = join(workspaceRoot, OG_PENDING_REL_PATH);
  if (!existsSync(marker)) return false;
  try {
    const stat = statSync(marker);
    return now - stat.mtimeMs < OG_PENDING_MAX_AGE_MS;
  } catch {
    return false;
  }
}

export function siteDeclaresOgTypeGame(siteJson) {
  return siteJson?.type === "x:game";
}

export function parseBrandCheckArgs(argv) {
  let game = false;
  let placeholderOk = false;
  let root = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--game") {
      game = true;
    } else if (arg === "--placeholder-ok") {
      placeholderOk = true;
    } else if (arg === "--root") {
      if (i + 1 >= argv.length || argv[i + 1].startsWith("--")) {
        return { error: "--root needs a directory" };
      }
      root = argv[++i];
    } else {
      return { error: `unexpected argument: ${arg}` };
    }
  }
  return { game, placeholderOk, root };
}

export function computeBrandWarnings({
  hasCanvas = false,
  workspaceRoot = projectRoot(),
  now = Date.now(),
  skipPending = false,
} = {}) {
  if (!skipPending && ogPendingActive(workspaceRoot, now)) {
    return [];
  }

  const warnings = [];
  const siteJsonPath = join(workspaceRoot, "src/lib/og/site.json");
  let siteJson = null;
  let siteJsonParsed = false;
  if (existsSync(siteJsonPath)) {
    try {
      siteJson = JSON.parse(readFileSync(siteJsonPath, "utf8"));
      siteJsonParsed = true;
    } catch {
      siteJsonParsed = false;
    }
  }

  const jpgCardPath = join(workspaceRoot, "public/og.jpg");
  const pngCardPath = join(workspaceRoot, "public/og.png");
  const hasJpg = existsSync(jpgCardPath);
  const hasPng = existsSync(pngCardPath);
  const cardPath = hasJpg ? jpgCardPath : hasPng ? pngCardPath : null;

  if (cardPath) {
    if (!siteJsonParsed || siteJson?.card !== "custom") {
      warnings.push('BRAND WARNING: card file present without "card": "custom" in site.json');
    }
    try {
      const cardStat = statSync(cardPath);
      if (cardStat.size > MAX_CARD_BYTES) {
        warnings.push(`BRAND WARNING: ${hasJpg ? "og.jpg" : "og.png"} is over 600 KB (${Math.round(cardStat.size / 1024)} KB)`);
      }
    } catch {}
  } else {
    if (hasCanvas) {
      warnings.push("BRAND WARNING: og.jpg is missing and the game is not done without it");
    } else {
      warnings.push("BRAND NOTE: plain utility app using default placeholder card");
    }
  }

  if (hasCanvas) {
    if (!siteDeclaresOgTypeGame(siteJson)) {
      warnings.push('BRAND WARNING: canvas app needs "type": "x:game" in site.json for og:type');
    }
    if (cardPath) {
      const xBannerPath = join(workspaceRoot, "public/x-banner.jpg");
      if (!existsSync(xBannerPath)) {
        warnings.push("BRAND WARNING: x-banner.jpg is missing for game X feed card");
      } else {
        try {
          const bannerStat = statSync(xBannerPath);
          if (bannerStat.size > MAX_CARD_BYTES) {
            warnings.push(`BRAND WARNING: x-banner.jpg is over 600 KB (${Math.round(bannerStat.size / 1024)} KB)`);
          }
        } catch {}
      }
    }
  }

  return warnings;
}

function main() {
  const args = parseBrandCheckArgs(process.argv.slice(2));
  if (args.error) {
    console.error(JSON.stringify({ ok: false, error: args.error }, null, 2));
    process.exit(1);
  }
  const root = args.root || projectRoot();
  const pending = ogPendingActive(root);
  let warnings = computeBrandWarnings({ hasCanvas: args.game, workspaceRoot: root, skipPending: true });

  if (!args.game) {
    const hasJpg = existsSync(join(root, "public/og.jpg"));
    if (!hasJpg && !args.placeholderOk) {
      warnings = [
        "BRAND WARNING: og.jpg is missing and this pass exists to produce one",
        ...warnings.filter((w) => !w.startsWith("BRAND NOTE:")),
      ];
    }
  }

  const hasBrandWarnings = warnings.some((w) => w.startsWith("BRAND WARNING:"));
  const ok = !hasBrandWarnings;
  const result = {
    ok,
    pending,
    warnings: warnings.length,
    messages: warnings,
    workspaceRoot: root,
  };

  console.log(JSON.stringify(result, null, 2));
  process.exit(ok ? 0 : 1);
}

if (process.argv[1] && (process.argv[1].endsWith("brand-check.mjs") || process.argv[1].endsWith("brand-check"))) {
  main();
}
