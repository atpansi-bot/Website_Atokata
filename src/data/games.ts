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


export type Game = {
  slug: GameSlug;
  title: string;
  studio: string;
  year: number;
  platforms: string[];
  note: string;
  summary?: string;
};

export const games: Game[] = [
  {
    slug: "elden-ring",
    title: "Elden Ring",
    studio: "FromSoftware",
    year: 2022,
    platforms: ["PC", "PlayStation 5", "PlayStation 4", "Xbox Series X|S", "Xbox One"],
    note: "Action RPG open world dengan combat teliti, eksplorasi bebas, dan lore tersebar.",
  },
  {
    slug: "persona-5-royal",
    title: "Persona 5 Royal",
    studio: "Atlus",
    year: 2019,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
    note: "JRPG kalender dengan dungeon dan social links.",
  },
  {
    slug: "expedition-33",
    title: "Clair Obscur: Expedition 33",
    studio: "Sandfall Interactive",
    year: 2025,
    platforms: ["PC", "PlayStation 5", "Xbox Series X|S"],
    note: "Turn-based RPG dengan arah seni painterly dan timing dalam combat.",
  },
  {
    slug: "hades",
    title: "Hades",
    studio: "Supergiant Games",
    year: 2020,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
    note: "Roguelike action di Underworld dengan build per-run dan narasi berlapis.",
  },
  {
    slug: "celeste",
    title: "Celeste",
    studio: "Maddy Makes Games",
    year: 2018,
    platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    note: "Precision platformer tentang pendakian Gunung Celeste.",
  },
  {
    slug: "hollow-knight",
    title: "Hollow Knight",
    studio: "Team Cherry",
    year: 2017,
    platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    note: "Metroidvania 2D di Hallownest dengan combat presisi dan map padat.",
  },
  {
    slug: "balatro",
    title: "Balatro",
    studio: "LocalThunk",
    year: 2024,
    platforms: ["PC", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch", "Mobile"],
    note: "Rogue deckbuilder poker-like dengan jokers.",
  },
  {
    slug: "disco-elysium",
    title: "Disco Elysium",
    studio: "ZA/UM",
    year: 2019,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
    note: "RPG dialog dan skill check di Martinaise.",
  },
  {
    slug: "outer-wilds",
    title: "Outer Wilds",
    studio: "Mobius Digital",
    year: 2019,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox One", "Xbox Series X|S", "Nintendo Switch"],
    note: "Eksplorasi tata surya dalam time-loop 22 menit.",
  },
];

export type GameSlug = string;

export const rankings: Record<RankingCategoryId, GameSlug[]> = {
  gameplay: [
    "elden-ring",
    "hades",
    "hollow-knight",
    "celeste",
    "balatro",
    "persona-5-royal",
    "expedition-33",
    "outer-wilds",
    "disco-elysium",
  ],
  story: [
    "persona-5-royal",
    "disco-elysium",
    "outer-wilds",
    "hades",
    "elden-ring",
    "expedition-33",
    "celeste",
    "hollow-knight",
    "balatro",
  ],
  graphics: [
    "expedition-33",
    "elden-ring",
    "persona-5-royal",
    "hollow-knight",
    "hades",
    "disco-elysium",
    "outer-wilds",
    "celeste",
    "balatro",
  ],
  sound: [
    "persona-5-royal",
    "hades",
    "elden-ring",
    "outer-wilds",
    "celeste",
    "hollow-knight",
    "expedition-33",
    "disco-elysium",
    "balatro",
  ],
  replay: [
    "balatro",
    "hades",
    "elden-ring",
    "hollow-knight",
    "celeste",
    "persona-5-royal",
    "outer-wilds",
    "disco-elysium",
    "expedition-33",
  ],
  performance: [
    "balatro",
    "celeste",
    "hollow-knight",
    "hades",
    "outer-wilds",
    "persona-5-royal",
    "disco-elysium",
    "elden-ring",
    "expedition-33",
  ],
};

export function getGame(slug: string) {
  return games.find((g) => g.slug === slug);
}

export function getCategory(id: string) {
  return rankingCategories.find((c) => c.id === id);
}
