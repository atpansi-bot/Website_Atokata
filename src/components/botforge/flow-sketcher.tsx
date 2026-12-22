import "@/styles/botforge-flow-sketcher.css";
import { useEffect, useMemo, useState } from "react";
import { ContentCarousel } from "@/components/common/content-carousel";
import { ArrowRight, Download, Play } from "lucide-react";
import {
  createDefaultFlowDraft,
  parseFlowDraft,
  serializeFlowDraft,
} from "@/lib/botforge/flow-draft";
import {
  BOTFORGE_ADAPTERS,
  createFlowTypeScript,
  isBotForgeAdapter,
  serializeFlowIR,
  simulateFlow,
  validateFlowSketch,
  type FlowSketchInput,
  type FlowSimulation,
} from "@/lib/botforge/flow-compiler";
import { loadFlowDraft, saveFlowDraft, type DraftStorage } from "@/lib/botforge/flow-draft-storage";
import { decryptFlowShare, encryptFlowShare } from "@/lib/botforge/flow-share";

type Props = { lang: string };

type ExportKind = "json" | "typescript";

type FlowPreset = {
  id: string;
  titleId: string;
  titleEn: string;
  descriptionId: string;
  descriptionEn: string;
  flow: FlowSketchInput;
  sampleMessage: string;
};

const FLOW_PRESETS: FlowPreset[] = [
  {
    id: "support",
    titleId: "Serah-terima bantuan",
    titleEn: "Support handoff",
    descriptionId: "Arahkan pertanyaan ke informasi yang dibutuhkan moderator.",
    descriptionEn: "Collect context before a moderator follows up.",
    flow: {
      name: "Support handoff",
      platform: "discord",
      keyword: "!help",
      reply: "Please describe the issue and include the steps that led to it. A moderator can follow up from there.",
    },
    sampleMessage: "Could someone help me with !HELP?",
  },
  {
    id: "rules",
    titleId: "Pengingat aturan",
    titleEn: "Rules reminder",
    descriptionId: "Gunakan Bot API resmi Telegram dengan token di runtime milik sendiri.",
    descriptionEn: "Start with the official Telegram Bot API and keep credentials in your own runtime.",
    flow: {
      name: "Rules reminder",
      platform: "telegram",
      keyword: "/help",
      reply: "Please read the server guidelines before posting. Ask a moderator if anything is unclear.",
    },
    sampleMessage: "Can someone show me /HELP?",
  },
  {
    id: "event",
    titleId: "Info acara",
    titleEn: "Event information",
    descriptionId: "Contoh alur WhatsApp yang hanya menggunakan Cloud API resmi.",
    descriptionEn: "A WhatsApp example limited to Meta's official Cloud API.",
    flow: {
      name: "Event information",
      platform: "whatsapp-cloud-api",
      keyword: "event",
      reply: "Please check the latest event details from our official information source.",
    },
    sampleMessage: "Could you share the next event details?",
  },
];

function downloadText(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function FlowSketcher({ lang }: Props) {
  const isId = lang === "id";
  const [initialDraft] = useState(createDefaultFlowDraft);
  const [flow, setFlow] = useState<FlowSketchInput>(initialDraft.flow);
  const [sampleMessage, setSampleMessage] = useState(initialDraft.sampleMessage);
  const [simulation, setSimulation] = useState<FlowSimulation | null>(null);
  const [draftReady, setDraftReady] = useState(false);
  const [draftStatus, setDraftStatus] = useState<"loading" | DraftStorage>("loading");
  const [shareStatus, setShareStatus] = useState<"idle" | "working" | "copied" | "error" | "imported">("idle");

  useEffect(() => {
    let active = true;
    const restoreDraft = async () => {
      const sharedFragment = window.location.hash.startsWith("#bfshare=");
      const shared = sharedFragment ? await decryptFlowShare(window.location.hash) : null;
      if (!active) return;

      if (shared) {
        setFlow(shared.flow);
        setSampleMessage(shared.sampleMessage);
        setShareStatus("imported");
        window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      } else if (sharedFragment) {
        setShareStatus("error");
      }

      if (!shared) {
        const stored = await loadFlowDraft();
        if (!active) return;
        const restored = parseFlowDraft(stored.raw);
        if (restored) {
          setFlow(restored.flow);
          setSampleMessage(restored.sampleMessage);
        }
        setDraftStatus(stored.storage);
      }
      setDraftReady(true);
    };
    void restoreDraft();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!draftReady) return;
    const timeout = window.setTimeout(() => {
      const serialized = serializeFlowDraft({ flow, sampleMessage });
      void saveFlowDraft(serialized).then(setDraftStatus);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [draftReady, flow, sampleMessage]);
  const errors = useMemo(() => validateFlowSketch(flow), [flow]);
  const isValid = Object.keys(errors).length === 0;

  const updateField = (field: keyof FlowSketchInput, value: string) => {
    setFlow((current) => ({ ...current, [field]: value }));
    setSimulation(null);
  };

  const resetDraft = () => {
    const defaults = createDefaultFlowDraft();
    setFlow(defaults.flow);
    setSampleMessage(defaults.sampleMessage);
    setSimulation(null);
  };

  const runSimulation = () => {
    if (!isValid) return;
    setSimulation(simulateFlow(flow, sampleMessage));
  };

  const exportFlow = (kind: ExportKind) => {
    if (!isValid) return;
    const slug =
      flow.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "botforge-flow";
    if (kind === "json") {
      downloadText(
        `${slug}.botforge.json`,
        serializeFlowIR(flow),
        "application/json",
      );
      return;
    }
    downloadText(`${slug}.ts`, createFlowTypeScript(flow), "text/typescript");
  };

  const shareFlow = async () => {
    setShareStatus("working");
    try {
      const fragment = await encryptFlowShare({ flow, sampleMessage });
      const url = new URL(window.location.href);
      url.hash = fragment;
      await navigator.clipboard.writeText(url.toString());
      setShareStatus("copied");
    } catch {
      setShareStatus("error");
    }
  };

  const message = (key: string) => {
    const labels: Record<string, { id: string; en: string }> = {
      "unsupported-platform": { id: "Platform belum didukung.", en: "This platform is not supported." },
      required: { id: "Wajib diisi.", en: "This field is required." },
      "too-long": { id: "Terlalu panjang.", en: "This field is too long." },
      "invalid-control-character": {
        id: "Karakter kontrol tidak didukung.",
        en: "Control characters are not supported.",
      },
    };
    return labels[key]?.[isId ? "id" : "en"] ?? key;
  };

  return (
    <section
      id="flow-sketcher"
      className="bf-flow"
      aria-labelledby="bf-flow-title"
    >
      <div className="bf-flow__heading">
        <div>
          <p className="bf-eyebrow">
            {isId ? "Penyusun alur" : "Flow Sketcher"}
          </p>
          <h2 id="bf-flow-title">
            {isId ? "Rancang sekali. Ekspor dengan bebas." : "Design once. Export without lock-in."}
          </h2>
        </div>
        <p>
          {isId
            ? "Pilih adapter Discord, Telegram, atau WhatsApp Cloud API resmi. Uji secara lokal, lalu ekspor IR netral-platform atau TypeScript untuk runtime milik Anda."
            : "Choose Discord, Telegram, or the official WhatsApp Cloud API. Simulate locally, then export platform-neutral IR or TypeScript for a runtime you control."}
        </p>
      </div>

      <div className="bf-flow__draft-bar">
        {draftStatus !== "loading" ? (
          <p className="bf-flow__draft-status" role="status" aria-live="polite">
            {draftStatus === "indexeddb"
              ? (isId ? "Draf tersimpan otomatis di IndexedDB." : "Draft autosaved in IndexedDB.")
              : draftStatus === "localstorage"
                ? (isId ? "Draf tersimpan di penyimpanan lokal browser." : "Draft saved in browser local storage.")
                : (isId
                    ? "Penyimpanan lokal tidak tersedia; ekspor JSON untuk menyimpan salinan."
                    : "Browser storage is unavailable; export JSON to keep a copy.")}
          </p>
        ) : null}
        <button type="button" onClick={resetDraft}>
          {isId ? "Reset draf" : "Reset draft"}
        </button>
      </div>

      <div className="bf-flow__preset-section">
        <div className="bf-flow__preset-heading">
          <span>{isId ? "Template" : "Templates"}</span>
          <p>{isId ? "Pilih pola yang paling dekat, lalu sesuaikan." : "Choose a close starting point, then adapt it."}</p>
        </div>
        <ContentCarousel label={isId ? "Template alur BotForge" : "BotForge flow templates"} className="bf-flow__presets">
          {FLOW_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="content-carousel__item bf-flow__preset"
              onClick={() => {
                setFlow(preset.flow);
                setSampleMessage(preset.sampleMessage);
                setSimulation(null);
              }}
            >
              <strong>{isId ? preset.titleId : preset.titleEn}</strong>
              <small>{isId ? preset.descriptionId : preset.descriptionEn}</small>
              <em>{isId ? "Gunakan template" : "Use template"}</em>
            </button>
          ))}
        </ContentCarousel>
      </div>

      <div
        className="bf-flow__canvas"
        aria-label={
          isId ? "Diagram alur pesan" : "Message flow diagram"
        }
      >
        <div className="bf-flow-node">
          <span>Trigger</span>
          <strong>{isId ? "Pesan diterima" : "Message received"}</strong>
          <small>{flow.platform}</small>
        </div>
        <ArrowRight className="bf-flow__arrow" aria-hidden="true" />
        <div className="bf-flow-node bf-flow-node--condition">
          <span>Condition</span>
          <strong>{isId ? "Pesan memuat kata" : "Message contains"}</strong>
          <small>{flow.keyword.trim() || "…"}</small>
        </div>
        <ArrowRight className="bf-flow__arrow" aria-hidden="true" />
        <div className="bf-flow-node bf-flow-node--action">
          <span>Action</span>
          <strong>{isId ? "Kirim balasan" : "Send reply"}</strong>
          <small>{isId ? "Saat cocok · " : "On match · "}{flow.platform}</small>
        </div>
      </div>

      <div className="bf-flow__editor">
        <div className="bf-flow__fields">
          <label className="bf-flow__field" htmlFor="bf-flow-name">
            <span>{isId ? "Nama alur" : "Flow name"}</span>
            <input
              id="bf-flow-name"
              value={flow.name}
              maxLength={60}
              onChange={(event) => updateField("name", event.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? (
              <small className="bf-flow__error">{message(errors.name)}</small>
            ) : null}
          </label>
          <label className="bf-flow__field" htmlFor="bf-flow-platform">
            <span>{isId ? "Platform / adapter" : "Platform / adapter"}</span>
            <select
              id="bf-flow-platform"
              value={flow.platform}
              onChange={(event) => {
                const platform = event.target.value;
                if (!isBotForgeAdapter(platform)) return;
                setFlow((current) => ({ ...current, platform }));
                setSimulation(null);
              }}
            >
              {Object.entries(BOTFORGE_ADAPTERS).map(([value, adapter]) => (
                <option key={value} value={value}>{adapter.label}</option>
              ))}
            </select>
          </label>
          <label className="bf-flow__field" htmlFor="bf-flow-keyword">
            <span>{isId ? "Kata pemicu" : "Match keyword"}</span>
            <input
              id="bf-flow-keyword"
              value={flow.keyword}
              maxLength={80}
              onChange={(event) => updateField("keyword", event.target.value)}
              aria-invalid={Boolean(errors.keyword)}
            />
            {errors.keyword ? (
              <small className="bf-flow__error">
                {message(errors.keyword)}
              </small>
            ) : null}
          </label>
          <label
            className="bf-flow__field bf-flow__field--wide"
            htmlFor="bf-flow-reply"
          >
            <span>{isId ? "Teks balasan" : "Reply text"}</span>
            <textarea
              id="bf-flow-reply"
              value={flow.reply}
              rows={3}
              maxLength={2000}
              onChange={(event) => updateField("reply", event.target.value)}
              aria-invalid={Boolean(errors.reply)}
            />
            <small className="bf-flow__hint">{flow.reply.length}/2000</small>
            {errors.reply ? (
              <small className="bf-flow__error">{message(errors.reply)}</small>
            ) : null}
          </label>
          <div className="bf-flow__adapter-note" role="note">
            <strong>{isId ? "Catatan adapter" : "Adapter notes"}</strong>
            <p>{BOTFORGE_ADAPTERS[flow.platform].notes[isId ? "id" : "en"]}</p>
          </div>
        </div>

        <div className="bf-flow__simulator">
          <div className="bf-flow__simulator-head">
            <span>
              {isId ? "Pesan contoh" : "Sample message"}
            </span>
            <span>
              {isId ? "Tanpa koneksi Discord" : "No Discord connection"}
            </span>
          </div>
          <label className="bf-flow__field" htmlFor="bf-flow-sample">
            <span>{isId ? "Pesan masuk" : "Incoming message"}</span>
            <textarea
              id="bf-flow-sample"
              value={sampleMessage}
              maxLength={2000}
              rows={2}
              onChange={(event) => {
                setSampleMessage(event.target.value);
                setSimulation(null);
              }}
            />
          </label>
          <button
            className="bf-flow__run"
            type="button"
            onClick={runSimulation}
            disabled={!isValid}
          >
            <Play size={15} aria-hidden="true" />{" "}
            {isId ? "Jalankan simulasi" : "Run simulation"}
          </button>
          <div
            className={`bf-flow__result${simulation ? (simulation.matched ? " is-match" : " is-no-match") : ""}`}
            aria-live="polite"
            aria-atomic="true"
          >
            {simulation ? (
              <>
                <strong>
                  {simulation.matched
                    ? isId
                      ? "Kondisi cocok"
                      : "Condition matched"
                    : isId
                      ? "Tidak ada kecocokan"
                      : "No match"}
                </strong>
                <p>
                  {simulation.reply ??
                    (isId
                      ? "Tidak ada balasan yang akan dikirim."
                      : "No reply would be sent.")}
                </p>
              </>
            ) : (
              <p>
                {isId
                  ? "Hasil simulasi akan muncul di sini."
                  : "The simulation result will appear here."}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="bf-flow__export">
        <div>
          <span>
            {isId
              ? "Ekspor draf sebagai JSON atau TypeScript."
              : "Export the draft as JSON or TypeScript."}
          </span>
        </div>
        <div className="bf-flow__export-actions">
          <button type="button" onClick={() => exportFlow("json")} disabled={!isValid}>
            <Download size={14} aria-hidden="true" /> JSON IR
          </button>
          <button type="button" onClick={() => exportFlow("typescript")} disabled={!isValid}>
            <Download size={14} aria-hidden="true" /> TypeScript
          </button>
          <button type="button" onClick={() => void shareFlow()} disabled={!isValid || shareStatus === "working"}>
            {shareStatus === "working"
              ? (isId ? "Membuat tautan…" : "Preparing link…")
              : (isId ? "Salin tautan terenkripsi" : "Copy encrypted link")}
          </button>
        </div>
      </div>
      {shareStatus !== "idle" ? (
        <p className="bf-flow__share-status" role="status" aria-live="polite">
          {shareStatus === "copied"
            ? (isId ? "Tautan terenkripsi disalin. Siapa pun yang memiliki tautan lengkap dapat membuka draf ini." : "Encrypted link copied. Anyone with the complete link can open this draft.")
            : shareStatus === "imported"
              ? (isId ? "Draf terenkripsi berhasil dibuka dan disimpan di browser ini." : "Encrypted draft opened and saved in this browser.")
              : shareStatus === "working"
                ? (isId ? "Mengenkripsi draf secara lokal…" : "Encrypting the draft locally…")
                : (isId ? "Tautan tidak dapat dibuat atau dibuka. Periksa dukungan browser dan coba ekspor JSON." : "The share link could not be created or opened. Check browser support or export JSON instead.")}
        </p>
      ) : null}
      <p className="bf-flow__disclaimer">
        {isId
          ? "Draf disimpan di perangkat ini. Tautan memakai AES-GCM; kunci berada di fragmen URL, bukan dikirim ke server. Siapa pun yang memiliki tautan lengkap dapat membacanya. Jangan masukkan token atau kredensial."
          : "Drafts stay on this device. Share links use AES-GCM; the key stays in the URL fragment and is not sent to the server. Anyone with the complete link can decrypt it. Keep tokens and credentials out of drafts."}
      </p>
    </section>
  );
}
