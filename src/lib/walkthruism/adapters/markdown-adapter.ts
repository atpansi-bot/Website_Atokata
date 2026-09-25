import { readFile, readdir, access } from "node:fs/promises";
import { join } from "node:path";
import type { DataSourceAdapter, AdapterResult } from "./types.ts";
import { AdapterUnavailableError } from "./types.ts";
import { runAdapterLoad } from "./base.ts";

export interface MarkdownDoc {
  slug: string;
  title: string;
  summary: string;
  body: string;
  path: string;
}

/**
 * GitHub Markdown content (guides / archive notes). Not a game SPOF.
 */
export class MarkdownAdapter implements DataSourceAdapter<MarkdownDoc> {
  readonly kind = "markdown" as const;
  origin: string;
  private readonly dir: string;

  constructor(dir: string) {
    this.dir = dir;
    this.origin = dir;
  }

  async fetch(): Promise<MarkdownDoc[]> {
    try {
      await access(this.dir);
    } catch {
      throw new AdapterUnavailableError(`Markdown dir missing: ${this.dir}`, "markdown");
    }
    const files = (await readdir(this.dir)).filter((f) => f.endsWith(".md"));
    const docs: MarkdownDoc[] = [];
    for (const f of files) {
      const path = join(this.dir, f);
      const body = await readFile(path, "utf8");
      const slug = f.replace(/\.md$/, "");
      const titleMatch = body.match(/^#\s+(.+)$/m);
      const title = titleMatch ? titleMatch[1].trim() : slug;
      const summary = body
        .replace(/^#.*$/m, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 200);
      docs.push({ slug, title, summary, body, path });
    }
    return docs;
  }

  async validate(data: MarkdownDoc[]): Promise<void> {
    // Empty directory is valid (no docs yet) — allowEmpty on load
    for (const d of data) {
      if (!d.slug) throw new Error("markdown doc missing slug");
    }
  }

  async normalize(data: MarkdownDoc[]): Promise<MarkdownDoc[]> {
    return data.map((d) => ({
      ...d,
      slug: d.slug.trim(),
      title: d.title.trim(),
      summary: d.summary.trim(),
    }));
  }

  load(): Promise<AdapterResult<MarkdownDoc>> {
    return runAdapterLoad(this, { allowEmpty: true });
  }
}
