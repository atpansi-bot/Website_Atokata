import type { Language } from "@/lib/i18n";
import type { MakerContextNote } from "@/data/gallery";

export const labKinds = ["tool", "sketch", "note"] as const;

export type LabKind = (typeof labKinds)[number];

const kindLabels: Record<LabKind, Record<Language, string>> = {
  tool: {
    en: "Code Tools",
    id: "Perkakas Kode",
    jv: "Piranti Kode",
    ja: "コード試作",
  },
  sketch: {
    en: "Rough Sketches",
    id: "Sketsa Kasar",
    jv: "Sketsa Awal",
    ja: "ラフスケッチ",
  },
  note: {
    en: "Scratch Notes",
    id: "Catatan Acak",
    jv: "Cathetan Cepet",
    ja: "走り書きメモ",
  },
};

export function getLabKindLabel(kind: LabKind, lang: Language): string {
  return kindLabels[kind]?.[lang] ?? kindLabels[kind].en;
}

export type LabSketchStyle = "truss" | "swatches" | "stairs";

export type LabItem = {
  id: string;
  code: string;
  kind: LabKind;
  title: string;
  titleEn: string;
  summary: string;
  summaryEn: string;
  year: string;
  status: string;
  statusEn: string;
  tags: string[];
  href?: string;
  relatedProjectSlug?: "walkthruism" | "botforge";
  sketchStyle?: LabSketchStyle;
  paletteHint?: [string, string, string];
  contextNote: MakerContextNote;
  contextNoteEn: MakerContextNote;
};

export const labItems: LabItem[] = [
  {
    id: "entity-compare",
    code: "LAB-01",
    kind: "tool",
    title: "Pembanding Entitas Dinamis",
    titleEn: "Dynamic Entity Compare",
    summary:
      "Alat perbandingan Game vs Game, Character vs Character, dan Weapon vs Weapon dalam satu tabel adaptif.",
    summaryEn:
      "Entity-aware comparison tool reading Game, Character, and Weapon records side by side.",
    year: "2026",
    status: "Interaktif",
    statusEn: "Interactive",
    tags: ["TypeScript", "Compare Engine", "Walkthruism"],
    href: "/compare",
    relatedProjectSlug: "walkthruism",
    contextNote: {
      why: "Dibangun agar membandingkan senjata atau karakter antar-entri tidak memerlukan tiga halaman terpisah.",
      challenge: "Menyamakan kolom atribut yang berbeda antar genre tanpa memenuhi layar dengan sel kosong.",
      favorite: "Tombol tukar posisi kiri-kanan yang langsung menyelaraskan URL perbandingan.",
    },
    contextNoteEn: {
      why: "Built so comparing weapons or characters side by side never requires juggling separate browser tabs.",
      challenge: "Aligning mismatched genre stat fields cleanly without filling half the screen with blank cells.",
      favorite: "The instant swap toggle that flips columns and updates the shareable comparison URL.",
    },
  },
  {
    id: "damage-calculator",
    code: "LAB-02",
    kind: "tool",
    title: "Kalkulator Damage & Simulasi Build",
    titleEn: "Damage & Build Calculator",
    summary:
      "Simulasi angka build dan pengali efek langsung di peramban dengan state tersimpan di URL.",
    summaryEn:
      "Browser-side build simulator and stat calculator backed cleanly by URL parameters.",
    year: "2026",
    status: "Interaktif",
    statusEn: "Interactive",
    tags: ["Stat Formula", "URL State", "Walkthruism"],
    href: "/walkthruism/calculator",
    relatedProjectSlug: "walkthruism",
    contextNote: {
      why: "Muncul karena spreadsheet build sering rusak saat disalin orang lain atau lambat dibuka di ponsel.",
      challenge: "Menjaga rumus tiap judul game tetap terpisah dan bisa diperiksa ulang tanpa kode yang ruwet.",
      favorite: "Menyematkan hasil angka langsung ke parameter URL sehingga skenario build bisa dibagikan apa adanya.",
    },
    contextNoteEn: {
      why: "Started because build spreadsheets break easily on mobile and drift out of date when copied around.",
      challenge: "Keeping per-title damage formulas isolated and verifiable without turning configuration into spaghetti.",
      favorite: "Encoding every slider and multiplier into query parameters so a scenario shares as a single plain link.",
    },
  },
  {
    id: "platform-truss-study",
    code: "LAB-03",
    kind: "sketch",
    title: "Rangka Baja Atap Peron (Garis Awal)",
    titleEn: "Platform Canopy Truss (Rough Wireframe)",
    summary:
      "Coretan garis perspektif satu titik untuk mengunci sudut penyangga atap sebelum menggambar Fig. 01.",
    summaryEn:
      "Unpolished single-point perspective line test used to lock down roof beam angles before Fig. 01.",
    year: "2026",
    status: "WIP Kasar",
    statusEn: "Rough WIP",
    tags: ["Perspektif", "Pensil Digital", "Arsip Kasar"],
    sketchStyle: "truss",
    paletteHint: ["#c2412d", "#2c3545", "#f4efe6"],
    contextNote: {
      why: "Digambar cepat di lapisan terpisah sebelum mengarsir karya utama agar jarak antar tiang tidak meleset.",
      challenge: "Menentukan tinggi cakrawala yang terasa sejajar dengan pandangan mata orang yang sedang duduk di bangku tunggu.",
      favorite: "Garis konstruksi merah tipis yang sengaja dibiarkan menembus batas kanvas.",
    },
    contextNoteEn: {
      why: "Drafted on a throwaway layer before committing ink lines to Fig. 01 so column spacing felt grounded.",
      challenge: "Setting the horizon line low enough to match sitting on a platform bench rather than standing tall.",
      favorite: "The loose crimson construction lines left extending right past the frame edge.",
    },
  },
  {
    id: "canvas-exporter",
    code: "LAB-04",
    kind: "tool",
    title: "Eksportir Kartu Kanvas Lokal",
    titleEn: "Client-Side Canvas Exporter",
    summary:
      "Percobaan merender kartu ringkasan dan tabel perbandingan beresolusi tinggi via HTML5 Canvas.",
    summaryEn:
      "Experimental high-DPI summary card renderer built strictly with HTML5 Canvas in the browser.",
    year: "2026",
    status: "Prototipe",
    statusEn: "Prototype",
    tags: ["HTML5 Canvas", "No Server", "Export"],
    href: "/projects/walkthruism",
    relatedProjectSlug: "walkthruism",
    contextNote: {
      why: "Diperlukan supaya pengguna bisa menyimpan ringkasan perbandingan sebagai gambar rapi tanpa antrean server.",
      challenge: "Menghitung pembungkusan baris teks multi-bahasa secara manual di atas kanvas agar tidak terpotong.",
      favorite: "Keluaran PNG tajam langsung terunduh dalam sekejap tanpa satu pun permintaan ke backend.",
    },
    contextNoteEn: {
      why: "Written so readers can save clean comparison cards locally without waiting on a headless browser server.",
      challenge: "Measuring wrapped multi-line strings manually on Canvas so long weapon names never clip.",
      favorite: "Instant crisp PNG exports generated strictly in-memory with zero backend round-trips.",
    },
  },
  {
    id: "palette-swatch-grid",
    code: "LAB-05",
    kind: "sketch",
    title: "Matriks 14 Nada Senja & Lampu Meja",
    titleEn: "14-Tone Dusk & Desk Lamp Swatch",
    summary:
      "Uji batas palet dan tingkat keterbacaan kontras rendah sebelum menentukan warna Fig. 02.",
    summaryEn:
      "Color ramp stress test checking warm-versus-cool contrast prior to finishing Fig. 02.",
    year: "2026",
    status: "Studi Warna",
    statusEn: "Color Study",
    tags: ["Pixel Art", "14-Color Ramp", "Palette Test"],
    sketchStyle: "swatches",
    paletteHint: ["#e06d53", "#232a3b", "#141518"],
    contextNote: {
      why: "Disusun untuk membuktikan bahwa bayangan gelap tidak perlu memakai hitam murni jika suhu warnanya tepat.",
      challenge: "Menemukan nilai tengah yang menjembatani pendar amber lampu dengan biru keabuan jendela.",
      favorite: "Tiga petak terhangat di baris tengah yang akhirnya menjadi warna aksen antarmuka.",
    },
    contextNoteEn: {
      why: "Tested to prove dark shadows do not need pure black when warm and cool grays balance correctly.",
      challenge: "Finding bridge midtones between warm lamp amber and slate window shadow without muddying edges.",
      favorite: "The three warm dusk swatches in the middle row that later guided the site's accent tone.",
    },
  },
  {
    id: "webhook-sanitizer",
    code: "LAB-06",
    kind: "tool",
    title: "Pembersih Payload Webhook",
    titleEn: "Webhook Payload Sanitizer",
    summary:
      "Filter validasi kecil yang membuang mention liar dan format rusak sebelum diteruskan bot ke kanal.",
    summaryEn:
      "Small validation utility stripping broken markdown and noisy mentions before bot dispatch.",
    year: "2026",
    status: "Utilitas",
    statusEn: "Utility",
    tags: ["Node.js", "Validation", "Botforge"],
    href: "/botforge",
    relatedProjectSlug: "botforge",
    contextNote: {
      why: "Lahir setelah satu umpan webhook luar mengirim blok markdown cacat yang merusak tampilan kanal komunitas.",
      challenge: "Membersihkan karakter kendali dan tautan tak valid tanpa memotong isi pesan inti.",
      favorite: "Log ringkas satu baris yang memberi tahu persis payload mana yang ditahan beserta alasannya.",
    },
    contextNoteEn: {
      why: "Born after a noisy upstream feed dumped broken markdown and accidental pings into a quiet Discord channel.",
      challenge: "Stripping stray control characters and unescaped formatting without mangling code snippets.",
      favorite: "One-line audit output stating plainly why a stray payload got held back.",
    },
  },
  {
    id: "zero-runtime-cache-note",
    code: "LAB-07",
    kind: "note",
    title: "Catatan Kasar: Bundel Statis vs Query Langsung",
    titleEn: "Scratch Note: Versioned JSON vs Live Queries",
    summary:
      "Catatan perbandingan biaya latensi dan perawatan antara snapshot JSON versi tetap dan query database tiap halaman.",
    summaryEn:
      "Rough back-of-the-envelope note weighing versioned JSON snapshots against live database queries per view.",
    year: "2026",
    status: "Draf Teknis",
    statusEn: "Tech Scratch",
    tags: ["Architecture", "Caching", "Notes"],
    relatedProjectSlug: "walkthruism",
    contextNote: {
      why: "Ditulis di buku catatan saat memutuskan mengapa Walkthruism tidak perlu menyentuh database di setiap buka halaman.",
      challenge: "Memastikan alur pembaruan bundel tetap sederhana untuk satu pengelola tanpa pipeline berat.",
      favorite: "Kesadaran bahwa data yang berubah seminggu sekali lebih cocok diperlakukan seperti rilis statis.",
    },
    contextNoteEn: {
      why: "Jotted down while deciding why Walkthruism should not hit Postgres on ordinary read requests.",
      challenge: "Keeping static bundle rebuilds dead simple for one maintainer without heavy deployment scripts.",
      favorite: "Realizing catalog data updated once a week behaves much better as an immutable build artifact.",
    },
  },
  {
    id: "harbor-stairs-margin",
    code: "LAB-08",
    kind: "sketch",
    title: "Coretan Pinggir: Anak Tangga Pelabuhan",
    titleEn: "Margin Sketch: Harbor Stairwell",
    summary:
      "Sketsa pulpen lima menit di sudut kertas saat beristirahat di jembatan penyeberangan pesisir.",
    summaryEn:
      "Five-minute ballpoint contour study drawn in a pocket notebook margin by the coastal bridge.",
    year: "2025",
    status: "Coretan Saku",
    statusEn: "Pocket Study",
    tags: ["Tinta", "Buku Saku", "Sketsa Cepat"],
    sketchStyle: "stairs",
    paletteHint: ["#4f5d75", "#9a3412", "#f6f2eb"],
    contextNote: {
      why: "Dibuat hanya untuk mencatat bagaimana bayangan tiang pagar jatuh miring pukul lima sore.",
      challenge: "Menjaga proporsi tangga tetap terbaca tanpa penggaris di atas angin pesisir yang kencang.",
      favorite: "Garis arsir silang cepat di bawah bordes yang langsung memisahkan ruang terang dan teduh.",
    },
    contextNoteEn: {
      why: "Drawn strictly to record how afternoon railing shadows slanted across concrete steps at five o'clock.",
      challenge: "Holding stair perspective steady freehand while wind kept flipping the pocket notebook pages.",
      favorite: "The tight diagonal hatching tucked under the landing that separates sun from shade cleanly.",
    },
  },
  {
    id: "solo-packing-checklist",
    code: "LAB-09",
    kind: "note",
    title: "Catatan Acak: Memangkas Barang Bawaan Touring Dua Hari",
    titleEn: "Scratch Note: Trimming Two-Day Solo Ride Gear",
    summary:
      "Daftar pendek barang yang benar-benar terpakai vs yang hanya menambah beban tas punggung selama perjalanan pesisir.",
    summaryEn:
      "Short comparison of gear actually used versus dead weight left untouched during a coastal solo ride.",
    year: "2025",
    status: "Catatan Jalan",
    statusEn: "Field Scratch",
    tags: ["Solo Trip", "Gear", "Minimal"],
    contextNote: {
      why: "Dicatat setelah pulang dari rute selatan dan menyadari separuh isi tas tidak pernah dibuka sekalipun.",
      challenge: "Memisahkan perlengkapan darurat yang wajib ada dari barang berjaga-jaga yang sebenarnya berlebihan.",
      favorite: "Buku sketsa A6 plus satu pena tahan air sudah cukup menggantikan tas kamera yang biasanya ikut terbawa.",
    },
    contextNoteEn: {
      why: "Written right after unpacking from a coastal ride and noticing half the bag stayed zipped the whole trip.",
      challenge: "Separating genuine roadside safety essentials from comfort extras carried out of habit.",
      favorite: "Seeing how an A6 pocket notebook and one waterproof pen replaced an entire heavy camera sling.",
    },
  },
];

export function localizeLabItem(item: LabItem, lang: Language) {
  const isId = lang === "id";
  return {
    ...item,
    kindLabel: getLabKindLabel(item.kind, lang),
    displayTitle: isId ? item.title : item.titleEn,
    displaySummary: isId ? item.summary : item.summaryEn,
    displayStatus: isId ? item.status : item.statusEn,
    displayContextNote: isId ? item.contextNote : item.contextNoteEn,
  };
}

export function listLabYears(): string[] {
  const years = new Set(labItems.map((item) => item.year));
  return Array.from(years).sort((a, b) => b.localeCompare(a));
}

export function filterLabItems(options: {
  kind?: "all" | LabKind;
  year?: "all" | string;
}): LabItem[] {
  const { kind = "all", year = "all" } = options;
  return labItems.filter((item) => {
    if (kind !== "all" && item.kind !== kind) return false;
    if (year !== "all" && item.year !== year) return false;
    return true;
  });
}
