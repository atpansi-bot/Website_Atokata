import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseHref } from "@tanstack/history";
import {
  browserPathToAppPath,
  appPathToBrowserPath,
  detectSiteFromHost,
  isEcosystemHost,
} from "../../data/site.ts";

describe("Subdomain path mapping", () => {
  describe("browserPathToAppPath", () => {
    it("maps help subdomain short paths to internal app paths", () => {
      assert.equal(browserPathToAppPath("/faq", "help.atokata.my.id"), "/help/faq");
      assert.equal(browserPathToAppPath("/status", "help.atokata.my.id"), "/help/status");
      assert.equal(browserPathToAppPath("/contact", "help.atokata.my.id"), "/help/contact");
      assert.equal(browserPathToAppPath("/troubleshooting", "help.atokata.my.id"), "/help/troubleshooting");
      assert.equal(browserPathToAppPath("/projects", "help.atokata.my.id"), "/help/projects");
      assert.equal(browserPathToAppPath("/search", "help.atokata.my.id"), "/help/search");
      assert.equal(browserPathToAppPath("/", "help.atokata.my.id"), "/help");
      assert.equal(browserPathToAppPath("", "help.atokata.my.id"), "/help");
      assert.equal(browserPathToAppPath("/faq", "help.atokata.id"), "/help/faq");
      assert.equal(browserPathToAppPath("/", "help.atokata.id"), "/help");
      assert.equal(detectSiteFromHost("help.atokata.id"), "help");
      assert.equal(isEcosystemHost("help.atokata.id", "help"), true);
    });

    it("does not double-prefix if already prefixed on help subdomain", () => {
      assert.equal(browserPathToAppPath("/help/faq", "help.atokata.my.id"), "/help/faq");
      assert.equal(browserPathToAppPath("/help/status", "help.atokata.my.id"), "/help/status");
      assert.equal(browserPathToAppPath("/help", "help.atokata.my.id"), "/help");
    });

    it("maps walkthruism subdomain short paths", () => {
      assert.equal(browserPathToAppPath("/games", "walkthruism.atokata.my.id"), "/walkthruism/games");
      assert.equal(browserPathToAppPath("/guides", "walkthruism.atokata.my.id"), "/walkthruism/guides");
      assert.equal(browserPathToAppPath("/", "walkthruism.atokata.my.id"), "/walkthruism");
    });

    it("maps botforge subdomain root path", () => {
      assert.equal(browserPathToAppPath("/", "botforge.atokata.my.id"), "/botforge");
    });

    it("leaves paths untouched on main hub and localhost", () => {
      assert.equal(browserPathToAppPath("/faq", "atokata.my.id"), "/faq");
      assert.equal(browserPathToAppPath("/games", "atokata.my.id"), "/games");
      assert.equal(browserPathToAppPath("/help/faq", "atokata.my.id"), "/help/faq");
      assert.equal(browserPathToAppPath("/", "localhost"), "/");
      assert.equal(browserPathToAppPath("/help/faq", "localhost"), "/help/faq");
    });
  });

  describe("appPathToBrowserPath", () => {
    it("maps help app paths to clean browser paths on help subdomain", () => {
      assert.equal(appPathToBrowserPath("/help/faq", "help.atokata.my.id"), "/faq");
      assert.equal(appPathToBrowserPath("/help/status", "help.atokata.my.id"), "/status");
      assert.equal(appPathToBrowserPath("/help/contact", "help.atokata.my.id"), "/contact");
      assert.equal(appPathToBrowserPath("/help/troubleshooting", "help.atokata.my.id"), "/troubleshooting");
      assert.equal(appPathToBrowserPath("/help/projects", "help.atokata.my.id"), "/projects");
      assert.equal(appPathToBrowserPath("/help/search", "help.atokata.my.id"), "/search");
      assert.equal(appPathToBrowserPath("/help", "help.atokata.my.id"), "/");
      assert.equal(appPathToBrowserPath("/help/", "help.atokata.my.id"), "/");
      assert.equal(appPathToBrowserPath("/help/faq", "help.atokata.id"), "/faq");
      assert.equal(appPathToBrowserPath("/help/contact", "help.atokata.id"), "/contact");
    });

    it("maps walkthruism app paths to clean browser paths on walkthruism subdomain", () => {
      assert.equal(appPathToBrowserPath("/walkthruism/games", "walkthruism.atokata.my.id"), "/games");
      assert.equal(appPathToBrowserPath("/walkthruism/guides", "walkthruism.atokata.my.id"), "/guides");
      assert.equal(appPathToBrowserPath("/walkthruism", "walkthruism.atokata.my.id"), "/");
    });

    it("leaves paths untouched on canonical main hub and localhost", () => {
      assert.equal(appPathToBrowserPath("/help/faq", "atokata.my.id"), "/help/faq");
      assert.equal(appPathToBrowserPath("/games", "atokata.my.id"), "/games");
      assert.equal(appPathToBrowserPath("/help/faq", "localhost"), "/help/faq");
    });
  });

  describe("parseHref with subdomain mapping", () => {
    it("parses mapped /help/faq location correctly with query and hash", () => {
      const hostname = "help.atokata.my.id";
      const browserUrl = "/faq?category=general#top";
      const cut = browserUrl.indexOf("?");
      const pathname = browserUrl.slice(0, cut);
      const suffix = browserUrl.slice(cut);
      const appHref = browserPathToAppPath(pathname, hostname) + suffix;

      const parsed = parseHref(appHref, undefined);
      assert.equal(parsed.pathname, "/help/faq");
      assert.equal(parsed.search, "?category=general");
      assert.equal(parsed.hash, "#top");
    });

    it("parses mapped /help/status location correctly", () => {
      const hostname = "help.atokata.my.id";
      const appHref = browserPathToAppPath("/status", hostname);
      const parsed = parseHref(appHref, undefined);
      assert.equal(parsed.pathname, "/help/status");
    });

    it("parses mapped /help/contact location correctly", () => {
      const hostname = "help.atokata.my.id";
      const appHref = browserPathToAppPath("/contact", hostname);
      const parsed = parseHref(appHref, undefined);
      assert.equal(parsed.pathname, "/help/contact");
    });
  });
});
