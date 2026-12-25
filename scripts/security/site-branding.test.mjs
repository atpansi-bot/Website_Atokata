import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (path) => readFileSync(path, "utf8");

test("homepage artwork carousel uses the original artwork embeds", () => {
  const home = read("src/routes/index.tsx");
  assert.ok(home.includes('import { ArtworkFrame } from "@/components/gallery/artwork-frame";'));
  assert.ok(home.includes('className="content-carousel__item clean-art-embed"'));
  assert.ok(home.includes("priority={index === 0}"));
  assert.doesNotMatch(home, /clean-art-card|atart-header-collage/);
});

test("project cards show their real wordmarks", () => {
  const home = read("src/routes/index.tsx");
  assert.ok(home.includes('/images/walkthruism-wordmark.webp'));
  assert.ok(home.includes('/images/botforge-wordmark.webp'));
  assert.ok(home.includes('className="clean-project-card__wordmark"'));
});

test("the public projects list omits release-stage badges and artificial counts", () => {
  const projects = read("src/routes/projects.index.tsx");
  assert.doesNotMatch(projects, /Badge|releaseStageText|activeCount|Experimental|Available/);
  assert.ok(projects.includes('title: "Projects"'));
});

test("each product has its own monochrome, yellow, or blue identity in both themes", () => {
  const styles = read("src/styles/brand-identity.css");
  for (const selector of [
    ".site-shell--main",
    ".site-shell--help",
    ".site-shell--botforge",
    ".site-shell--walkthruism",
    ':root[data-theme="dark"] .site-shell--main',
    ':root[data-theme="light"] .site-shell--botforge',
    ':root[data-theme="light"] .site-shell--walkthruism',
  ]) assert.ok(styles.includes(selector), selector);
  assert.ok(styles.includes("--primary: #171717"));
  assert.ok(styles.includes("--primary: #49a5f7"));
  assert.ok(styles.includes("--primary: #f1ce34"));
  assert.ok(styles.includes(".site-shell--main .site-header__nav-link.is-active"));
  assert.ok(styles.includes(".site-shell--help .site-header__nav-link.is-active"));
  assert.ok(styles.includes("background: var(--foreground) !important"));
});

test("Atokata and Help footer text, divider, and surface follow the active theme", () => {
  const styles = read("src/styles/brand-identity.css");
  assert.ok(styles.includes(".site-shell--main .site-footer.clean-footer"));
  assert.ok(styles.includes(".site-shell--help .site-footer.clean-footer"));
  assert.ok(styles.includes("border-top: 1px solid var(--border) !important"));
  assert.ok(styles.includes("color: var(--muted-foreground) !important"));
});
