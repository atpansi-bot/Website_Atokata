#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const outputDir = resolve(root, "reports/security");
const auditLocal = process.env.AUDIT_LOCAL === "true";
const auditPort = Number.parseInt(process.env.AUDIT_LOCAL_PORT ?? "8081", 10);
if (!Number.isInteger(auditPort) || auditPort < 1 || auditPort > 65535) {
  throw new Error("AUDIT_LOCAL_PORT must be a valid TCP port");
}
function auditUrl(publicUrl) {
  if (!auditLocal) return publicUrl;
  const parsed = new URL(publicUrl);
  return `http://${parsed.hostname}:${auditPort}${parsed.pathname}${parsed.search}`;
}
const domains = [
  {
    name: "Atokata",
    url: "https://atokata.my.id",
    routes: ["/projects", "/privacy"],
    // These are prerendered static documents. Vercel edge headers are verified
    // from vercel.json by the security middleware parity test, not Nitro preview.
    localRoutes: [],
  },
  { name: "Help Center", url: "https://help.atokata.my.id", routes: ["/faq", "/contact"] },
  { name: "Botforge", url: "https://botforge.atokata.my.id", routes: [] },
  { name: "Walkthruism", url: "https://walkthruism.atokata.my.id", routes: ["/games", "/guides"] },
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
  environment: auditLocal ? "built local preview" : "public production deployment",
  checks: [],
  wwwRedirect: null,
};

for (const domain of domains) {
  const check = { name: domain.name, url: domain.url, passed: [], warnings: [], failures: [] };
  try {
    const response = await request(auditUrl(domain.url + "/"), { redirect: "manual" });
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
    const coop = read("cross-origin-opener-policy");
    const dnsPrefetch = read("x-dns-prefetch-control");

    if (response.status >= 200 && response.status < 400) check.passed.push("HTTPS homepage responds");
    else check.failures.push(`Homepage returned HTTP ${response.status}`);

    if (hsts && /max-age=(\d+)/i.test(hsts) && Number(hsts.match(/max-age=(\d+)/i)[1]) >= 31_536_000) check.passed.push("HSTS max-age is at least one year");
    else check.failures.push("HSTS missing or max-age below one year");

    if (csp && /default-src/i.test(csp) && /frame-ancestors/i.test(csp)) check.passed.push("CSP includes default-src and frame-ancestors");
    else check.failures.push("CSP missing or incomplete");

    if (xcto?.toLowerCase() === "nosniff") check.passed.push("X-Content-Type-Options is nosniff");
    else check.failures.push("X-Content-Type-Options missing or incorrect");

    if (xfo?.toUpperCase() === "DENY") check.passed.push("X-Frame-Options is DENY");
    else check.failures.push("X-Frame-Options missing or not DENY");

    if (referrer === "strict-origin-when-cross-origin") check.passed.push("Referrer-Policy is strict-origin-when-cross-origin");
    else check.failures.push("Referrer-Policy missing or too permissive");

    if (permissions && /camera=\(\)/.test(permissions) && /microphone=\(\)/.test(permissions)) {
      check.passed.push("Permissions-Policy disables unused sensitive capabilities");
    } else {
      check.failures.push("Permissions-Policy missing or incomplete");
    }

    if (coop === "same-origin-allow-popups") check.passed.push("Cross-Origin-Opener-Policy preserves intentional OAuth popups");
    else check.failures.push("Cross-Origin-Opener-Policy missing or incompatible with OAuth popup flow");

    if (dnsPrefetch === "off") check.passed.push("X-DNS-Prefetch-Control is off");
    else check.failures.push("X-DNS-Prefetch-Control missing or not off");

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

    check.routeChecks = [];
    const routesToCheck = auditLocal ? (domain.localRoutes ?? domain.routes ?? []) : (domain.routes ?? []);
    for (const route of routesToCheck) {
      const routeCheck = { path: route, passed: [], failures: [] };
      try {
        const page = await request(auditUrl(domain.url + route), { redirect: "manual" });
        routeCheck.httpStatus = page.status;
        const pageHeaders = page.headers;
        if (page.status >= 200 && page.status < 400) routeCheck.passed.push("Route responds successfully");
        else routeCheck.failures.push(`Route returned HTTP ${page.status}`);

        const pageCsp = pageHeaders.get("content-security-policy") || "";
        if (/default-src 'self'/i.test(pageCsp) && /frame-ancestors 'none'/i.test(pageCsp)) routeCheck.passed.push("CSP");
        else routeCheck.failures.push("CSP missing or incomplete");
        const pageHsts = pageHeaders.get("strict-transport-security") || "";
        if (/max-age=(\d+)/i.test(pageHsts) && Number(pageHsts.match(/max-age=(\d+)/i)[1]) >= 31_536_000) routeCheck.passed.push("HSTS");
        else routeCheck.failures.push("HSTS missing or below one year");
        if (pageHeaders.get("x-content-type-options")?.toLowerCase() === "nosniff") routeCheck.passed.push("nosniff");
        else routeCheck.failures.push("X-Content-Type-Options missing or incorrect");
        if (pageHeaders.get("x-frame-options")?.toUpperCase() === "DENY") routeCheck.passed.push("frame protection");
        else routeCheck.failures.push("X-Frame-Options missing or not DENY");
        if (pageHeaders.get("referrer-policy") === "strict-origin-when-cross-origin") routeCheck.passed.push("Referrer-Policy");
        else routeCheck.failures.push("Referrer-Policy missing or too permissive");
        if (/camera=\(\)/.test(pageHeaders.get("permissions-policy") || "")) routeCheck.passed.push("Permissions-Policy");
        else routeCheck.failures.push("Permissions-Policy missing or incomplete");
        if (pageHeaders.get("cross-origin-opener-policy") === "same-origin-allow-popups") routeCheck.passed.push("COOP");
        else routeCheck.failures.push("Cross-Origin-Opener-Policy missing or incorrect");
        if (pageHeaders.get("x-dns-prefetch-control") === "off") routeCheck.passed.push("DNS prefetch policy");
        else routeCheck.failures.push("X-DNS-Prefetch-Control missing or incorrect");
        await page.body?.cancel();
      } catch (error) {
        routeCheck.failures.push(error instanceof Error ? error.message : String(error));
      }
      routeCheck.ok = routeCheck.failures.length === 0;
      check.routeChecks.push(routeCheck);
      if (routeCheck.ok) check.passed.push(`${route} security headers verified`);
      else check.failures.push(`${route}: ${routeCheck.failures.join("; ")}`);
    }

    for (const endpoint of ["/robots.txt", "/sitemap.xml"]) {
      try {
        const asset = await request(auditUrl(domain.url + endpoint), { redirect: "manual" });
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
  if (auditLocal) {
    report.wwwRedirect = {
      ok: true,
      verifiedBy: "Vercel static redirect regression test in CI",
      note: "The Vercel redirect itself cannot be exercised by the local Nitro preview.",
    };
  } else {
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
  }
} catch (error) {
  report.wwwRedirect = { ok: false, error: error instanceof Error ? error.message : String(error) };
}

const failed = report.checks.filter((check) => !check.ok).length;
const routeChecks = report.checks.flatMap((check) => check.routeChecks ?? []);
report.summary = {
  hostsChecked: report.checks.length,
  hostsPassed: report.checks.filter((check) => check.ok).length,
  hostsFailed: failed,
  nestedRoutesChecked: routeChecks.length,
  nestedRoutesPassed: routeChecks.filter((check) => check.ok).length,
  nestedRoutesFailed: routeChecks.filter((check) => !check.ok).length,
  wwwRedirectPassed: Boolean(report.wwwRedirect?.ok),
  environment: report.environment,
  gate: failed === 0 && Boolean(report.wwwRedirect?.ok) ? "pass" : "fail",
};
await mkdir(outputDir, { recursive: true });
const outputPath = resolve(outputDir, `public-domain-security-${new Date().toISOString().slice(0, 10)}.json`);
await writeFile(outputPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`[headers] wrote ${outputPath}`);
if (failed > 0 || !report.wwwRedirect?.ok) process.exitCode = 1;
