const COMMONS_API = "https://commons.wikimedia.org/w/api.php";

export type CommonsMediaItem = {
  id: string;
  title: string;
  imageUrl: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string | null;
  artist: string | null;
};

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

export function commonsPlainText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, code: string) => {
      const number = Number(code);
      return Number.isSafeInteger(number) && number >= 0 && number <= 0x10ffff
        ? String.fromCodePoint(number)
        : "";
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, code: string) => {
      const number = Number.parseInt(code, 16);
      return Number.isSafeInteger(number) && number >= 0 && number <= 0x10ffff
        ? String.fromCodePoint(number)
        : "";
    })
    .replace(/\s+/g, " ")
    .trim();
}

export function isReusableCommonsLicense(license: string): boolean {
  return /^(?:CC0(?:\s|$)|CC BY(?:-SA)?(?:\s|$)|Public domain(?:\b|$)|PD(?:-|:|\s|$))/i.test(license.trim());
}

function safeCommonsUrl(value: unknown, host: "upload.wikimedia.org" | "commons.wikimedia.org" | null): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (host && url.hostname !== host) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function metadataValue(metadata: Record<string, unknown>, key: string): string {
  const entry = record(metadata[key]);
  return commonsPlainText(entry?.value);
}

export function parseCommonsMediaResponse(payload: unknown, limit = 6): CommonsMediaItem[] {
  const root = record(payload);
  const query = record(root?.query);
  const pages = query?.pages;
  if (!Array.isArray(pages)) return [];

  const results: CommonsMediaItem[] = [];
  const maxResults = Math.max(0, Math.min(limit, 12));
  for (const pageValue of pages) {
    if (results.length >= maxResults) break;
    const page = record(pageValue);
    const imageInfoList = page?.imageinfo;
    if (!page || !Array.isArray(imageInfoList)) continue;
    const imageInfo = record(imageInfoList[0]);
    if (!imageInfo) continue;

    const extmetadata = record(imageInfo.extmetadata) ?? {};
    const license = metadataValue(extmetadata, "LicenseShortName");
    if (!license || !isReusableCommonsLicense(license)) continue;

    const imageUrl = safeCommonsUrl(imageInfo.thumburl ?? imageInfo.url, "upload.wikimedia.org");
    const sourceUrl = safeCommonsUrl(imageInfo.descriptionurl, "commons.wikimedia.org");
    if (!imageUrl || !sourceUrl) continue;

    const licenseUrl = safeCommonsUrl(record(extmetadata.LicenseUrl)?.value, null);
    const artist = metadataValue(extmetadata, "Artist") || metadataValue(extmetadata, "Credit") || null;
    const title = commonsPlainText(page.title).replace(/^File:/i, "") || "Wikimedia Commons file";
    results.push({
      id: String(page.pageid ?? page.title ?? sourceUrl),
      title,
      imageUrl,
      sourceUrl,
      license,
      licenseUrl,
      artist,
    });
  }
  return results;
}

export function buildCommonsSearchUrl(searchTerm: string): string {
  const url = new URL(COMMONS_API);
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: searchTerm.trim().slice(0, 120),
    gsrnamespace: "6",
    gsrlimit: "24",
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiurlwidth: "720",
    origin: "*",
  }).toString();
  return url.toString();
}

export function buildCommonsMediaSearchPage(searchTerm: string): string {
  return "https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&search=" +
    encodeURIComponent(searchTerm.trim().slice(0, 120));
}
