import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const root = process.cwd();
const forbidden = [String.fromCharCode(0x2197), "Arrow" + "UpRight", "External" + "Link"];

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(?:tsx|ts)$/.test(entry.name) ? [path] : [];
  });
}

test("site source contains no diagonal external-link arrows or icons", () => {
  const files = [...sourceFiles(join(root, "src/routes")), ...sourceFiles(join(root, "src/components"))];
  const violations = [];
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const marker of forbidden) {
      if (content.includes(marker)) violations.push(relative(root, file) + ": " + marker);
    }
  }
  assert.deepEqual(violations, []);
});

test("main Hub and Help share one wordmark and the same monochrome header/footer treatment", () => {
  const [header, footer, styles] = [
    "src/components/layout/header.tsx",
    "src/components/layout/footer.tsx",
    "src/styles/clean-archive.css",
  ].map((path) => readFileSync(join(root, path), "utf8"));

  assert.ok(header.includes('variant === "main" || variant === "help"'));
  assert.ok(header.includes('src="/images/atokata-wordmark.webp"'));
  assert.ok(header.includes("siteConfig.canonicalUrl + \"/#projects\""));
  assert.ok(footer.includes('data-footer-site="hub"'));
  assert.ok(footer.includes('subdomains.help.url + "/help/faq"'));
  assert.ok(styles.includes(".site-shell--main .site-header"));
  assert.ok(styles.includes(".site-shell--help .site-header"));
  assert.ok(styles.includes("background: #0b0b0b !important"));
  assert.ok(styles.includes("background: #fff !important"));
});


test("icon-only destinations have visible labels after decorative icons are removed", () => {
  const root = process.cwd();
  const files = [...sourceFiles(join(root, "src/routes")), ...sourceFiles(join(root, "src/components"))];
  const emptyAnchors = [];
  const pattern = /<(?:Link|a)\b[^>]*>\s*<\/(?:Link|a)>/m;
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    if (pattern.test(content)) emptyAnchors.push(relative(root, file));
  }
  assert.deepEqual(emptyAnchors, []);
});
