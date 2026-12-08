import type { Language } from "@/lib/i18n";

export const logbookCategories = ["Kode", "Perjalanan", "Visual"] as const;

export type LogbookCategory = (typeof logbookCategories)[number];

const categoryLabels: Record<LogbookCategory, Record<Language, string>> = {
  Kode: { en: "Code", id: "Kode", jv: "Kode", ja: "コード" },
  Perjalanan: { en: "Solo Trips", id: "Perjalanan", jv: "Laku", ja: "旅" },
  Visual: { en: "Visual", id: "Visual", jv: "Visual", ja: "視覚" },
};

export function getLogbookCategoryLabel(category: LogbookCategory, lang: Language): string {
  return categoryLabels[category]?.[lang] ?? categoryLabels[category].en;
}

export type LogbookEntry = {
  slug: string;
  code: string;
  title: string;
  titleEn: string;
  category: LogbookCategory;
  date: string;
  year: string;
  readMinutes: number;
  summary: string;
  summaryEn: string;
  body: string[];
  bodyEn: string[];
  takeaways: string[];
  takeawaysEn: string[];
  relatedProjectSlug?: "walkthruism" | "botforge";
  relatedGalleryId?: string;
  archived?: boolean;
};

export const logbookEntries: LogbookEntry[] = [
  {
    slug: "pemisahan-json-statis-untuk-katalog-game",
    code: "LOG-26-04",
    title: "Memisahkan dataset katalog ke berkas JSON statis per versi",
    titleEn: "Splitting catalog datasets into versioned static JSON",
    category: "Kode",
    date: "2026-09-11",
    year: "2026",
    readMinutes: 3,
    summary:
      "Mengubah cara katalog game dibaca agar CDN menyimpan salinan tanpa menyentuh database pada setiap kunjungan.",
    summaryEn:
      "Serving versioned static JSON snapshots so the CDN caches catalog pages without hitting the database on every request.",
    body: [
      "Ketika katalog mulai berisi puluhan karakter, senjata, dan catatan bos, menjalankan kueri berulang setiap halaman dibuka tidak sepadan untuk data yang jarang berubah dalam hitungan menit.",
      "Memisahkan data ke berkas JSON statis per versi (2026.09.x) membuat waktu muat jauh lebih ringkas, terutama di koneksi seluler yang tidak stabil. Saat ada pembaruan isi, pipeline cukup menyusun ulang bundel statis.",
    ],
    bodyEn: [
      "Once the game catalog grew to dozens of characters, weapons, and boss notes, querying the database on every page load stopped making sense for data that rarely changes minute to minute.",
      "Moving the catalog into versioned static JSON files (2026.09.x) keeps page loads predictable on slower mobile connections. When entries change, the build pipeline emits a new deterministic bundle.",
    ],
    takeaways: [
      "Header cache jangka panjang aman dipakai selama versi dataset berubah secara deterministik.",
      "Pencarian lokal Fuse.js cukup responsif di peramban untuk indeks menengah tanpa latensi jaringan tambahan.",
    ],
    takeawaysEn: [
      "Long-lived cache headers stay safe as long as dataset versions increment deterministically.",
      "Client-side Fuse.js indexing handles medium catalogs cleanly with zero network round-trips.",
    ],
    relatedProjectSlug: "walkthruism",
  },
  {
    slug: "catatan-rute-pesisir-menjelang-senja",
    code: "LOG-26-03",
    title: "Rute pesisir selatan: berhenti sejenak di jembatan penyeberangan",
    titleEn: "South coast route: stopping at a footbridge before dusk",
    category: "Perjalanan",
    date: "2026-08-24",
    year: "2026",
    readMinutes: 2,
    summary:
      "Perjalanan motor solo menyusuri jalur pesisir yang lengang, mencatat perubahan cahaya senja dan ritme jalan.",
    summaryEn:
      "A solo motorcycle ride along an empty coastal road, keeping notes on evening light and the pace of the route.",
    body: [
      "Berangkat selepas tengah hari membantu menghindari arus padat jalur utama. Bagian yang paling berguna dari perjalanan solo bukan soal seberapa jauh jarak yang ditempuh, melainkan kebebasan berhenti tanpa perlu berunding.",
      "Di sebuah jembatan penyeberangan beton dekat pelabuhan lama, garis pagar besi yang mulai berkarat dan sisa langit jingga keunguan bertahan cukup lama untuk direkam menjadi beberapa sketsa cepat di buku saku.",
    ],
    bodyEn: [
      "Leaving after noon avoided the heaviest highway traffic. What makes a solo ride worthwhile is rarely the distance covered; it is being able to pull over anywhere without negotiating a schedule.",
      "At a narrow concrete footbridge near the old harbor, the weathered iron railing and violet-amber horizon held still long enough for two quick pen studies in a pocket notebook.",
    ],
    takeaways: [
      "Sketsa lima menit dengan pena garis tipis cukup untuk mengunci komposisi dan arah bayangan sebelum gelap.",
      "Membawa buku catatan saku lebih membantu menyaring ingatan tempat daripada menumpuk ratusan foto.",
    ],
    takeawaysEn: [
      "A five-minute fine-liner sketch locks down proportions and shadow angles before the light drops.",
      "A pocket notebook forces closer observation than taking fifty identical phone photos.",
    ],
    relatedGalleryId: "coastal-overpass",
  },
  {
    slug: "palet-senja-dan-skala-pixel-art",
    code: "LOG-26-02",
    title: "Membatasi palet pixel art di kanvas 320×240",
    titleEn: "Constraining pixel art palettes at 320×240",
    category: "Visual",
    date: "2026-07-15",
    year: "2026",
    readMinutes: 3,
    summary:
      "Latihan menjaga pendar hangat lampu meja di ruang gelap tanpa membuat warna terasa berisik.",
    summaryEn:
      "Studying how to keep warm desk lamp light distinct in a dark room without muddying a small canvas.",
    body: [
      "Di ukuran kanvas 320×240, terlalu banyak gradasi justru mengaburkan batas bentuk. Dengan membatasi palet ke sekitar 12–16 warna utama—abu arang, biru senja, dan amber—siluet meja kerja dan arah cahaya tetap terbaca tegas.",
      "Kebiasaan yang sama terbawa saat menata warna antarmuka web: satu latar netral yang tenang dan satu aksen terukur sudah cukup agar mata tidak cepat lelah.",
    ],
    bodyEn: [
      "At 320×240, extra intermediate shades blur silhouettes rather than adding depth. Holding the palette to 12–16 deliberate tones—charcoal, slate blue, and warm amber—kept the desk edges readable.",
      "The same restraint carries directly into interface color systems: a quiet neutral ground paired with one intentional accent keeps long reading sessions comfortable.",
    ],
    takeaways: [
      "Andalkan kontras suhu warna (hangat dan dingin) alih-alih menaikkan saturasi.",
      "Detail kecil seperti pantulan cahaya di sudut gelas memberi kedalaman tanpa menambah objek.",
    ],
    takeawaysEn: [
      "Rely on temperature contrast—warm amber against cool slate—instead of pushing saturation.",
      "Small highlights on a glass edge suggest volume without crowding the composition.",
    ],
    relatedGalleryId: "study-desk",
  },
  {
    slug: "filter-dinamis-berbasis-skema-capability",
    code: "LOG-25-11",
    title: "Menghasilkan UI filter dari skema kapabilitas game",
    titleEn: "Generating filter controls from game capability schemas",
    category: "Kode",
    date: "2025-11-08",
    year: "2025",
    readMinutes: 3,
    summary:
      "Memakai definisi FilterDefinition terpusat agar kontrol penyaringan hanya menampilkan opsi yang relevan bagi tiap game.",
    summaryEn:
      "Using a shared FilterDefinition schema so each game page renders only the filters that fit its mechanics.",
    body: [
      "Setiap game memiliki struktur mekanik yang berbeda—sebagian berfokus pada elemen dan senjata, sebagian lain pada kelas karakter atau tingkat kelangkaan. Menulis komponen filter terpisah untuk tiap judul sulit dirawat.",
      "Dengan skema terpusat, antarmuka cukup membaca daftar kapabilitas lalu menampilkan laci filter di ponsel secara konsisten sekaligus menjaga sinkronisasi dengan parameter URL.",
    ],
    bodyEn: [
      "Every game structures mechanics differently—some center on elements and weapons, others on character classes or rarity tiers. Hand-coding separate filter panels for each entry quickly turns brittle.",
      "By deriving controls from a capability schema, pages render consistent mobile filter drawers while keeping active selections synchronized with shareable URL parameters.",
    ],
    takeaways: [
      "Parameter URL memudahkan pembaca membagikan hasil penyaringan persis seperti yang sedang dilihat.",
      "Laci bawah di layar ponsel menjaga daftar filter tetap terjangkau tanpa mendorong konten utama.",
    ],
    takeawaysEn: [
      "URL-backed filter state lets readers share exact filtered views with a single link.",
      "Mobile bottom drawers keep long filter lists accessible without burying primary results.",
    ],
    relatedProjectSlug: "walkthruism",
    archived: true,
  },
  {
    slug: "arsip-catatan-stasiun-hujan-2024",
    code: "LOG-24-09",
    title: "Arsip sketsa: menunggu kereta terakhir di peron sepi",
    titleEn: "Archive sketch: waiting for the last train on a quiet platform",
    category: "Perjalanan",
    date: "2024-09-19",
    year: "2024",
    readMinutes: 2,
    summary:
      "Catatan arsip tahun 2024 tentang rangka atap peron tua, jeda pengumuman stasiun, dan sketsa perspektif awal.",
    summaryEn:
      "An archived 2024 note on old suburban station steelwork, evening platform pauses, and an early perspective study.",
    body: [
      "Catatan lama ini masih sering dibuka kembali sebagai acuan proporsi garis rangka baja dan bayangan lantai peron.",
      "Stasiun pinggiran kota sekitar pukul sembilan malam memiliki ritme tersendiri—tenang, teratur, dan hampir simetris dari ujung ke ujung.",
    ],
    bodyEn: [
      "I still revisit this older note when checking steel truss proportions and long platform floor shadows.",
      "A suburban station around nine at night settles into a steady cadence—quiet, ordered, and nearly symmetrical down the track.",
    ],
    takeaways: [
      "Perspektif satu titik dari bangku tunggu memudahkan menjaga keteraturan garis panjang.",
      "Menyimpan catatan lama memberi tolok ukur yang jujur untuk melihat perubahan cara menggambar.",
    ],
    takeawaysEn: [
      "A single-point perspective from the bench keeps long overhead beams aligned.",
      "Keeping older sketches archived provides an honest baseline for tracking how line work evolves.",
    ],
    relatedGalleryId: "station-twilight",
    archived: true,
  },
];

export function localizeLogbookEntry(entry: LogbookEntry, lang: Language) {
  const isId = lang === "id";
  return {
    ...entry,
    categoryLabel: getLogbookCategoryLabel(entry.category, lang),
    displayTitle: isId ? entry.title : entry.titleEn,
    displaySummary: isId ? entry.summary : entry.summaryEn,
    displayBody: isId ? entry.body : entry.bodyEn,
    displayTakeaways: isId ? entry.takeaways : entry.takeawaysEn,
  };
}

export function getLogbookEntry(slug: string): LogbookEntry | undefined {
  return logbookEntries.find((entry) => entry.slug === slug);
}

export function listLogbookYears(): string[] {
  const years = new Set(logbookEntries.map((entry) => entry.year));
  return Array.from(years).sort((a, b) => b.localeCompare(a));
}

export function filterLogbookEntries(options: {
  category?: "Semua" | LogbookCategory;
  year?: "Semua" | string;
  includeArchived?: boolean;
}): LogbookEntry[] {
  const { category = "Semua", year = "Semua", includeArchived = false } = options;
  return logbookEntries.filter((entry) => {
    if (!includeArchived && entry.archived) return false;
    if (category !== "Semua" && entry.category !== category) return false;
    if (year !== "Semua" && entry.year !== year) return false;
    return true;
  });
}
