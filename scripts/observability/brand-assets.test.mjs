import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

test("Atokata mascot assets are optimized WebP files", async () => {
  for (const path of ["public/images/atokata-mascot.webp", "public/images/atokata-mascot-compact.webp"]) {
    const bytes = await readFile(new URL(path, root));
    assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF");
    assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP");
    assert.ok((await stat(new URL(path, root))).size < 10_000);
  }
  const icon = await readFile(new URL("public/images/atokata-favicon.png", root));
  assert.equal(icon.subarray(1, 4).toString("ascii"), "PNG");
});

test("main and Help branding use the cat mascot and shared favicon", async () => {
  const [header, home, styles, favicon, document] = await Promise.all([
    read("src/components/layout/header.tsx"),
    read("src/routes/index.tsx"),
    read("src/styles/clean-archive.css"),
    read("public/favicon.svg"),
    read("src/routes/__root.tsx"),
  ]);
  assert.ok(header.includes("atokata-mascot-compact.webp"));
  assert.ok(home.includes("atokata-mascot.webp"));
  assert.ok(styles.includes(".site-brand__mascot"));
  assert.ok(favicon.includes("atokata-mascot-compact.webp"));
  assert.ok(document.includes("/images/atokata-favicon.png"));
  assert.ok(document.includes("type: \"image/png\""));
});


test("main Atokata header uses the supplied wordmark with dark-theme contrast", async () => {
  const [header, styles, bytes, metadata] = await Promise.all([
    read("src/components/layout/header.tsx"),
    read("src/styles/clean-archive.css"),
    readFile(new URL("public/images/atokata-wordmark.webp", root)),
    stat(new URL("public/images/atokata-wordmark.webp", root)),
  ]);

  assert.ok(header.includes('src="/images/atokata-wordmark.webp"'));
  assert.ok(header.includes('aria-label={brand.aria}'));
  assert.ok(styles.includes(".site-shell--main .site-brand__wordmark"));
  assert.ok(styles.includes("filter: brightness(0) invert(1)"));
  assert.equal(bytes.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(bytes.subarray(8, 12).toString("ascii"), "WEBP");
  assert.ok(metadata.size < 20_000);
});
