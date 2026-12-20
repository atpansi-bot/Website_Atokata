import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const readSource = (path) => readFile(new URL(path, import.meta.url), "utf8");

const [
  faq,
  footer,
  gameSearch,
  queryBuilder,
  viteConfig,
  headerAudit,
  accessibilityAudit,
  mobileNav,
  navigationCopy,
  siteShell,
  cleanArchiveStyles,
] = await Promise.all([
  readSource("../../src/routes/help.faq.tsx"),
  readSource("../../src/components/layout/footer.tsx"),
  readSource("../../src/components/walkthruism/global-game-search.tsx"),
  readSource("../../src/components/walkthruism/advanced-query-builder.tsx"),
  readSource("../../vite.config.ts"),
  readSource("../security/public-header-audit.mjs"),
  readSource("./accessibility-audit.mjs"),
  readSource("../../src/components/layout/mobile-nav.tsx"),
  readSource("../../src/lib/navigation-copy.ts"),
  readSource("../../src/components/layout/site-shell.tsx"),
  readSource("../../src/styles/clean-archive.css"),
]);

test("Help FAQ uses valid semantic question and answer structure", () => {
  assert.doesNotMatch(faq, /<\/?(?:dl|dt|dd)\b/);
  assert.match(faq, /<h3\b/);
  assert.match(faq, /<p\b/);
});

test("compact ecosystem footer keeps navigation links distinguishable without color", () => {
  assert.match(footer, /className="clean-footer__links"/);
  assert.match(footer, /subdomains\.walkthruism\.url/);
  assert.match(footer, /subdomains\.botforge\.url/);
  assert.match(footer, /subdomains\.help\.url/);
  assert.match(cleanArchiveStyles, /\.clean-footer__links a,[\s\S]*?text-decoration:\s*underline/);
  assert.match(cleanArchiveStyles, /\.clean-footer__legal a[\s\S]*?text-decoration:\s*underline/);
});

test("catalog result count uses the normal text contrast token", () => {
  const marker = gameSearch.indexOf('data-testid="filter-count"');
  assert.notEqual(marker, -1);
  const block = gameSearch.slice(marker, marker + 350);
  assert.match(block, /text-muted-foreground/);
  assert.doesNotMatch(block, /text-muted-foreground\/80/);
});

test("dynamic query-builder controls have explicit accessible names", () => {
  for (const name of [
    "field",
    "operator",
    "platform",
    "status",
    "value",
    "genre",
  ]) {
    assert.ok(
      queryBuilder.includes("Condition ${i + 1} " + name),
      `missing accessible name for query-builder ${name}`,
    );
  }
});

test("catalog status and business-model filters have accessible names", () => {
  assert.match(gameSearch, /aria-label="Filter by game status"/);
  assert.match(gameSearch, /aria-label="Filter by business model"/);
});


test("local QA preview allows only the owned Atokata hostnames", () => {
  assert.match(viteConfig, /allowedHosts:\s*\[/);
  assert.match(viteConfig, /"atokata\.my\.id"/);
  assert.match(viteConfig, /"help\.atokata\.my\.id"/);
  assert.match(viteConfig, /"botforge\.atokata\.my\.id"/);
  assert.match(viteConfig, /"walkthruism\.atokata\.my\.id"/);
  assert.doesNotMatch(viteConfig, /^\s*allowedHosts\s*:\s*true\b/m);
});


test("local security audit resolves homepage, nested pages, and SEO endpoints to the branch preview", () => {
  assert.match(headerAudit, /request\(auditUrl\(domain\.url \+ "\/"\)/);
  assert.match(headerAudit, /request\(auditUrl\(domain\.url \+ route\)/);
  assert.match(headerAudit, /request\(auditUrl\(domain\.url \+ endpoint\)/);
  assert.match(headerAudit, /if \(auditLocal\)/);
});


test("local axe checks install the branch build stylesheet rather than scanning unstyled HTML", () => {
  assert.match(accessibilityAudit, /async function installLocalStylesheetBundles\(page\)/);
  assert.match(accessibilityAudit, /fetch\(localAssetUrl/);
  assert.match(accessibilityAudit, /page\.addStyleTag\(\{ content: css \}\)/);
  assert.match(accessibilityAudit, /installLocalStylesheetBundles\(page\)/);
});


test("Walkthruism exposes all primary destinations in mobile navigation", () => {
  for (const route of [
    "/walkthruism",
    "/walkthruism/games",
    "/walkthruism/guides",
    "/walkthruism/calculator",
    "/walkthruism/taxonomy",
  ]) {
    assert.ok(mobileNav.includes(`to: "${route}"`), `missing mobile route ${route}`);
  }
  assert.match(siteShell, /variant === "walkthruism"/);
  assert.match(mobileNav, /item\.to === "\/walkthruism"/);
  assert.match(mobileNav, /copy\.mobileNavigation\[variant\]/);
  assert.match(mobileNav, /getSiteNavigationCopy\(lang\)/);
  assert.match(navigationCopy, /walkthruism: "Walkthruism mobile navigation"/);
});
