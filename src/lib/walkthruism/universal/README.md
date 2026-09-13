# Universal entity system

Every entity has `kind` + `gameId`. **Modules** list which kinds each game activates.

Default module enables only: guide, achievement, version, patch, news, dlc, expansion.

To enable characters/weapons/banners for one title, add that game to `source/game-modules.json` and supply rows in `source/universal-entities.json`. Other games stay unaffected.

This avoids forcing a Genshin-style schema onto every title.
