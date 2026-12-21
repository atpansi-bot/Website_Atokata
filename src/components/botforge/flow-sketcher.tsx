import "@/styles/botforge-flow-sketcher.css";
import { useEffect, useMemo, useState } from "react";
import { ContentCarousel } from "@/components/common/content-carousel";
import { ArrowRight, Download, Play, Workflow } from "lucide-react";
import {
  BOTFORGE_FLOW_DRAFT_KEY,
  createDefaultFlowDraft,
  parseFlowDraft,
  serializeFlowDraft,
} from "@/lib/botforge/flow-draft";
import {
  createFlowTypeScript,
  serializeFlowIR,
  simulateFlow,
  validateFlowSketch,
  type FlowSketchInput,
  type FlowSimulation,
} from "@/lib/botforge/flow-compiler";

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
      keyword: "!help",
      reply: "Please describe the issue and include the steps that led to it. A moderator can follow up from there.",
    },
    sampleMessage: "Could someone help me with !HELP?",
  },
  {
    id: "rules",
    titleId: "Pengingat aturan",
    titleEn: "Rules reminder",
    descriptionId: "Arahkan anggota ke panduan server tanpa mengarang isi kebijakan.",
    descriptionEn: "Point members to your rules without inventing server policy.",
    flow: {
      name: "Rules reminder",
      keyword: "!rules",
      reply: "Please read the server guidelines before posting. Ask a moderator if anything is unclear.",
    },
    sampleMessage: "Where can I find !RULES?",
  },
  {
    id: "event",
    titleId: "Info acara",
    titleEn: "Event information",
    descriptionId: "Arahkan anggota ke kanal pengumuman untuk detail acara terbaru.",
    descriptionEn: "Direct members to your announcement channel for current event details.",
    flow: {
      name: "Event information",
      keyword: "!event",
      reply: "Please check the #announcements channel for the current event schedule and details.",
    },
    sampleMessage: "When is the next !EVENT?",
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
  const [draftStatus, setDraftStatus] = useState<"loading" | "saved" | "unavailable">("loading");

  useEffect(() => {
    try {
      const restored = parseFlowDraft(window.localStorage.getItem(BOTFORGE_FLOW_DRAFT_KEY));
      if (restored) {
        setFlow(restored.flow);
        setSampleMessage(restored.sampleMessage);
      }
    } catch {
      setDraftStatus("unavailable");
    }
    setDraftReady(true);
  }, []);

  useEffect(() => {
    if (!draftReady) return;

    const timeout = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          BOTFORGE_FLOW_DRAFT_KEY,
          serializeFlowDraft({ flow, sampleMessage }),
        );
        setDraftStatus("saved");
      } catch {
        setDraftStatus("unavailable");
      }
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

  const message = (key: string) => {
    const labels: Record<string, { id: string; en: string }> = {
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
            {isId ? "BUILDER / EKSPERIMEN 03" : "BUILDER / EXPERIMENT 03"}
          </p>
          <h2 id="bf-flow-title">
            {isId ? "Rangkai alur kecil." : "Sketch a small flow."}
          </h2>
        </div>
        <p>
          {isId
            ? "Susun pemicu, kondisi, dan balasan. Uji dengan pesan contoh, lalu ekspor sebagai JSON atau TypeScript."
            : "Connect a trigger, a condition, and a reply. Test it with a sample message, then export JSON or TypeScript."}
        </p>
      </div>

      <div className="bf-flow__draft-bar">
        <p className="bf-flow__draft-status" role="status" aria-live="polite">
          {draftStatus === "loading"
            ? (isId ? "Memuat draf lokal…" : "Loading local draft…")
            : draftStatus === "saved"
              ? (isId ? "Disimpan otomatis di perangkat ini." : "Autosaved on this device.")
              : (isId
                  ? "Penyimpanan lokal tidak tersedia; gunakan ekspor untuk menyimpan salinan."
                  : "Local storage is unavailable; use export to keep a copy.")}
        </p>
        <button type="button" onClick={resetDraft}>
          {isId ? "Reset draf" : "Reset draft"}
        </button>
      </div>

      <div className="bf-flow__preset-section">
        <div className="bf-flow__preset-heading">
          <span>{isId ? "MULAI DARI TEMPLATE" : "START FROM A TEMPLATE"}</span>
          <p>{isId ? "Pilih pola yang paling dekat, lalu sesuaikan." : "Choose a close starting point, then adapt it."}</p>
        </div>
        <ContentCarousel label={isId ? "Template alur BotForge" : "BotForge flow templates"} className="bf-flow__presets">
          {FLOW_PRESETS.map((preset, index) => (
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
              <span>{String(index + 1).padStart(2, "0")} / TEMPLATE</span>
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
          isId ? "Diagram alur tiga langkah" : "Three-step flow diagram"
        }
      >
        <div className="bf-flow-node">
          <span>01 / TRIGGER</span>
          <strong>{isId ? "Pesan diterima" : "Message received"}</strong>
          <small>discord.message.received</small>
        </div>
        <ArrowRight className="bf-flow__arrow" aria-hidden="true" />
        <div className="bf-flow-node bf-flow-node--condition">
          <span>02 / CONDITION</span>
          <strong>{isId ? "Pesan memuat kata" : "Message contains"}</strong>
          <small>{flow.keyword.trim() || "…"}</small>
        </div>
        <ArrowRight className="bf-flow__arrow" aria-hidden="true" />
        <div className="bf-flow-node bf-flow-node--action">
          <span>03 / ACTION</span>
          <strong>{isId ? "Kirim balasan" : "Send reply"}</strong>
          <small>{isId ? "Hanya saat cocok" : "On match only"}</small>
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
        </div>

        <div className="bf-flow__simulator">
          <div className="bf-flow__simulator-head">
            <span>
              {isId ? "SIMULATOR / PESAN UJI" : "SIMULATOR / TEST MESSAGE"}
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
          <Workflow size={17} aria-hidden="true" />
          <span>
            {isId
              ? "Ekspor netral. Lanjutkan di stack pilihan Anda."
              : "Neutral exports. Continue in the stack you choose."}
          </span>
        </div>
        <div className="bf-flow__export-actions">
          <button
            type="button"
            onClick={() => exportFlow("json")}
            disabled={!isValid}
          >
            <Download size={14} aria-hidden="true" /> JSON IR
          </button>
          <button
            type="button"
            onClick={() => exportFlow("typescript")}
            disabled={!isValid}
          >
            <Download size={14} aria-hidden="true" /> TypeScript
          </button>
        </div>
      </div>
      <p className="bf-flow__disclaimer">
        {isId
          ? "Flow ini diuji di browser. Draf disimpan lokal di perangkat ini; tidak ada data yang dikirim ke server dan tidak ada token atau kredensial yang disimpan."
          : "This flow is browser-only. Its draft stays in this browser; no data is sent to a server and no tokens or credentials are stored."}
      </p>
    </section>
  );
}
