import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Code2, Copy, ShieldCheck } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { getProject, localizeProject } from "@/data/projects";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { getNextBotforgeTab } from "@/lib/botforge/tab-navigation";
import { FlowSketcher } from "@/components/botforge/flow-sketcher";

const rawProject = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () => ({
    ...pageHead({
      title: "Botforge · Discord tools",
      description:
        "Browser-based Discord tools for embeds, permission planning, and simulation-only message-flow sketches.",
      path: "/botforge",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createProjectJsonLd({
            ...rawProject,
            description: "Browser-based Discord tools for embeds, permission planning, and simulation-only message-flow sketches.",
          }),
        ),
      },
    ],
  }),
  component: BotforgeSite,
});

function BotforgeSite() {
  const { lang } = useI18n();
  const project = localizeProject(rawProject, lang);
  const isId = lang === "id";

  return (
    <SiteShell variant="botforge">
      <div className="bf-site">
        <div className="bf-masthead">
          <span>BOTFORGE <i aria-hidden="true">/</i> DISCORD UTILITIES</span>
          <span className="bf-masthead__status">
            <span aria-hidden="true" className="bf-status-dot" />
            {isId ? "Berjalan di browser" : "Runs in your browser"}
          </span>
        </div>

        <section className="bf-hero" aria-labelledby="botforge-title">
          <div className="bf-hero__copy">
            <p className="bf-eyebrow">{isId ? "WORKSPACE DISCORD · 01" : "DISCORD WORKSPACE · 01"}</p>
            <h1 id="botforge-title">
              {isId ? <>Rancang pesan.<br /><em>Atur izin.</em></> : <>Shape the message.<br /><em>Set the access.</em></>}
            </h1>
            <p className="bf-hero__description">
              {isId
                ? "Susun embed, periksa cakupan izin, dan simulasikan alur pesan sederhana. Semua proses berjalan di browser; sketsa alur hanya mengekspor kode awal, bukan bot yang terhubung ke Discord."
                : "Compose embeds, inspect permission scope, and simulate simple message flows. Everything runs in your browser; flow sketches export starter code, not a bot connected to Discord."}
            </p>
            <div className="bf-hero__actions">
              <a href="#toolbox" className="bf-button bf-button--primary">
                {isId ? "Buka workspace" : "Open workspace"} <span aria-hidden="true">↓</span>
              </a>
              <a href="#principles" className="bf-text-link">
                {isId ? "Cara kerja dan batasan" : "How it works"}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
            <ul className="bf-hero__facts" aria-label={isId ? "Karakteristik alat" : "Tool characteristics"}>
              <li>{isId ? "Tanpa login" : "No account"}</li>
              <li>{isId ? "Tanpa bot token" : "No bot token"}</li>
              <li>{isId ? "Pemrosesan lokal" : "Local processing"}</li>
            </ul>
          </div>

          <aside className="bf-console" aria-label={isId ? "Indeks alat" : "Tool index"}>
            <div className="bf-console__top">
              <span>{isId ? "INDEKS WORKSPACE" : "WORKSPACE INDEX"}</span>
              <span>03 / 03</span>
            </div>
            <a href="#toolbox" className="bf-console__row">
              <span className="bf-console__number">01</span>
              <span><strong>{isId ? "Permission calculator" : "Permission calculator"}</strong><small>{isId ? "Susun dan uraikan permission integer" : "Build and decode permission integers"}</small></span>
              <span aria-hidden="true">↗</span>
            </a>
            <a href="#toolbox" className="bf-console__row">
              <span className="bf-console__number">02</span>
              <span><strong>Embed composer</strong><small>{isId ? "Edit payload dan pratinjau pesan" : "Edit payloads and preview messages"}</small></span>
              <span aria-hidden="true">↗</span>
            </a>
            <a href="#flow-sketcher" className="bf-console__row">
              <span className="bf-console__number">03</span>
              <span><strong>Flow sketcher</strong><small>{isId ? "Rangkai, simulasikan, ekspor" : "Sketch, simulate, export"}</small></span>
              <span aria-hidden="true">↗</span>
            </a>
            <div className="bf-console__meta">
              <div><span>{isId ? "Status proyek" : "Project status"}</span><strong>{project.statusText}</strong></div>
              <div><span>{isId ? "Pembaruan data" : "Project record"}</span><strong>{formatDate(project.lastUpdate, lang)}</strong></div>
              <Badge tone={project.releaseStage === "released" ? "ok" : "warn"}>
                {project.releaseStage === "experimental"
                  ? (isId ? "Eksperimental" : "Experimental")
                  : project.releaseStage === "released"
                    ? (isId ? "Dirilis" : "Released")
                    : (isId ? "Tersedia" : "Available")}
              </Badge>
            </div>
          </aside>
        </section>

        <section id="toolbox" className="bf-workbench-section" aria-labelledby="bf-workbench-heading">
          <div className="bf-section-heading">
            <div>
              <p className="bf-eyebrow">{isId ? "ALAT · 01—02" : "TOOLS · 01—02"}</p>
              <h2 id="bf-workbench-heading">{isId ? "Workspace" : "Workbench"}</h2>
            </div>
            <p>{isId ? "Kedua alat berjalan di sisi klien. Tidak ada data yang dikirim ke layanan Botforge." : "Both utilities run client-side. No inputs are sent to a Botforge service."}</p>
          </div>
          <BotforgeWorkbench lang={lang} />
        </section>

        <FlowSketcher lang={lang} />

        <section id="principles" className="bf-principles" aria-labelledby="bf-principles-heading">
          <div className="bf-principles__intro">
            <p className="bf-eyebrow">{isId ? "PRINSIP PENGGUNAAN" : "WORKING PRINCIPLES"}</p>
            <h2 id="bf-principles-heading">{isId ? "Alat bantu, bukan autopilot." : "Utilities, not autopilot."}</h2>
            <p>{isId
              ? "Botforge membantu menyiapkan konfigurasi. Keputusan akhir tetap berada pada pengelola server sebelum perubahan diterapkan."
              : "Botforge helps prepare configuration. Server owners remain responsible for reviewing and applying any changes."}</p>
          </div>
          <div className="bf-principles__list">
            <article><span>01</span><div><h3>{isId ? "Periksa cakupan izin" : "Review permission scope"}</h3><p>{isId ? "Gunakan izin minimum yang diperlukan. Administrator sengaja tidak dipilih sebagai preset." : "Prefer the least privilege needed. Administrator is deliberately excluded from presets."}</p></div></article>
            <article><span>02</span><div><h3>{isId ? "Periksa payload" : "Inspect the payload"}</h3><p>{isId ? "Pratinjau visual membantu, tetapi JSON akhir tetap harus diperiksa sebelum dikirim." : "The visual preview is a guide; inspect the generated JSON before sending it."}</p></div></article>
            <article><span>03</span><div><h3>{isId ? "Jangan tempel rahasia" : "Keep secrets out"}</h3><p>{isId ? "Jangan masukkan token bot, kata sandi, atau kredensial privat ke kolom alat." : "Never enter bot tokens, passwords, or private credentials into these tools."}</p></div></article>
          </div>
        </section>

        <section id="project-notes" className="bf-project-record" aria-labelledby="bf-record-heading">
          <div>
            <p className="bf-eyebrow">{isId ? "CATATAN PROYEK" : "PROJECT RECORD"}</p>
            <h2 id="bf-record-heading">{isId ? "Eksperimen yang dapat diperiksa." : "An inspectable experiment."}</h2>
            <p>{isId
              ? "Botforge masih eksperimental. Belum ada bot produksi, statistik penggunaan, atau uptime publik yang diklaim. Implementasi yang dapat diperiksa saat ini adalah normalizer payload teks berbasis allowlist."
              : "Botforge remains experimental. No production bot, usage statistics, or public uptime are claimed. The currently inspectable implementation is an allowlisted text-payload normalizer."}</p>
            <div className="bf-record__links">
              <a href="https://github.com/atpansi-bot/Website_Atokata/blob/main/src/lib/botforge/payload-sanitizer.ts" target="_blank" rel="noopener noreferrer">{isId ? "Lihat implementasi" : "Inspect implementation"} ↗</a>
              <a href="https://github.com/atpansi-bot/Website_Atokata/blob/main/scripts/security/botforge-payload-sanitizer.test.mjs" target="_blank" rel="noopener noreferrer">{isId ? "Lihat pengujian" : "Inspect tests"} ↗</a>
            </div>
          </div>
          <div className="bf-record__notes">
            <span>{isId ? "ARSITEKTUR" : "ARCHITECTURE"}</span>
            <ol>
              {project.displayArchitectureNotes.map((note, index) => (
                <li key={index}><b>{String(index + 1).padStart(2, "0")}</b><p>{note}</p></li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}

type PermissionOption = {
  id: string;
  labelId: string;
  labelEn: string;
  detailId: string;
  detailEn: string;
  value: bigint;
};

const permissionGroups: { id: string; titleId: string; titleEn: string; permissions: PermissionOption[] }[] = [
  {
    id: "messages",
    titleId: "Kanal & pesan",
    titleEn: "Channels & messages",
    permissions: [
      { id: "view_channel", labelId: "Lihat kanal", labelEn: "View channels", detailId: "Melihat kanal dan membaca pesan.", detailEn: "View channels and read messages.", value: 1n << 10n },
      { id: "send_messages", labelId: "Kirim pesan", labelEn: "Send messages", detailId: "Mengirim pesan dan membuat thread forum.", detailEn: "Send messages and create forum threads.", value: 1n << 11n },
      { id: "read_history", labelId: "Baca riwayat pesan", labelEn: "Read message history", detailId: "Membaca pesan yang dikirim sebelumnya.", detailEn: "Read messages sent before joining.", value: 1n << 16n },
      { id: "add_reactions", labelId: "Tambah reaksi", labelEn: "Add reactions", detailId: "Menambahkan reaksi baru.", detailEn: "Add new reactions to messages.", value: 1n << 6n },
      { id: "embed_links", labelId: "Sematkan tautan", labelEn: "Embed links", detailId: "Menampilkan pratinjau tautan.", detailEn: "Show rich link previews.", value: 1n << 14n },
      { id: "attach_files", labelId: "Lampirkan berkas", labelEn: "Attach files", detailId: "Mengunggah berkas dan gambar.", detailEn: "Upload files and images.", value: 1n << 15n },
      { id: "manage_messages", labelId: "Kelola pesan", labelEn: "Manage messages", detailId: "Menghapus atau menyematkan pesan orang lain.", detailEn: "Delete or pin other users' messages.", value: 1n << 13n },
    ],
  },
  {
    id: "voice",
    titleId: "Suara",
    titleEn: "Voice",
    permissions: [
      { id: "connect", labelId: "Hubungkan", labelEn: "Connect", detailId: "Bergabung dengan kanal suara.", detailEn: "Join voice channels.", value: 1n << 20n },
      { id: "speak", labelId: "Berbicara", labelEn: "Speak", detailId: "Mengirim audio ke kanal suara.", detailEn: "Send audio in voice channels.", value: 1n << 21n },
      { id: "stream", labelId: "Video & streaming", labelEn: "Video & stream", detailId: "Berbagi video atau melakukan Go Live.", detailEn: "Share video or go live.", value: 1n << 9n },
    ],
  },
  {
    id: "moderation",
    titleId: "Moderasi",
    titleEn: "Moderation",
    permissions: [
      { id: "kick", labelId: "Keluarkan anggota", labelEn: "Kick members", detailId: "Mengeluarkan anggota dari server.", detailEn: "Remove members from the server.", value: 1n << 1n },
      { id: "ban", labelId: "Ban anggota", labelEn: "Ban members", detailId: "Melarang anggota bergabung kembali.", detailEn: "Ban members from the server.", value: 1n << 2n },
      { id: "moderate", labelId: "Timeout anggota", labelEn: "Timeout members", detailId: "Menerapkan timeout ke anggota.", detailEn: "Apply timeouts to members.", value: 1n << 40n },
      { id: "audit", labelId: "Lihat audit log", labelEn: "View audit log", detailId: "Melihat catatan tindakan server.", detailEn: "View the server audit log.", value: 1n << 7n },
    ],
  },
  {
    id: "management",
    titleId: "Administrasi",
    titleEn: "Administration",
    permissions: [
      { id: "manage_channels", labelId: "Kelola kanal", labelEn: "Manage channels", detailId: "Membuat, mengubah, dan menghapus kanal.", detailEn: "Create, edit, and delete channels.", value: 1n << 4n },
      { id: "manage_roles", labelId: "Kelola role", labelEn: "Manage roles", detailId: "Mengelola role di bawah role tertinggi bot.", detailEn: "Manage roles below the bot's highest role.", value: 1n << 28n },
      { id: "manage_webhooks", labelId: "Kelola webhook", labelEn: "Manage webhooks", detailId: "Membuat dan mengelola webhook.", detailEn: "Create and manage webhooks.", value: 1n << 29n },
      { id: "manage_guild", labelId: "Kelola server", labelEn: "Manage server", detailId: "Mengubah pengaturan server.", detailEn: "Edit server settings.", value: 1n << 5n },
      { id: "administrator", labelId: "Administrator", labelEn: "Administrator", detailId: "Memberikan seluruh izin dan melewati channel overwrite.", detailEn: "Grants all permissions and bypasses channel overwrites.", value: 1n << 3n },
    ],
  },
];

const allPermissions = permissionGroups.flatMap((group) => group.permissions);
const permissionPresets = [
  { id: "reader", labelId: "Pembaca", labelEn: "Reader", ids: ["view_channel", "read_history"] },
  { id: "community", labelId: "Komunitas", labelEn: "Community", ids: ["view_channel", "send_messages", "read_history", "add_reactions", "embed_links", "attach_files"] },
  { id: "moderator", labelId: "Moderator", labelEn: "Moderator", ids: ["view_channel", "send_messages", "read_history", "add_reactions", "embed_links", "attach_files", "manage_messages", "kick", "ban", "moderate", "audit"] },
];

function BotforgeWorkbench({ lang }: { lang: string }) {
  const [activeTool, setActiveTool] = useState<"permissions" | "embed">("permissions");
  const isId = lang === "id";

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentTool: "permissions" | "embed",
  ) => {
    const nextTool = getNextBotforgeTab(currentTool, event.key);
    if (!nextTool) return;

    event.preventDefault();
    setActiveTool(nextTool);
    window.requestAnimationFrame(() => {
      document.getElementById("botforge-tab-" + nextTool)?.focus({ preventScroll: true });
    });
  };

  return (
    <section className="botforge-workbench" aria-labelledby="botforge-workbench-title">
      <div className="botforge-workbench__top">
        <div>
          <p className="botforge-workbench__eyebrow">{isId ? "BOTFORGE / ALAT 01—02" : "BOTFORGE / TOOLS 01—02"}</p>
          <h3 id="botforge-workbench-title" className="botforge-workbench__title">
            {isId ? "Pilih alat yang akan digunakan" : "Choose a utility"}
          </h3>
        </div>
        <div className="botforge-tabs" role="tablist" aria-orientation="horizontal" aria-label={isId ? "Alat Botforge" : "Botforge tools"}>
          <button id="botforge-tab-permissions" type="button" role="tab" tabIndex={activeTool === "permissions" ? 0 : -1} aria-selected={activeTool === "permissions"} aria-controls="botforge-panel-permissions" onClick={() => setActiveTool("permissions")} onKeyDown={(event) => handleTabKeyDown(event, "permissions")}>
            <ShieldCheck aria-hidden="true" />
            {isId ? "Izin Discord" : "Permissions"}
          </button>
          <button id="botforge-tab-embed" type="button" role="tab" tabIndex={activeTool === "embed" ? 0 : -1} aria-selected={activeTool === "embed"} aria-controls="botforge-panel-embed" onClick={() => setActiveTool("embed")} onKeyDown={(event) => handleTabKeyDown(event, "embed")}>
            <Code2 aria-hidden="true" />
            Embed composer
          </button>
        </div>
      </div>
      <div id={activeTool === "permissions" ? "botforge-panel-permissions" : "botforge-panel-embed"} className="botforge-tool-panel" role="tabpanel" aria-labelledby={activeTool === "permissions" ? "botforge-tab-permissions" : "botforge-tab-embed"}>
        {activeTool === "permissions" ? <PermissionsCalculator isId={isId} /> : <EmbedComposer isId={isId} />}
      </div>
    </section>
  );
}

function PermissionsCalculator({ isId }: { isId: boolean }) {
  const [selected, setSelected] = useState<string[]>(["view_channel", "send_messages", "read_history", "embed_links"]);
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");
  const [decodeInput, setDecodeInput] = useState("");
  const [decodeMessage, setDecodeMessage] = useState("");
  const [clientId, setClientId] = useState("");
  const [inviteState, setInviteState] = useState<"idle" | "success" | "error">("idle");

  const total = useMemo(
    () => allPermissions.filter((permission) => selected.includes(permission.id)).reduce((value, permission) => value | permission.value, 0n),
    [selected],
  );
  const decimal = total.toString();
  const hexadecimal = "0x" + total.toString(16).toUpperCase();
  const hasAdministrator = selected.includes("administrator");
  const validClientId = /^\d{17,20}$/.test(clientId.trim());
  const inviteUrl = validClientId
    ? "https://discord.com/oauth2/authorize?client_id=" + encodeURIComponent(clientId.trim()) + "&scope=bot%20applications.commands&permissions=" + decimal
    : "";

  function copyText(value: string, update: (state: "idle" | "success" | "error") => void) {
    if (!navigator.clipboard?.writeText) {
      update("error");
      return;
    }
    navigator.clipboard.writeText(value).then(() => update("success")).catch(() => update("error"));
  }

  function decodePermissions() {
    const normalized = decodeInput.trim();
    try {
      const value = /^0x[0-9a-f]+$/i.test(normalized)
        ? BigInt(normalized)
        : /^\d+$/.test(normalized)
          ? BigInt(normalized)
          : -1n;
      if (value < 0n) throw new Error("Invalid bitfield");
      const mask = allPermissions.reduce((current, permission) => current | permission.value, 0n);
      setSelected(allPermissions.filter((permission) => (value & permission.value) === permission.value).map((permission) => permission.id));
      setDecodeMessage((value & ~mask) !== 0n
        ? (isId ? "Izin yang dikenal sudah dipilih; nilai juga berisi bit yang belum tercakup alat ini." : "Known permissions were selected; this value also contains bits not covered by this tool.")
        : (isId ? "Permission berhasil diuraikan." : "Permission bitfield decoded."));
    } catch {
      setDecodeMessage(isId ? "Masukkan integer desimal atau heksadesimal yang valid." : "Enter a valid decimal or hexadecimal integer.");
    }
  }

  return (
    <div className="botforge-tool-grid">
      <div className="botforge-permission-workspace">
        <div className="bf-presets" aria-label={isId ? "Preset permission" : "Permission presets"}>
          <span>{isId ? "MULAI DARI PRESET" : "START WITH A PRESET"}</span>
          {permissionPresets.map((preset) => (
            <button key={preset.id} type="button" onClick={() => { setSelected(preset.ids); setCopyState("idle"); }}>
              {isId ? preset.labelId : preset.labelEn}
            </button>
          ))}
          <button type="button" className="bf-presets__clear" onClick={() => { setSelected([]); setCopyState("idle"); }}>
            {isId ? "Kosongkan" : "Clear all"}
          </button>
        </div>

        <div className="botforge-permission-groups">
          {permissionGroups.map((group) => (
            <section key={group.id} className="botforge-permission-group" aria-labelledby={"permission-group-" + group.id}>
              <h4 id={"permission-group-" + group.id}>{isId ? group.titleId : group.titleEn}</h4>
              <div className="botforge-permission-list">
                {group.permissions.map((permission) => (
                  <label key={permission.id} className="botforge-permission">
                    <input
                      type="checkbox"
                      checked={selected.includes(permission.id)}
                      onChange={() => {
                        setSelected((current) => current.includes(permission.id)
                          ? current.filter((id) => id !== permission.id)
                          : [...current, permission.id]);
                        setCopyState("idle");
                      }}
                    />
                    <span>
                      <span className="botforge-permission__label">{isId ? permission.labelId : permission.labelEn}</span>
                      <span className="botforge-permission__description">{isId ? permission.detailId : permission.detailEn}</span>
                    </span>
                  </label>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="bf-decode">
          <label htmlFor="bf-decode-input">{isId ? "URAIKAN INTEGER YANG ADA" : "DECODE AN EXISTING INTEGER"}</label>
          <div className="bf-decode__row">
            <input id="bf-decode-input" value={decodeInput} onChange={(event) => { setDecodeInput(event.target.value); setDecodeMessage(""); }} placeholder="e.g. 274877975552" inputMode="numeric" />
            <button type="button" onClick={decodePermissions}>{isId ? "Uraikan" : "Decode"}</button>
          </div>
          {decodeMessage ? <p role="status">{decodeMessage}</p> : null}
        </div>
      </div>

      <aside className="botforge-output" aria-live="polite">
        <p className="botforge-output__label">{isId ? "HASIL PERHITUNGAN" : "CALCULATED BITFIELD"}</p>
        <output className="botforge-output__value" aria-label={isId ? "Nilai permission desimal" : "Decimal permission value"}>{decimal}</output>
        <div className="botforge-output__meta"><span>{isId ? "Hexadesimal" : "Hexadecimal"}</span><strong>{hexadecimal}</strong></div>
        <div className="botforge-output__actions">
          <button type="button" onClick={() => copyText(decimal, setCopyState)}>
            <Copy aria-hidden="true" />{copyState === "success" ? (isId ? "Tersalin" : "Copied") : (isId ? "Salin integer" : "Copy integer")}
          </button>
        </div>
        {copyState === "error" ? <p role="status" className="bf-inline-status">{isId ? "Clipboard tidak tersedia. Pilih angka di atas untuk menyalinnya." : "Clipboard unavailable. Select the value above to copy it."}</p> : null}
        <div className="bf-invite">
          <label htmlFor="bf-client-id">{isId ? "APPLICATION CLIENT ID" : "APPLICATION CLIENT ID"}</label>
          <input id="bf-client-id" value={clientId} onChange={(event) => { setClientId(event.target.value.replace(/\D/g, "").slice(0, 20)); setInviteState("idle"); }} inputMode="numeric" placeholder="123456789012345678" />
          {inviteUrl ? (
            <div className="bf-invite__actions">
              <a href={inviteUrl} target="_blank" rel="noopener noreferrer">{isId ? "Buka tautan invite" : "Open invite URL"} ↗</a>
              <button type="button" onClick={() => copyText(inviteUrl, setInviteState)}>{inviteState === "success" ? (isId ? "Tersalin" : "Copied") : (isId ? "Salin tautan" : "Copy URL")}</button>
            </div>
          ) : <p>{isId ? "Masukkan Client ID Discord 17–20 digit untuk membuat OAuth2 URL." : "Enter a 17–20 digit Discord client ID to generate an OAuth2 URL."}</p>}
          {inviteState === "error" ? <p role="status">{isId ? "Gagal mengakses clipboard." : "Clipboard access failed."}</p> : null}
        </div>
        <p className="botforge-tool-note">
          {hasAdministrator
            ? (isId ? "Administrator memberikan seluruh permission dan melewati channel overwrite. Hindari izin ini kecuali benar-benar diperlukan." : "Administrator grants every permission and bypasses channel overwrites. Avoid it unless it is genuinely required.")
            : (isId ? "Perhitungan ini hanya mencakup permission dasar role. Channel overwrite, hirarki role, dan aturan implisit tidak dihitung." : "This covers base role permissions only. Channel overwrites, role hierarchy, and implicit rules are not modeled.")}
        </p>
      </aside>
    </div>
  );
}

function EmbedComposer({ isId }: { isId: boolean }) {
  const [author, setAuthor] = useState(isId ? "Pengumuman server" : "Server notice");
  const [title, setTitle] = useState(isId ? "Pembaruan server" : "Server update");
  const [description, setDescription] = useState(isId
    ? "Catatan terbaru sudah tersedia. Lihat detail perubahannya di bawah."
    : "The latest changes are now available. Explore what's new below.");
  const [url, setUrl] = useState("");
  const [footer, setFooter] = useState(isId ? "Atokata · Pengumuman" : "Atokata · Announcement");
  const [color, setColor] = useState("#5865F2");
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");
  const validUrl = /^https?:\/\/[^\s]+$/i.test(url.trim());

  const payload = useMemo(() => {
    const embed: {
      title?: string;
      description?: string;
      color: number;
      url?: string;
      author?: { name: string };
      footer?: { text: string };
    } = { color: Number.parseInt(color.replace("#", ""), 16) };
    if (title.trim()) embed.title = title.trim();
    if (description.trim()) embed.description = description.trim();
    if (author.trim()) embed.author = { name: author.trim() };
    if (validUrl) embed.url = url.trim();
    if (footer.trim()) embed.footer = { text: footer.trim() };
    return JSON.stringify({ embeds: [embed] }, null, 2);
  }, [author, color, description, footer, title, url, validUrl]);

  function copyPayload() {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    navigator.clipboard.writeText(payload).then(() => setCopyState("success")).catch(() => setCopyState("error"));
  }

  return (
    <div className="botforge-embed-grid">
      <div className="botforge-form">
        <label>
          {isId ? "Nama author" : "Author name"}
          <input value={author} maxLength={256} onChange={(event) => { setAuthor(event.target.value); setCopyState("idle"); }} placeholder="Atokata" />
          <span className="botforge-form__meta"><span>{isId ? "Maksimal 256 karakter" : "Up to 256 characters"}</span><span>{author.length}/256</span></span>
        </label>
        <label>
          {isId ? "Judul embed" : "Embed title"}
          <input value={title} maxLength={256} onChange={(event) => { setTitle(event.target.value); setCopyState("idle"); }} placeholder={isId ? "Judul pengumuman" : "Announcement title"} />
          <span className="botforge-form__meta"><span>{isId ? "Maksimal 256 karakter" : "Up to 256 characters"}</span><span>{title.length}/256</span></span>
        </label>
        <label>
          {isId ? "Deskripsi" : "Description"}
          <textarea value={description} maxLength={4096} onChange={(event) => { setDescription(event.target.value); setCopyState("idle"); }} placeholder={isId ? "Tulis isi pesan..." : "Write the message..."} />
          <span className="botforge-form__meta"><span>{isId ? "Maksimal 4.096 karakter" : "Up to 4,096 characters"}</span><span>{description.length}/4096</span></span>
        </label>
        <label>
          {isId ? "URL judul (opsional)" : "Title URL (optional)"}
          <input type="url" value={url} onChange={(event) => { setUrl(event.target.value); setCopyState("idle"); }} placeholder="https://example.com/announcement" />
          {url.trim() && !validUrl ? <span className="bf-field-error" role="status">{isId ? "Gunakan URL yang diawali http:// atau https://." : "Use a URL starting with http:// or https://."}</span> : null}
        </label>
        <label>
          {isId ? "Footer (opsional)" : "Footer (optional)"}
          <input value={footer} maxLength={2048} onChange={(event) => { setFooter(event.target.value); setCopyState("idle"); }} placeholder="Atokata" />
        </label>
        <label>
          {isId ? "Warna aksen" : "Accent color"}
          <span className="botforge-form__color">
            <input aria-label={isId ? "Pilih warna embed" : "Choose embed color"} type="color" value={color} onChange={(event) => { setColor(event.target.value); setCopyState("idle"); }} />
            <span>{color.toUpperCase()}</span>
          </span>
        </label>
        <div className="botforge-output__actions">
          <button type="button" onClick={copyPayload}>
            <Copy aria-hidden="true" />
            {copyState === "success" ? (isId ? "JSON tersalin" : "JSON copied") : (isId ? "Salin JSON" : "Copy JSON")}
          </button>
        </div>
        {copyState === "error" ? <p role="status" className="bf-inline-status">{isId ? "Clipboard tidak tersedia. Salin JSON dari panel kode." : "Clipboard unavailable. Copy the JSON from the code panel."}</p> : null}
      </div>

      <div className="botforge-embed-preview">
        <p className="botforge-embed-preview__label">{isId ? "PRATINJAU PESAN" : "MESSAGE PREVIEW"}</p>
        <div className="bf-discord-message">
          <div className="bf-discord-message__avatar" aria-hidden="true">B</div>
          <div className="bf-discord-message__body">
            <div className="bf-discord-message__meta"><strong>Botforge Preview</strong><span>{isId ? "sekarang" : "now"}</span></div>
            <div className="botforge-embed-card" style={{ "--embed-color": color } as React.CSSProperties}>
              {author.trim() ? <p className="bf-embed-author">{author}</p> : null}
              {title.trim() ? <h4>{title}</h4> : null}
              {validUrl ? <a href={url.trim()} target="_blank" rel="noopener noreferrer">{url.trim()}</a> : null}
              {description.trim() ? <p>{description}</p> : null}
              {footer.trim() ? <footer>{footer}</footer> : null}
            </div>
          </div>
        </div>
        <p className="botforge-embed-preview__label">{isId ? "PAYLOAD JSON" : "JSON PAYLOAD"}</p>
        <pre className="botforge-code-preview"><code>{payload}</code></pre>
      </div>
    </div>
  );
}
