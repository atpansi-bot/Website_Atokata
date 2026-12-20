import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_LANGUAGE, LANGUAGES, setLanguage, translations, type Language } from "./i18n.ts";
import { getSiteNavigationCopy } from "./navigation-copy.ts";

describe("i18n localization", () => {
  it("defaults to english as requested", () => {
    assert.equal(DEFAULT_LANGUAGE, "en");
  });

  it("provides four target languages: english, javanese, indonesian, and japanese", () => {
    const codes = LANGUAGES.map((l) => l.code);
    assert.deepEqual(codes, ["en", "jv", "id", "ja"]);
  });

  it("has matching dictionary structure across all languages", () => {
    const langs: Language[] = ["en", "jv", "id", "ja"];
    for (const lang of langs) {
      assert.ok(translations[lang], `translations for ${lang} must exist`);
      assert.ok(translations[lang].nav.home, `nav.home must exist for ${lang}`);
      assert.ok(translations[lang].home.introTitle, `home.introTitle must exist for ${lang}`);
      assert.ok(translations[lang].contact.sendButton, `contact.sendButton must exist for ${lang}`);
      assert.ok(translations[lang].footer.mainTagline, `footer.mainTagline must exist for ${lang}`);
    }
  });

  it("localizes brand descriptors and navigation landmarks for all four languages", () => {
    const variants = ["main", "help", "walkthruism", "botforge"] as const;
    for (const lang of LANGUAGES.map((option) => option.code)) {
      const copy = getSiteNavigationCopy(lang);
      for (const variant of variants) {
        assert.ok(copy.brand[variant].descriptor, `${lang} ${variant} descriptor must exist`);
        assert.ok(copy.brand[variant].aria, `${lang} ${variant} brand label must exist`);
        assert.ok(copy.headerNavigation[variant], `${lang} ${variant} header label must exist`);
        assert.ok(copy.mobileNavigation[variant], `${lang} ${variant} mobile label must exist`);
      }
      assert.ok(copy.botforge.workspace, `${lang} Botforge workspace label must exist`);
      assert.ok(copy.botforge.guidelines, `${lang} Botforge guidelines label must exist`);
      assert.ok(copy.botforge.projectNotes, `${lang} Botforge project label must exist`);
      assert.ok(copy.botforge.project, `${lang} Botforge mobile project label must exist`);
    }
    assert.notEqual(getSiteNavigationCopy("en").botforge.workspace, getSiteNavigationCopy("ja").botforge.workspace);
    assert.notEqual(getSiteNavigationCopy("en").botforge.workspace, getSiteNavigationCopy("id").botforge.workspace);
  });

  it("updates active language without throwing in server/test environment", () => {
    setLanguage("jv");
    assert.ok(true);
    setLanguage("en");
  });
});
