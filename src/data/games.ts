import type { Language } from "@/lib/i18n";

export const rankingCategories = [
  {
    id: "gameplay",
    name: "Gameplay & Mechanics",
    short: "Gameplay",
    shortId: "Gameplay",
    description: "Minute-to-minute feel, systems depth, and responsive control.",
    descriptionId: "Rasa kontrol, kedalaman sistem, dan pengalaman bermain menit ke menit.",
    priority: 1,
    weight: 6,
  },
  {
    id: "story",
    name: "Storytelling",
    short: "Story",
    shortId: "Cerita",
    description: "Narrative pacing, character writing, and how the world communicates.",
    descriptionId: "Alur cerita, penulisan karakter, dan cara dunia menyampaikan maknanya.",
    priority: 2,
    weight: 5,
  },
  {
    id: "graphics",
    name: "Graphics & Art Direction",
    short: "Visuals",
    shortId: "Visual",
    description: "Cohesive art direction and readability—not raw polygon count.",
    descriptionId: "Arah seni, keterbacaan visual, dan keputusan artistik—bukan sekadar resolusi.",
    priority: 3,
    weight: 4,
  },
  {
    id: "sound",
    name: "Sound Design & OST",
    short: "Audio",
    shortId: "Audio",
    description: "Music, ambient textures, and audio cues supporting gameplay feedback.",
    descriptionId: "Musik, suasana suara, dan isyarat audio yang menopang umpan balik permainan.",
    priority: 4,
    weight: 3,
  },
  {
    id: "replay",
    name: "Replay Value & Content",
    short: "Replay",
    shortId: "Replay",
    description: "Reasons to return, build variety, and lasting structure.",
    descriptionId: "Alasan untuk kembali, variasi build, dan daya tahan struktur permainan.",
    priority: 5,
    weight: 2,
  },
  {
    id: "performance",
    name: "Performance & Technical Quality",
    short: "Technical",
    shortId: "Teknis",
    description: "Frame stability, crisp systems, and technical restraint.",
    descriptionId: "Stabilitas performa, kejelasan antarmuka, dan kualitas eksekusi teknis.",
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
  noteEn: string;
  summary?: string;
};

export const games: Game[] = [
  {
    slug: "elden-ring",
    title: "Elden Ring",
    studio: "FromSoftware",
    year: 2022,
    platforms: ["PC", "PlayStation 5", "PlayStation 4", "Xbox Series X|S", "Xbox One"],
    note: "Action RPG open world dengan pertarungan cermat, eksplorasi bebas, dan fragmen cerita tersirat.",
    noteEn: "Open-world action RPG driven by deliberate combat, unguided exploration, and environmental lore.",
  },
  {
    slug: "persona-5-royal",
    title: "Persona 5 Royal",
    studio: "Atlus",
    year: 2019,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
    note: "JRPG berbasis kalender yang memadukan manajemen waktu harian dan dungeon taktis.",
    noteEn: "Calendar-driven JRPG balancing daily time management with structured turn-based dungeons.",
  },
  {
    slug: "expedition-33",
    title: "Clair Obscur: Expedition 33",
    studio: "Sandfall Interactive",
    year: 2025,
    platforms: ["PC", "PlayStation 5", "Xbox Series X|S"],
    note: "Turn-based RPG dengan arah seni painterly dan penekanan timing di dalam pertarungan.",
    noteEn: "Turn-based RPG pairing painterly direction with active timing windows in combat.",
  },
  {
    slug: "hades",
    title: "Hades",
    studio: "Supergiant Games",
    year: 2020,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
    note: "Roguelike aksi di Underworld dengan variasi build per sesi dan dialog berlapis.",
    noteEn: "Fast-paced roguelike with distinct per-run builds and reactive character dialogue.",
  },
  {
    slug: "celeste",
    title: "Celeste",
    studio: "Maddy Makes Games",
    year: 2018,
    platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    note: "Platformer presisi tentang pendakian Gunung Celeste dengan kurva belajar yang adil.",
    noteEn: "Precision platformer built around tight movement physics and fair room-by-room mastery.",
  },
  {
    slug: "hollow-knight",
    title: "Hollow Knight",
    studio: "Team Cherry",
    year: 2017,
    platforms: ["PC", "PlayStation 4", "Xbox One", "Nintendo Switch"],
    note: "Metroidvania 2D di Hallownest dengan pertarungan presisi dan peta yang saling terhubung.",
    noteEn: "2D metroidvania set across interconnected ruins with crisp combat and quiet atmosphere.",
  },
  {
    slug: "balatro",
    title: "Balatro",
    studio: "LocalThunk",
    year: 2024,
    platforms: ["PC", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch", "Mobile"],
    note: "Deckbuilder roguelike berbasis poker dengan sinergi kartu joker.",
    noteEn: "Poker-inspired deckbuilder centered on compounding joker synergies and clean math.",
  },
  {
    slug: "disco-elysium",
    title: "Disco Elysium",
    studio: "ZA/UM",
    year: 2019,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox Series X|S", "Nintendo Switch"],
    note: "RPG berbasis dialog dan pemeriksaan keterampilan di distrik Martinaise.",
    noteEn: "Dialogue-led detective RPG where internal skills shape every conversation in Martinaise.",
  },
  {
    slug: "outer-wilds",
    title: "Outer Wilds",
    studio: "Mobius Digital",
    year: 2019,
    platforms: ["PC", "PlayStation 4", "PlayStation 5", "Xbox One", "Xbox Series X|S", "Nintendo Switch"],
    note: "Eksplorasi tata surya dalam siklus waktu 22 menit yang digerakkan rasa ingin tahu.",
    noteEn: "Curiosity-driven exploration of a miniature solar system locked in a 22-minute loop.",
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

export function localizeGame(game: Game, lang: Language) {
  return {
    ...game,
    displayNote: lang === "id" ? game.note : game.noteEn,
  };
}

export function localizeCategory(
  category: (typeof rankingCategories)[number],
  lang: Language,
) {
  return {
    ...category,
    displayShort: lang === "id" ? category.shortId : category.short,
    displayDescription: lang === "id" ? category.descriptionId : category.description,
  };
}

export function getGame(slug: string) {
  return games.find((g) => g.slug === slug);
}

export function getCategory(id: string) {
  return rankingCategories.find((c) => c.id === id);
}
