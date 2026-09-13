# Global Game Database

Canonical relational dataset for Walkthruism.

## Entities

Games · Publishers · Developers · Studios · Platforms · Engines · Genres · Tags · Modes · Regions · Languages · Releases · Versions · Ratings (on Game) · Age Ratings (on Game) · Status (on Game)

## Rule

UI must load via `@/lib/walkthruism/db/client` or `/walkthruism/data/db/*.json` — **never** hardcode game arrays in components.

## Build

```bash
npm run walkthruism:db
```

Schema: `schema.ts` (Zod). Sparse fields stay optional so no universal system is assumed.
