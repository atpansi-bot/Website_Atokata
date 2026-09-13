export const projectStatuses = ["planned", "active", "maintenance", "paused", "archived"] as const;

export type ProjectStatus = (typeof projectStatuses)[number];

export type Project = {
  slug: "walkthruism" | "botforge";
  name: string;
  description: string;
  longDescription: string;
  purpose: string;
  category: string;
  status: ProjectStatus;
  developmentState: string;
  technology: string[];
  href: string;
  subdomain: string;
  lastUpdate: string;
  lastUpdateNote: string;
};

export const projects: Project[] = [
  {
    slug: "walkthruism",
    name: "Walkthruism",
    description:
      "Global Video Game Database, Guide, Archive & Interactive Analysis Platform. Taxonomy dan atribut polimorfik lintas genre.",
    longDescription:
      "Walkthruism adalah Global Video Game Database, Guide, Archive & Interactive Analysis Platform. Basis data dan taxonomy-nya menampung video game dari seluruh dunia lintas genre — bukan portal khusus gacha, RPG, anime, atau mobile. Atribut per judul bersifat polimorfik dan hanya diisi jika relevan.",
    purpose:
      "Menyimpan, menghubungkan, dan menyajikan data game, panduan, arsip, serta analisis tanpa memaksa satu template genre ke semua judul.",
    category: "Knowledge platform",
    status: "active",
    developmentState: "Katalog global dan skema atribut extensible aktif di walkthruism.atokata.my.id.",
    technology: ["Web", "Postgres"],
    href: "/walkthruism",
    subdomain: "https://walkthruism.atokata.my.id",
    lastUpdate: "2026-09-11",
    lastUpdateNote: "Identitas produk global database + skema polimorfik.",
  },
  {
    slug: "botforge",
    name: "Botforge",
    description: "Bengkel untuk merancang, merakit, dan merawat bot.",
    longDescription:
      "Botforge adalah tempat kerja Atokata untuk bot: perancangan, perawatan, dan dokumentasi pemakaian. Rumah publiknya menjelaskan tujuan proyek dan status pengerjaan. Daftar bot hanya ditampilkan jika memang ada entri yang siap dipublikasikan.",
    purpose: "Mengelola bot yang dipakai, bukan kumpulan eksperimen yang tidak dilanjutkan.",
    category: "Perkakas",
    status: "active",
    developmentState: "Aktif dikembangkan sebagai situs proyek terpisah.",
    technology: ["Web"],
    href: "/botforge",
    subdomain: "https://botforge.atokata.my.id",
    lastUpdate: "2026-09-10",
    lastUpdateNote: "Tanggal publikasi rumah proyek di ekosistem Atokata.",
  },
];

export const statusLabel: Record<ProjectStatus, string> = {
  planned: "Direncanakan",
  active: "Aktif",
  maintenance: "Pemeliharaan",
  paused: "Dijeda",
  archived: "Arsip",
};

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
