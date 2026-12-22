import type { Language } from "@/lib/i18n";

export const helpCategories = [
  {
    id: "mulai",
    name: "Memulai",
    nameEn: "Getting Started",
    description: "Cara membaca struktur situs ini dan menemukan halaman yang relevan.",
    descriptionEn: "How this site is organized and where to find specific sections.",
  },
  {
    id: "proyek",
    name: "Proyek",
    nameEn: "Projects",
    description: "Walkthruism, Botforge, dan halaman rincian proyek.",
    descriptionEn: "Walkthruism, Botforge, and how standalone subdomains connect.",
  },
  {
    id: "sosial",
    name: "Sosial",
    nameEn: "Social",
    description: "Profil eksternal dan status pengambilan data statistik.",
    descriptionEn: "External profiles and how public metrics are fetched.",
  },
  {
    id: "game",
    name: "Game",
    nameEn: "Games",
    description: "Peringkat, perbandingan, dan bobot preferensi.",
    descriptionEn: "Rankings, comparisons, and category weights.",
  },
  {
    id: "kontak",
    name: "Kontak & Privasi",
    nameEn: "Contact & Privacy",
    description: "Formulir bantuan, data yang diproses, dan yang tidak dicatat.",
    descriptionEn: "Contact form handling, minimal storage, and data boundaries.",
  },
  {
    id: "teknis",
    name: "Teknis",
    nameEn: "Technical",
    description: "Pencarian, status layanan, dan kendala umum.",
    descriptionEn: "Search behavior, service status, and common issues.",
  },
] as const;

export type HelpArticle = {
  slug: string;
  title: string;
  titleEn: string;
  category: (typeof helpCategories)[number]["id"];
  summary: string;
  summaryEn: string;
  body: string[];
  bodyEn: string[];
};

export const helpArticles: HelpArticle[] = [
  {
    slug: "apa-itu-atokata",
    title: "Apa itu situs Atokata?",
    titleEn: "What is the Atokata site?",
    category: "mulai",
    summary: "Situs personal untuk proyek, catatan lapangan, galeri visual, dan panduan.",
    summaryEn: "A personal home for projects, field notes, visual studies, and game guides.",
    body: [
      "atokata.my.id adalah situs personal. Di dalamnya tersimpan profil, direktori proyek, galeri visual, logbook catatan, preferensi game, dan pusat bantuan.",
      "Tidak ada akun pengunjung dan tidak ada angka statistik yang dikarang. Angka hanya muncul bila sumber resminya tersedia.",
    ],
    bodyEn: [
      "atokata.my.id is a personal site housing project breakdowns, field notes, a visual gallery, game rankings, and direct documentation.",
      "There are no visitor accounts and no fabricated metrics. External numbers render only when a real endpoint responds.",
    ],
  },
  {
    slug: "navigasi",
    title: "Cara berpindah halaman",
    titleEn: "Navigating between sections",
    category: "mulai",
    summary: "Menu atas di layar lebar, bilah bawah di ponsel, dan palet pencarian.",
    summaryEn: "Top header on desktop, bottom bar on mobile, and keyboard search.",
    body: [
      "Di layar lebar, menu utama berada di bagian atas. Di layar ponsel, pintasan inti diletakkan di bagian bawah agar mudah dijangkau ibu jari.",
      "Tekan / atau Ctrl + K untuk membuka pencarian cepat. Esc menutupnya kembali.",
    ],
    bodyEn: [
      "On larger screens, primary sections sit cleanly in the top header. On mobile, five core routes stay within thumb reach at the bottom.",
      "Press / or Ctrl + K from anywhere to open quick search, and press Esc to dismiss it.",
    ],
  },
  {
    slug: "walkthruism",
    title: "Walkthruism",
    titleEn: "Walkthruism",
    category: "proyek",
    summary: "Arsip data game, kalkulator build, dan catatan panduan.",
    summaryEn: "Game database, build calculator, and structured guide log.",
    body: [
      "Walkthruism adalah proyek aktif yang beralamat di walkthruism.atokata.my.id dan juga dapat diakses di /walkthruism.",
      "Setiap entri sumber eksternal mencatat atribusi serta versi dataset secara eksplisit.",
    ],
    bodyEn: [
      "Walkthruism runs as an active catalog at walkthruism.atokata.my.id and is reachable inside preview via /walkthruism.",
      "Every external dataset entry tracks its source URL, license attribution, and deterministic build version.",
    ],
  },
  {
    slug: "botforge",
    title: "Botforge",
    titleEn: "Botforge",
    category: "proyek",
    summary: "Perancang alur pesan lintas platform dengan ekspor yang dapat dimiliki pengguna.",
    summaryEn: "A local-first, multi-platform message-flow workbench with portable exports.",
    body: [
      "BotForge tersedia di botforge.atokata.my.id dan di /botforge.",
      "Flow Sketcher mendukung simulasi lokal dan ekspor IR netral-platform serta TypeScript. Draf disimpan pada perangkat; tautan berbagi terenkripsi opsional tidak mengirim kunci ke server.",
      "Adapter yang tersedia adalah Discord, Telegram Bot API resmi, dan WhatsApp Cloud API resmi. Editor belum menghubungkan akun atau menjalankan bot; token dan rahasia harus berada di runtime milik pengguna.",
    ],
    bodyEn: [
      "BotForge lives at botforge.atokata.my.id and /botforge.",
      "Flow Sketcher supports local simulation and platform-neutral IR and TypeScript exports. Drafts stay on the device; optional encrypted share links keep the key out of server requests.",
      "Available adapters are Discord, the official Telegram Bot API, and the official WhatsApp Cloud API. The editor does not connect accounts or run bots; tokens and secrets belong in a runtime you control.",
    ],
  },
  {
    slug: "statistik-sosial",
    title: "Mengapa beberapa angka sosial tidak muncul?",
    titleEn: "Why do some social counts stay hidden?",
    category: "sosial",
    summary: "Angka hanya tampil bila endpoint publik tersedia tanpa menebak.",
    summaryEn: "Counts render only when an official public endpoint responds.",
    body: [
      "Situs ini tidak mengisi pengikut, suka, atau tayangan dengan data contoh.",
      "GitHub memakai REST API publik. Reddit dan MyAnimeList dicoba lewat endpoint publik. Platform yang mewajibkan OAuth menampilkan statusnya apa adanya.",
      "Jika pemanggilan eksternal gagal, halaman tetap terbuka bersama waktu sinkronisasi terakhir.",
    ],
    bodyEn: [
      "No placeholder follower counts or views are substituted when a platform withholds public access.",
      "GitHub queries its public REST API; Reddit and MyAnimeList query public endpoints. Platforms requiring private tokens simply state that status.",
      "If a third-party request fails, the profile link remains usable and displays the last sync state.",
    ],
  },
  {
    slug: "membuka-profil-sosial",
    title: "Membuka profil eksternal",
    titleEn: "Opening external profiles",
    category: "sosial",
    summary: "Setiap platform memiliki halaman ringkasnya sendiri beserta tautan kanonik.",
    summaryEn: "Each platform has a dedicated card pointing directly to its canonical profile URL.",
    body: [
      "Buka halaman Sosial lalu pilih platform yang ingin dituju. Setiap kartu memakai URL resmi yang sama dengan konfigurasi utama.",
    ],
    bodyEn: [
      "Open the Social directory and select any platform card to inspect its canonical URL and API status before opening the external link.",
    ],
  },
  {
    slug: "ranking-game",
    title: "Cara membaca peringkat game",
    titleEn: "How game rankings work",
    category: "game",
    summary: "Enam kategori penilaian dengan urutan bobot tetap.",
    summaryEn: "Six evaluation axes scored with a weighted Borda order.",
    body: [
      "Peringkat disimpan sebagai dataset statis, bukan angka acak.",
      "Urutan prioritas bobot: Gameplay, Cerita, Visual, Audio, Nilai Ulang, lalu Teknis.",
      "Halaman preferensi menjelaskan rumus pembobotan secara lengkap.",
    ],
    bodyEn: [
      "Rankings read from a static ordered dataset rather than arbitrary star ratings.",
      "Category weight priority runs from Gameplay down through Story, Visuals, Audio, Replay Value, and Technical Stability.",
      "The Preferences matrix page outlines the exact Borda formula.",
    ],
  },
  {
    slug: "membandingkan-game",
    title: "Membandingkan dua game",
    titleEn: "Comparing two games side by side",
    category: "game",
    summary: "Pilih dua judul di halaman peringkat untuk melihat posisi per kategori.",
    summaryEn: "Select any two titles on the rankings board to compare category placements.",
    body: [
      "Di halaman Peringkat Game, pilih dua judul berbeda untuk melihat selisih posisi di enam kategori penilaian beserta total poin Borda.",
    ],
    bodyEn: [
      "On the Games Rankings view, choose two distinct titles to inspect category-by-category placements and overall weighted totals side by side.",
    ],
  },
  {
    slug: "filter-katalog-game",
    title: "Cara memakai filter katalog game",
    titleEn: "Using the game catalog filters",
    category: "game",
    summary: "Cari judul dan persempit hasil berdasarkan genre, platform, tahun, atau urutan.",
    summaryEn: "Search titles and narrow results by genre, platform, year, or sort order.",
    body: [
      "Buka Walkthruism lalu pilih Browse. Gunakan kolom pencarian untuk judul, pengembang, penerbit, atau kata kunci ringkasan.",
      "Tambahkan filter genre atau platform untuk mempersempit hasil. Gunakan rentang tahun dan pilihan urutan jika tersedia pada panel katalog.",
      "Hapus filter ketika hasil kosong. Periksa kembali ejaan dan pastikan filter tidak saling meniadakan.",
      "Saat URL memuat parameter pencarian, salin alamat halaman untuk membagikan tampilan hasil yang sama. Perilaku parameter dapat berubah jika filter direset."
    ],
    bodyEn: [
      "Open Walkthruism and choose Browse. Use the search field for a title, developer, publisher, or a term from the summary.",
      "Add genre or platform filters to narrow the result set. Use the year range and sort controls when available in the catalog panel.",
      "Clear filters when there are no results. Check spelling and make sure the selected filters do not exclude each other.",
      "When the URL contains search parameters, copy the address to share the same result view. The parameters change when filters are reset."
    ],
  },
  {
    slug: "kesegaran-dataset",
    title: "Memahami versi dan kelengkapan data game",
    titleEn: "Understanding game data freshness and completeness",
    category: "game",
    summary: "Waktu build, waktu sumber, versi dataset, dan kolom yang belum tersedia memiliki arti berbeda.",
    summaryEn: "Build time, source time, dataset version, and unavailable fields describe different things.",
    body: [
      "Waktu build menunjukkan kapan katalog statis terakhir dibuat. Waktu sumber hanya menunjukkan pembaruan sumber yang dapat dibuktikan oleh metadata atau catatan tiap entri.",
      "Tidak semua kolom berlaku untuk setiap game. Skor agregat seperti Metacritic dapat tidak tersedia untuk judul tertentu; kolom kosong tidak boleh ditafsirkan sebagai skor nol.",
      "Periksa halaman detail dan daftar sumber sebelum memakai informasi untuk keputusan pembelian atau perbandingan. Tanggal rilis, platform, dan status dapat berbeda menurut edisi atau wilayah.",
      "Jika menemukan kesalahan, kirim judul game, URL halaman, nama field, sumber pembanding, dan tanggal pemeriksaan melalui formulir kontak."
    ],
    bodyEn: [
      "Build time records when the static catalog was generated. Source time is shown only when it can be supported by source metadata or an entry-level update record.",
      "Not every field applies to every game. An aggregate score such as Metacritic may be unavailable for a title; a missing value must never be read as zero.",
      "Check the detail page and its references before using information for a purchase decision or comparison. Release dates, platforms, and status can vary by edition or region.",
      "To report an issue, include the game title, page URL, field name, a reference source, and the date you checked it."
    ],
  },
  {
    slug: "status-rilis-botforge",
    title: "Status rilis Botforge",
    titleEn: "Botforge release status",
    category: "proyek",
    summary: "Membedakan dokumentasi eksperimen, prototipe yang diuji, dan bot produksi yang benar-benar dirilis.",
    summaryEn: "Distinguish experiment notes, tested prototypes, and bots that have actually been released.",
    body: [
      "BotForge saat ini masih eksperimental. Flow Sketcher dapat merancang draf lokal untuk Discord, Telegram, dan WhatsApp Cloud API resmi, lalu mengekspor Flow IR netral-platform serta TypeScript.",
      "Entri berlabel eksperimen atau prototipe bukan layanan bot publik dan tidak menjamin uptime, dukungan, atau integrasi pihak ketiga.",
      "Bot hanya boleh diberi status Released setelah tersedia paket atau repository rilis, instruksi instalasi yang dapat diikuti, versi yang dapat diverifikasi, dan catatan perubahan.",
      "Gunakan halaman proyek untuk melihat status terbaru. Jangan mengirim token bot, webhook secret, atau credential ke formulir dukungan."
    ],
    bodyEn: [
      "BotForge is currently experimental. The editor can design local message-flow drafts for Discord, Telegram, and the official WhatsApp Cloud API, then export neutral Flow IR and TypeScript.",
      "An entry labeled experiment or prototype is not a public bot service and does not imply uptime, support, or a third-party integration.",
      "A bot should only be marked Released when a release package or repository, usable installation instructions, a verifiable version, and release notes are available.",
      "Use the project page for the current status. Never submit bot tokens, webhook secrets, or credentials through the support form."
    ],
  },
  {
    slug: "formulir-kontak",
    title: "Mengirim pesan lewat formulir",
    titleEn: "Sending a note through the contact form",
    category: "kontak",
    summary: "Formulir divalidasi di server tanpa mempublikasikan alamat pribadi.",
    summaryEn: "Validated server-side without exposing private email addresses.",
    body: [
      "Isi nama, kontak balik, subjek, kategori, dan isi pesan.",
      "Validasi berjalan di peramban dan di server dengan pembatasan laju untuk mencegah spam.",
    ],
    bodyEn: [
      "Provide a name, optional reply contact, subject, and message.",
      "Validation and rate-limiting run server-side before forwarding to configured endpoints.",
    ],
  },
  {
    slug: "data-pribadi",
    title: "Data apa yang dicatat?",
    titleEn: "What data is stored?",
    category: "kontak",
    summary: "Tidak ada akun pengunjung; hanya riwayat pencarian lokal di peramban.",
    summaryEn: "No visitor accounts; search history stays locally in browser storage.",
    body: [
      "Situs ini tidak membuat akun atau pelacak analitik lintas situs.",
      "Riwayat pencarian terakhir disimpan di localStorage peramban Anda dan tidak dikirim ke server.",
      "Rincian lengkap tersedia di halaman Privasi.",
    ],
    bodyEn: [
      "There are no visitor logins or cross-site tracking analytics.",
      "Recent search queries remain strictly inside your browser's localStorage and are never uploaded.",
      "Full details are documented on the Privacy page.",
    ],
  },
  {
    slug: "pencarian-tidak-jalan",
    title: "Pencarian tidak menampilkan hasil",
    titleEn: "Search returns no matches",
    category: "teknis",
    summary: "Indeks mencakup halaman, proyek, profil sosial, hobi, game, dan bantuan.",
    summaryEn: "Local search indexes pages, projects, profiles, games, and guides.",
    body: [
      "Coba kata kunci yang lebih pendek seperti GitHub, Elden Ring, Walkthruism, atau Botforge.",
      "Pencarian mendukung kecocokan sebagian dan toleransi salah ketik ringan.",
    ],
    bodyEn: [
      "Try a shorter term such as GitHub, Elden Ring, Walkthruism, or Botforge.",
      "Search supports partial matching and light typo tolerance across all main categories.",
    ],
  },
  {
    slug: "situs-lambat-atau-kosong",
    title: "Data sosial eksternal tampak kosong",
    titleEn: "External social stats appear empty",
    category: "teknis",
    summary: "Sumber pihak ketiga dapat gagal tanpa mengganggu halaman utama.",
    summaryEn: "Third-party endpoints may fail gracefully without breaking pages.",
    body: [
      "Ketika API GitHub, Reddit, atau MyAnimeList tidak merespons, situs tetap berjalan normal dengan tautan langsung ke profil terkait.",
      "Status ringkas tersedia di halaman Status.",
    ],
    bodyEn: [
      "If GitHub, Reddit, or MyAnimeList time out, pages stay readable and keep direct canonical profile links intact.",
      "Aggregate service status can always be checked on the Status page.",
    ],
  },
];

export function localizeHelpCategory(
  cat: (typeof helpCategories)[number],
  lang: Language,
) {
  return {
    ...cat,
    displayName: lang === "id" ? cat.name : cat.nameEn,
    displayDescription: lang === "id" ? cat.description : cat.descriptionEn,
  };
}

export function localizeHelpArticle(article: HelpArticle, lang: Language) {
  const isId = lang === "id";
  return {
    ...article,
    displayTitle: isId ? article.title : article.titleEn,
    displaySummary: isId ? article.summary : article.summaryEn,
    displayBody: isId ? article.body : article.bodyEn,
  };
}

export const faqs = helpArticles.map((article) => ({
  id: article.slug,
  question: article.titleEn,
  questionId: article.title,
  answer: article.summaryEn,
  answerId: article.summary,
  href: `/help/${article.slug}`,
  category: article.category,
}));

export function getHelpArticle(slug: string): HelpArticle | undefined {
  return helpArticles.find((article) => article.slug === slug);
}

export const troubleshootingSteps = [
  {
    title: "Page not found",
    titleId: "Halaman tidak ditemukan",
    steps: [
      "Check the URL spelling or open quick search with /.",
      "The mobile bottom navigation always routes to live pages.",
    ],
    stepsId: [
      "Periksa ejaan URL atau buka pencarian cepat dengan tombol /.",
      "Menu bawah di ponsel selalu mengarah ke rute yang aktif.",
    ],
  },
  {
    title: "Contact form rejected",
    titleId: "Formulir kontak ditolak",
    steps: [
      "Ensure name, subject, and message fields are filled in.",
      "If multiple notes were sent back-to-back, wait a few minutes for the rate limit window to reset.",
    ],
    stepsId: [
      "Pastikan nama, subjek, dan isi pesan sudah terisi.",
      "Bila mengirim pesan berulang dalam waktu singkat, tunggu beberapa menit agar batas laju pulih.",
    ],
  },
  {
    title: "Layout shifts or clips on mobile",
    titleId: "Tampilan terpotong di layar ponsel",
    steps: [
      "Reload the page. Wide comparison tables remain scrollable horizontally on small viewports.",
    ],
    stepsId: [
      "Muat ulang halaman. Tabel perbandingan lebar dapat digeser secara horizontal pada layar kecil.",
    ],
  },
];
