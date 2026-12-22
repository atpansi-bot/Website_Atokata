export const BOTFORGE_ADAPTERS = {
  discord: {
    label: "Discord",
    api: "Discord Gateway + HTTP API",
    notes: {
      en: "Use Discord's official Gateway and HTTP APIs. Enable the GUILD_MESSAGES intent; Message Content is privileged and may require application approval. Grant View Channel and Send Messages only where needed.",
      id: "Gunakan Gateway dan HTTP API resmi Discord. Aktifkan intent GUILD_MESSAGES; Message Content adalah privileged intent dan mungkin memerlukan persetujuan aplikasi. Berikan izin View Channel dan Send Messages hanya pada kanal yang diperlukan.",
    },
  },
  telegram: {
    label: "Telegram",
    api: "Telegram Bot API",
    notes: {
      en: "Use the official Telegram Bot API. Configure webhook delivery or polling in your own runtime; keep the bot token in that runtime's environment, never in this editor.",
      id: "Gunakan Telegram Bot API resmi. Atur webhook atau polling di runtime milik Anda; simpan token bot di environment runtime tersebut, bukan di editor ini.",
    },
  },
  "whatsapp-cloud-api": {
    label: "WhatsApp Cloud API",
    api: "Meta WhatsApp Cloud API",
    notes: {
      en: "Official Cloud API only. Configure your Meta app, phone number, access token, and verified webhook in your own runtime. Template-message rules may apply outside the customer-service window.",
      id: "Hanya WhatsApp Cloud API resmi. Atur aplikasi Meta, nomor telepon, access token, dan webhook terverifikasi di runtime milik Anda. Aturan template pesan dapat berlaku di luar jendela layanan pelanggan.",
    },
  },
} as const;

export type BotForgeAdapter = keyof typeof BOTFORGE_ADAPTERS;

export function isBotForgeAdapter(value: unknown): value is BotForgeAdapter {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(BOTFORGE_ADAPTERS, value);
}

export type FlowSketchInput = {
  name: string;
  platform: BotForgeAdapter;
  keyword: string;
  reply: string;
};

export type FlowSketchErrors = Partial<Record<keyof FlowSketchInput, string>>;

export type BotForgeFlowIR = {
  schemaVersion: "botforge.flow.v2";
  name: string;
  adapter: {
    id: BotForgeAdapter;
    api: string;
    officialApiOnly: true;
    setupNotes: string[];
  };
  nodes: [
    { id: "message-in"; type: "trigger.message.received"; adapter: BotForgeAdapter },
    {
      id: "keyword-check";
      type: "condition.text.contains";
      value: string;
      caseSensitive: false;
    },
    { id: "reply-out"; type: "action.message.send"; adapter: BotForgeAdapter; content: string },
  ];
  edges: [
    { from: "message-in"; to: "keyword-check" },
    { from: "keyword-check"; to: "reply-out"; when: "match" },
  ];
  execution: {
    mode: "simulation-only";
    credentialPolicy: "external-runtime-environment";
    requiredCapabilities: ["message.read", "message.send"];
  };
};

export type FlowSimulation = {
  matched: boolean;
  reply: string | null;
  explanation: "keyword-found" | "keyword-not-found";
};

const LIMITS = { name: 60, keyword: 80, reply: 2000, message: 2000 } as const;

export function validateFlowSketch(input: FlowSketchInput): FlowSketchErrors {
  const errors: FlowSketchErrors = {};
  const fields = ["name", "keyword", "reply"] as const;

  if (input.platform !== undefined && !isBotForgeAdapter(input.platform)) errors.platform = "unsupported-platform";

  for (const field of fields) {
    const value = input[field].trim();
    if (!value) {
      errors[field] = "required";
    } else if (value.length > LIMITS[field]) {
      errors[field] = "too-long";
    } else if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value)) {
      errors[field] = "invalid-control-character";
    }
  }
  return errors;
}

export function createFlowIR(input: FlowSketchInput): BotForgeFlowIR {
  // Older drafts and integrations did not store an adapter; keep their Discord default.
  const platform = input.platform ?? "discord";
  const normalizedInput = { ...input, platform };
  const errors = validateFlowSketch(normalizedInput);
  if (Object.keys(errors).length > 0) throw new Error("Flow sketch contains invalid fields.");

  const keyword = input.keyword.trim();
  const reply = input.reply.trim();
  const adapter = BOTFORGE_ADAPTERS[platform];

  return {
    schemaVersion: "botforge.flow.v2",
    name: input.name.trim(),
    adapter: {
      id: platform,
      api: adapter.api,
      officialApiOnly: true,
      setupNotes: [adapter.notes.en],
    },
    nodes: [
      { id: "message-in", type: "trigger.message.received", adapter: platform },
      { id: "keyword-check", type: "condition.text.contains", value: keyword, caseSensitive: false },
      { id: "reply-out", type: "action.message.send", adapter: platform, content: reply },
    ],
    edges: [
      { from: "message-in", to: "keyword-check" },
      { from: "keyword-check", to: "reply-out", when: "match" },
    ],
    execution: {
      mode: "simulation-only",
      credentialPolicy: "external-runtime-environment",
      requiredCapabilities: ["message.read", "message.send"],
    },
  };
}

export function simulateFlow(input: FlowSketchInput, message: string): FlowSimulation {
  const ir = createFlowIR(input);
  const boundedMessage = message.slice(0, LIMITS.message);
  const keyword = ir.nodes[1].value.toLowerCase();
  const matched = boundedMessage.toLowerCase().includes(keyword);
  return {
    matched,
    reply: matched ? ir.nodes[2].content : null,
    explanation: matched ? "keyword-found" : "keyword-not-found",
  };
}

export function createFlowTypeScript(input: FlowSketchInput): string {
  const ir = createFlowIR(input);
  const keyword = JSON.stringify(ir.nodes[1].value);
  const reply = JSON.stringify(ir.nodes[2].content);
  const name = JSON.stringify(ir.name);
  const platform = JSON.stringify(ir.adapter.id);

  return [
    "// Generated by BotForge. Review and adapt before deployment.",
    "// This is a portable starter handler, not a connected bot runtime.",
    "// Keep platform credentials in your own runtime environment.",
    "",
    'export type MessagePlatform = "discord" | "telegram" | "whatsapp-cloud-api";',
    "",
    "export type IncomingMessage = {",
    "  platform: MessagePlatform;",
    "  conversationId: string;",
    "  text: string;",
    "};",
    "",
    "export type OutgoingMessage = {",
    "  platform: MessagePlatform;",
    "  conversationId: string;",
    "  text: string;",
    "};",
    "",
    "export type SendMessage = (message: OutgoingMessage) => Promise<void>;",
    "",
    "export const flowName = " + name + ";",
    "",
    "export async function handleMessage(event: IncomingMessage, sendMessage: SendMessage): Promise<boolean> {",
    "  if (event.platform !== " + platform + ") return false;",
    "  const keyword = " + keyword + ";",
    "  const reply = " + reply + ";",
    "  if (!event.text.toLowerCase().includes(keyword.toLowerCase())) return false;",
    "  await sendMessage({ platform: event.platform, conversationId: event.conversationId, text: reply });",
    "  return true;",
    "}",
    "",
  ].join("\n");
}

export function serializeFlowIR(input: FlowSketchInput): string {
  return JSON.stringify(createFlowIR(input), null, 2);
}
