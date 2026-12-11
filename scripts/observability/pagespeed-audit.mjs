#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outputDir = resolve(root, "reports/pagespeed");
const targets = [
  { name: "Atokata homepage", url: "https://atokata.my.id/" },
  { name: "Help Center", url: "https://help.atokata.my.id/" },
  { name: "Botforge", url: "https://botforge.atokata.my.id/" },
  { name: "Walkthruism homepage", url: "https://walkthruism.atokata.my.id/" },
  { name: "Walkthruism catalog", url: "https://walkthruism.atokata.my.id/games" },
  { name: "Help FAQ", url: "https://help.atokata.my.id/faq" },
];
const strategies = ["mobile", "desktop"];
const categories = ["performance", "accessibility", "best-practices", "seo"];
const fieldMetricKeys = [
  "LARGEST_CONTENTFUL_PAINT_MS",
  "INTERACTION_TO_NEXT_PAINT",
  "CUMULATIVE_LAYOUT_SHIFT_SCORE",
  "FIRST_CONTENTFUL_PAINT_MS",
  "EXPERIMENTAL_TIME_TO_FIRST_BYTE",
];

function summarizeFieldData(response) {
  const page = response.loadingExperience?.metrics;
  const origin = response.originLoadingExperience?.metrics;
  const metrics = page || origin || null;
  if (!metrics) {
    return {
      available: false,
      scope: "unavailable",
      note: "CrUX does not have enough eligible field observations for this URL or origin.",
      metrics: {},
    };
  }

  return {
    available: true,
    scope: page ? "page" : "origin",
    overallCategory: (page ? response.loadingExperience : response.originLoadingExperience)?.overall_category ?? null,
    metrics: Object.fromEntries(
      fieldMetricKeys.map((key) => {
        const metric = metrics[key];
        return [key, metric
          ? {
              percentile: metric.percentile,
              category: metric.category ?? null,
              distributions: metric.distributions ?? [],
            }
          : null];
      }),
    ),
  };
}

function summarizeLabData(response) {
  const result = response.lighthouseResult;
  if (!result) return null;
  const auditValue = (id) => {
    const audit = result.audits?.[id];
    return audit
      ? { displayValue: audit.displayValue ?? null, numericValue: audit.numericValue ?? null, score: audit.score ?? null }
      : null;
  };
  return {
    requestedUrl: result.requestedUrl ?? null,
    finalUrl: result.finalUrl ?? null,
    fetchTime: result.fetchTime ?? null,
    scores: Object.fromEntries(
      categories.map((name) => [name, result.categories?.[name]?.score ?? null]),
    ),
    metrics: {
      firstContentfulPaint: auditValue("first-contentful-paint"),
      largestContentfulPaint: auditValue("largest-contentful-paint"),
      cumulativeLayoutShift: auditValue("cumulative-layout-shift"),
      totalBlockingTime: auditValue("total-blocking-time"),
      speedIndex: auditValue("speed-index"),
      timeToInteractive: auditValue("interactive"),
      serverResponseTime: auditValue("server-response-time"),
    },
  };
}

async function requestPageSpeed(url, strategy) {
  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("strategy", strategy);
  for (const category of categories) endpoint.searchParams.append("category", category);
  if (process.env.PSI_API_KEY) endpoint.searchParams.set("key", process.env.PSI_API_KEY);

  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(endpoint, {
        headers: { Accept: "application/json", "User-Agent": "Atokata-Public-Quality-Audit/1.0" },
        signal: AbortSignal.timeout(120_000),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        const message = payload?.error?.message || `PageSpeed API returned HTTP ${response.status}`;
        if (/quota exceeded|queries per day|daily quota/i.test(message)) {
          throw Object.assign(new Error(message), { code: "PAGESPEED_QUOTA_EXCEEDED" });
        }
        if (response.status === 429 || response.status >= 500) {
          lastError = new Error(message);
          await new Promise((resolveDelay) => setTimeout(resolveDelay, attempt * 2_000));
          continue;
        }
        throw new Error(message);
      }
      return payload;
    } catch (error) {
      if (error?.code === "PAGESPEED_QUOTA_EXCEEDED") throw error;
      lastError = error;
      if (attempt < 3) await new Promise((resolveDelay) => setTimeout(resolveDelay, attempt * 2_000));
    }
  }
  throw lastError || new Error("PageSpeed request failed");
}

const report = {
  generatedAt: new Date().toISOString(),
  methodology: {
    field: "Chrome UX Report (CrUX), trailing 28-day real-user dataset when eligible data exists",
    lab: "Lighthouse via PageSpeed Insights API",
    note: "Field data absence is recorded as unavailable, not zero. Lab values are not substitutes for CrUX.",
    apiKeyConfigured: Boolean(process.env.PSI_API_KEY),
  },
  results: [],
};

let failedRequests = 0;
let quotaExhausted = false;
for (const target of targets) {
  for (const strategy of strategies) {
    process.stdout.write(`[PageSpeed] ${strategy} · ${target.url}\n`);
    try {
      if (quotaExhausted) {
        report.results.push({
          target: target.name,
          url: target.url,
          strategy,
          error: "Skipped because the PageSpeed API daily quota was already exhausted.",
          unavailableReason: "api_quota_exhausted",
        });
        continue;
      }
      const payload = await requestPageSpeed(target.url, strategy);
      report.results.push({
        target: target.name,
        url: target.url,
        strategy,
        field: summarizeFieldData(payload),
        lab: summarizeLabData(payload),
      });
    } catch (error) {
      const quotaFailure = error?.code === "PAGESPEED_QUOTA_EXCEEDED";
      if (quotaFailure) quotaExhausted = true;
      else failedRequests += 1;
      report.results.push({
        target: target.name,
        url: target.url,
        strategy,
        error: error instanceof Error ? error.message : String(error),
        ...(quotaFailure ? { unavailableReason: "api_quota_exhausted" } : {}),
      });
      console.error(`[PageSpeed] ${quotaFailure ? "quota unavailable" : "failed"}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

const fieldAvailable = report.results.filter((result) => result.field?.available).length;
const labAvailable = report.results.filter((result) => result.lab).length;
const unavailable = report.results.filter((result) => result.unavailableReason || result.error).length;
report.summary = {
  totalMeasurements: report.results.length,
  labReportsAvailable: labAvailable,
  cruxFieldReportsAvailable: fieldAvailable,
  measurementsUnavailable: unavailable,
  quotaExhausted,
  apiKeyConfigured: report.methodology.apiKeyConfigured,
  status: failedRequests > 0 ? "fail" : quotaExhausted ? "metrics_unavailable" : "complete",
};
await mkdir(outputDir, { recursive: true });
const dateStamp = new Date().toISOString().slice(0, 10);
const outputPath = resolve(outputDir, `pagespeed-${dateStamp}.json`);
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`[PageSpeed] wrote ${outputPath}`);
console.log(`[PageSpeed] lab reports: ${labAvailable}/${report.results.length}; CrUX field reports: ${fieldAvailable}/${report.results.length}`);
if (quotaExhausted && failedRequests === 0) {
  console.warn("[PageSpeed] Daily API quota exhausted. Metrics are unavailable, not passed. Configure PSI_API_KEY or raise the Google API quota to collect measurements.");
} else if (failedRequests > 0) {
  process.exitCode = 1;
}
