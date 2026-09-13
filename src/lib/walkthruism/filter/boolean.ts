/** Pure boolean set helpers for INCLUDE / EXCLUDE engine */

export function norm(s: string): string {
  return s.trim().toLowerCase().replace(/[_-]+/g, " ");
}

export function matchesToken(list: string[], token: string): boolean {
  const n = norm(token);
  if (!n) return false;
  return (list || []).some((x) => {
    const v = norm(x);
    return v === n || v.includes(n) || n.includes(v);
  });
}

/** OR: at least one token matches */
export function matchOr(list: string[], tokens: string[]): boolean {
  if (!tokens.length) return true;
  return tokens.some((t) => matchesToken(list, t));
}

/** AND: every token matches */
export function matchAnd(list: string[], tokens: string[]): boolean {
  if (!tokens.length) return true;
  return tokens.every((t) => matchesToken(list, t));
}

/** NOT: none of the tokens match */
export function matchNot(list: string[], tokens: string[]): boolean {
  if (!tokens.length) return true;
  return tokens.every((t) => !matchesToken(list, t));
}

/** Combined bag of searchable labels on a game for unified exclude */
export function gameLabelBag(g: {
  genres: string[];
  tags: string[];
  status: string;
  businessModels?: string[];
  contentDescriptors?: string[];
}): string[] {
  return [
    ...g.genres,
    ...g.tags,
    g.status,
    ...(g.businessModels || []),
    ...(g.contentDescriptors || []),
  ];
}
