import { parseContact, type ContactInput } from "./schema";

type RateBucket = { timestamps: number[] };

const windows = new Map<string, RateBucket>();
const MAX_PER_HOUR = 5;
const WINDOW_MS = 60 * 60 * 1000;

function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  return ip;
}

function allow(key: string): boolean {
  const now = Date.now();
  const bucket = windows.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((time) => now - time < WINDOW_MS);
  if (bucket.timestamps.length >= MAX_PER_HOUR) {
    windows.set(key, bucket);
    return false;
  }
  bucket.timestamps.push(now);
  windows.set(key, bucket);
  return true;
}

function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return true;
  try {
    const originHost = new URL(origin).host;
    return originHost === host || originHost.endsWith(".atokata.my.id") || host.endsWith(".atokata.my.id");
  } catch {
    return false;
  }
}

export type ContactResult =
  | { ok: true; id: string; forwarded: boolean }
  | { ok: false; error: string; fields?: Record<string, string> };

export async function handleContact(request: Request, raw: unknown): Promise<ContactResult> {
  if (!originAllowed(request)) {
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

  const data = parsed.data;
  if (data.company) {
    return { ok: true, id: "ignored", forwarded: false };
  }

  const key = clientKey(request);
  if (!allow(key)) {
    return { ok: false, error: "Terlalu banyak pesan. Coba lagi nanti." };
  }

  const id = `c_${Date.now().toString(36)}`;
  const webhook = process.env.CONTACT_WEBHOOK_URL?.trim();
  let forwarded = false;

  if (webhook) {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payloadForWebhook(id, data)),
      });
      forwarded = response.ok;
      if (!response.ok) {
        console.info("[contact] webhook_failed", { id, status: response.status });
      }
    } catch (error) {
      console.info("[contact] webhook_error", {
        id,
        reason: error instanceof Error ? error.name : "error",
      });
    }
  }

  console.info("[contact] accepted", {
    id,
    category: data.category,
    project: data.project || null,
    forwarded,
  });

  return { ok: true, id, forwarded };
}

function payloadForWebhook(id: string, data: ContactInput) {
  return {
    id,
    name: data.name,
    contact: data.contact,
    subject: data.subject,
    category: data.category,
    project: data.project || null,
    message: data.message,
    receivedAt: new Date().toISOString(),
  };
}
