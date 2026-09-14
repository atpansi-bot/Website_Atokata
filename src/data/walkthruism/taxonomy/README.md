# Walkthruism Global Taxonomy

Extensible term lists. Add a term by appending to the relevant JSON file — do not hardcode game-specific one-offs into UI.

## Dimensions

| File | Dimension |
|------|-----------|
| genres.json | Genre |
| subgenres.json | Subgenre (`parentId` → genre id) |
| tags.json | Tags |
| features.json | Features |
| platforms.json | Platforms |
| business-models.json | Business model |
| perspective.json | Perspective |
| camera.json | Camera |
| input.json | Input |
| modes.json | Mode |
| audience.json | Audience |
| content-descriptors.json | Content |
| technology.json | Technology |
| engines.json | Engine |
| release-status.json | Release status |

## Term shape

```json
{
  "id": "string",
  "slug": "string",
  "name": "string",
  "description": "optional",
  "parentId": "optional",
  "aliases": [],
  "meta": {}
}
```

Games reference term **ids** (or resolvable names). Taxonomy is independent of which titles are in the catalog.
