#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outputDir = resolve(root, "reports/accessibility");
const axeUrl = "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.3/axe.min.js";
const auditLocal = process.env.AUDIT_LOCAL === "true" || process.argv.includes("--local");
const auditPort = Number.parseInt(process.env.AUDIT_LOCAL_PORT ?? "8081", 10);
if (!Number.isInteger(auditPort) || auditPort < 1 || auditPort > 65535) {
  throw new Error("AUDIT_LOCAL_PORT must be a valid TCP port");
}
function auditUrl(publicUrl) {
  if (!auditLocal) return publicUrl;
  const parsed = new URL(publicUrl);
  const host = parsed.hostname.split(".")[0];
  const prefix = {
    help: "/help",
    botforge: "/botforge",
    walkthruism: "/walkthruism",
  }[host] ?? "";
  const pathname = parsed.pathname === "/" ? prefix || "/" : `${prefix}${parsed.pathname}`;
  return `http://127.0.0.1:${auditPort}${pathname}${parsed.search}`;
}

async function installLocalStylesheetBundles(page) {
  if (!auditLocal) return [];

  const links = await page.locator('link[rel="stylesheet"]').evaluateAll((elements) =>
    elements.map((element) => element.href).filter(Boolean),
  );
  if (links.length === 0) {
    throw new Error("Built branch page did not expose a stylesheet link");
  }

  const installed = [];
  for (const href of links) {
    const asset = new URL(href);
    const localAssetUrl = `http://127.0.0.1:${auditPort}${asset.pathname}${asset.search}`;
    const response = await fetch(localAssetUrl, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) {
      throw new Error(`Local stylesheet request failed: HTTP ${response.status} for ${asset.pathname}`);
    }
    const css = await response.text();
    if (!css.trim()) throw new Error(`Local stylesheet is empty: ${asset.pathname}`);
    await page.addStyleTag({ content: css });
    installed.push({ asset: asset.pathname, status: response.status, bytes: Buffer.byteLength(css) });
  }

  // The CI preview is HTTP-only. Chromium may upgrade the linked asset URL due
  // to cached HSTS for the real public hostname, so the same built CSS bundle
  // is fetched over loopback and installed as an inline stylesheet for this
  // isolated audit page. The application's production CSS and CSP are unchanged.
  await page.locator('link[rel="stylesheet"]').evaluateAll((elements) =>
    elements.forEach((element) => element.remove()),
  );
  return installed;
}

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
  { name: "Walkthruism game detail", url: "https://walkthruism.atokata.my.id/games/elden-ring" },
  { name: "Walkthruism personal library", url: "https://walkthruism.atokata.my.id/library" },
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
  environment: auditLocal ? "built local preview" : "public production deployment",
  note: "Automated axe findings are a partial audit. Keyboard workflows, screen-reader output, target size exceptions, cognitive accessibility, and full WCAG conformance require manual review.",
  results: [],
};

try {
  for (const target of targets) {
    for (const viewport of viewports) {
      const targetUrl = auditUrl(target.url);
      const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
      try {
        const response = await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 45_000 });
        await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => undefined);
        const localStylesheets = await installLocalStylesheetBundles(page);
        await page.addScriptTag({ content: axeSource, timeout: 30_000 });
        const runtimeDiagnostics = await page.evaluate(() => {
          const readStyle = (selector) => {
            const element = document.querySelector(selector);
            if (!(element instanceof HTMLElement)) return null;
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            return {
              selector,
              text: (element.innerText || element.textContent || "").trim().slice(0, 90),
              color: style.color,
              backgroundColor: style.backgroundColor,
              fontSize: style.fontSize,
              lineHeight: style.lineHeight,
              display: style.display,
              minHeight: style.minHeight,
              paddingBlock: `${style.paddingTop} ${style.paddingBottom}`,
              width: Math.round(rect.width * 10) / 10,
              height: Math.round(rect.height * 10) / 10,
            };
          };
          return {
            documentTheme: document.documentElement.getAttribute("data-theme"),
            documentClasses: document.documentElement.className,
            bodyColor: getComputedStyle(document.body).color,
            bodyBackground: getComputedStyle(document.body).backgroundColor,
            themeVariables: {
              foreground: getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim(),
              colorForeground: getComputedStyle(document.documentElement).getPropertyValue("--color-foreground").trim(),
              primary: getComputedStyle(document.documentElement).getPropertyValue("--primary").trim(),
            },
            stylesheetLinks: [...document.querySelectorAll('link[rel="stylesheet"]')].map((link) => ({
              href: link.href,
              media: link.media,
              disabled: link.disabled,
            })),
            loadedStylesheets: [...document.styleSheets].map((sheet) => {
              try {
                return { href: sheet.href, rules: sheet.cssRules.length };
              } catch (error) {
                return { href: sheet.href, error: String(error) };
              }
            }),
            samples: [
              readStyle("body"),
              readStyle("header a"),
              readStyle("nav a"),
              readStyle("button"),
              readStyle(".text-muted-foreground"),
              readStyle(".min-h-11"),
            ].filter(Boolean),
          };
        });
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
          url: targetUrl,
          publicUrl: target.url,
          viewport: viewport.name,
          httpStatus: response?.status() ?? null,
          ...scan,
          keyboardSmoke,
          runtimeDiagnostics,
          localStylesheets,
        });
        console.log(`[axe] ${target.name} · ${viewport.name}: ${scan.violations.length} violation groups`);
      } catch (error) {
        report.results.push({
          target: target.name,
          url: targetUrl,
          publicUrl: target.url,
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
await mkdir(outputDir, { recursive: true });
const dateStamp = new Date().toISOString().slice(0, 10);
const outputPath = resolve(outputDir, `axe-${dateStamp}.json`);
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`[axe] wrote ${outputPath}`);
console.log(
  `[axe] pages: ${report.results.length}; scan errors: ${failedPages}; HTTP failures: ${failedHttpPages}; ${criticalOrSeriousViolations} critical/serious groups; ${moderateOrMinorViolations} moderate/minor groups`,
);
if (failedPages > 0 || failedHttpPages > 0 || blockingViolations > 0) process.exitCode = 1;
