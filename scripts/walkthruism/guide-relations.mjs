/**
 * Resolve guide references against the catalog's canonical game IDs and slugs.
 * Source sheets historically used game_id while Markdown uses gameSlug.
 */
export function resolveGuideGameReference(guide, games) {
  const reference = String(
    guide.gameSlug || guide.game_id || guide.gameId || guide.game?.slug || "",
  ).trim();
  if (!reference) return { slug: "", title: "" };

  const matched = games.find((game) => game.slug === reference || game.id === reference);
  return matched
    ? { slug: matched.slug, title: matched.title }
    : { slug: reference, title: guide.gameTitle || guide.game?.title || "" };
}
