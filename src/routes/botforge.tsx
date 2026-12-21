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
import { calculateChannelPermissions, maskFromPermissionIds, overwriteFromStates, type DiscordChannelKind, type PermissionOverrideState } from "@/lib/botforge/permission-calculator";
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
              
            </a>
            <a href="#toolbox" className="bf-console__row">
              <span className="bf-console__number">02</span>
              <span><strong>Embed composer</strong><small>{isId ? "Edit payload dan pratinjau pesan" : "Edit payloads and preview messages"}</small></span>
              
            </a>
            <a href="#flow-sketcher" className="bf-console__row">
              <span className="bf-console__number">03</span>
              <span><strong>Flow sketcher</strong><small>{isId ? "Rangkai, simulasikan, ekspor" : "Sketch, simulate, export"}</small></span>
              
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
              <a href="https://github.com/atpansi-bot/Website_Atokata/blob/main/src/lib/botforge/payload-sanitizer.ts" target="_blank" rel="noopener noreferrer">{isId ? "Lihat implementasi" : "Inspect implementation"}</a>
              <a href="https://github.com/atpansi-bot/Website_Atokata/blob/main/scripts/security/botforge-payload-sanitizer.test.mjs" target="_blank" rel="noopener noreferrer">{isId ? "Lihat pengujian" : "Inspect tests"}</a>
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
      { id: "send_tts_messages", labelId: "Kirim TTS", labelEn: "Send TTS messages", detailId: "Mengirim pesan Text-to-Speech di kanal.", detailEn: "Send Text-to-Speech messages in a channel.", value: 1n << 12n },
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
      { id: "priority_speaker", labelId: "Pembicara prioritas", labelEn: "Priority speaker", detailId: "Menggunakan prioritas audio di kanal suara.", detailEn: "Use priority speaker in voice channels.", value: 1n << 8n },
      { id: "connect", labelId: "Hubungkan", labelEn: "Connect", detailId: "Bergabung dengan kanal suara.", detailEn: "Join voice channels.", value: 1n << 20n },
      { id: "speak", labelId: "Berbicara", labelEn: "Speak", detailId: "Mengirim audio ke kanal suara.", detailEn: "Send audio in voice channels.", value: 1n << 21n },
      { id: "stream", labelId: "Video & streaming", labelEn: "Video & stream", detailId: "Berbagi video atau melakukan Go Live.", detailEn: "Share video or go live.", value: 1n << 9n },
      { id: "mute_members", labelId: "Mute anggota", labelEn: "Mute members", detailId: "Membisukan anggota di kanal suara.", detailEn: "Mute members in voice channels.", value: 1n << 22n },
      { id: "deafen_members", labelId: "Deafen anggota", labelEn: "Deafen members", detailId: "Mengaktifkan deafen untuk anggota.", detailEn: "Deafen members in voice channels.", value: 1n << 23n },
      { id: "move_members", labelId: "Pindahkan anggota", labelEn: "Move members", detailId: "Memindahkan anggota antar kanal suara.", detailEn: "Move members between voice channels.", value: 1n << 24n },
      { id: "use_vad", labelId: "Aktivitas suara", labelEn: "Use voice activity", detailId: "Menggunakan deteksi suara otomatis.", detailEn: "Use voice activity detection.", value: 1n << 25n },
      { id: "request_to_speak", labelId: "Minta bicara", labelEn: "Request to speak", detailId: "Meminta giliran bicara di Stage.", detailEn: "Request to speak in Stage channels.", value: 1n << 32n },
      { id: "use_soundboard", labelId: "Gunakan soundboard", labelEn: "Use soundboard", detailId: "Memainkan suara dari soundboard.", detailEn: "Use sounds from the soundboard.", value: 1n << 42n },
      { id: "use_external_sounds", labelId: "Suara eksternal", labelEn: "External sounds", detailId: "Menggunakan suara dari server lain.", detailEn: "Use sounds from other servers.", value: 1n << 45n },
      { id: "set_voice_channel_status", labelId: "Atur status suara", labelEn: "Set voice channel status", detailId: "Mengubah status kanal suara.", detailEn: "Set voice channel status.", value: 1n << 48n },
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
  {
    id: "community",
    titleId: "Komunitas & thread",
    titleEn: "Community & threads",
    permissions: [
      { id: "create_invite", labelId: "Buat undangan", labelEn: "Create invites", detailId: "Membuat undangan server atau kanal.", detailEn: "Create guild or channel invites.", value: 1n << 0n },
      { id: "mention_everyone", labelId: "Mention @everyone", labelEn: "Mention @everyone", detailId: "Menyebut @everyone dan @here.", detailEn: "Mention @everyone and @here.", value: 1n << 17n },
      { id: "use_external_emojis", labelId: "Emoji eksternal", labelEn: "External emojis", detailId: "Menggunakan emoji dari server lain.", detailEn: "Use emojis from other servers.", value: 1n << 18n },
      { id: "use_application_commands", labelId: "Gunakan slash command", labelEn: "Use application commands", detailId: "Menggunakan slash command dan context menu.", detailEn: "Use slash commands and context menus.", value: 1n << 31n },
      { id: "manage_threads", labelId: "Kelola thread", labelEn: "Manage threads", detailId: "Menghapus atau mengarsipkan thread.", detailEn: "Delete or archive threads.", value: 1n << 34n },
      { id: "create_public_threads", labelId: "Buat thread publik", labelEn: "Create public threads", detailId: "Membuat thread publik.", detailEn: "Create public threads.", value: 1n << 35n },
      { id: "create_private_threads", labelId: "Buat thread privat", labelEn: "Create private threads", detailId: "Membuat thread privat.", detailEn: "Create private threads.", value: 1n << 36n },
      { id: "use_external_stickers", labelId: "Stiker eksternal", labelEn: "External stickers", detailId: "Menggunakan stiker dari server lain.", detailEn: "Use stickers from other servers.", value: 1n << 37n },
      { id: "send_messages_in_threads", labelId: "Kirim pesan di thread", labelEn: "Send in threads", detailId: "Mengirim pesan di dalam thread.", detailEn: "Send messages in threads.", value: 1n << 38n },
      { id: "send_polls", labelId: "Kirim polling", labelEn: "Send polls", detailId: "Membuat polling di pesan.", detailEn: "Create polls in messages.", value: 1n << 49n },
      { id: "use_external_apps", labelId: "Aplikasi eksternal", labelEn: "External apps", detailId: "Mengizinkan respons publik aplikasi user-install.", detailEn: "Allow public responses from user-installed apps.", value: 1n << 50n },
      { id: "pin_messages", labelId: "Sematkan pesan", labelEn: "Pin messages", detailId: "Menyematkan atau melepas pesan.", detailEn: "Pin and unpin messages.", value: 1n << 51n },
      { id: "bypass_slowmode", labelId: "Lewati slowmode", labelEn: "Bypass slowmode", detailId: "Melewati batas slowmode kanal.", detailEn: "Bypass channel slowmode.", value: 1n << 52n },
      { id: "send_voice_messages", labelId: "Kirim voice message", labelEn: "Send voice messages", detailId: "Mengirim pesan suara.", detailEn: "Send voice messages.", value: 1n << 46n },
    ],
  },
  {
    id: "profile-events",
    titleId: "Profil & acara",
    titleEn: "Profile & events",
    permissions: [
      { id: "change_nickname", labelId: "Ubah nickname sendiri", labelEn: "Change own nickname", detailId: "Mengubah nickname sendiri.", detailEn: "Change your own nickname.", value: 1n << 26n },
      { id: "manage_nicknames", labelId: "Kelola nickname", labelEn: "Manage nicknames", detailId: "Mengubah nickname anggota lain.", detailEn: "Change other members' nicknames.", value: 1n << 27n },
      { id: "manage_events", labelId: "Kelola acara", labelEn: "Manage events", detailId: "Mengubah dan menghapus acara terjadwal.", detailEn: "Edit and delete scheduled events.", value: 1n << 33n },
      { id: "create_events", labelId: "Buat acara", labelEn: "Create events", detailId: "Membuat acara terjadwal.", detailEn: "Create scheduled events.", value: 1n << 44n },
      { id: "view_guild_insights", labelId: "Lihat insight server", labelEn: "View server insights", detailId: "Melihat analitik server.", detailEn: "View server insights.", value: 1n << 19n },
      { id: "manage_guild_expressions", labelId: "Kelola emoji & stiker", labelEn: "Manage emojis & stickers", detailId: "Mengelola ekspresi server.", detailEn: "Manage server expressions.", value: 1n << 30n },
      { id: "create_guild_expressions", labelId: "Buat emoji & stiker", labelEn: "Create emojis & stickers", detailId: "Membuat ekspresi server.", detailEn: "Create server expressions.", value: 1n << 43n },
      { id: "use_embedded_activities", labelId: "Gunakan Activities", labelEn: "Use Activities", detailId: "Menggunakan aplikasi embedded di kanal.", detailEn: "Use embedded activities in channels.", value: 1n << 39n },
    ],
  },
];

const allPermissions = permissionGroups.flatMap((group) => group.permissions);
const channelPermissionIdsByType: Record<DiscordChannelKind, ReadonlySet<string>> = {
  text: new Set([
    "create_invite", "manage_channels", "add_reactions", "view_channel", "send_messages",
    "send_tts_messages", "manage_messages", "embed_links", "attach_files", "read_history",
    "mention_everyone", "use_external_emojis", "manage_roles", "manage_webhooks",
    "use_application_commands", "manage_threads", "create_public_threads", "create_private_threads",
    "use_external_stickers", "send_messages_in_threads", "use_embedded_activities",
    "send_voice_messages", "send_polls", "use_external_apps", "pin_messages", "bypass_slowmode",
  ]),
  voice: new Set([
    "create_invite", "manage_channels", "add_reactions", "priority_speaker", "stream",
    "view_channel", "send_messages", "send_tts_messages", "manage_messages", "embed_links",
    "attach_files", "read_history", "mention_everyone", "use_external_emojis", "connect", "speak",
    "mute_members", "deafen_members", "move_members", "use_vad", "manage_roles", "manage_webhooks",
    "use_application_commands", "manage_events", "use_external_stickers", "use_embedded_activities",
    "use_soundboard", "create_events", "use_external_sounds", "send_voice_messages",
    "set_voice_channel_status", "send_polls", "use_external_apps", "bypass_slowmode",
  ]),
  stage: new Set([
    "create_invite", "manage_channels", "add_reactions", "stream", "view_channel", "send_messages",
    "send_tts_messages", "manage_messages", "embed_links", "attach_files", "read_history",
    "mention_everyone", "use_external_emojis", "connect", "mute_members", "move_members",
    "manage_roles", "manage_webhooks", "use_application_commands", "request_to_speak",
    "manage_events", "use_external_stickers", "use_embedded_activities", "create_events",
    "send_voice_messages", "send_polls", "use_external_apps", "bypass_slowmode",
  ]),
};
const permissionMask = allPermissions.reduce((mask, permission) => mask | permission.value, 0n);
const administratorBit = 1n << 3n;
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
  const [channelCopyState, setChannelCopyState] = useState<"idle" | "success" | "error">("idle");
  const [decodeInput, setDecodeInput] = useState("");
  const [decodeMessage, setDecodeMessage] = useState("");
  const [unknownBits, setUnknownBits] = useState(0n);
  const [clientId, setClientId] = useState("");
  const [inviteState, setInviteState] = useState<"idle" | "success" | "error">("idle");
  const [channelType, setChannelType] = useState<DiscordChannelKind>("text");
  const [everyoneStates, setEveryoneStates] = useState<Record<string, PermissionOverrideState>>({});
  const [roleAllowIds, setRoleAllowIds] = useState<string[]>([]);
  const [roleDenyIds, setRoleDenyIds] = useState<string[]>([]);
  const [memberStates, setMemberStates] = useState<Record<string, PermissionOverrideState>>({});

  const total = useMemo(
    () => maskFromPermissionIds(selected, allPermissions) | unknownBits,
    [selected, unknownBits],
  );
  const decimal = total.toString();
  const hexadecimal = "0x" + total.toString(16).toUpperCase();
  const hasAdministrator = (total & administratorBit) === administratorBit;
  const channelPermissionDefinitions = useMemo(
    () => allPermissions.filter((permission) => channelPermissionIdsByType[channelType].has(permission.id)),
    [channelType],
  );
  const channelPermissionMask = useMemo(
    () => channelPermissionDefinitions.reduce((mask, permission) => mask | permission.value, 0n),
    [channelPermissionDefinitions],
  );
  const implicitRules = useMemo(() => ({
    channelKind: channelType,
    channelPermissionMask,
    viewChannelBit: 1n << 10n,
    sendMessagesBit: 1n << 11n,
    sendMessagesDependentMask: (1n << 12n) | (1n << 14n) | (1n << 15n) | (1n << 17n),
    connectBit: 1n << 20n,
    connectDependentMask: 1n << 4n,
  }), [channelType, channelPermissionMask]);

  const everyoneOverwrite = useMemo(
    () => overwriteFromStates(everyoneStates, channelPermissionDefinitions),
    [everyoneStates, channelPermissionDefinitions],
  );
  const roleOverwrites = useMemo(
    () => ({
      allow: maskFromPermissionIds(roleAllowIds, channelPermissionDefinitions),
      deny: maskFromPermissionIds(roleDenyIds, channelPermissionDefinitions),
    }),
    [roleAllowIds, roleDenyIds, channelPermissionDefinitions],
  );
  const memberOverwrite = useMemo(
    () => overwriteFromStates(memberStates, channelPermissionDefinitions),
    [memberStates, channelPermissionDefinitions],
  );
  const channelResult = useMemo(
    () => calculateChannelPermissions({
      basePermissions: total,
      everyone: everyoneOverwrite,
      roleOverwrites,
      member: memberOverwrite,
      modeledPermissionsMask: permissionMask,
      administratorBit,
      implicitRules,
    }),
    [total, everyoneOverwrite, roleOverwrites, memberOverwrite, implicitRules],
  );
  const channelDecimal = channelResult.effectivePermissions.toString();
  const channelHex = "0x" + channelResult.effectivePermissions.toString(16).toUpperCase();
  const allowedChannelPermissions = channelPermissionDefinitions.filter(
    (permission) => (channelResult.effectivePermissions & permission.value) === permission.value,
  );
  const deniedChannelPermissions = channelPermissionDefinitions.filter(
    (permission) => (channelResult.effectivePermissions & permission.value) !== permission.value,
  );
  const implicitlyDeniedPermissions = channelPermissionDefinitions.filter(
    (permission) => (channelResult.implicitDeniedBits & permission.value) === permission.value,
  );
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
      setUnknownBits(value & ~permissionMask);
      setSelected(allPermissions.filter((permission) => (value & permission.value) === permission.value).map((permission) => permission.id));
      setDecodeMessage((value & ~permissionMask) !== 0n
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
            <button key={preset.id} type="button" onClick={() => { setSelected(preset.ids); setUnknownBits(0n); setCopyState("idle"); }}>
              {isId ? preset.labelId : preset.labelEn}
            </button>
          ))}
          <button type="button" className="bf-presets__clear" onClick={() => { setSelected([]); setUnknownBits(0n); setCopyState("idle"); }}>
            {isId ? "Kosongkan" : "Clear all"}
          </button>
        </div>

        <p className="bf-permission-scope-note">
          {isId
            ? "CHECKLIST DASAR · Gabungan permission @everyone dan semua role yang dimiliki anggota. Preset hanya mengubah bitfield ini."
            : "BASE PERMISSIONS · Combined @everyone and assigned-role permissions. Presets only change this guild-level bitfield."}
        </p>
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

        <details className="bf-overwrite-editor" open>
          <summary>
            <span>{isId ? "CHANNEL OVERWRITES" : "CHANNEL OVERWRITES"}</span>
            <small>{isId ? "Atur izin khusus untuk kanal ini" : "Set permissions for this channel"}</small>
          </summary>
          <div className="bf-overwrite-editor__toolbar">
            <label>
              <span>{isId ? "Tipe kanal" : "Channel type"}</span>
              <select value={channelType} onChange={(event) => setChannelType(event.target.value as DiscordChannelKind)}>
                <option value="text">{isId ? "Teks / Forum / Media" : "Text / Forum / Media"}</option>
                <option value="voice">Voice</option>
                <option value="stage">Stage</option>
              </select>
            </label>
            <span>{channelPermissionDefinitions.length} {isId ? "izin yang berlaku" : "applicable permissions"}</span>
          </div>
          <p className="bf-overwrite-editor__note">
            {isId
              ? "Urutan Discord: deny/allow @everyone → deny semua role → allow semua role → deny/allow anggota. Daftar disaring menurut tipe kanal. Izin implisit diterapkan pada View Channel, Send Messages (teks), dan Connect (voice/stage)."
              : "Discord order: @everyone deny/allow → all role denies → all role allows → member deny/allow. Flags are filtered by channel type. Implicit rules are applied to View Channel, Send Messages (text), and Connect (voice/stage)."}
          </p>
          <div className="bf-overwrite-editor__scroll">
            <table className="bf-overwrite-table">
              <thead>
                <tr>
                  <th scope="col">{isId ? "Permission" : "Permission"}</th>
                  <th scope="col">@everyone</th>
                  <th scope="col">{isId ? "Role deny" : "Role deny"}</th>
                  <th scope="col">{isId ? "Role allow" : "Role allow"}</th>
                  <th scope="col">Member</th>
                </tr>
              </thead>
              <tbody>
                {channelPermissionDefinitions.map((permission) => (
                  <tr key={permission.id}>
                    <th scope="row">{isId ? permission.labelId : permission.labelEn}</th>
                    <td>
                      <select
                        aria-label={"@everyone — " + (isId ? permission.labelId : permission.labelEn)}
                        value={everyoneStates[permission.id] ?? "inherit"}
                        onChange={(event) => setEveryoneStates((current) => ({
                          ...current,
                          [permission.id]: event.target.value as PermissionOverrideState,
                        }))}
                      >
                        <option value="inherit">{isId ? "Warisan" : "Inherit"}</option>
                        <option value="allow">{isId ? "Izinkan" : "Allow"}</option>
                        <option value="deny">{isId ? "Tolak" : "Deny"}</option>
                      </select>
                    </td>
                    <td>
                      <label className="bf-overwrite-toggle">
                        <input
                          type="checkbox"
                          checked={roleDenyIds.includes(permission.id)}
                          onChange={() => setRoleDenyIds((current) => current.includes(permission.id)
                            ? current.filter((id) => id !== permission.id)
                            : [...current, permission.id])}
                        />
                        <span>{isId ? "Tolak" : "Deny"}</span>
                      </label>
                    </td>
                    <td>
                      <label className="bf-overwrite-toggle">
                        <input
                          type="checkbox"
                          checked={roleAllowIds.includes(permission.id)}
                          onChange={() => setRoleAllowIds((current) => current.includes(permission.id)
                            ? current.filter((id) => id !== permission.id)
                            : [...current, permission.id])}
                        />
                        <span>{isId ? "Izinkan" : "Allow"}</span>
                      </label>
                    </td>
                    <td>
                      <select
                        aria-label={(isId ? "Anggota — " : "Member — ") + (isId ? permission.labelId : permission.labelEn)}
                        value={memberStates[permission.id] ?? "inherit"}
                        onChange={(event) => setMemberStates((current) => ({
                          ...current,
                          [permission.id]: event.target.value as PermissionOverrideState,
                        }))}
                      >
                        <option value="inherit">{isId ? "Warisan" : "Inherit"}</option>
                        <option value="allow">{isId ? "Izinkan" : "Allow"}</option>
                        <option value="deny">{isId ? "Tolak" : "Deny"}</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>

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
        <section className="bf-effective-channel" aria-labelledby="bf-effective-channel-title">
          <div className="bf-effective-channel__heading">
            <div>
              <p>{isId ? "HASIL SETELAH OVERWRITE" : "AFTER CHANNEL OVERWRITES"}</p>
              <h4 id="bf-effective-channel-title">{isId ? "Permission efektif di kanal" : "Effective channel permissions"}</h4>
            </div>
            <span>{allowedChannelPermissions.length}/{channelPermissionDefinitions.length} {isId ? "aktif" : "allowed"}</span>
          </div>
          <output className="bf-effective-channel__value">{channelDecimal}</output>
          <div className="bf-effective-channel__meta">
            <span>{isId ? "Heksadesimal" : "Hexadecimal"}</span>
            <strong>{channelHex}</strong>
          </div>
          <button type="button" onClick={() => copyText(channelDecimal, setChannelCopyState)}>
            {channelCopyState === "success" ? (isId ? "Tersalin" : "Copied") : (isId ? "Salin hasil kanal" : "Copy channel result")}
          </button>
          {channelCopyState === "error" ? (
            <p role="status">{isId ? "Clipboard tidak tersedia." : "Clipboard unavailable."}</p>
          ) : null}
          {implicitlyDeniedPermissions.length > 0 ? (
            <p className="bf-effective-channel__implicit" role="status">
              {isId ? "Izin yang dinonaktifkan oleh aturan implisit:" : "Permissions masked by implicit rules:"}
              {" "}
              {implicitlyDeniedPermissions.map((permission) => isId ? permission.labelId : permission.labelEn).join(", ")}
            </p>
          ) : null}
          <div className="bf-effective-channel__permissions">
            <div>
              <strong>{isId ? "Diizinkan" : "Allowed"}</strong>
              <p>{allowedChannelPermissions.length
                ? allowedChannelPermissions.map((permission) => isId ? permission.labelId : permission.labelEn).join(", ")
                : (isId ? "Tidak ada flag kanal yang aktif." : "No modeled channel flags are allowed.")}</p>
            </div>
            <div>
              <strong>{isId ? "Tidak diizinkan" : "Not allowed"}</strong>
              <p>{deniedChannelPermissions.length
                ? deniedChannelPermissions.map((permission) => isId ? permission.labelId : permission.labelEn).join(", ")
                : (isId ? "Semua flag kanal yang dimodelkan aktif." : "All modeled channel flags are allowed.")}</p>
            </div>
          </div>
        </section>
        <div className="bf-invite">
          <label htmlFor="bf-client-id">{isId ? "APPLICATION CLIENT ID" : "APPLICATION CLIENT ID"}</label>
          <input id="bf-client-id" value={clientId} onChange={(event) => { setClientId(event.target.value.replace(/\D/g, "").slice(0, 20)); setInviteState("idle"); }} inputMode="numeric" placeholder="123456789012345678" />
          {inviteUrl ? (
            <div className="bf-invite__actions">
              <a href={inviteUrl} target="_blank" rel="noopener noreferrer">{isId ? "Buka tautan invite" : "Open invite URL"}</a>
              <button type="button" onClick={() => copyText(inviteUrl, setInviteState)}>{inviteState === "success" ? (isId ? "Tersalin" : "Copied") : (isId ? "Salin tautan" : "Copy URL")}</button>
            </div>
          ) : <p>{isId ? "Masukkan Client ID Discord 17–20 digit untuk membuat OAuth2 URL." : "Enter a 17–20 digit Discord client ID to generate an OAuth2 URL."}</p>}
          {inviteState === "error" ? <p role="status">{isId ? "Gagal mengakses clipboard." : "Clipboard access failed."}</p> : null}
        </div>
        <p className="botforge-tool-note">
          {hasAdministrator
            ? (isId ? "Administrator melewati semua channel overwrite dan membuka semua permission yang dimodelkan. Gunakan hanya jika benar-benar diperlukan." : "Administrator bypasses channel overwrites and grants every modeled permission. Use it only when genuinely necessary.")
            : (isId ? "Bitfield dasar mewakili gabungan @everyone dan role. Kolom role deny/allow adalah mask gabungan overwrite semua role. Urutan overwrite dan aturan implisit View Channel, Send Messages (teks), serta Connect → Manage Channels (voice/stage) dihitung. Hierarki tindakan, kepemilikan server, timeout, dan pembatasan aplikasi belum dimodelkan." : "The base bitfield represents combined @everyone and assigned roles. Role deny/allow columns are aggregated masks across role overwrites. Overwrite order and the documented View Channel, Send Messages (text), and Connect → Manage Channels (voice/stage) implicit rules are applied. Action hierarchy, guild ownership, timeouts, and application-specific restrictions are not modeled.")}
        </p>
        {channelResult.unknownBaseBits !== 0n ? (
          <p className="bf-inline-status" role="status">
            {isId ? "Bit yang belum dikenal tetap dipertahankan dalam hasil." : "Unrecognized decoded bits are preserved in the result."}
            {" "}
            <button type="button" onClick={() => setUnknownBits(0n)}>{isId ? "Hapus bit tambahan" : "Clear unknown bits"}</button>
          </p>
        ) : null}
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
