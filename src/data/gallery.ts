import type { Language } from "@/lib/i18n";

export type MakerContextNote = {
  why: string;
  challenge: string;
  favorite: string;
};

export const galleryMedia = ["Ilustrasi Garis", "Pixel Art", "Sketsa"] as const;

export type GalleryMedium = (typeof galleryMedia)[number];

const mediumLabels: Record<GalleryMedium, Record<Language, string>> = {
  "Ilustrasi Garis": {
    en: "Line Illustration",
    id: "Ilustrasi Garis",
    jv: "Ilustrasi Garis",
    ja: "線画イラスト",
  },
  "Pixel Art": {
    en: "Pixel Art",
    id: "Pixel Art",
    jv: "Pixel Art",
    ja: "ドット絵",
  },
  Sketsa: {
    en: "Sketch",
    id: "Sketsa",
    jv: "Sketsa",
    ja: "スケッチ",
  },
};

export function getGalleryMediumLabel(medium: GalleryMedium, lang: Language): string {
  return mediumLabels[medium]?.[lang] ?? mediumLabels[medium].en;
}

export type GalleryArtwork = {
  id: string;
  figureCode: string;
  title: string;
  titleEn: string;
  medium: GalleryMedium;
  series: string;
  seriesEn: string;
  year: string;
  dimensions: string;
  /**
   * Local image path inside `public/gallery/`.
   * To swap in your own work, place the file in `public/gallery/`
   * and update `imagePath` below.
   */
  imagePath: string;
  aspect: "16/9" | "4/3";
  notes: string;
  notesEn: string;
  contextNote: MakerContextNote;
  contextNoteEn: MakerContextNote;
  paletteHint: [string, string, string];
  featured?: boolean;
  archived?: boolean;
};

export const galleryArtworks: GalleryArtwork[] = [
  {
    id: "station-twilight",
    figureCode: "Fig. 01",
    title: "Peron Senja (Suburban Platform)",
    titleEn: "Suburban Platform at Dusk",
    medium: "Ilustrasi Garis",
    series: "Catatan Stasiun",
    seriesEn: "Station Notes",
    year: "2026",
    dimensions: "1920 × 1080 px",
    imagePath: "/gallery/station-twilight.jpg",
    aspect: "16/9",
    notes:
      "Studi garis arsitektural rangka atap stasiun pinggiran kota dengan warna senja hangat dan bayangan abu arang.",
    notesEn:
      "Architectural line study of a suburban station canopy under warm twilight color and deep charcoal shadows.",
    contextNote: {
      why: "Digambar setelah menunggu hujan reda di stasiun pinggiran kota ketika jajaran rangka atapnya membentuk ritme garis yang tenang.",
      challenge: "Menjaga garis baja tetap tegas tanpa menenggelamkan sapuan cahaya senja di balik peron.",
      favorite: "Pantulan tipis lampu jingga di tepi lantai peron yang masih lembap sesaat sebelum kereta tiba.",
    },
    contextNoteEn: {
      why: "Drawn after waiting out light rain at a quiet suburban station where the canopy beams lined up down the track.",
      challenge: "Keeping the structural steel lines sharp without letting heavy ink overpower the soft evening wash.",
      favorite: "The thin amber reflection along the damp platform edge just before the last train pulls in.",
    },
    paletteHint: ["#c2412d", "#3b4d6b", "#efeae0"],
    featured: true,
  },
  {
    id: "study-desk",
    figureCode: "Fig. 02",
    title: "Meja Kerja Selepas Petang",
    titleEn: "Evening Study Desk",
    medium: "Pixel Art",
    series: "Ruang Harian",
    seriesEn: "Daily Spaces",
    year: "2026",
    dimensions: "320 × 240 px · ×4",
    imagePath: "/gallery/study-desk.jpg",
    aspect: "4/3",
    notes:
      "Adegan pixel art di meja gambar dan kerja: lampu meja amber hangat, buku sketsa terbuka, dan langit sore di jendela.",
    notesEn:
      "Quiet pixel art study of a drawing and coding desk: warm amber lamp, open sketchbook, and late-evening sky outside.",
    contextNote: {
      why: "Dibuat sebagai latihan kanvas kecil untuk merekam suasana meja kerja saat beralih dari menulis kode ke menggambar.",
      challenge: "Memisahkan pendar hangat lampu meja dan dinginnya langit malam memakai batas sekitar empat belas warna.",
      favorite: "Kilau dua piksel di bibir cangkir serta lekukan sudut kertas buku sketsa yang terbuka.",
    },
    contextNoteEn: {
      why: "Made as a small-canvas exercise to capture how my desk feels late at night between writing code and sketching.",
      challenge: "Separating the warm desk lamp glow from the cool midnight window within roughly fourteen deliberate tones.",
      favorite: "The two-pixel highlight on the ceramic mug and the subtle corner curl on the open sketchbook.",
    },
    paletteHint: ["#e06d53", "#232a3b", "#141518"],
    featured: true,
  },
  {
    id: "coastal-overpass",
    figureCode: "Fig. 03",
    title: "Jembatan Penyeberangan Pesisir",
    titleEn: "Coastal Overpass",
    medium: "Sketsa",
    series: "Garis & Struktur",
    seriesEn: "Lines & Structure",
    year: "2025",
    dimensions: "2400 × 1800 px",
    imagePath: "/gallery/coastal-overpass.jpg",
    aspect: "4/3",
    notes:
      "Sketsa tinta tipis yang menelusuri ritme pagar besi, tangga beton, dan garis laut yang tenang menjelang malam.",
    notesEn:
      "Fine ink contour sketch tracing iron railings, concrete stairs, and a calm sea horizon before nightfall.",
    contextNote: {
      why: "Bermula dari sketsa cepat di buku saku ketika berhenti menepi di jembatan penyeberangan dekat pelabuhan lama.",
      challenge: "Menerjemahkan ulang pengulangan pagar besi dan anak tangga beton hanya lewat ketebalan garis tinta.",
      favorite: "Ruang bordes tangga yang kosong tempat angin laut dan garis cakrawala bertemu tanpa objek tambahan.",
    },
    contextNoteEn: {
      why: "Started as a quick pocket-notebook study after pulling over near a footbridge beside an old coastal harbor.",
      challenge: "Translating repeating iron railings and concrete stairs clearly using only ink contour line weight.",
      favorite: "The quiet stair landing where the sea horizon meets the sky with nothing extra crowding the frame.",
    },
    paletteHint: ["#4f5d75", "#d9b99b", "#f7f5f0"],
  },
  {
    id: "night-vending",
    figureCode: "Fig. 04",
    title: "Sudut Jalan & Mesin Minuman",
    titleEn: "Street Corner & Vending Machine",
    medium: "Pixel Art",
    series: "Arsip Stasiun",
    seriesEn: "Station Archive",
    year: "2024",
    dimensions: "320 × 240 px · ×4",
    imagePath: "/gallery/night-vending.jpg",
    aspect: "4/3",
    notes:
      "Arsip studi pencahayaan kontras rendah pada sudut jalan pemukiman yang sunyi, memadukan pendar mesin minuman dan langit senja.",
    notesEn:
      "Early low-contrast lighting study of a quiet neighborhood corner lit by a vending machine against fading dusk.",
    contextNote: {
      why: "Studi pencahayaan awal dari kebiasaan berjalan malam—menguji apakah satu sumber cahaya dingin-hangat cukup menghidupkan sudut jalan.",
      challenge: "Menjaga panel lampu mesin tetap terang tanpa membuat bayangan tembok di sekitarnya terlihat rata.",
      favorite: "Bias cahaya tipis yang jatuh menyentuh retakan aspal di sudut depan komposisi.",
    },
    contextNoteEn: {
      why: "An early night-walk lighting test asking whether a single warm-cool light source can hold a quiet corner scene.",
      challenge: "Keeping the glowing vending panel bright without flattening the surrounding concrete wall shadows.",
      favorite: "The faint light spill grazing the cracked asphalt in the bottom foreground corner.",
    },
    paletteHint: ["#d97742", "#2b3648", "#181920"],
    archived: true,
  },
];

export function localizeGalleryArtwork(artwork: GalleryArtwork, lang: Language) {
  const isId = lang === "id";
  return {
    ...artwork,
    displayTitle: isId ? artwork.title : artwork.titleEn,
    displayMedium: getGalleryMediumLabel(artwork.medium, lang),
    displaySeries: isId ? artwork.series : artwork.seriesEn,
    displayNotes: isId ? artwork.notes : artwork.notesEn,
    displayContextNote: isId ? artwork.contextNote : artwork.contextNoteEn,
  };
}

export function getGalleryArtwork(id: string): GalleryArtwork | undefined {
  return galleryArtworks.find((item) => item.id === id);
}

export function listGalleryYears(): string[] {
  const years = new Set(galleryArtworks.map((item) => item.year));
  return Array.from(years).sort((a, b) => b.localeCompare(a));
}

export function filterGalleryArtworks(options: {
  medium?: "Semua" | GalleryMedium;
  year?: "Semua" | string;
  includeArchived?: boolean;
}): GalleryArtwork[] {
  const { medium = "Semua", year = "Semua", includeArchived = false } = options;
  return galleryArtworks.filter((item) => {
    if (!includeArchived && item.archived) return false;
    if (medium !== "Semua" && item.medium !== medium) return false;
    if (year !== "Semua" && item.year !== year) return false;
    return true;
  });
}
