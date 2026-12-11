import type { Language } from "@/lib/i18n";

export type MakerContextNote = {
  why: string;
  challenge: string;
  favorite: string;
};

export const galleryMedia = ["Arsip Instagram"] as const;
export type GalleryMedium = (typeof galleryMedia)[number];

const mediumLabels: Record<GalleryMedium, Record<Language, string>> = {
  "Arsip Instagram": {
    en: "Instagram archive",
    id: "Arsip Instagram",
    jv: "Arsip Instagram",
    ja: "Instagram アーカイブ",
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
  publishedAt: string;
  /** Canonical public Instagram post URL; embeds render media from the artist's source post. */
  sourceUrl: string;
  /** Original public caption, retained for context rather than rewritten as an artwork title. */
  sourceCaption: string;
  notes: string;
  notesEn: string;
  contextNote: MakerContextNote;
  contextNoteEn: MakerContextNote;
  featured?: boolean;
};

function sourceContext(date: string): MakerContextNote {
  return {
    why: `Unggahan publik @atart_tm bertanggal ${date}. Buka postingan asli untuk melihat karya dan konteks lengkapnya.`,
    challenge: "Metadata publik tidak mencantumkan media, dimensi, atau proses pengerjaan; detail tersebut sengaja tidak ditebak.",
    favorite: "Karya ditampilkan melalui embed Instagram resmi dan tetap terhubung ke sumber aslinya.",
  };
}

function sourceContextEn(date: string): MakerContextNote {
  return {
    why: `Public @atart_tm post dated ${date}. Open the original post for the complete artwork and its context.`,
    challenge: "Public metadata does not specify the medium, dimensions, or process, so those details are intentionally left unclaimed.",
    favorite: "The artwork is displayed through Instagram's official embed and remains linked to its original source.",
  };
}

export const galleryArtworks: GalleryArtwork[] = [
  {
    id: "atart-coc6pvghlmd",
    figureCode: "AT-01",
    title: "ATART · 24 April 2021",
    titleEn: "ATART · 24 April 2021",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2021",
    publishedAt: "2021-04-24",
    sourceUrl: "https://www.instagram.com/p/COC6pVGHlmd/",
    sourceCaption: "Full DM discord Hiro#2433\n\n@animeow.ch",
    notes: "Unggahan asli dari akun khusus gambar @atart_tm.",
    notesEn: "Original post from the dedicated art account @atart_tm.",
    contextNote: sourceContext("24 April 2021"),
    contextNoteEn: sourceContextEn("24 April 2021"),
    featured: true,
  },
  {
    id: "atart-cmbwqljhb3g",
    figureCode: "AT-02",
    title: "ATART · 5 Maret 2021",
    titleEn: "ATART · 5 March 2021",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2021",
    publishedAt: "2021-03-05",
    sourceUrl: "https://www.instagram.com/p/CMBwqlJHb3G/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan carousel asli dari @atart_tm.",
    notesEn: "Original carousel post from @atart_tm.",
    contextNote: sourceContext("5 Maret 2021"),
    contextNoteEn: sourceContextEn("5 March 2021"),
    featured: true,
  },
  {
    id: "atart-cl79nksnqnn",
    figureCode: "AT-03",
    title: "ATART · 2 Maret 2021",
    titleEn: "ATART · 2 March 2021",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2021",
    publishedAt: "2021-03-02",
    sourceUrl: "https://www.instagram.com/p/CL79nksnqnN/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan asli dari @atart_tm.",
    notesEn: "Original post from @atart_tm.",
    contextNote: sourceContext("2 Maret 2021"),
    contextNoteEn: sourceContextEn("2 March 2021"),
  },
  {
    id: "atart-cl4a40thhh1",
    figureCode: "AT-04",
    title: "ATART · 1 Maret 2021",
    titleEn: "ATART · 1 March 2021",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2021",
    publishedAt: "2021-03-01",
    sourceUrl: "https://www.instagram.com/p/CL4A40THhh1/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan asli dari @atart_tm.",
    notesEn: "Original post from @atart_tm.",
    contextNote: sourceContext("1 Maret 2021"),
    contextNoteEn: sourceContextEn("1 March 2021"),
  },
  {
    id: "atart-cl1g0g0hbp7",
    figureCode: "AT-05",
    title: "ATART · 28 Februari 2021",
    titleEn: "ATART · 28 February 2021",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2021",
    publishedAt: "2021-02-28",
    sourceUrl: "https://www.instagram.com/p/CL1g0g0HbP7/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan asli dari @atart_tm.",
    notesEn: "Original post from @atart_tm.",
    contextNote: sourceContext("28 Februari 2021"),
    contextNoteEn: sourceContextEn("28 February 2021"),
  },
  {
    id: "atart-cg9udjpnkug",
    figureCode: "AT-06",
    title: "ATART · 30 Oktober 2020",
    titleEn: "ATART · 30 October 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-10-30",
    sourceUrl: "https://www.instagram.com/p/CG9udJpnkUG/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan asli dari @atart_tm.",
    notesEn: "Original post from @atart_tm.",
    contextNote: sourceContext("30 Oktober 2020"),
    contextNoteEn: sourceContextEn("30 October 2020"),
  },
  {
    id: "atart-cguz-a5vnr0v",
    figureCode: "AT-07",
    title: "Pen Tidur · 24 Oktober 2020",
    titleEn: "Sleeping Pen · 24 October 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-10-24",
    sourceUrl: "https://www.instagram.com/p/CGuzA5vnr0v/",
    sourceCaption: "Pen tidur...\n\n@animeow.ch",
    notes: "Judul mengikuti caption asli yang ditulis pada postingan.",
    notesEn: "The title follows the original caption on the post.",
    contextNote: sourceContext("24 Oktober 2020"),
    contextNoteEn: sourceContextEn("24 October 2020"),
  },
  {
    id: "atart-cgqzedche-3",
    figureCode: "AT-08",
    title: "ATART · 23 Oktober 2020",
    titleEn: "ATART · 23 October 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-10-23",
    sourceUrl: "https://www.instagram.com/p/CGqzEDCHE-3/",
    sourceCaption: ".\n\n@animeow.ch",
    notes: "Caption asli berupa satu tanda titik dan mention @animeow.ch.",
    notesEn: "The original caption is a single period and a mention of @animeow.ch.",
    contextNote: sourceContext("23 Oktober 2020"),
    contextNoteEn: sourceContextEn("23 October 2020"),
  },
  {
    id: "atart-cgupqyoncia",
    figureCode: "AT-09",
    title: "ATART · 14 Oktober 2020",
    titleEn: "ATART · 14 October 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-10-14",
    sourceUrl: "https://www.instagram.com/p/CGUPQYonCIA/",
    sourceCaption: "😢😢😢\n\n@animeow.ch",
    notes: "Unggahan carousel asli dari @atart_tm.",
    notesEn: "Original carousel post from @atart_tm.",
    contextNote: sourceContext("14 Oktober 2020"),
    contextNoteEn: sourceContextEn("14 October 2020"),
  },
  {
    id: "atart-cgsjorghexh",
    figureCode: "AT-10",
    title: "ATART · 13 Oktober 2020",
    titleEn: "ATART · 13 October 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-10-13",
    sourceUrl: "https://www.instagram.com/p/CGSjORGHeXH/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan asli dari @atart_tm.",
    notesEn: "Original post from @atart_tm.",
    contextNote: sourceContext("13 Oktober 2020"),
    contextNoteEn: sourceContextEn("13 October 2020"),
  },
  {
    id: "atart-cf6x-anwsp",
    figureCode: "AT-11",
    title: "Impostor · 6 Oktober 2020",
    titleEn: "Impostor · 6 October 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-10-06",
    sourceUrl: "https://www.instagram.com/p/CF_6X_AnWsP/",
    sourceCaption: "Impostor\n\n@animeow.ch",
    notes: "Judul mengikuti caption asli; unggahan berupa carousel.",
    notesEn: "The title follows the original caption; the post is a carousel.",
    contextNote: sourceContext("6 Oktober 2020"),
    contextNoteEn: sourceContextEn("6 October 2020"),
  },
  {
    id: "atart-cflqvvunytt",
    figureCode: "AT-12",
    title: "ATART · 25 September 2020",
    titleEn: "ATART · 25 September 2020",
    medium: "Arsip Instagram",
    series: "Arsip ATART",
    seriesEn: "ATART Archive",
    year: "2020",
    publishedAt: "2020-09-25",
    sourceUrl: "https://www.instagram.com/p/CFlQVvUnYtT/",
    sourceCaption: "😶😶😶\n\n@animeow.ch",
    notes: "Unggahan carousel asli dari @atart_tm.",
    notesEn: "Original carousel post from @atart_tm.",
    contextNote: sourceContext("25 September 2020"),
    contextNoteEn: sourceContextEn("25 September 2020"),
  },
];

export function localizeGalleryArtwork(artwork: GalleryArtwork, lang: Language) {
  const isId = lang === "id";
  const locale = lang === "ja" ? "ja-JP" : lang === "jv" ? "jv-ID" : isId ? "id-ID" : "en-US";
  const displayDate = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${artwork.publishedAt}T12:00:00Z`));

  return {
    ...artwork,
    displayTitle: isId ? artwork.title : artwork.titleEn,
    displayMedium: getGalleryMediumLabel(artwork.medium, lang),
    displaySeries: isId ? artwork.series : artwork.seriesEn,
    displayNotes: isId ? artwork.notes : artwork.notesEn,
    displayContextNote: isId ? artwork.contextNote : artwork.contextNoteEn,
    displayDate,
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
}): GalleryArtwork[] {
  const { medium = "Semua", year = "Semua" } = options;
  return galleryArtworks.filter((item) => {
    if (medium !== "Semua" && item.medium !== medium) return false;
    if (year !== "Semua" && item.year !== year) return false;
    return true;
  });
}
