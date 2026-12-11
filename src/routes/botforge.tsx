import { useMemo, useState } from "react";
import { Calculator, Code2, Copy, ShieldCheck } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { getProject, localizeProject } from "@/data/projects";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

const rawProject = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () => ({
    ...pageHead({
      title: "Botforge",
      description: `${rawProject.descriptionEn} ${rawProject.purposeEn}`.trim().slice(0, 155),
      path: "/botforge",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createProjectJsonLd({
            ...rawProject,
            description: rawProject.descriptionEn,
          }),
        ),
      },
    ],
  }),
  component: BotforgeSite,
});

function BotforgeSite() {
  const { lang, t } = useI18n();
  const project = localizeProject(rawProject, lang);

  return (
    <SiteShell variant="botforge">
      <PageHeader
        eyebrow={`${project.category} · ${t.botforge.subtitle}`}
        title={project.name}
        description={t.botforge.desc}
        actions={
          <Badge tone={project.releaseStage === "released" ? "ok" : "warn"}>
            {project.releaseStage === "experimental"
              ? (lang === "id" ? "Eksperimental" : "Experimental")
              : project.releaseStage === "released"
                ? (lang === "id" ? "Dirilis" : "Released")
                : (lang === "id" ? "Tersedia" : "Available")}
          </Badge>
        }
      />

      <BotforgeWorkbench lang={lang} />\n\n      {/* Specs Strip */}
      <dl className="grid grid-cols-2 gap-4 border-b border-border pb-10 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.typeLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground">
            {t.botforge.typeValue}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.runtimeLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground">
            Node.js · TypeScript
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.statusLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground">
            {project.statusText}
          </dd>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <dt className="font-mono text-[11px] text-muted-foreground">{t.botforge.updatesLabel}</dt>
          <dd className="mt-1.5 font-mono text-sm font-bold text-foreground tabular-nums">
            {formatDate(project.lastUpdate, lang)}
          </dd>
        </div>
      </dl>

      {/* Core Breakdown */}
      <section className="mt-10 grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] text-muted-foreground">{t.botforge.focusEyebrow}</p>
          <h2 className="mt-1.5 text-base font-bold text-foreground">{t.botforge.targetTitle}</h2>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {t.botforge.targetDesc}
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] text-muted-foreground">{t.botforge.stateEyebrow}</p>
          <h2 className="mt-1.5 text-base font-bold text-foreground">{t.botforge.conditionTitle}</h2>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {project.displayDevelopmentState}
          </p>
        </article>
        <article className="rounded-xl border border-border bg-card p-5">
          <p className="font-mono text-[11px] text-muted-foreground">{t.botforge.notesEyebrow}</p>
          <h2 className="mt-1.5 text-base font-bold text-foreground">
            {t.botforge.lastUpdateHeading}
          </h2>
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
            {formatDate(project.lastUpdate, lang)} — {project.displayLastUpdateNote}
          </p>
        </article>
      </section>

      <section
        aria-labelledby="public-evidence-heading"
        className="mt-10 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="public-evidence-heading" className="text-base font-bold text-foreground">
            {lang === "id" ? "Status bukti publik" : "Public evidence status"}
          </h2>
          <span className="rounded-md border border-border bg-secondary px-2 py-1 font-mono text-[10px] text-muted-foreground">
            {lang === "id" ? "Dokumentasi proyek" : "Project documentation"}
          </span>
        </div>
        <p className="mt-3 max-w-prose text-xs leading-relaxed text-muted-foreground">
          {lang === "id"
            ? "Botforge berstatus eksperimental. Belum ada bot produksi yang dipublikasikan, metrik penggunaan, atau catatan uptime yang dapat diverifikasi. Artefak pertama yang dapat diperiksa adalah normalizer payload teks berbasis allowlist: ia hanya memproses field teks yang ditentukan, tidak mengirim data ke layanan eksternal, dan belum diposisikan sebagai bot siap pakai. Sanitasi ini juga bukan pengganti output escaping pada sistem tujuan."
            : "Botforge is experimental. No production bot, usage metrics, or verifiable uptime record has been published. The first inspectable artifact is an allowlisted text-payload normalizer: it processes only selected text fields, sends no data to an external service, and is not presented as a ready-to-run bot. It also does not replace output escaping at the destination."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-border pt-4 text-xs">
          <a
            href="https://github.com/atpansi-bot/Website_Atokata/blob/main/src/lib/botforge/payload-sanitizer.ts"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {lang === "id" ? "Lihat implementasi prototipe" : "Inspect the prototype source"} ↗
          </a>
          <a
            href="https://github.com/atpansi-bot/Website_Atokata/blob/main/scripts/security/botforge-payload-sanitizer.test.mjs"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {lang === "id" ? "Lihat pengujian" : "Inspect the tests"} ↗
          </a>
          <a
            href="https://github.com/atpansi-bot/Website_Atokata/actions"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            GitHub Actions ↗
          </a>
        </div>
      </section>

      {/* Architecture Notes & Catalog */}
      <section className="mt-12 grid gap-8 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="border-b border-border pb-3 text-base font-bold text-foreground">
            {t.botforge.architectureHeading}
          </h2>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-muted-foreground">
            {project.displayArchitectureNotes.map((note, idx) => (
              <li key={idx} className="flex gap-3">
                <span className="font-mono text-[11px] text-primary tabular-nums shrink-0">
                  0{idx + 1}.
                </span>
                <span>{note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <div className="flex items-baseline justify-between border-b border-border pb-3">
            <h2 className="text-base font-bold text-foreground">{t.botforge.catalogTitle}</h2>
            <span className="font-mono text-[11px] text-muted-foreground">{project.category}</span>
          </div>
          <div className="mt-4 space-y-4">
            {project.displayExperiments.map((exp) => (
              <div key={exp.title} className="rounded-lg border border-border/80 bg-background p-4">
                <p className="font-mono text-[11px] text-muted-foreground">{exp.kind}</p>
                <p className="mt-1 text-sm font-semibold text-foreground">{exp.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{exp.summary}</p>
              </div>
            ))}
            <p className="pt-2 text-xs text-muted-foreground">{t.botforge.noBotsYet}</p>
          </div>
        </div>
      </section>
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
    titleId: "Voice",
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

function BotforgeWorkbench({ lang }: { lang: string }) {
  const [activeTool, setActiveTool] = useState<"permissions" | "embed">("permissions");
  const isId = lang === "id";

  return (
    <section className="botforge-workbench" aria-labelledby="botforge-workbench-title">
      <div className="botforge-workbench__top">
        <div>
          <p className="botforge-workbench__eyebrow">Botforge studio / 01</p>
          <h2 id="botforge-workbench-title" className="botforge-workbench__title">
            {isId ? "Ruang kerja bot" : "Bot workspace"}
          </h2>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
            {isId
              ? "Alat praktis untuk menyiapkan izin dan payload Discord. Semua proses berjalan lokal di browser."
              : "Practical tools for planning Discord permissions and payloads. Everything runs locally in your browser."}
          </p>
        </div>
        <div className="botforge-tabs" role="tablist" aria-label={isId ? "Alat Botforge" : "Botforge tools"}>
          <button
            id="botforge-tab-permissions"
            type="button"
            role="tab"
            aria-selected={activeTool === "permissions"}
            aria-controls="botforge-panel-permissions"
            onClick={() => setActiveTool("permissions")}
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            {isId ? "Izin Discord" : "Permissions"}
          </button>
          <button
            id="botforge-tab-embed"
            type="button"
            role="tab"
            aria-selected={activeTool === "embed"}
            aria-controls="botforge-panel-embed"
            onClick={() => setActiveTool("embed")}
          >
            <Code2 className="size-4" aria-hidden="true" />
            {isId ? "Embed builder" : "Embed builder"}
          </button>
        </div>
      </div>
      <div
        id={activeTool === "permissions" ? "botforge-panel-permissions" : "botforge-panel-embed"}
        className="botforge-tool-panel"
        role="tabpanel"
        aria-labelledby={activeTool === "permissions" ? "botforge-tab-permissions" : "botforge-tab-embed"}
      >
        {activeTool === "permissions" ? <PermissionsCalculator isId={isId} /> : <EmbedComposer isId={isId} />}
      </div>
    </section>
  );
}

function PermissionsCalculator({ isId }: { isId: boolean }) {
  const [selected, setSelected] = useState<string[]>(["view_channel", "send_messages", "read_history", "embed_links"]);
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");
  const allPermissions = permissionGroups.flatMap((group) => group.permissions);
  const total = useMemo(
    () => allPermissions.filter((permission) => selected.includes(permission.id)).reduce((value, permission) => value | permission.value, 0n),
    [allPermissions, selected],
  );
  const decimal = total.toString();
  const hexadecimal = `0x${total.toString(16).toUpperCase()}`;
  const hasAdministrator = selected.includes("administrator");

  const copyValue = () => {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    navigator.clipboard.writeText(decimal)
      .then(() => setCopyState("success"))
      .catch(() => setCopyState("error"));
  };

  return (
    <div className="botforge-tool-grid">
      <div className="botforge-permission-groups">
        {permissionGroups.map((group) => (
          <section key={group.id} className="botforge-permission-group" aria-labelledby={`permission-group-${group.id}`}>
            <h3 id={`permission-group-${group.id}`}>{isId ? group.titleId : group.titleEn}</h3>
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
                    <span className="botforge-permission__label">
                      {isId ? permission.labelId : permission.labelEn}
                    </span>
                    <span className="botforge-permission__description">
                      {isId ? permission.detailId : permission.detailEn}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      <aside className="botforge-output" aria-live="polite">
        <p className="botforge-output__label">{isId ? "Nilai permission" : "Permission bitfield"}</p>
        <output className="botforge-output__value">{decimal}</output>
        <div className="botforge-output__meta">
          <span>{isId ? "Format heksadesimal" : "Hexadecimal"}</span>
          <strong>{hexadecimal}</strong>
        </div>
        <div className="botforge-output__actions">
          <button type="button" onClick={copyValue}>
            <Copy className="mr-1.5 inline size-3.5" aria-hidden="true" />
            {copyState === "success"
              ? (isId ? "Tersalin" : "Copied")
              : (isId ? "Salin angka" : "Copy value")}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelected([]);
              setCopyState("idle");
            }}
          >
            {isId ? "Bersihkan" : "Clear"}
          </button>
        </div>
        {copyState === "error" ? (
          <p role="status" className="mt-2 text-xs text-destructive">
            {isId ? "Clipboard tidak tersedia. Pilih angka di atas untuk menyalinnya." : "Clipboard unavailable. Select the value above to copy it."}
          </p>
        ) : null}
        {hasAdministrator ? (
          <p className="botforge-tool-note">
            {isId
              ? "Administrator memberikan semua izin dan melewati channel permission overwrite. Hindari memberikannya tanpa kebutuhan yang jelas."
              : "Administrator grants all permissions and bypasses channel permission overwrites. Avoid assigning it without a clear need."}
          </p>
        ) : (
          <p className="botforge-tool-note">
            {isId
              ? "Hasil ini menghitung izin dasar role. Channel overwrite, hirarki role, dan aturan izin implisit tidak dihitung."
              : "This calculates base role permissions only. Channel overwrites, role hierarchy, and implicit permission rules are not modeled."}
          </p>
        )}
      </aside>
    </div>
  );
}

function EmbedComposer({ isId }: { isId: boolean }) {
  const [title, setTitle] = useState(isId ? "Pembaruan server" : "Server update");
  const [description, setDescription] = useState(
    isId ? "Catatan terbaru sudah tersedia. Lihat detail perubahannya di bawah." : "The latest changes are now available. Explore what's new below.",
  );
  const [footer, setFooter] = useState(isId ? "Atokata · Pengumuman" : "Atokata · Announcement");
  const [color, setColor] = useState("#7188F5");
  const [copyState, setCopyState] = useState<"idle" | "success" | "error">("idle");

  const payload = useMemo(() => {
    const embed: { title?: string; description?: string; color: number; footer?: { text: string } } = {
      color: Number.parseInt(color.replace("#", ""), 16),
    };
    if (title.trim()) embed.title = title.trim();
    if (description.trim()) embed.description = description.trim();
    if (footer.trim()) embed.footer = { text: footer.trim() };
    return JSON.stringify({ embeds: [embed] }, null, 2);
  }, [color, description, footer, title]);

  const copyPayload = () => {
    if (!navigator.clipboard?.writeText) {
      setCopyState("error");
      return;
    }
    navigator.clipboard.writeText(payload)
      .then(() => setCopyState("success"))
      .catch(() => setCopyState("error"));
  };

  return (
    <div className="botforge-embed-grid">
      <div className="botforge-form">
        <label>
          {isId ? "Judul embed" : "Embed title"}
          <input
            value={title}
            maxLength={256}
            onChange={(event) => {
              setTitle(event.target.value);
              setCopyState("idle");
            }}
            placeholder={isId ? "Judul pengumuman" : "Announcement title"}
          />
          <span className="botforge-form__meta"><span>{isId ? "Maksimal 256 karakter" : "Up to 256 characters"}</span><span>{title.length}/256</span></span>
        </label>
        <label>
          {isId ? "Deskripsi" : "Description"}
          <textarea
            value={description}
            maxLength={4096}
            onChange={(event) => {
              setDescription(event.target.value);
              setCopyState("idle");
            }}
            placeholder={isId ? "Tulis isi pesan..." : "Write the message..."}
          />
          <span className="botforge-form__meta"><span>{isId ? "Maksimal 4.096 karakter" : "Up to 4,096 characters"}</span><span>{description.length}/4096</span></span>
        </label>
        <label>
          {isId ? "Footer (opsional)" : "Footer (optional)"}
          <input
            value={footer}
            maxLength={2048}
            onChange={(event) => {
              setFooter(event.target.value);
              setCopyState("idle");
            }}
            placeholder="Atokata"
          />
        </label>
        <label>
          {isId ? "Warna aksen" : "Accent color"}
          <span className="botforge-form__color">
            <input
              aria-label={isId ? "Pilih warna embed" : "Choose embed color"}
              type="color"
              value={color}
              onChange={(event) => {
                setColor(event.target.value);
                setCopyState("idle");
              }}
            />
            <span className="font-mono text-xs text-muted-foreground">{color.toUpperCase()}</span>
          </span>
        </label>
        <div className="botforge-output__actions">
          <button type="button" onClick={copyPayload}>
            <Copy className="mr-1.5 inline size-3.5" aria-hidden="true" />
            {copyState === "success"
              ? (isId ? "JSON tersalin" : "JSON copied")
              : (isId ? "Salin JSON" : "Copy JSON")}
          </button>
        </div>
        {copyState === "error" ? (
          <p role="status" className="text-xs text-destructive">
            {isId ? "Clipboard tidak tersedia. Salin JSON dari panel kode." : "Clipboard unavailable. Copy the JSON from the code panel."}
          </p>
        ) : null}
      </div>

      <div className="botforge-embed-preview">
        <p className="botforge-embed-preview__label">{isId ? "Pratinjau pesan" : "Message preview"}</p>
        <div className="botforge-embed-card" style={{ "--embed-color": color } as React.CSSProperties}>
          <h3>{title.trim() || (isId ? "Judul embed" : "Embed title")}</h3>
          <p>{description.trim() || (isId ? "Deskripsi embed akan muncul di sini." : "Your embed description appears here.")}</p>
          {footer.trim() ? <footer>{footer}</footer> : null}
        </div>
        <p className="botforge-embed-preview__label">{isId ? "Payload JSON" : "JSON payload"}</p>
        <pre className="botforge-code-preview"><code>{payload}</code></pre>
      </div>
    </div>
  );
}
