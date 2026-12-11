/**
 * A deliberately narrow payload normalizer for prototype webhook workers.
 * It accepts plain objects and emits only known text fields. Output escaping
 * remains the responsibility of the final destination renderer.
 */
export type SanitizedWebhookTextPayload = Partial<
  Record<"content" | "title" | "description" | "username", string>
>;

const FIELD_LIMITS = {
  content: 2_000,
  title: 256,
  description: 4_096,
  username: 80,
} as const;

/**
 * Normalize a small text-only webhook payload without executing accessors,
 * preserving unknown properties, or accepting class instances.
 *
 * Returns null when the input is not a plain object or contains no usable
 * allow-listed text fields.
 */
export function sanitizeWebhookTextPayload(input: unknown): SanitizedWebhookTextPayload | null {
  if (input === null || typeof input !== "object" || Array.isArray(input)) return null;

  const prototype = Object.getPrototypeOf(input);
  if (prototype !== Object.prototype && prototype !== null) return null;

  const source = input as Record<string, unknown>;
  const output: SanitizedWebhookTextPayload = {};

  for (const field of Object.keys(FIELD_LIMITS) as (keyof typeof FIELD_LIMITS)[]) {
    const descriptor = Object.getOwnPropertyDescriptor(source, field);
    if (!descriptor || !("value" in descriptor) || typeof descriptor.value !== "string") continue;

    const value = descriptor.value
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, FIELD_LIMITS[field]);

    if (value) output[field] = value;
  }

  return Object.keys(output).length ? output : null;
}
