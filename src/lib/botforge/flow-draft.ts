import { isBotForgeAdapter, type BotForgeAdapter, type FlowSketchInput } from "./flow-compiler.ts";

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

/** Keep bounded in-progress drafts; execution validation stays in flow-compiler. */
function normalizeDraft(value: unknown, version: 1 | 2): FlowDraft | null {
  if (!isRecord(value) || !isRecord(value.flow)) return null;
  const { name, keyword, reply } = value.flow;
  const { sampleMessage } = value;
  const rawPlatform = value.flow.platform;
  const platform: unknown = rawPlatform === undefined && version === 1 ? "discord" : rawPlatform;

  if (
    typeof name !== "string" ||
    typeof keyword !== "string" ||
    typeof reply !== "string" ||
    typeof sampleMessage !== "string" ||
    !isBotForgeAdapter(platform)
  ) return null;

  if (
    name.length > FIELD_LIMITS.name ||
    keyword.length > FIELD_LIMITS.keyword ||
    reply.length > FIELD_LIMITS.reply ||
    sampleMessage.length > FIELD_LIMITS.sampleMessage
  ) return null;

  return {
    flow: { name, platform, keyword, reply },
    sampleMessage,
  };
}

export function createDefaultFlowDraft(): FlowDraft {
  return {
    flow: {
      name: "Support handoff",
      platform: "discord",
      keyword: "!help",
      reply: "Hi! Start here: https://help.atokata.my.id",
    },
    sampleMessage: "Could someone point me to !HELP?",
  };
}

/** Read v1 drafts as Discord drafts; all new writes use v2. */
export function parseFlowDraft(raw: string | null): FlowDraft | null {
  if (!raw || raw.length > MAX_DRAFT_LENGTH) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || (value.version !== 1 && value.version !== 2)) return null;
    return normalizeDraft(value, value.version);
  } catch {
    return null;
  }
}

export function serializeFlowDraft(draft: FlowDraft): string {
  const normalized = normalizeDraft({ flow: draft.flow, sampleMessage: draft.sampleMessage }, 2);
  if (!normalized) throw new Error("Cannot save a malformed or oversized BotForge flow draft.");
  return JSON.stringify({ version: 2, flow: normalized.flow, sampleMessage: normalized.sampleMessage });
}
