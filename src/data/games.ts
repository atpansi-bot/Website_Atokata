/**
 * Preferensi & ranking game di hub Atokata.
 * Daftar sengaja KOSONG selama situs masih dalam pengerjaan.
 * Tambahkan judul satu per satu lewat entri di `games` + `rankings`.
 */

export const rankingCategories = [
  {
    id: "gameplay",
    name: "Gameplay & Mechanics",
    short: "Gameplay",
    description: "Rasa kontrol, sistem, dan bagaimana permainan dimainkan dari menit ke menit.",
    priority: 1,
    weight: 6,
  },
  {
    id: "story",
    name: "Storytelling",
    short: "Cerita",
    description: "Narasi, karakter, dan cara cerita disampaikan di dalam permainan.",
    priority: 2,
    weight: 5,
  },
  {
    id: "graphics",
    name: "Graphics & Art Direction",
    short: "Visual",
    description: "Arah seni, kejelasan visual, dan keputusan artistik — bukan hanya ketajaman gambar.",
    priority: 3,
    weight: 4,
  },
  {
    id: "sound",
    name: "Sound Design & OST",
    short: "Audio",
    description: "Musik, efek, dan bagaimana suara menopang suasana serta umpan balik.",
    priority: 4,
    weight: 3,
  },
  {
    id: "replay",
    name: "Replay Value & Content",
    short: "Replay",
    description: "Alasan untuk kembali, volume konten, dan ruang untuk bermain ulang.",
    priority: 5,
    weight: 2,
  },
  {
    id: "performance",
    name: "Performance & Technical Quality",
    short: "Teknis",
    description: "Stabilitas, kejelasan sistem, dan mutu teknis yang terasa saat dimainkan.",
    priority: 6,
    weight: 1,
  },
] as const;

export type RankingCategoryId = (typeof rankingCategories)[number]["id"];

export const categoryOrder: RankingCategoryId[] = rankingCategories.map((c) => c.id);


export const games: { slug: string; title: string; year?: number; summary?: string }[] = [];

export type GameSlug = string;

export const rankings: Record<RankingCategoryId, GameSlug[]> = {
  gameplay: [],
  story: [],
  graphics: [],
  sound: [],
  replay: [],
  performance: []
};

export function getGame(slug: string) {
  return games.find((g) => g.slug === slug);
}

export function getCategory(id: string) {
  return rankingCategories.find((c) => c.id === id);
}
