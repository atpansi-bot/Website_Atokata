import { parseContact, type ContactInput } from "./schema.ts";
import { sanitizeInputString } from "../security/api-security.server.ts";
import { siteConfig, subdomains } from "../../data/site.ts";

type RateBucket = { timestamps: number[]; lastSeenAt: number };

const windows = new Map<string, RateBucket>();
const MAX_PER_HOUR = 5;
const WINDOW_MS = 60 * 60 * 1000;
const BUCKET_IDLE_TTL_MS = 24 * 60 * 60 * 1000;
const BUCKET_CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastBucketCleanupAt = 0;

function pruneExpiredContactBuckets(now: number): void {
  if (now - lastBucketCleanupAt < BUCKET_CLEANUP_INTERVAL_MS) return;
  lastBucketCleanupAt = now;

  for (const [key, bucket] of windows) {
    if (now - bucket.lastSeenAt > BUCKET_IDLE_TTL_MS) windows.delete(key);
  }
}

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return ip;
}

function allow(key: string): boolean {
  const now = Date.now();
  pruneExpiredContactBuckets(now);
  const bucket = windows.get(key) ?? { timestamps: [], lastSeenAt: now };
  bucket.lastSeenAt = now;
  bucket.timestamps = bucket.timestamps.filter((time) => now - time < WINDOW_MS);
  if (bucket.timestamps.length >= MAX_PER_HOUR) {
    windows.set(key, bucket);
    return false;
  }
  bucket.timestamps.push(now);
  windows.set(key, bucket);
  return true;
}

const allowedHosts = new Set([
  siteConfig.canonicalHost,
  `www.${siteConfig.canonicalHost}`,
  ...Object.values(subdomains).map((site) => new URL(site.url).hostname),
]);

function requestHostname(request: Request): string {
  const rawHost =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    new URL(request.url).host;
  try {
    return new URL(`https://${rawHost.split(",")[0]?.trim()}`).hostname.toLowerCase();
  } catch {
    return new URL(request.url).hostname.toLowerCase();
  }
}

export function isContactOriginAllowed(request: Request): boolean {
  const targetHost = requestHostname(request);
  const isLocal = targetHost === "localhost" || targetHost === "127.0.0.1";
  if (!isLocal && !allowedHosts.has(targetHost)) return false;

  const origin = request.headers.get("origin");
  // Browser form submissions in production must carry a verifiable Origin.
  if (!origin) return isLocal;

  try {
    const parsedOrigin = new URL(origin);
    const originIsLocal =
      parsedOrigin.hostname === "localhost" || parsedOrigin.hostname === "127.0.0.1";
    if (isLocal && originIsLocal) {
      return parsedOrigin.protocol === "http:" || parsedOrigin.protocol === "https:";
    }

    return (
      parsedOrigin.protocol === "https:" &&
      allowedHosts.has(parsedOrigin.hostname.toLowerCase()) &&
      parsedOrigin.hostname.toLowerCase() === targetHost
    );
  } catch {
    return false;
  }
}

export type ContactResult =
  | { ok: true; id: string; forwarded: boolean }
  | { ok: false; error: string; fields?: Record<string, string> };

export async function handleContact(request: Request, raw: unknown): Promise<ContactResult> {
  if (!isContactOriginAllowed(request)) {
    return { ok: false, error: "Permintaan ditolak." };
  }

  const parsed = parseContact(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fields[key]) fields[key] = issue.message;
    }
    return { ok: false, error: "Periksa isian formulir.", fields };
  }

  const data: ContactInput = {
    ...parsed.data,
    name: sanitizeInputString(parsed.data.name),
    contact: sanitizeInputString(parsed.data.contact),
    subject: sanitizeInputString(parsed.data.subject),
    message: sanitizeInputString(parsed.data.message),
  };
  if (data.company) {
    return { ok: true, id: "ignored", forwarded: false };
  }

  const webhook = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (!webhook) {
    return {
      ok: false,
      error: "Formulir kontak sedang tidak tersedia. Gunakan kanal sosial yang tercantum di situs.",
    };
  }

  const key = clientKey(request);
  if (!allow(key)) {
    return { ok: false, error: "Terlalu banyak pesan. Coba lagi nanti." };
  }

  const id = `c_${Date.now().toString(36)}`;
  let forwarded = false;

  if (webhook) {
    try {
      const payload = payloadForWebhook(id, data, webhook);
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      });
      forwarded = response.ok;
      if (!response.ok) {
        console.info("[contact] webhook_failed", { id, status: response.status });
        return {
          ok: false,
          error: "Pesan belum berhasil diteruskan. Coba kembali atau gunakan kanal sosial.",
        };
      }
    } catch (error) {
      console.info("[contact] webhook_error", {
        id,
        reason: error instanceof Error ? error.name : "error",
      });
      return {
        ok: false,
        error: "Pesan belum berhasil diteruskan. Coba kembali atau gunakan kanal sosial.",
      };
    }
  }

  console.info("[contact] accepted", {
    id,
    category: data.category,
    project: data.project || null,
    forwarded,
  });

  return forwarded
    ? { ok: true, id, forwarded }
    : { ok: false, error: "Pesan belum berhasil diteruskan. Coba kembali atau gunakan kanal sosial." };
}

export function payloadForWebhook(id: string, data: ContactInput, webhookUrl: string) {
  const isDiscord = webhookUrl.includes("discord.com/api/webhooks");
  const isSlack = webhookUrl.includes("hooks.slack.com");

  if (isDiscord) {
    const fields = [
      { name: "Pengirim", value: data.name || "-", inline: true },
      { name: "Kontak", value: data.contact || "-", inline: true },
      { name: "Kategori", value: data.category || "-", inline: true },
    ];
    if (data.project) {
      fields.push({ name: "Proyek", value: data.project, inline: true });
    }

    return {
      username: "Atokata Contact",
      content: `**[Pesan Kontak Baru]**\n**Dari:** ${data.name} (${data.contact})\n**Kategori:** ${data.category}${data.project ? ` | **Proyek:** ${data.project}` : ""}\n**Subjek:** ${data.subject}\n**Pesan:**\n${data.message}`,
      embeds: [
        {
          title: data.subject || "Pesan Baru",
          description: data.message.length > 2000 ? `${data.message.slice(0, 1997)}...` : data.message,
          color: 0x22c55e,
          fields,
          footer: { text: `ID: ${id}` },
          timestamp: new Date().toISOString(),
        },
      ],
    };
  }

  if (isSlack) {
    return {
      text: `*[Pesan Kontak Baru]*\n*Dari:* ${data.name} (${data.contact})\n*Subjek:* ${data.subject}\n*Pesan:*\n${data.message}`,
    };
  }

  return {
    id,
    name: data.name,
    contact: data.contact,
    subject: data.subject,
    category: data.category,
    project: data.project || null,
    message: data.message,
    receivedAt: new Date().toISOString(),
    content: `[Pesan Kontak] ${data.name} (${data.contact}): ${data.subject} - ${data.message}`,
    text: `[Pesan Kontak] ${data.name} (${data.contact}): ${data.subject} - ${data.message}`,
  };
}
