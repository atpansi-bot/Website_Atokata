import { parseFlowDraft, serializeFlowDraft, type FlowDraft } from "./flow-draft.ts";

const MAX_SHARE_TEXT_LENGTH = 8_192;
const MAX_SHARE_FRAGMENT_LENGTH = 24_000;

function encodeBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeBase64Url(value: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) throw new Error("Invalid share encoding.");
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  if (encodeBase64Url(bytes) !== value) throw new Error("Non-canonical share encoding.");
  return bytes;
}

/** Encrypt a bounded, credential-free draft. The key is carried only in the URL fragment. */
export async function encryptFlowShare(draft: FlowDraft): Promise<string> {
  const serialized = serializeFlowDraft(draft);
  if (serialized.length > MAX_SHARE_TEXT_LENGTH) {
    throw new Error("This draft is too large to share as a link. Export the JSON file instead.");
  }
  if (!globalThis.crypto?.subtle) throw new Error("Web Crypto is unavailable in this browser context.");

  const cryptoApi = globalThis.crypto;
  const key = await cryptoApi.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const plaintext = new TextEncoder().encode(serialized);
  const ciphertext = await cryptoApi.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
  const rawKey = await cryptoApi.subtle.exportKey("raw", key);
  const fragment = "bfshare=" + encodeBase64Url(iv) + "." +
    encodeBase64Url(new Uint8Array(ciphertext)) + "." +
    encodeBase64Url(new Uint8Array(rawKey));
  if (fragment.length > MAX_SHARE_FRAGMENT_LENGTH) {
    throw new Error("The encrypted share link exceeds the supported length. Export the JSON file instead.");
  }
  return fragment;
}

/** Decrypt and validate a BotForge share fragment without sending it to a server. */
export async function decryptFlowShare(hash: string): Promise<FlowDraft | null> {
  const fragment = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!fragment.startsWith("bfshare=") || fragment.length > MAX_SHARE_FRAGMENT_LENGTH) return null;
  if (!globalThis.crypto?.subtle) return null;

  try {
    const parts = fragment.slice("bfshare=".length).split(".");
    if (parts.length !== 3) return null;
    const [ivValue, ciphertextValue, keyValue] = parts;
    const iv = decodeBase64Url(ivValue);
    const ciphertext = decodeBase64Url(ciphertextValue);
    const rawKey = decodeBase64Url(keyValue);
    if (iv.length !== 12 || rawKey.length !== 32 || ciphertext.length === 0) return null;
    const key = await globalThis.crypto.subtle.importKey("raw", rawKey, { name: "AES-GCM" }, false, ["decrypt"]);
    const plaintext = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ciphertext);
    const raw = new TextDecoder().decode(plaintext);
    if (raw.length > MAX_SHARE_TEXT_LENGTH) return null;
    return parseFlowDraft(raw);
  } catch {
    return null;
  }
}
