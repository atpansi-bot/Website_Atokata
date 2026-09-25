/**
 * Parse GitHub Markdown guides with YAML-like frontmatter and standard sections.
 *
 * Expected structure (headings):
 *   Title (H1 or frontmatter)
 *   Summary, Requirements, Preparation, Steps, Tips, Warnings,
 *   Related Content, Sources, Last Updated
 */
const SECTION_ALIASES = {
  summary: ["summary", "ringkasan"],
  requirements: ["requirements", "persyaratan", "prerequisites"],
  preparation: ["preparation", "persiapan"],
  steps: ["steps", "langkah", "walkthrough"],
  tips: ["tips", "petunjuk"],
  warnings: ["warnings", "peringatan", "cautions"],
  related: ["related content", "related", "konten terkait"],
  sources: ["sources", "sumber", "references"],
  updated: ["last updated", "updated", "diperbarui"],
};

function parseFrontmatter(raw) {
  if (!raw.startsWith("---")) return { meta: {}, body: raw };
  const end = raw.indexOf("\n---", 3);
  if (end < 0) return { meta: {}, body: raw };
  const fm = raw.slice(3, end).trim();
  const body = raw.slice(end + 4).replace(/^\s*\n/, "");
  const meta = {};
  for (const line of fm.split("\n")) {
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    let v = m[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    if (v.startsWith("[") && v.endsWith("]")) {
      v = v
        .slice(1, -1)
        .split(",")
        .map((x) => x.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    }
    meta[m[1]] = v;
  }
  return { meta, body };
}

function splitSections(body) {
  const lines = body.split(/\r?\n/);
  const sections = [];
  let current = { heading: "_preamble", body: [] };
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.+)$/);
    const h1 = line.match(/^#\s+(.+)$/);
    if (h2 || (h1 && sections.length === 0 && current.body.length === 0)) {
      if (h1 && !h2) {
        // title h1 handled separately
        current = { heading: "_title", body: [], title: h1[1].trim() };
        sections.push(current);
        current = { heading: "_preamble", body: [] };
        continue;
      }
      if (current.body.length || current.heading !== "_preamble") {
        sections.push({
          heading: current.heading,
          body: current.body.join("\n").trim(),
          title: current.title,
        });
      }
      current = { heading: h2[1].trim(), body: [] };
    } else {
      current.body.push(line);
    }
  }
  if (current.body.length || current.heading !== "_preamble") {
    sections.push({
      heading: current.heading,
      body: current.body.join("\n").trim(),
      title: current.title,
    });
  }
  return sections;
}

function matchKind(heading) {
  const h = heading.toLowerCase().trim();
  for (const [kind, aliases] of Object.entries(SECTION_ALIASES)) {
    if (aliases.some((a) => h === a || h.startsWith(a))) return kind;
  }
  return null;
}

export function parseGuideMarkdown(raw, fallbackSlug) {
  const { meta, body } = parseFrontmatter(raw);
  const parts = splitSections(body);
  let title = meta.title || fallbackSlug;
  const structured = {
    summary: meta.summary || "",
    requirements: "",
    preparation: "",
    steps: "",
    tips: "",
    warnings: "",
    relatedContent: "",
    sourcesText: "",
    lastUpdated: meta.updatedAt || meta.updated || meta.lastUpdated || "",
  };
  const extraSections = [];
  for (const p of parts) {
    if (p.heading === "_title" && p.title) {
      title = p.title;
      continue;
    }
    if (p.heading === "_preamble" && p.body && !structured.summary) {
      structured.summary = p.body.split("\n")[0].slice(0, 280);
      continue;
    }
    const kind = matchKind(p.heading);
    if (kind === "summary") structured.summary = p.body;
    else if (kind === "requirements") structured.requirements = p.body;
    else if (kind === "preparation") structured.preparation = p.body;
    else if (kind === "steps") structured.steps = p.body;
    else if (kind === "tips") structured.tips = p.body;
    else if (kind === "warnings") structured.warnings = p.body;
    else if (kind === "related") structured.relatedContent = p.body;
    else if (kind === "sources") structured.sourcesText = p.body;
    else if (kind === "updated") structured.lastUpdated = p.body.split("\n")[0].trim();
    else if (p.body) {
      extraSections.push({ heading: p.heading, body: p.body });
    }
  }

  const sections = [];
  const order = [
    ["Requirements", structured.requirements],
    ["Preparation", structured.preparation],
    ["Steps", structured.steps],
    ["Tips", structured.tips],
    ["Warnings", structured.warnings],
    ["Related Content", structured.relatedContent],
  ];
  let pos = 1;
  for (const [heading, body] of order) {
    if (body) sections.push({ position: pos++, heading, body });
  }
  for (const e of extraSections) {
    sections.push({ position: pos++, heading: e.heading, body: e.body });
  }

  const sources = [];
  if (structured.sourcesText) {
    for (const line of structured.sourcesText.split("\n")) {
      const t = line.replace(/^[-*]\s+/, "").trim();
      if (!t) continue;
      const link = t.match(/\[([^\]]+)\]\(([^)]+)\)/);
      if (link) sources.push({ label: link[1], href: link[2] });
      else sources.push({ label: t });
    }
  }
  if (Array.isArray(meta.sources)) {
    for (const s of meta.sources) sources.push(typeof s === "string" ? { label: s } : s);
  }

  const date = meta.updated_at || meta.updatedAt || structured.lastUpdated || "";

  return {
    id: meta.id || meta.slug || fallbackSlug,
    slug: meta.slug || fallbackSlug,
    title,
    summary: structured.summary || "",
    difficulty: meta.difficulty || "normal",
    content_kind: meta.category || meta.content_kind || "guide",
    category: meta.category || meta.content_kind || "guide",
    tags: Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [],
    gameSlug: meta.gameSlug || meta.game || "",
    game_id: meta.game_id || meta.gameSlug || meta.game || "",
    gameTitle: meta.gameTitle || "",
    updated_at: date,
    updatedAt: date,
    sections,
    relatedGames: asLinks(meta.relatedGames),
    relatedCharacters: asLinks(meta.relatedCharacters),
    relatedBosses: asLinks(meta.relatedBosses),
    relatedStages: asLinks(meta.relatedStages),
    relatedWeapons: asLinks(meta.relatedWeapons),
    sources,
    bodyMarkdown: true,
    markdownPath: `walkthruism/content/guides/${fallbackSlug}.md`,
  };
}

function asLinks(v) {
  if (!v) return [];
  if (Array.isArray(v)) {
    return v.map((x) => (typeof x === "string" ? { slug: x } : x));
  }
  return [];
}
