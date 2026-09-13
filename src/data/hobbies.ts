export type Hobby = {
  slug: string;
  title: string;
  group: string;
  summary: string;
  body: string;
  points?: string[];
};

export const hobbies: Hobby[] = [
  {
    slug: "berenang",
    title: "Berenang",
    group: "Olahraga & aktivitas fisik",
    summary: "Aktivitas rutin untuk menjaga tubuh tetap bergerak.",
    body: "Berenang dipakai untuk menjaga kesehatan fisik, stamina, dan fleksibilitas. Bukan program latihan yang dipamerkan — hanya kebiasaan yang memang dijalani.",
  },
  {
    slug: "touring",
    title: "Motor touring & solo travel",
    group: "Otomotif & kemandirian",
    summary: "Perjalanan sendiri, dengan motor, tanpa rombongan.",
    body: "Touring solo adalah cara berpindah yang dipilih: sendiri, dengan tanggung jawab penuh pada kendaraan dan rute. Yang dicari bukan pencapaian, melainkan ruang untuk fokus dan menempuh jarak.",
    points: [
      "perjalanan sendiri",
      "kemandirian",
      "fokus",
      "eksplorasi",
      "solitude",
      "melepas tekanan",
      "menikmati perjalanan",
    ],
  },
  {
    slug: "membaca",
    title: "Membaca",
    group: "Literasi & pop culture",
    summary: "Novel, manga, manhwa, dan manhua.",
    body: "Membaca di sini mencakup novel dan komik dari beberapa wilayah: manga, manhwa, dan manhua. Minat ini bagian dari literasi sekaligus pop culture, bukan daftar bacaan yang harus diselesaikan.",
    points: ["novel", "manga", "manhwa", "manhua"],
  },
  {
    slug: "audio-visual",
    title: "Film, YouTube, anime",
    group: "Hiburan audio-visual & komunitas",
    summary: "Tontonan, event, dan komunitas di sekitarnya.",
    body: "Film, YouTube, dan anime adalah hiburan yang diikuti secara teratur. Event anime, komunitas, merchandise, dan atmosfer acaranya termasuk ke dalamnya — bukan hanya daftar judul.",
    points: ["film", "YouTube", "anime", "event anime", "komunitas", "merchandise", "atmosfer event"],
  },
  {
    slug: "gaming",
    title: "Gaming",
    group: "Permainan",
    summary: "Salah satu minat utama, dengan preferensi yang disusun per kategori.",
    body: "Game bukan daftar favorit semata. Ada penilaian terpisah untuk mekanik, cerita, arah seni, suara, kualitas teknis, dan nilai untuk dimainkan ulang. Rinciannya ada di halaman Game.",
  },
];

export function getHobby(slug: string): Hobby | undefined {
  return hobbies.find((hobby) => hobby.slug === slug);
}
