import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { getRequestSiteContext } from "../../src/lib/site-context.ts";
import {
  detectSiteFromHost,
  browserPathToAppPath,
  appPathToBrowserPath,
} from "../../src/data/site.ts";

test("maps public subdomains to their own application paths", () => {
  assert.equal(browserPathToAppPath("/faq", "help.atokata.my.id"), "/help/faq");
  assert.equal(browserPathToAppPath("/games", "walkthruism.atokata.my.id"), "/walkthruism/games");
  assert.equal(browserPathToAppPath("/", "botforge.atokata.my.id"), "/botforge");
  assert.equal(appPathToBrowserPath("/help/faq", "help.atokata.my.id"), "/faq");
  assert.equal(appPathToBrowserPath("/walkthruism/games", "walkthruism.atokata.my.id"), "/games");
});

test("www and apex resolve to the same main-site identity", () => {
  assert.equal(detectSiteFromHost("atokata.my.id"), "main");
  assert.equal(detectSiteFromHost("www.atokata.my.id"), "main");
});

test("ordinary pages cannot be switched to another site's canonical identity by a query parameter", () => {
  const request = new Request("https://help.atokata.my.id/faq?site=main", {
    headers: { "x-forwarded-host": "help.atokata.my.id" },
  });
  const context = getRequestSiteContext(request);
  assert.equal(context.variant, "help");
  assert.equal(context.canonicalUrl, "https://help.atokata.my.id");
});

test("SEO rewrite endpoints may use the explicit site selector", () => {
  const request = new Request("https://help.atokata.my.id/sitemap.xml?site=walkthruism", {
    headers: { "x-forwarded-host": "help.atokata.my.id" },
  });
  const context = getRequestSiteContext(request);
  assert.equal(context.variant, "walkthruism");
  assert.equal(context.canonicalUrl, "https://walkthruism.atokata.my.id");
});

test("Vercel keeps www permanently redirected to the apex hostname", async () => {
  const config = JSON.parse(await readFile(new URL("../../vercel.json", import.meta.url), "utf8"));
  const redirect = config.redirects.find((item) =>
    item.source === "/:path*" &&
    item.destination === "https://atokata.my.id/:path*" &&
    item.permanent === true &&
    item.has?.some((condition) => condition.type === "host" && condition.value === "www.atokata.my.id")
  );
  assert.ok(redirect, "expected permanent www-to-apex redirect");
});
