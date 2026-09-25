import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_LANGUAGE, LANGUAGES, setLanguage, translations, type Language } from "./i18n.ts";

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

  it("updates active language without throwing in server/test environment", () => {
    setLanguage("jv");
    assert.ok(true);
    setLanguage("en");
  });
});
