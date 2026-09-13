# Age-gate security model

## What the age gate is

- **UX content access control** for Walkthruism classification metadata.
- Preference may be stored in `localStorage` after the user affirms age.
- Adult mode stays off until that affirmation.

## What the age gate is not

- **Not a security barrier**
- **Not DRM**
- **Not authentication**
- **`display:none` is never security** — adult rows are not left in the DOM and hidden

## Data separation by visibility class

| Class | Default client payload | When loaded |
|-------|------------------------|-------------|
| `safe` | Yes — static import / bundle | Always |
| `mature` | No | Fetched when Mature mode is selected |
| `adult` | **No** — not in default bundle | Fetched only after age-gate affirmation in the UI |

Build outputs:

- `/walkthruism/data/search/safe.json`
- `/walkthruism/data/search/mature.json`
- `/walkthruism/data/search/adult.json`
- `/walkthruism/data/search/manifest.json`

The default `games-search-index.json` used by the app shell contains **safe documents only**.

## Honest limits

Anyone who can request the adult JSON URL can still download it on a public static host. True restriction requires server-side auth, which this product does not claim. The gate reduces accidental exposure and implements product policy for the primary UI path.
