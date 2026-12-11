#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outputDir = resolve(root, "reports/accessibility");
const axeUrl = "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.3/axe.min.js";
const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1440, height: 1000 },
];
const targets = [
  { name: "Atokata homepage", url: "https://atokata.my.id/" },
  { name: "Atokata projects", url: "https://atokata.my.id/projects" },
  { name: "Help Center", url: "https://help.atokata.my.id/" },
  { name: "Help FAQ", url: "https://help.atokata.my.id/faq" },
  { name: "Botforge", url: "https://botforge.atokata.my.id/" },
  { name: "Walkthruism homepage", url: "https://walkthruism.atokata.my.id/" },
  { name: "Walkthruism catalog", url: "https://walkthruism.atokata.my.id/games" },
  { name: "Walkthruism guides", url: "https://walkthruism.atokata.my.id/guides" },
];

const axeResponse = await fetch(axeUrl, { signal: AbortSignal.timeout(30_000) });
if (!axeResponse.ok) {
  throw new Error(`Unable to download axe-core: HTTP ${axeResponse.status}`);
}
const axeSource = await axeResponse.text();

const browser = await chromium.launch({ headless: true });
const report = {
  generatedAt: new Date().toISOString(),
  standard: "WCAG 2.2 A/AA automated rule tags",
  axeVersion: "4.10.3",
  note: "Automated axe findings are a partial audit. Keyboard workflows, screen-reader output, target size exceptions, cognitive accessibility, and full WCAG conformance require manual review.",
  results: [],
};

try {
  for (const target of targets) {
    for (const viewport of viewports) {
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      try {
        const response = await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 45_000 });
        await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => undefined);
        await page.addScriptTag({ content: axeSource, timeout: 30_000 });
        const scan = await page.evaluate(async () => {
          const result = await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            },
          });
          return {
            violations: result.violations.map((item) => ({
              id: item.id,
              impact: item.impact,
              help: item.help,
              helpUrl: item.helpUrl,
              nodes: item.nodes.map((node) => ({
                target: node.target,
                failureSummary: node.failureSummary,
                html: node.html,
              })),
            })),
            passes: result.passes.length,
            incomplete: result.incomplete.length,
            inapplicable: result.inapplicable.length,
          };
        });
        await page.keyboard.press("Tab").catch(() => undefined);
        const keyboardSmoke = await page.evaluate(() => {
          const active = document.activeElement;
          if (!(active instanceof HTMLElement)) return null;
          const style = getComputedStyle(active);
          return {
            tagName: active.tagName,
            label: active.getAttribute("aria-label") || active.innerText?.trim().slice(0, 100) || active.getAttribute("name"),
            outlineStyle: style.outlineStyle,
            outlineWidth: style.outlineWidth,
            outlineColor: style.outlineColor,
          };
        });
        report.results.push({
          target: target.name,
          url: target.url,
          viewport: viewport.name,
          httpStatus: response?.status() ?? null,
          ...scan,
          keyboardSmoke,
        });
        console.log(`[axe] ${target.name} · ${viewport.name}: ${scan.violations.length} violation groups`);
      } catch (error) {
        report.results.push({
          target: target.name,
          url: target.url,
          viewport: viewport.name,
          error: error instanceof Error ? error.message : String(error),
        });
        console.error(`[axe] ${target.name} · ${viewport.name}: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        await page.close();
      }
    }
  }
} finally {
  await browser.close();
}

await mkdir(outputDir, { recursive: true });
const dateStamp = new Date().toISOString().slice(0, 10);
const outputPath = resolve(outputDir, `axe-${dateStamp}.json`);
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");

const failedPages = report.results.filter((result) => result.error).length;
const failedHttpPages = report.results.filter(
  (result) => !result.error && (result.httpStatus == null || result.httpStatus < 200 || result.httpStatus >= 400),
).length;
const violationGroups = report.results.reduce((sum, result) => sum + (result.violations?.length ?? 0), 0);
const criticalOrSeriousViolations = report.results.reduce(
  (sum, result) => sum + (result.violations ?? []).filter(
    (violation) => violation.impact === "critical" || violation.impact === "serious",
  ).length,
  0,
);
const blockingViolations = violationGroups;
const moderateOrMinorViolations = report.results.reduce(
  (sum, result) => sum + (result.violations ?? []).filter(
    (violation) => violation.impact === "moderate" || violation.impact === "minor",
  ).length,
  0,
);
report.summary = {
  scannedPages: report.results.length,
  failedPages,
  failedHttpPages,
  violationGroups,
  blockingViolations,
  criticalOrSeriousViolations,
  moderateOrMinorViolations,
  gate: failedPages === 0 && failedHttpPages === 0 && blockingViolations === 0 ? "pass" : "fail",
};
console.log(`[axe] wrote ${outputPath}`);
console.log(
  `[axe] pages: ${report.results.length}; scan errors: ${failedPages}; HTTP failures: ${failedHttpPages}; ${criticalOrSeriousViolations} critical/serious groups; ${moderateOrMinorViolations} moderate/minor groups`,
);
if (failedPages > 0 || failedHttpPages > 0 || blockingViolations > 0) process.exitCode = 1;
