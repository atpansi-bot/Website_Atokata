/**
 * CLIENT-SIDE EXPORT ENGINE
 *
 * Implements 100% client-side data export without server upload:
 * - Game summary
 * - Character summary
 * - Build profile
 * - Calculator result
 * - Comparison result
 *
 * Provides:
 * 1. High-resolution PNG image generation using offscreen HTML5 Canvas
 * 2. Formatted JSON document download
 * 3. Structured plain text copy for notes & sharing
 */

import { DATASET_VERSION } from "../attribution/versioning.ts";

export type ExportKind = "game" | "character" | "build" | "calculator" | "comparison";

export interface GameSummaryPayload {
  kind: "game";
  title: string;
  year?: string | number;
  developer: string;
  publisher: string;
  platforms: string[];
  genres: string[];
  rating?: number | string;
  summary: string;
  highlights?: string[];
  source?: string;
  copyrightHolder?: string;
}

export interface CharacterSummaryPayload {
  kind: "character";
  name: string;
  gameTitle: string;
  role: string;
  element?: string;
  weaponSummary?: string;
  summary?: string;
  signatureWeapon?: string;
  materials?: string[];
  recommendedBuilds?: string[];
  source?: string;
  copyrightHolder?: string;
}

export interface BuildPayload {
  kind: "build";
  title: string;
  characterName: string;
  gameTitle: string;
  role: string;
  primaryWeapon: string;
  scalingStats?: string[];
  passivesOrRelics?: string[];
  notes?: string;
  source?: string;
  copyrightHolder?: string;
}

export interface CalculatorResultPayload {
  kind: "calculator";
  title: string;
  inputs: Array<{ label: string; value: string | number }>;
  metrics: Array<{ label: string; value: string | number; unit?: string; status?: "good" | "neutral" | "bad" }>;
  factors?: Array<{ label: string; impact: string | number; description?: string }>;
  recommendation?: string;
}

export interface ComparisonResultPayload {
  kind: "comparison";
  entityType: "game" | "character" | "weapon";
  titleA: string;
  titleB: string;
  subtitleA?: string;
  subtitleB?: string;
  attributes: Array<{
    label: string;
    valueA: string | number;
    valueB: string | number;
    winner?: "a" | "b" | "tie" | "none";
  }>;
  summary?: string;
}

export type ExportPayload =
  | GameSummaryPayload
  | CharacterSummaryPayload
  | BuildPayload
  | CalculatorResultPayload
  | ComparisonResultPayload;

/**
 * Generates an offscreen Canvas and renders a high-DPI image card.
 * Returns a PNG data URL completely on the client side.
 */
export function generateCanvasImage(payload: ExportPayload): string {
  if (typeof document === "undefined") {
    return "";
  }

  const canvas = document.createElement("canvas");
  const width = 1200;
  const height = 750;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // 1. Background (Dark modern theme)
  ctx.fillStyle = "#0c1017";
  ctx.fillRect(0, 0, width, height);

  // Subtle grid/accent background lines
  ctx.strokeStyle = "#1b2432";
  ctx.lineWidth = 1;
  for (let x = 40; x < width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 40; y < height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 2. Main Card Surface
  ctx.fillStyle = "#151d2a";
  roundRect(ctx, 40, 40, width - 80, height - 80, 24);
  ctx.fill();
  ctx.strokeStyle = "#2b384e";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 3. Brand Header Bar
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 13px ui-monospace, SFMono-Regular, monospace";
  ctx.fillText("WALKTRUISM DATA EXPORT • ATOM", 70, 85);

  // Dataset Version Badge
  ctx.fillStyle = "#223147";
  roundRect(ctx, width - 290, 68, 220, 26, 8);
  ctx.fill();
  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px ui-monospace, monospace";
  ctx.fillText(`DATASET v${DATASET_VERSION}`, width - 275, 85);

  // Divider
  ctx.strokeStyle = "#223147";
  ctx.beginPath();
  ctx.moveTo(70, 105);
  ctx.lineTo(width - 70, 105);
  ctx.stroke();

  // 4. Content Rendering by Kind
  if (payload.kind === "game") {
    renderGameCanvas(ctx, payload);
  } else if (payload.kind === "character") {
    renderCharacterCanvas(ctx, payload);
  } else if (payload.kind === "build") {
    renderBuildCanvas(ctx, payload);
  } else if (payload.kind === "calculator") {
    renderCalculatorCanvas(ctx, payload);
  } else if (payload.kind === "comparison") {
    renderComparisonCanvas(ctx, payload);
  }

  // 5. Legal & Client Provenance Footer
  ctx.strokeStyle = "#223147";
  ctx.beginPath();
  ctx.moveTo(70, height - 90);
  ctx.lineTo(width - 70, height - 90);
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.font = "11px system-ui, -apple-system, sans-serif";
  const copyright = (payload as any).copyrightHolder || "Pemegang Lisensi Resmi Terkait";
  ctx.fillText(`Hak Cipta © ${copyright}. Data game disajikan untuk tujuan dokumentasi gameplay informatif.`, 70, height - 68);
  ctx.fillText("Dihasilkan secara instan di sisi peramban (client-side) tanpa pengunggahan server.", 70, height - 52);

  return canvas.toDataURL("image/png");
}

function renderGameCanvas(ctx: CanvasRenderingContext2D, payload: GameSummaryPayload) {
  // Eyebrow
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("RINGKASAN GAME", 70, 140);

  // Title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(payload.title, 70, 180);

  // Meta row
  ctx.fillStyle = "#94a3b8";
  ctx.font = "14px system-ui, sans-serif";
  const metaText = `Pengembang: ${payload.developer} | Penerbit: ${payload.publisher} | Rilis: ${payload.year ?? "—"}`;
  ctx.fillText(metaText, 70, 210);

  // Rating badge
  if (payload.rating) {
    ctx.fillStyle = "#f59e0b";
    roundRect(ctx, 70, 230, 130, 36, 10);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(`★ Skor: ${payload.rating}`, 85, 254);
  }

  // Platforms badge
  ctx.fillStyle = "#334155";
  roundRect(ctx, 220, 230, 420, 36, 10);
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "12px system-ui, sans-serif";
  ctx.fillText(`Platform: ${payload.platforms.slice(0, 4).join(", ")}`, 235, 253);

  // Synopsis Box
  ctx.fillStyle = "#0f172a";
  roundRect(ctx, 70, 290, 1060, 140, 14);
  ctx.fill();
  ctx.strokeStyle = "#223147";
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 13px ui-monospace, monospace";
  ctx.fillText("SINOPSIS & CATATAN GAMEPLAY", 95, 320);

  ctx.fillStyle = "#cbd5e1";
  ctx.font = "14px system-ui, sans-serif";
  wrapText(ctx, payload.summary, 95, 350, 1000, 24);

  // Genres & Highlights
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("GENRE:", 70, 470);
  ctx.fillStyle = "#f1f5f9";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(payload.genres.join(" • "), 135, 470);
}

function renderCharacterCanvas(ctx: CanvasRenderingContext2D, payload: CharacterSummaryPayload) {
  ctx.fillStyle = "#a855f7";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("DOSIR KARAKTER", 70, 140);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 34px system-ui, sans-serif";
  ctx.fillText(payload.name, 70, 180);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText(`Game: ${payload.gameTitle} | Peran: ${payload.role}${payload.element ? ` | Elemen: ${payload.element}` : ""}`, 70, 215);

  // Attributes Grid
  const attrs = [
    { label: "Senjata Utama", val: payload.weaponSummary || payload.signatureWeapon || "—" },
    { label: "Material Kunci", val: (payload.materials || []).slice(0, 3).join(", ") || "—" },
    { label: "Rekomendasi Build", val: (payload.recommendedBuilds || []).slice(0, 2).join(", ") || "Standar" },
  ];

  let ax = 70;
  for (const a of attrs) {
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, ax, 245, 330, 80, 12);
    ctx.fill();
    ctx.strokeStyle = "#223147";
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillText(a.label.toUpperCase(), ax + 18, 272);

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillText(a.val, ax + 18, 302);
    ax += 360;
  }

  // Summary box
  if (payload.summary) {
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, 70, 350, 1060, 120, 14);
    ctx.fill();
    ctx.strokeStyle = "#223147";
    ctx.stroke();

    ctx.fillStyle = "#a855f7";
    ctx.font = "bold 12px ui-monospace, monospace";
    ctx.fillText("LATAR BELAKANG & MEKANIK", 95, 380);

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "14px system-ui, sans-serif";
    wrapText(ctx, payload.summary, 95, 410, 1000, 24);
  }
}

function renderBuildCanvas(ctx: CanvasRenderingContext2D, payload: BuildPayload) {
  ctx.fillStyle = "#10b981";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("PROFIL BUILD PERMAINAN", 70, 140);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 32px system-ui, sans-serif";
  ctx.fillText(payload.title, 70, 180);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "15px system-ui, sans-serif";
  ctx.fillText(`Karakter: ${payload.characterName} (${payload.gameTitle}) | Peran: ${payload.role}`, 70, 215);

  // Weapon & Scaling box
  ctx.fillStyle = "#0f172a";
  roundRect(ctx, 70, 245, 510, 110, 12);
  ctx.fill();
  ctx.strokeStyle = "#223147";
  ctx.stroke();

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("SENJATA & SCALING", 95, 275);
  ctx.fillStyle = "#f1f5f9";
  ctx.font = "bold 16px system-ui, sans-serif";
  ctx.fillText(payload.primaryWeapon, 95, 305);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px system-ui, sans-serif";
  ctx.fillText(`Stat Utama: ${(payload.scalingStats || ["Dexterity", "Intelligence"]).join(" • ")}`, 95, 330);

  // Passives & Relics box
  ctx.fillStyle = "#0f172a";
  roundRect(ctx, 610, 245, 520, 110, 12);
  ctx.fill();
  ctx.strokeStyle = "#223147";
  ctx.stroke();

  ctx.fillStyle = "#10b981";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("PASIF / RELIK / TALISMAN", 635, 275);
  ctx.fillStyle = "#f1f5f9";
  ctx.font = "14px system-ui, sans-serif";
  const passives = payload.passivesOrRelics?.join(" • ") || "Shard of Alexander • Magic Scorpion Charm • Dragoncrest Greatshield";
  wrapText(ctx, passives, 635, 305, 470, 22);

  // Notes
  if (payload.notes) {
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, 70, 380, 1060, 95, 12);
    ctx.fill();
    ctx.strokeStyle = "#223147";
    ctx.stroke();

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "13px system-ui, sans-serif";
    wrapText(ctx, `Strategi: ${payload.notes}`, 95, 415, 1010, 22);
  }
}

function renderCalculatorCanvas(ctx: CanvasRenderingContext2D, payload: CalculatorResultPayload) {
  ctx.fillStyle = "#f59e0b";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("HASIL KALKULATOR GAMEPLAY", 70, 140);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText(payload.title, 70, 180);

  // Metrics Highlights
  let mx = 70;
  for (const m of payload.metrics.slice(0, 3)) {
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, mx, 215, 330, 95, 14);
    ctx.fill();
    ctx.strokeStyle = m.status === "good" ? "#10b981" : m.status === "bad" ? "#ef4444" : "#223147";
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillText(m.label.toUpperCase(), mx + 20, 242);

    ctx.fillStyle = m.status === "good" ? "#34d399" : m.status === "bad" ? "#f87171" : "#f8fafc";
    ctx.font = "bold 26px ui-monospace, monospace";
    ctx.fillText(`${m.value}${m.unit ? ` ${m.unit}` : ""}`, mx + 20, 282);
    mx += 360;
  }

  // Inputs Bar
  ctx.fillStyle = "#0f172a";
  roundRect(ctx, 70, 330, 1060, 60, 10);
  ctx.fill();
  ctx.strokeStyle = "#223147";
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "12px system-ui, sans-serif";
  const inputsStr = payload.inputs.map((i) => `${i.label}: ${i.value}`).join("  |  ");
  ctx.fillText(`Parameter Input: ${inputsStr}`, 90, 365);

  // Contributing Factors
  if (payload.factors && payload.factors.length > 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 12px ui-monospace, monospace";
    ctx.fillText("FAKTOR KONTRIBUSI:", 70, 425);

    let fx = 70;
    for (const f of payload.factors.slice(0, 3)) {
      ctx.fillStyle = "#1e293b";
      roundRect(ctx, fx, 440, 330, 50, 8);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "12px system-ui, sans-serif";
      ctx.fillText(`${f.label}: ${f.impact}`, fx + 15, 470);
      fx += 360;
    }
  }
}

function renderComparisonCanvas(ctx: CanvasRenderingContext2D, payload: ComparisonResultPayload) {
  ctx.fillStyle = "#38bdf8";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText(`PERBANDINGAN ENTITAS: ${payload.entityType.toUpperCase()}`, 70, 135);

  // Entity A vs Entity B Header
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText(payload.titleA, 380, 165);
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("VS", 560, 165);
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(payload.titleB, 640, 165);

  // Comparison Matrix Header
  ctx.fillStyle = "#1e293b";
  roundRect(ctx, 70, 185, 1060, 35, 6);
  ctx.fill();
  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 12px ui-monospace, monospace";
  ctx.fillText("PARAMETER", 90, 207);
  ctx.fillText(payload.titleA.toUpperCase(), 400, 207);
  ctx.fillText(payload.titleB.toUpperCase(), 750, 207);

  // Table rows
  let ry = 230;
  for (const attr of payload.attributes.slice(0, 6)) {
    ctx.fillStyle = "#0f172a";
    roundRect(ctx, 70, ry, 1060, 38, 6);
    ctx.fill();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px system-ui, sans-serif";
    ctx.fillText(attr.label, 90, ry + 24);

    ctx.fillStyle = attr.winner === "a" ? "#38bdf8" : "#f1f5f9";
    ctx.font = attr.winner === "a" ? "bold 13px system-ui, sans-serif" : "13px system-ui, sans-serif";
    ctx.fillText(String(attr.valueA), 400, ry + 24);

    ctx.fillStyle = attr.winner === "b" ? "#38bdf8" : "#f1f5f9";
    ctx.font = attr.winner === "b" ? "bold 13px system-ui, sans-serif" : "13px system-ui, sans-serif";
    ctx.fillText(String(attr.valueB), 750, ry + 24);

    ry += 46;
  }
}

/**
 * Downloads a data URL as a file purely in the client browser.
 */
export function downloadFile(dataUrl: string, filename: string): void {
  if (typeof document === "undefined") return;
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Generates and downloads a JSON file representation.
 */
export function exportJson(payload: ExportPayload, filename: string): void {
  const jsonDoc = {
    ...payload,
    datasetVersion: DATASET_VERSION,
    exportedAt: new Date().toISOString(),
    generator: "Walkthruism/Atokata Client Exporter",
    disclaimer: "Data diekspor secara lokal untuk penggunaan pribadi tanpa penyimpanan di server.",
  };
  const blob = new Blob([JSON.stringify(jsonDoc, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  downloadFile(url, filename.endsWith(".json") ? filename : `${filename}.json`);
  URL.revokeObjectURL(url);
}

/**
 * Serializes payload to formatted plain text suitable for clipboard.
 */
export function formatPlainText(payload: ExportPayload): string {
  const time = new Date().toLocaleDateString("id-ID");
  const header = `=== WALKTRUISM EXPORT: ${payload.kind.toUpperCase()} ===\nDataset Version: ${DATASET_VERSION} (${time})\n\n`;

  if (payload.kind === "game") {
    return (
      header +
      `Judul: ${payload.title} (${payload.year ?? "—"})\n` +
      `Pengembang: ${payload.developer}\n` +
      `Penerbit: ${payload.publisher}\n` +
      `Platform: ${payload.platforms.join(", ")}\n` +
      `Genre: ${payload.genres.join(", ")}\n` +
      (payload.rating ? `Skor: ${payload.rating}\n` : "") +
      `\nSinopsis:\n${payload.summary}\n`
    );
  }

  if (payload.kind === "character") {
    return (
      header +
      `Karakter: ${payload.name}\n` +
      `Game: ${payload.gameTitle}\n` +
      `Peran: ${payload.role}\n` +
      (payload.element ? `Elemen: ${payload.element}\n` : "") +
      (payload.weaponSummary ? `Senjata: ${payload.weaponSummary}\n` : "") +
      `\nRingkasan:\n${payload.summary ?? "—"}\n`
    );
  }

  if (payload.kind === "build") {
    return (
      header +
      `Build: ${payload.title}\n` +
      `Karakter: ${payload.characterName} (${payload.gameTitle})\n` +
      `Peran: ${payload.role}\n` +
      `Senjata Utama: ${payload.primaryWeapon}\n` +
      (payload.scalingStats ? `Scaling: ${payload.scalingStats.join(", ")}\n` : "") +
      (payload.passivesOrRelics ? `Pasif/Relik: ${payload.passivesOrRelics.join(", ")}\n` : "") +
      (payload.notes ? `\nCatatan:\n${payload.notes}\n` : "")
    );
  }

  if (payload.kind === "calculator") {
    const inputLines = payload.inputs.map((i) => `  - ${i.label}: ${i.value}`).join("\n");
    const metricLines = payload.metrics.map((m) => `  - ${m.label}: ${m.value}${m.unit ? ` ${m.unit}` : ""}`).join("\n");
    return (
      header +
      `Kalkulator: ${payload.title}\n\n` +
      `Parameter Input:\n${inputLines}\n\n` +
      `Hasil Metrik:\n${metricLines}\n` +
      (payload.recommendation ? `\nRekomendasi:\n${payload.recommendation}\n` : "")
    );
  }

  if (payload.kind === "comparison") {
    const rows = payload.attributes.map((a) => `  ${a.label.padEnd(20)} | ${String(a.valueA).padEnd(25)} | ${String(a.valueB)}`).join("\n");
    return (
      header +
      `Perbandingan: ${payload.titleA} vs ${payload.titleB}\n\n` +
      `Parameter            | ${payload.titleA.padEnd(25)} | ${payload.titleB}\n` +
      `----------------------------------------------------------------------\n` +
      rows
    );
  }

  return header;
}

/**
 * Copies text to user clipboard.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Canvas helper routines
function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  const words = text.split(" ");
  let line = "";
  let curY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line, x, curY);
      line = words[n] + " ";
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, curY);
}
