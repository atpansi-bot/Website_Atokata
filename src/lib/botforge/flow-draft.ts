import { validateFlowSketch, type FlowSketchInput } from "./flow-compiler.ts";

export const BOTFORGE_FLOW_DRAFT_KEY = "botforge.flow-sketcher.v1";

export type FlowDraft = {
  flow: FlowSketchInput;
  sampleMessage: string;
};

const MAX_DRAFT_LENGTH = 12_288;
const MAX_SAMPLE_LENGTH = 2_000;
const INVALID_CONTROL_CHARACTERS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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

  const flow = { name, keyword, reply };
  if (Object.keys(validateFlowSketch(flow)).length > 0) return null;
  if (
    sampleMessage.length > MAX_SAMPLE_LENGTH ||
    INVALID_CONTROL_CHARACTERS.test(sampleMessage)
  ) {
    return null;
  }

  return { flow, sampleMessage };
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

/** Serialize an allow-listed draft after validating every persisted field. */
export function serializeFlowDraft(draft: FlowDraft): string {
  const normalized = normalizeDraft(draft);
  if (!normalized) {
    throw new Error("Cannot save an invalid BotForge flow draft.");
  }

  return JSON.stringify({
    version: 1,
    flow: normalized.flow,
    sampleMessage: normalized.sampleMessage,
  });
}
