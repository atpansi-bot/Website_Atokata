import type { Language } from "@/lib/i18n";

export type Hobby = {
  slug: string;
  title: string;
  titleEn: string;
  group: string;
  groupEn: string;
  summary: string;
  summaryEn: string;
  body: string;
  bodyEn: string;
  points?: string[];
  pointsEn?: string[];
};

export const hobbies: Hobby[] = [
  {
    slug: "berenang",
    title: "Berenang",
    titleEn: "Swimming",
    group: "Olahraga & aktivitas fisik",
    groupEn: "Physical routine",
    summary: "Aktivitas rutin untuk menjaga tubuh tetap bergerak.",
    summaryEn: "A steady routine to keep stamina and joints moving.",
    body: "Berenang dilakukan secara rutin untuk menjaga stamina, pernapasan, dan kelenturan tubuh. Bukan program latihan yang dikejar angkanya—hanya kebiasaan yang tetap dijalani.",
    bodyEn:
      "Regular laps to maintain stamina, breathing, and flexibility. Not a quantified training block—just a quiet habit kept up week to week.",
  },
  {
    slug: "touring",
    title: "Touring motor & perjalanan solo",
    titleEn: "Motorcycle touring & solo travel",
    group: "Otomotif & kemandirian",
    groupEn: "Roads & solitude",
    summary: "Perjalanan sendiri dengan motor, tanpa rombongan.",
    summaryEn: "Riding alone on two wheels without a convoy schedule.",
    body: "Perjalanan solo dipilih karena ritmenya jelas: sendiri, bertanggung jawab penuh pada motor dan rute yang diambil. Tujuannya bukan mengejar jarak, melainkan ruang tenang untuk memperhatikan jalan dan berhenti saat ada sesuatu yang menarik.",
    bodyEn:
      "Solo touring sets an unhurried pace: one bike, full responsibility for route and machine, and no group schedule. The point is never mileage—it is having room to pay attention to light, terrain, and unexpected stops.",
    points: [
      "perjalanan sendiri",
      "kemandirian",
      "fokus",
      "eksplorasi",
      "keheningan",
      "melepas penat",
      "ritme perjalanan",
    ],
    pointsEn: [
      "solo routes",
      "self-reliance",
      "quiet focus",
      "unplanned stops",
      "observation",
      "clearing headspace",
      "steady pace",
    ],
  },
  {
    slug: "membaca",
    title: "Membaca",
    titleEn: "Reading",
    group: "Literasi & pop culture",
    groupEn: "Books & comics",
    summary: "Novel, manga, manhwa, dan manhua.",
    summaryEn: "Novels, manga, manhwa, and manhua.",
    body: "Bacaan mencakup novel dan komik dari beberapa wilayah: manga, manhwa, serta manhua. Minat ini diikuti sesuai ketertarikan cerita, bukan sebagai daftar target yang harus diselesaikan.",
    bodyEn:
      "Covers prose novels alongside manga, manhwa, and manhua. Read for pacing, atmosphere, and visual storytelling rather than chasing a yearly reading quota.",
    points: ["novel", "manga", "manhwa", "manhua"],
    pointsEn: ["novels", "manga", "manhwa", "manhua"],
  },
  {
    slug: "audio-visual",
    title: "Film, YouTube, anime",
    titleEn: "Film, YouTube, and anime",
    group: "Hiburan audio-visual & komunitas",
    groupEn: "Screen & events",
    summary: "Tontonan, acara komunitas, dan atmosfernya.",
    summaryEn: "Films, long-form video essays, anime, and convention floors.",
    body: "Film, YouTube, dan anime diikuti sebagai ruang istirahat yang teratur. Sesekali menghadiri acara komunitas dan melihat bagaimana kreator maupun penggemar berkumpul di satu tempat.",
    bodyEn:
      "Films, documentary essays, and anime followed at an easy pace—including the atmosphere of local events and creator booths when time permits.",
    points: ["film", "YouTube", "anime", "event", "komunitas", "merchandise"],
    pointsEn: ["film", "YouTube", "anime", "events", "community", "print merch"],
  },
  {
    slug: "gaming",
    title: "Gaming",
    titleEn: "Games",
    group: "Permainan",
    groupEn: "Interactive systems",
    summary: "Salah satu minat utama dengan penilaian per kategori.",
    summaryEn: "A primary interest tracked across six separate evaluation axes.",
    body: "Permainan tidak diurutkan berdasarkan selera sesaat. Ada catatan terpisah untuk mekanik, cerita, arah visual, audio, stabilitas teknis, dan nilai ulang. Rinciannya tersusun di halaman Game.",
    bodyEn:
      "Games are evaluated across separate dimensions—mechanics, writing, art direction, sound, replay value, and technical stability. The full ranking dataset lives on the Games page.",
  },
];

export function localizeHobby(hobby: Hobby, lang: Language) {
  const isId = lang === "id";
  return {
    ...hobby,
    displayTitle: isId ? hobby.title : hobby.titleEn,
    displayGroup: isId ? hobby.group : hobby.groupEn,
    displaySummary: isId ? hobby.summary : hobby.summaryEn,
    displayBody: isId ? hobby.body : hobby.bodyEn,
    displayPoints: isId ? hobby.points : hobby.pointsEn,
  };
}

export function getHobby(slug: string): Hobby | undefined {
  return hobbies.find((hobby) => hobby.slug === slug);
}
