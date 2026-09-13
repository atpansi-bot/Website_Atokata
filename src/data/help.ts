export const helpCategories = [
  { id: "mulai", name: "Memulai", description: "Cara membaca situs ini dan menemukan halaman yang relevan." },
  { id: "proyek", name: "Proyek", description: "Walkthruism, Botforge, dan cara membuka rumah proyek." },
  { id: "sosial", name: "Sosial", description: "Profil eksternal dan status data statistik." },
  { id: "game", name: "Game", description: "Ranking, perbandingan, dan preferensi." },
  { id: "kontak", name: "Kontak & privasi", description: "Formulir bantuan, data yang dikumpulkan, dan yang tidak." },
  { id: "teknis", name: "Teknis", description: "Pencarian, status sistem, dan masalah umum." },
] as const;

export type HelpArticle = {
  slug: string;
  title: string;
  category: (typeof helpCategories)[number]["id"];
  summary: string;
  body: string[];
};

export const helpArticles: HelpArticle[] = [
  {
    slug: "apa-itu-atokata",
    title: "Apa itu situs Atokata?",
    category: "mulai",
    summary: "Situs ini adalah pusat identitas digital Atokata, bukan dashboard perusahaan.",
    body: [
      "atokata.my.id adalah situs personal. Isinya profil, proyek, tautan sosial, minat, preferensi game, dan pintu ke pusat bantuan.",
      "Tidak ada akun pengunjung. Tidak ada umpan yang dikarang. Statistik hanya muncul jika sumbernya tersedia.",
    ],
  },
  {
    slug: "navigasi",
    title: "Cara berpindah halaman",
    category: "mulai",
    summary: "Menu atas di layar lebar, navigasi bawah di ponsel, dan palet pencarian.",
    body: [
      "Di layar lebar, menu utama ada di bagian atas. Di ponsel, menu utama ada di bawah agar mudah dijangkau.",
      "Tekan / atau Ctrl + K untuk membuka pencarian. Esc menutupnya. Di ponsel, tombol cari ada di header.",
    ],
  },
  {
    slug: "walkthruism",
    title: "Walkthruism",
    category: "proyek",
    summary: "Rumah publik proyek walkthrough dan panduan.",
    body: [
      "Walkthruism adalah proyek aktif. Rumahnya ada di walkthruism.atokata.my.id, dan di pratinjau bisa dibuka lewat /walkthruism.",
      "Halaman proyek menjelaskan tujuan dan status. Daftar panduan hanya muncul jika ada entri yang siap dipublikasikan.",
    ],
  },
  {
    slug: "botforge",
    title: "Botforge",
    category: "proyek",
    summary: "Rumah publik bengkel bot.",
    body: [
      "Botforge adalah proyek aktif. Rumahnya ada di botforge.atokata.my.id, dan di pratinjau lewat /botforge.",
      "Tidak ada katalog bot fiktif. Jika belum ada entri publik, halaman menampilkan keadaan kosong yang jujur.",
    ],
  },
  {
    slug: "statistik-sosial",
    title: "Mengapa beberapa angka sosial tidak muncul?",
    category: "sosial",
    summary: "Angka hanya ditampilkan jika sumber resminya tersedia.",
    body: [
      "Situs ini tidak mengisi pengikut, like, atau tayangan dengan angka contoh.",
      "GitHub memakai REST API publik. Reddit dan MyAnimeList dicoba dari endpoint publik. Platform lain menampilkan status bahwa data tidak dipublikasikan atau memerlukan koneksi.",
      "Jika pemanggilan gagal, halaman tetap bisa dibuka. Status sumber dan waktu sinkronisasi terakhir tetap terlihat.",
    ],
  },
  {
    slug: "membuka-profil-sosial",
    title: "Membuka profil eksternal",
    category: "sosial",
    summary: "Setiap platform punya halaman sendiri di situs ini, plus tautan langsung.",
    body: [
      "Buka /social, lalu pilih platform. Setiap halaman memuat tautan kanonik yang sama dengan yang tercantum di konfigurasi situs.",
      "Tombol 'Buka profil' mengarah ke URL resmi, bukan salinan.",
    ],
  },
  {
    slug: "ranking-game",
    title: "Cara membaca ranking game",
    category: "game",
    summary: "Enam kategori, satu urutan prioritas, satu sumber data.",
    body: [
      "Ranking disimpan sebagai dataset, bukan angka yang dihitung dari tampilan.",
      "Prioritas: Gameplay, Storytelling, Graphics, Sound, Replay, lalu Performance.",
      "Skor keseluruhan memakai Borda berbobot dari peringkat di tiap kategori. Halaman preferensi menjelaskan rumusnya.",
    ],
  },
  {
    slug: "membandingkan-game",
    title: "Membandingkan dua game",
    category: "game",
    summary: "Pilih dua judul di halaman ranking untuk melihat peringkat per kategori.",
    body: [
      "Di /games/rankings, pilih dua game. Tabel menampilkan peringkat masing-masing di enam kategori.",
      "Nilai berasal dari dataset ranking, bukan dari grafik.",
    ],
  },
  {
    slug: "formulir-kontak",
    title: "Mengirim pesan lewat formulir",
    category: "kontak",
    summary: "Formulir diproses di server. Alamat email pribadi tidak ditampilkan.",
    body: [
      "Isi nama, identitas kontak, subjek, kategori, dan pesan. Proyek bersifat opsional.",
      "Validasi terjadi di peramban dan di server. Ada pembatasan laju agar formulir tidak disalahgunakan.",
      "Jika webhook tujuan dikonfigurasi di server, pesan diteruskan ke sana. Jika tidak, pengiriman tetap divalidasi dan dicatat tanpa menampilkan isi ke pengunjung lain.",
    ],
  },
  {
    slug: "data-pribadi",
    title: "Data apa yang dikumpulkan?",
    category: "kontak",
    summary: "Tidak ada akun pengunjung. Formulir kontak adalah titik pengumpulan utama.",
    body: [
      "Situs ini tidak membuat akun untuk pengunjung.",
      "Formulir kontak menyimpan nama, identitas kontak, subjek, kategori, dan pesan yang Anda kirim, plus metadata teknis terbatas (waktu, kategori) untuk pencegahan penyalahgunaan.",
      "Pencarian terakhir disimpan di peramban Anda (localStorage), bukan di server.",
      "Rincian ada di halaman Privasi.",
    ],
  },
  {
    slug: "pencarian-tidak-jalan",
    title: "Pencarian tidak menampilkan hasil",
    category: "teknis",
    summary: "Indeks pencarian mencakup halaman, proyek, sosial, minat, game, dan bantuan.",
    body: [
      "Coba kata yang lebih pendek, atau nama yang mendekati: GitHub, Elden Ring, Walkthruism, Botforge.",
      "Pencarian mendukung kecocokan sebagian dan toleransi salah ketik ringan. Filter kategori ada di halaman /search.",
    ],
  },
  {
    slug: "situs-lambat-atau-kosong",
    title: "Halaman terbuka tapi data sosial kosong",
    category: "teknis",
    summary: "Sumber eksternal bisa gagal tanpa merusak situs.",
    body: [
      "GitHub, Reddit, atau MyAnimeList bisa tidak merespons. Situs utama tetap berjalan.",
      "Gunakan tombol coba lagi di halaman yang menampilkannya, atau buka tautan profil eksternal langsung.",
      "Status agregat ada di /help/status.",
    ],
  },
];

export const faqs = helpArticles.map((article) => ({
  id: article.slug,
  question: article.title,
  answer: article.summary,
  href: `/help/${article.slug}`,
  category: article.category,
}));

export function getHelpArticle(slug: string): HelpArticle | undefined {
  return helpArticles.find((article) => article.slug === slug);
}

export const troubleshootingSteps = [
  {
    title: "Halaman tidak ditemukan",
    steps: [
      "Periksa ejaan URL, atau buka pencarian dengan tombol /.",
      "Menu bawah di ponsel selalu mengarah ke rute yang ada.",
    ],
  },
  {
    title: "Formulir kontak ditolak",
    steps: [
      "Pastikan nama, identitas kontak, subjek, dan pesan terisi.",
      "Jika mengirim terlalu sering, tunggu beberapa menit. Pembatasan laju melindungi formulir dari penyalahgunaan.",
    ],
  },
  {
    title: "Tampilan bergeser atau terpotong di ponsel",
    steps: [
      "Muat ulang halaman. Jika masih terjadi, buka mode desktop hanya untuk membaca tabel ranking — versi ponsel punya tampilan yang lebih ringkas.",
    ],
  },
];
