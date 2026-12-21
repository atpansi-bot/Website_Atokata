import type { FlowSketchInput } from "./flow-compiler.ts";

export const BOTFORGE_FLOW_DRAFT_KEY = "botforge.flow-sketcher.v1";

export type FlowDraft = {
  flow: FlowSketchInput;
  sampleMessage: string;
};

const MAX_DRAFT_LENGTH = 12_288;
const FIELD_LIMITS = {
  name: 60,
  keyword: 80,
  reply: 2_000,
  sampleMessage: 2_000,
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Keep drafts in progress, including temporarily empty fields. Validation for
 * execution remains in flow-compiler; persistence only enforces safe bounds.
 */
function normalizeDraft(value: unknown): FlowDraft | null {
  if (!isRecord(value) || !isRecord(value.flow)) return null;

  const { name, keyword, reply } = value.flow;
  const { sampleMessage } = value;

  if (
    typeof name !== "string" ||
    typeof keyword !== "string" ||
    typeof reply !== "string" ||
    typeof sampleMessage !== "string"
  ) {
    return null;
  }

  if (
    name.length > FIELD_LIMITS.name ||
    keyword.length > FIELD_LIMITS.keyword ||
    reply.length > FIELD_LIMITS.reply ||
    sampleMessage.length > FIELD_LIMITS.sampleMessage
  ) {
    return null;
  }

  return {
    flow: { name, keyword, reply },
    sampleMessage,
  };
}

export function createDefaultFlowDraft(): FlowDraft {
  return {
    flow: {
      name: "Support handoff",
      keyword: "!help",
      reply: "Hi! Start here: https://help.atokata.my.id",
    },
    sampleMessage: "Could someone point me to !HELP?",
  };
}

/** Parse only the current, versioned draft format; malformed data is ignored. */
export function parseFlowDraft(raw: string | null): FlowDraft | null {
  if (!raw || raw.length > MAX_DRAFT_LENGTH) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value.version !== 1) return null;
    return normalizeDraft(value);
  } catch {
    return null;
  }
}

/** Serialize a bounded, allow-listed local draft, including work in progress. */
export function serializeFlowDraft(draft: FlowDraft): string {
  const normalized = normalizeDraft(draft);
  if (!normalized) {
    throw new Error("Cannot save a malformed or oversized BotForge flow draft.");
  }

  return JSON.stringify({
    version: 1,
    flow: normalized.flow,
    sampleMessage: normalized.sampleMessage,
  });
}
