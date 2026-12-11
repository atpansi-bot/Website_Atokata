#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outputDir = resolve(root, "reports/security");
const domains = [
  { name: "Atokata", url: "https://atokata.my.id" },
  { name: "Help Center", url: "https://help.atokata.my.id" },
  { name: "Botforge", url: "https://botforge.atokata.my.id" },
  { name: "Walkthruism", url: "https://walkthruism.atokata.my.id" },
];

function extractCanonical(html) {
  const matches = [...html.matchAll(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi)];
  const hrefs = matches.map((match) => {
    const href = match[0].match(/\bhref=["']([^"']+)["']/i)?.[1];
    return href ? new URL(href, "https://atokata.my.id").toString() : null;
  }).filter(Boolean);
  return { count: matches.length, href: hrefs[0] ?? null, all: hrefs };
}

async function request(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: { accept: "text/html,application/xml,text/plain,*/*", ...(options.headers || {}) },
    signal: AbortSignal.timeout(30_000),
  });
}

const report = {
  generatedAt: new Date().toISOString(),
  checks: [],
  wwwRedirect: null,
};

for (const domain of domains) {
  const check = { name: domain.name, url: domain.url, passed: [], warnings: [], failures: [] };
  try {
    const response = await request(domain.url + "/", { redirect: "manual" });
    check.httpStatus = response.status;
    check.finalUrl = response.url || domain.url + "/";
    const headers = response.headers;
    const read = (name) => headers.get(name);
    const hsts = read("strict-transport-security");
    const csp = read("content-security-policy");
    const xcto = read("x-content-type-options");
    const xfo = read("x-frame-options");
    const referrer = read("referrer-policy");
    const permissions = read("permissions-policy");

    if (response.status >= 200 && response.status < 400) check.passed.push("HTTPS homepage responds");
    else check.failures.push(`Homepage returned HTTP ${response.status}`);

    if (hsts && /max-age=(\d+)/i.test(hsts) && Number(hsts.match(/max-age=(\d+)/i)[1]) >= 31_536_000) check.passed.push("HSTS max-age is at least one year");
    else check.failures.push("HSTS missing or max-age below one year");

    if (csp && /default-src/i.test(csp) && /frame-ancestors/i.test(csp)) check.passed.push("CSP includes default-src and frame-ancestors");
    else check.failures.push("CSP missing or incomplete");

    if (xcto?.toLowerCase() === "nosniff") check.passed.push("X-Content-Type-Options is nosniff");
    else check.failures.push("X-Content-Type-Options missing or incorrect");

    if (xfo?.toUpperCase() === "DENY" || /SAMEORIGIN/i.test(xfo || "")) check.passed.push("X-Frame-Options is present");
    else check.warnings.push("X-Frame-Options absent; confirm CSP frame-ancestors protects this route");

    if (referrer) check.passed.push("Referrer-Policy is present");
    else check.failures.push("Referrer-Policy missing");

    if (permissions) check.passed.push("Permissions-Policy is present");
    else check.warnings.push("Permissions-Policy missing");

    const contentType = read("content-type") || "";
    if (/text\/html/i.test(contentType)) {
      const html = await response.text();
      const canonical = extractCanonical(html);
      check.canonical = canonical;
      if (canonical.count === 1 && canonical.href && new URL(canonical.href).origin === new URL(domain.url).origin) {
        check.passed.push("Exactly one canonical URL points to this hostname");
      } else {
        check.failures.push("Canonical tag missing, duplicated, or points to a different hostname");
      }
      if (/noindex/i.test(html)) check.warnings.push("Rendered HTML contains a noindex directive; confirm it is intentional");
    } else {
      check.warnings.push(`Expected HTML but received ${contentType || "unknown content type"}`);
    }

    for (const endpoint of ["/robots.txt", "/sitemap.xml"]) {
      try {
        const asset = await request(domain.url + endpoint, { redirect: "manual" });
        const ok = asset.status === 200;
        if (ok) check.passed.push(`${endpoint} responds with HTTP 200`);
        else check.warnings.push(`${endpoint} returned HTTP ${asset.status}`);
        await asset.body?.cancel();
      } catch (error) {
        check.warnings.push(`${endpoint}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  } catch (error) {
    check.failures.push(error instanceof Error ? error.message : String(error));
  }

  check.ok = check.failures.length === 0;
  report.checks.push(check);
  console.log(`[headers] ${domain.name}: ${check.ok ? "OK" : "CHECK"} · ${check.failures.length} failures · ${check.warnings.length} warnings`);
}

try {
  const response = await request("https://www.atokata.my.id/known-path?redirect-check=1", { redirect: "manual" });
  const location = response.headers.get("location");
  const locationUrl = location ? new URL(location, "https://www.atokata.my.id") : null;
  const correctTarget =
    locationUrl?.origin === "https://atokata.my.id" &&
    locationUrl.pathname === "/known-path" &&
    locationUrl.search === "?redirect-check=1";
  report.wwwRedirect = {
    status: response.status,
    location,
    correctTarget,
    ok: [301, 308].includes(response.status) && correctTarget,
  };
  if (!report.wwwRedirect.ok) {
    report.checks.push({
      name: "www canonical redirect",
      ok: false,
      failures: [`Expected permanent redirect to https://atokata.my.id/known-path, received HTTP ${response.status} and ${location || "no Location"}`],
      warnings: [],
    });
  }
  await response.body?.cancel();
} catch (error) {
  report.wwwRedirect = { ok: false, error: error instanceof Error ? error.message : String(error) };
}

await mkdir(outputDir, { recursive: true });
const outputPath = resolve(outputDir, `public-domain-security-${new Date().toISOString().slice(0, 10)}.json`);
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`[headers] wrote ${outputPath}`);

const failed = report.checks.filter((check) => !check.ok).length;
if (failed > 0 || !report.wwwRedirect?.ok) process.exitCode = 1;
