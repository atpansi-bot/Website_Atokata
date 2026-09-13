/** Format filtered result count — always from live array length, never hardcoded. */
export function formatGamesFound(count: number, locale = "en-US"): string {
  const n = new Intl.NumberFormat(locale).format(count);
  return count === 1 ? `${n} game found` : `${n} games found`;
}

export function countAfterFilter<T>(items: T[]): number {
  return items.length;
}
