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
    description: "Katalog dan panduan game yang rapi, simpel, dan enak dibaca.",
    longDescription:
      "Walkthruism adalah tempat mengumpulkan data, catatan, dan panduan bermain game lintas genre. Dibuat agar mudah dicari dan dibaca kapan saja tanpa ribet.",
    purpose: "Mencatat informasi game dan panduan praktis yang mudah dipahami.",
    category: "Game Catalog",
    status: "active",
    developmentState: "Katalog dan panduan game aktif dirawat di walkthruism.atokata.my.id.",
    technology: ["Web", "Postgres"],
    href: "/walkthruism",
    subdomain: "https://walkthruism.atokata.my.id",
    lastUpdate: "2026-09-11",
    lastUpdateNote: "Pembaruan katalog dan panduan game.",
  },
  {
    slug: "botforge",
    name: "Botforge",
    description: "Bengkel bot sederhana untuk kebutuhan komunitas dan sehari-hari.",
    longDescription:
      "Botforge adalah ruang kerja untuk merancang dan merawat bot yang benar-benar dipakai. Dibuat fokus pada fungsi nyata tanpa kerumitan yang berlebihan.",
    purpose: "Membuat bot praktis yang membantu pekerjaan sehari-hari.",
    category: "Tools",
    status: "active",
    developmentState: "Aktif dikembangkan sebagai situs proyek terpisah.",
    technology: ["Web"],
    href: "/botforge",
    subdomain: "https://botforge.atokata.my.id",
    lastUpdate: "2026-09-10",
    lastUpdateNote: "Pembaruan berkala bengkel bot.",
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
