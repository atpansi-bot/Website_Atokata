import test from "node:test";
import assert from "node:assert/strict";
import {
  parseCsvByHeaders,
  parseSheetGrid,
  mapRawRowToGameRecord,
  normalizeHeaderKey,
  normalizeTabKey,
  SUPPORTED_SHEET_TABS,
  GoogleSheetsAdapter,
} from "../../src/lib/walkthruism/adapters/google-sheets-adapter.ts";
import {
  verifyWebhookAuth,
  processGoogleSheetsSync,
} from "../../src/lib/walkthruism/google-sheets-sync.server.ts";

test("Google Sheets - Header name normalization is robust and case-insensitive", () => {
  assert.equal(normalizeHeaderKey("Release Year"), "release_year");
  assert.equal(normalizeHeaderKey("  Game Title / Judul  "), "game_title_judul");
  assert.equal(normalizeHeaderKey("METACRITIC-SCORE"), "metacritic_score");
  assert.equal(normalizeHeaderKey("Content_Visibility"), "content_visibility");
});

test("Google Sheets - Normalizes tab names to canonical keys across 22 entities", () => {
  assert.equal(SUPPORTED_SHEET_TABS.length, 22);
  assert.equal(normalizeTabKey("Games"), "games");
  assert.equal(normalizeTabKey("Character_Abilities"), "character_abilities");
  assert.equal(normalizeTabKey("Boss_Phases"), "boss_phases");
  assert.equal(normalizeTabKey("Currency_Income"), "currency_income");
  assert.equal(normalizeTabKey("Tier list"), "tier_list");
  assert.equal(normalizeTabKey("Sources"), "sources");
});

test("Google Sheets - Maps row based on header names regardless of column position", () => {
  // Column order 1: Title, Slug, Metacritic, Release Year, Genres, Platforms
  const rowOrderA = {
    title: "Elden Ring",
    slug: "elden-ring",
    metacritic: "96",
    release_year: "2022",
    genres: "Action, RPG",
    platforms: "PC, PS5",
  };
  const recordA = mapRawRowToGameRecord(rowOrderA);
  assert.equal(recordA.title, "Elden Ring");
  assert.equal(recordA.release_year, 2022);
  assert.equal(recordA.metacritic, 96);
  assert.deepEqual(recordA.genres, ["Action", "RPG"]);
  assert.deepEqual(recordA.platforms, ["PC", "PS5"]);

  // Column order 2 (scrambled): Genres first, Year second, Title last
  const rowOrderB = {
    genres: "Metroidvania | Platformer",
    tahun: "2017",
    platforms: "PC; Switch",
    judul: "Hollow Knight",
    url_slug: "hollow-knight",
    rating: "90",
  };
  const recordB = mapRawRowToGameRecord(rowOrderB);
  assert.equal(recordB.title, "Hollow Knight");
  assert.equal(recordB.slug, "hollow-knight");
  assert.equal(recordB.release_year, 2017);
  assert.equal(recordB.metacritic, 90);
  assert.deepEqual(recordB.genres, ["Metroidvania", "Platformer"]);
  assert.deepEqual(recordB.platforms, ["PC", "Switch"]);
});

test("Google Sheets - parseSheetGrid extracts rows matching headers", () => {
  const headers = ["Developer", "Judul Game", "Tahun", "Slug"];
  const rows = [
    ["FromSoftware", "Dark Souls", 2011, "dark-souls"],
    ["Team Cherry", "Hollow Knight", 2017, "hollow-knight"],
  ];

  const grid = parseSheetGrid(headers, rows);
  assert.equal(grid.length, 2);
  assert.equal(grid[0].developer, "FromSoftware");
  assert.equal(grid[0].judul_game, "Dark Souls");
  assert.equal(grid[0].tahun, 2011);
  assert.equal(grid[1].slug, "hollow-knight");
});

test("Google Sheets - parseCsvByHeaders extracts CSV with arbitrary column ordering", () => {
  const csv = [
    '"Metacritic","Title","Release Year","Slug","Genres"',
    '96,"Elden Ring",2022,"elden-ring","Action, RPG"',
    '90,"Hollow Knight",2017,"hollow-knight","Metroidvania"',
  ].join("\n");

  const parsed = parseCsvByHeaders(csv);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].title, "Elden Ring");
  assert.equal(parsed[0].metacritic, "96");
  assert.equal(parsed[0].release_year, "2022");
  assert.equal(parsed[1].title, "Hollow Knight");

  const records = parsed.map(mapRawRowToGameRecord);
  assert.equal(records[0].slug, "elden-ring");
  assert.equal(records[0].metacritic, 96);
  assert.equal(records[1].slug, "hollow-knight");
});

test("Google Sheets - Adapter constructs and supports in-memory multiTab data", async () => {
  const adapter = new GoogleSheetsAdapter({
    multiTabData: {
      games: [
        {
          id: "celeste",
          slug: "celeste",
          title: "Celeste",
          release_year: 2018,
          developer: "Maddy Makes Games",
          publisher: "Maddy Makes Games",
          summary: "Precision platformer",
          metacritic: 92,
          series_id: null,
          genres: ["Platformer"],
          platforms: ["PC", "Nintendo Switch"],
        },
      ],
      characters: [
        { id: "madeline", slug: "madeline", name: "Madeline", game_slug: "celeste" },
      ],
    },
  });

  const games = await adapter.fetch();
  assert.equal(games.length, 1);
  assert.equal(games[0].title, "Celeste");

  const multi = await adapter.fetchMultiTab();
  assert.equal(multi.games?.length, 1);
  assert.equal(multi.characters?.length, 1);
  assert.equal(multi.characters?.[0].name, "Madeline");
});

test("Google Sheets Webhook - Authentication and sync handler verification", async () => {
  process.env.WALKTRUISM_WEBHOOK_SECRET = ["test-secret-", "token-12345"].join("");

  // 1. Missing header
  const reqUnauth = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
  });
  const authRes1 = verifyWebhookAuth(reqUnauth);
  assert.equal(authRes1.authorized, false);

  // 2. Invalid token
  const reqWrong = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: { Authorization: "Bearer wrong-secret" },
  });
  const authRes2 = verifyWebhookAuth(reqWrong);
  assert.equal(authRes2.authorized, false);

  // 3. Valid token
  const reqValid = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: { Authorization: ["Bearer ", "test-secret-", "token-12345"].join("") },
  });
  const authRes3 = verifyWebhookAuth(reqValid);
  assert.equal(authRes3.authorized, true);

  // 4. Full sync processing (dryRun: true)
  const syncResult = await processGoogleSheetsSync(
    reqValid,
    {
      spreadsheetId: "sheet-test-id",
      spreadsheetName: "Walkthruism CMS",
      data: {
        games: [
          {
            Title: "Hades",
            Slug: "hades",
            "Release Year": 2020,
            Developer: "Supergiant Games",
            Publisher: "Supergiant Games",
            Genres: "Rogue-like, Action",
            Platforms: "PC, Switch",
          },
        ],
        characters: [
          { Name: "Zagreus", Slug: "zagreus", "Game Slug": "hades" },
        ],
      },
    },
    { dryRun: true },
  );

  assert.equal(syncResult.ok, true);
  assert.equal(syncResult.status, 200);
  assert.equal(syncResult.tabCounts?.games, 1);
  assert.equal(syncResult.tabCounts?.characters, 1);

  delete process.env.WALKTRUISM_WEBHOOK_SECRET;
});
