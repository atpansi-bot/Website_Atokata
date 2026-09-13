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

export const games = [
  {
    slug: "elden-ring",
    title: "Elden Ring",
    year: 2022,
    studio: "FromSoftware",
    platforms: ["PlayStation", "Xbox", "PC"],
    note: "Dunia terbuka yang memberi ruang untuk membaca, tersesat, dan menyusun sendiri cara maju.",
  },
  {
    slug: "hollow-knight-silksong",
    title: "Hollow Knight: Silksong",
    year: 2025,
    studio: "Team Cherry",
    platforms: ["Nintendo Switch", "PlayStation", "Xbox", "PC"],
    note: "Metroidvania yang menuntut presisi, dengan arah seni yang tetap jelas di ruang sempit.",
  },
  {
    slug: "mgsv",
    title: "Metal Gear Solid V: The Phantom Pain",
    year: 2015,
    studio: "Kojima Productions",
    platforms: ["PlayStation", "Xbox", "PC"],
    note: "Sistem sandi dan infiltrasi yang memberi banyak cara menyelesaikan satu situasi.",
  },
  {
    slug: "wuthering-waves",
    title: "Wuthering Waves",
    year: 2024,
    studio: "Kuro Games",
    platforms: ["PlayStation", "PC", "Mobile"],
    note: "Aksi yang rapat, dengan konten yang terus bertambah di model live service.",
  },
  {
    slug: "expedition-33",
    title: "Clair Obscur: Expedition 33",
    year: 2025,
    studio: "Sandfall Interactive",
    platforms: ["PlayStation", "Xbox", "PC"],
    note: "Turn-based yang disusun dengan arah seni yang sangat spesifik.",
  },
  {
    slug: "persona-5-royal",
    title: "Persona 5 Royal",
    year: 2019,
    studio: "Atlus",
    platforms: ["PlayStation", "Xbox", "Nintendo Switch", "PC"],
    note: "Kalender, dungeon, dan gaya visual yang menyatu sebagai satu bahasa.",
  },
  {
    slug: "yakuza-0",
    title: "Yakuza 0",
    year: 2015,
    studio: "Ryu Ga Gotoku Studio",
    platforms: ["PlayStation", "Xbox", "PC"],
    note: "Kamurocho dan Sotenbori sebagai panggung cerita, kejar-kejaran, dan selingan yang panjang.",
  },
  {
    slug: "kcd2",
    title: "Kingdom Come: Deliverance II",
    year: 2025,
    studio: "Warhorse Studios",
    platforms: ["PlayStation", "Xbox", "PC"],
    note: "Simulasi yang menuntut perhatian pada tubuh, percakapan, dan tempat.",
  },
  {
    slug: "final-fantasy-vi",
    title: "Final Fantasy VI",
    year: 1994,
    studio: "Square",
    platforms: ["Super NES", "Pixel Remaster"],
    note: "Ensemble yang lebar, dengan tema yang tetap terasa setelah puluhan tahun.",
  },
] as const;

export type GameSlug = (typeof games)[number]["slug"];

export const rankings: Record<RankingCategoryId, GameSlug[]> = {
  gameplay: [
    "elden-ring",
    "hollow-knight-silksong",
    "mgsv",
    "wuthering-waves",
    "expedition-33",
    "persona-5-royal",
    "yakuza-0",
    "kcd2",
    "final-fantasy-vi",
  ],
  story: [
    "persona-5-royal",
    "yakuza-0",
    "final-fantasy-vi",
    "kcd2",
    "expedition-33",
    "elden-ring",
    "hollow-knight-silksong",
    "wuthering-waves",
    "mgsv",
  ],
  graphics: [
    "expedition-33",
    "elden-ring",
    "hollow-knight-silksong",
    "persona-5-royal",
    "wuthering-waves",
    "kcd2",
    "mgsv",
    "yakuza-0",
    "final-fantasy-vi",
  ],
  sound: [
    "persona-5-royal",
    "elden-ring",
    "final-fantasy-vi",
    "hollow-knight-silksong",
    "expedition-33",
    "yakuza-0",
    "mgsv",
    "wuthering-waves",
    "kcd2",
  ],
  performance: [
    "mgsv",
    "persona-5-royal",
    "hollow-knight-silksong",
    "final-fantasy-vi",
    "elden-ring",
    "expedition-33",
    "kcd2",
    "yakuza-0",
    "wuthering-waves",
  ],
  replay: [
    "elden-ring",
    "persona-5-royal",
    "wuthering-waves",
    "mgsv",
    "yakuza-0",
    "kcd2",
    "expedition-33",
    "hollow-knight-silksong",
    "final-fantasy-vi",
  ],
};

export function getGame(slug: string) {
  return games.find((game) => game.slug === slug);
}

export function getCategory(id: string) {
  return rankingCategories.find((category) => category.id === id);
}
