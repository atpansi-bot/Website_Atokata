import type { Language } from "@/lib/i18n";
import type { MakerContextNote } from "@/data/gallery";
import walkthruismCatalog from "./walkthruism/generated/catalog.json" with { type: "json" };

type WalkthruismManifest = { meta?: { generatedAt?: string; datasetVersion?: string } };
const walkthruismManifest = walkthruismCatalog as WalkthruismManifest;
const walkthruismBuildDate = (() => {
  const raw = walkthruismManifest.meta?.generatedAt;
  if (!raw) return "2026-12-05";
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? "2026-12-05" : date.toISOString().slice(0, 10);
})();

export const projectStatuses = ["planned", "active", "maintenance", "paused", "archived"] as const;

export type ProjectStatus = (typeof projectStatuses)[number];
export type ProjectReleaseStage = "available" | "experimental" | "released";

export type ProjectArchitectureLayer = {
  layer: string;
  choice: string;
  rationale: string;
};

export type ProjectExperiment = {
  title: string;
  kind: "Tool" | "Modul" | "Eksperimen";
  summary: string;
  href?: string;
};

export type Project = {
  slug: "walkthruism" | "botforge";
  name: string;
  description: string;
  descriptionEn: string;
  longDescription: string;
  longDescriptionEn: string;
  purpose: string;
  purposeEn: string;
  contextNote: MakerContextNote;
  contextNoteEn: MakerContextNote;
  category: string;
  status: ProjectStatus;
  releaseStage: ProjectReleaseStage;
  developmentState: string;
  developmentStateEn: string;
  technology: string[];
  href: string;
  subdomain: string;
  lastUpdate: string;
  lastUpdateNote: string;
  lastUpdateNoteEn: string;
  architectureNotes: string[];
  architectureNotesEn: string[];
  stackDetails: ProjectArchitectureLayer[];
  stackDetailsEn: ProjectArchitectureLayer[];
  experiments: ProjectExperiment[];
  experimentsEn: ProjectExperiment[];
};

export const projects: Project[] = [
  {
    slug: "walkthruism",
    name: "Walkthruism",
    description: "Katalog dan panduan game yang rapi, terstruktur, dan mudah dibaca.",
    descriptionEn: "A structured game catalog and guide archive with dataset-level source and revision markers.",
    longDescription:
      "Walkthruism mengumpulkan data, catatan build, dan panduan bermain lintas genre. Disusun agar informasi mudah dicari, diverifikasi, dan dibaca tanpa gangguan visual.",
    longDescriptionEn:
      "Walkthruism collects game data, build notes, and cross-genre walkthroughs in one place. Every entry is structured so details remain easy to look up, verify, and read without visual noise.",
    purpose: "Mencatat informasi game dan panduan praktis yang jelas serta dapat ditelusuri sumbernya.",
    purposeEn: "Keep game data and practical guides organized with clear dataset version and import metadata.",
    contextNote: {
      why: "Dibuat karena wiki game sering menimbun angka statistik sederhana di balik iklan dan suntingan komunitas yang saling bertentangan.",
      challenge: "Merancang satu skema data yang mampu menampung atribut RPG, frame data, hingga bos aksi tanpa terasa dipaksakan.",
      favorite: "Pencarian lokal instan yang tersinkron langsung dengan URL sehingga satu tautan langsung membuka build yang persis sama.",
    },
    contextNoteEn: {
      why: "Built because game wikis often bury straightforward stat lookups under ad clutter and conflicting community edits.",
      challenge: "Designing one polymorphic data model that handles RPG gear, fighting frame notes, and boss guides cleanly.",
      favorite: "Instant local filtering tied directly to URL parameters so sharing one link opens the exact same build view.",
    },
    category: "Game Catalog",
    status: "active",
    releaseStage: "available",
    developmentState: "Katalog dan panduan aktif dirawat di walkthruism.atokata.my.id.",
    developmentStateEn: "Actively maintained as a standalone catalog at walkthruism.atokata.my.id.",
    technology: ["TypeScript", "TanStack Start", "Postgres", "Static JSON"],
    href: "/walkthruism",
    subdomain: "https://walkthruism.atokata.my.id",
    lastUpdate: walkthruismBuildDate,
    lastUpdateNote: `Tanggal build dibaca langsung dari manifest dataset${walkthruismManifest.meta?.datasetVersion ? ` (${walkthruismManifest.meta.datasetVersion})` : ""}.`,
    lastUpdateNoteEn: "Latest dataset refresh and import metadata recorded by the build pipeline.",
    architectureNotes: [
      "Dataset utama dipisahkan menjadi berkas JSON deterministik per versi agar CDN melakukan caching tanpa kueri database di setiap kunjungan.",
      "Antarmuka filter dihasilkan langsung dari definisi skema FilterDefinition sesuai kapabilitas masing-masing game.",
      "Ekspor ringkasan build, karakter, dan tabel perbandingan dirender di peramban lewat HTML5 Canvas tanpa unggahan ke server.",
    ],
    architectureNotesEn: [
      "Primary catalog data splits into deterministic versioned JSON bundles so the CDN caches reads without database queries per page view.",
      "Filter panels derive dynamically from FilterDefinition schemas tailored to each title's actual mechanics.",
      "Character summaries, builds, and comparison exports render client-side via HTML5 Canvas with zero server uploads.",
    ],
    stackDetails: [
      {
        layer: "Routing & SSR",
        choice: "TanStack Start + Nitro",
        rationale: "Mendukung prerender halaman statis serta pemetaan host sub-domain secara konsisten.",
      },
      {
        layer: "Pencarian & Filter",
        choice: "Schema FilterDefinition + Fuse.js",
        rationale: "Menjaga pencocokan lokal yang instan dan tetap sinkron dengan parameter URL.",
      },
      {
        layer: "Versi & Atribusi",
        choice: "Deterministic Versioning (2026.09.x)",
        rationale: "Pipeline mencatat sumber impor, waktu pemuatan, versi dataset, dan status snapshot; atribusi per entri ditampilkan bila tersedia.",
      },
    ],
    stackDetailsEn: [
      {
        layer: "Routing & SSR",
        choice: "TanStack Start + Nitro",
        rationale: "Prerenders static catalog views while keeping subdomain host mapping clean and predictable.",
      },
      {
        layer: "Search & Filtering",
        choice: "Schema FilterDefinition + Fuse.js",
        rationale: "Keeps local fuzzy search instant while reflecting active filters directly in URL parameters.",
      },
      {
        layer: "Versioning & Attribution",
        choice: "Deterministic Versioning (2026.09.x)",
        rationale: "The pipeline records import source, load time, dataset revision, and snapshot state; per-entry attribution is shown when available.",
      },
    ],
    experiments: [
      {
        title: "Dynamic Entity Compare",
        kind: "Tool",
        summary: "Pembanding Game vs Game, Character vs Character, dan Weapon vs Weapon berbasis tipe entitas.",
        href: "/compare",
      },
      {
        title: "Damage & Build Calculator",
        kind: "Modul",
        summary: "Kalkulator statistik dan simulasi konfigurasi build dengan penyimpanan URL state.",
        href: "/walkthruism/calculator",
      },
      {
        title: "Client-Side Canvas Exporter",
        kind: "Eksperimen",
        summary: "Generator kartu ringkasan dan perbandingan resolusi tinggi langsung di peramban.",
      },
    ],
    experimentsEn: [
      {
        title: "Dynamic Entity Compare",
        kind: "Tool",
        summary: "Entity-aware side-by-side comparison for games, characters, and weapons.",
        href: "/compare",
      },
      {
        title: "Damage & Build Calculator",
        kind: "Modul",
        summary: "Stat calculator and build simulator with shareable URL-backed state.",
        href: "/walkthruism/calculator",
      },
      {
        title: "Client-Side Canvas Exporter",
        kind: "Eksperimen",
        summary: "High-resolution summary and comparison card renderer running strictly in the browser.",
      },
    ],
  },
  {
    slug: "botforge",
    name: "Botforge",
    description: "Bengkel bot sederhana untuk kebutuhan komunitas dan otomatisasi ringan.",
    descriptionEn: "A quiet workshop for small, dependable bots serving everyday community tasks.",
    longDescription:
      "Botforge adalah ruang kerja untuk merancang, menguji, dan mendokumentasikan bot kecil untuk tugas komunitas. Halaman publik menampilkan catatan proyek dan utilitas ketika informasi rilisnya tersedia.",
    longDescriptionEn:
      "Botforge is a workspace for designing, testing, and documenting small bots for community tasks. The public page presents project notes and utilities as release information becomes available.",
    purpose: "Membangun bot praktis yang membantu tugas komunitas dan alur kerja harian.",
    purposeEn: "Build practical bots that solve daily community and notification tasks cleanly.",
    contextNote: {
      why: "Dimulai untuk mengotomatiskan pengingat dan notifikasi komunitas kecil tanpa membangun dasbor bot raksasa yang melelahkan dirawat.",
      challenge: "Menjaga setiap worker webhook tetap terpisah agar gangguan di satu jalur tidak menjatuhkan perintah lain.",
      favorite: "Perhatian pada validasi dan sanitasi payload sebelum integrasi komunitas, tanpa mengklaim metrik operasional yang belum dipublikasikan.",
    },
    contextNoteEn: {
      why: "Started to automate repetitive community alerts without turning a light helper into a heavy dashboard to babysit.",
      challenge: "Keeping each webhook worker isolated so an upstream glitch in one channel never tangles the rest.",
      favorite: "The focus on validating and sanitizing payloads before community integrations, without implying unpublished operational results.",
    },
    category: "Tools & Automation",
    status: "active",
    releaseStage: "experimental",
    developmentState: "Pengembangan dan dokumentasi proyek berjalan; halaman publik belum mencantumkan rilis bot produksi atau metrik operasional.",
    developmentStateEn: "Project development and documentation are active; the public page does not yet list production bot releases or operational metrics.",
    technology: ["TypeScript", "Node.js", "Webhooks"],
    href: "/botforge",
    subdomain: "https://botforge.atokata.my.id",
    lastUpdate: "2026-12-11",
    lastUpdateNote: "Pembaruan dokumentasi publik dan penjelasan status utilitas.",
    lastUpdateNoteEn: "Public documentation update and clarification of utility status.",
    architectureNotes: [
      "Desain mengutamakan worker independen dengan batas tanggung jawab yang jelas; layanan yang benar-benar dirilis dicatat terpisah.",
      "Konfigurasi perintah komunitas dipisahkan dari logika eksekusi inti supaya perubahan aturan tidak menyentuh kode utama.",
      "Mengutamakan penanganan webhook dan penjadwalan deterministik dengan jejak log yang ringkas.",
    ],
    architectureNotesEn: [
      "The design favors independent workers with clear responsibilities; released services are documented separately.",
      "Community command rules are separated from core execution handlers so policy tweaks never require rewriting core code.",
      "Prefers webhook dispatch and deterministic schedules paired with concise diagnostic logs.",
    ],
    stackDetails: [
      {
        layer: "Runtime",
        choice: "Node.js + TypeScript",
        rationale: "Eksekusi ringan dengan pengetikan ketat untuk menjaga keandalan payload webhook.",
      },
      {
        layer: "Integrasi",
        choice: "REST Webhooks & Slash Commands",
        rationale: "Mengurangi beban koneksi persisten untuk pengingat dan notifikasi berkala.",
      },
    ],
    stackDetailsEn: [
      {
        layer: "Runtime",
        choice: "Node.js + TypeScript",
        rationale: "Lightweight runtime with strict typing around incoming webhook payloads.",
      },
      {
        layer: "Integration",
        choice: "REST Webhooks & Slash Commands",
        rationale: "Avoids unnecessary persistent socket overhead for scheduled alerts and digests.",
      },
    ],
    experiments: [
      {
        title: "Webhook Payload Sanitizer",
        kind: "Tool",
        summary: "Utilitas kecil untuk memvalidasi dan merapikan format pesan sebelum diteruskan ke kanal komunitas.",
      },
      {
        title: "Schedule Digest Runner",
        kind: "Eksperimen",
        summary: "Penjadwal ringkasan aktivitas harian berbasis antrean statis tanpa ketergantungan kompleks.",
      },
    ],
    experimentsEn: [
      {
        title: "Webhook Payload Sanitizer",
        kind: "Tool",
        summary: "Small validation pass that cleans incoming payloads before routing to community channels.",
      },
      {
        title: "Schedule Digest Runner",
        kind: "Eksperimen",
        summary: "Static-queue daily digest scheduler with minimal external dependencies.",
      },
    ],
  },
];

export const statusLabel: Record<ProjectStatus, string> = {
  planned: "Planned",
  active: "Active",
  maintenance: "Maintenance",
  paused: "Paused",
  archived: "Archived",
};

const statusLabelByLang: Record<Language, Record<ProjectStatus, string>> = {
  en: statusLabel,
  id: {
    planned: "Direncanakan",
    active: "Aktif",
    maintenance: "Pemeliharaan",
    paused: "Dijeda",
    archived: "Arsip",
  },
  jv: {
    planned: "Rencana",
    active: "Aktif",
    maintenance: "Pangopènan",
    paused: "Dijeda",
    archived: "Arsip",
  },
  ja: {
    planned: "計画中",
    active: "稼働中",
    maintenance: "保守中",
    paused: "一時停止",
    archived: "アーカイブ",
  },
};

export function getProjectStatusLabel(status: ProjectStatus, lang: Language): string {
  return statusLabelByLang[lang]?.[status] ?? statusLabel[status];
}

export function localizeProject(project: Project, lang: Language) {
  const isId = lang === "id";
  return {
    ...project,
    statusText: getProjectStatusLabel(project.status, lang),
    releaseStageText:
      project.releaseStage === "experimental"
        ? (isId ? "Eksperimental" : "Experimental")
        : project.releaseStage === "released"
          ? (isId ? "Dirilis" : "Released")
          : (isId ? "Tersedia" : "Available"),
    displayDescription: isId ? project.description : project.descriptionEn,
    displayLongDescription: isId ? project.longDescription : project.longDescriptionEn,
    displayPurpose: isId ? project.purpose : project.purposeEn,
    displayContextNote: isId ? project.contextNote : project.contextNoteEn,
    displayDevelopmentState: isId ? project.developmentState : project.developmentStateEn,
    displayLastUpdateNote: isId ? project.lastUpdateNote : project.lastUpdateNoteEn,
    displayArchitectureNotes: isId ? project.architectureNotes : project.architectureNotesEn,
    displayStackDetails: isId ? project.stackDetails : project.stackDetailsEn,
    displayExperiments: isId ? project.experiments : project.experimentsEn,
  };
}

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
