export type ArticleOutlineItem = {
  id: string;
  label: string;
};

/** Approximate reading time for short help pages without overstating precision. */
export function estimateReadingTime(
  paragraphs: readonly string[],
  wordsPerMinute = 200,
): number {
  const safeRate = Number.isFinite(wordsPerMinute) && wordsPerMinute > 0
    ? wordsPerMinute
    : 200;
  const words = paragraphs
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil(words / safeRate));
}

/**
 * Create lightweight in-page navigation only when there are enough content
 * blocks to justify it. Labels are excerpts of the source paragraph, not new
 * editorial headings.
 */
export function buildArticleOutline(
  paragraphs: readonly string[],
  minimumSections = 3,
  labelWordLimit = 8,
): ArticleOutlineItem[] {
  if (paragraphs.length < minimumSections) return [];

  return paragraphs.map((paragraph, index) => {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    const clipped = words.slice(0, Math.max(1, labelWordLimit)).join(" ");
    return {
      id: `help-section-${index + 1}`,
      label: words.length > labelWordLimit ? `${clipped}…` : clipped,
    };
  });
}

export function getRelatedHelpArticles<T extends { slug: string; category: string }>(
  articles: readonly T[],
  current: Pick<T, "slug" | "category">,
  limit = 3,
): T[] {
  if (!Number.isFinite(limit) || limit <= 0) return [];

  return articles
    .filter((article) => article.slug !== current.slug && article.category === current.category)
    .slice(0, Math.floor(limit));
}
