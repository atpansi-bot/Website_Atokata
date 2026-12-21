import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCommonsMediaSearchPage,
  buildCommonsSearchUrl,
  commonsPlainText,
  isReusableCommonsLicense,
  parseCommonsMediaResponse,
} from "../../src/lib/walkthruism/commons-media.ts";

test("only open attribution-friendly licenses pass the media filter", () => {
  for (const license of ["CC0 1.0", "CC BY 4.0", "CC BY-SA 3.0", "Public domain", "PD-US"]) {
    assert.equal(isReusableCommonsLicense(license), true, license);
  }
  for (const license of ["CC BY-NC 4.0", "CC BY-ND 4.0", "Fair use", "All rights reserved", ""]) {
    assert.equal(isReusableCommonsLicense(license), false, license);
  }
});

test("Commons metadata is rendered as plain text, not HTML", () => {
  assert.equal(commonsPlainText("<span>Atelier &amp; Co.</span>"), "Atelier & Co.");
  assert.equal(commonsPlainText("A &#39;quoted&#39; title"), "A 'quoted' title");
});

test("search URL is bounded, encoded and limited to the file namespace", () => {
  const url = new URL(buildCommonsSearchUrl("  Elden Ring  "));
  assert.equal(url.hostname, "commons.wikimedia.org");
  assert.equal(url.searchParams.get("gsrnamespace"), "6");
  assert.equal(url.searchParams.get("iiprop"), "url|extmetadata");
  assert.equal(url.searchParams.get("gsrsearch"), "Elden Ring");
  assert.equal(new URL(buildCommonsMediaSearchPage("Elden Ring")).hostname, "commons.wikimedia.org");
});

test("only allow-listed Commons pages and upload URLs are returned", () => {
  const parsed = parseCommonsMediaResponse({
    query: { pages: [
      {
        pageid: 1,
        title: "File:Example.jpg",
        imageinfo: [{
          thumburl: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/example.jpg",
          descriptionurl: "https://commons.wikimedia.org/wiki/File:Example.jpg",
          extmetadata: {
            LicenseShortName: { value: "CC BY-SA 4.0" },
            LicenseUrl: { value: "https://creativecommons.org/licenses/by-sa/4.0/" },
            Artist: { value: "<span>Example Artist</span>" },
          },
        }],
      },
      {
        pageid: 2,
        title: "File:NC.jpg",
        imageinfo: [{
          thumburl: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/nc.jpg",
          descriptionurl: "https://commons.wikimedia.org/wiki/File:NC.jpg",
          extmetadata: { LicenseShortName: { value: "CC BY-NC 4.0" } },
        }],
      },
      {
        pageid: 3,
        title: "File:External.jpg",
        imageinfo: [{
          thumburl: "https://not-wikimedia.example/external.jpg",
          descriptionurl: "https://commons.wikimedia.org/wiki/File:External.jpg",
          extmetadata: { LicenseShortName: { value: "CC0 1.0" } },
        }],
      },
    ] },
  });

  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].title, "Example.jpg");
  assert.equal(parsed[0].artist, "Example Artist");
  assert.equal(parsed[0].license, "CC BY-SA 4.0");
});

test("malformed or empty responses return an empty collection", () => {
  assert.deepEqual(parseCommonsMediaResponse(null), []);
  assert.deepEqual(parseCommonsMediaResponse({ query: { pages: "invalid" } }), []);
});
