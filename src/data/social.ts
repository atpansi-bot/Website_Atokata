export const socialPlatforms = [
  {
    id: "discord",
    name: "Discord",
    username: "snYEEKxm",
    identity: "Server komunitas",
    url: "https://discord.gg/snYEEKxm",
    summary:
      "Server Discord Atokata. Ini undangan komunitas, bukan halaman profil pengguna Discord yang bisa diukur dari API publik.",
    statsNote: "Discord tidak menyediakan angka anggota server melalui API publik tanpa kredensial bot.",
    provider: "none",
  },
  {
    id: "facebook",
    name: "Facebook",
    username: "Atokata",
    identity: "Profil Facebook",
    url: "https://www.facebook.com/share/1C6i5AJjHg/",
    summary: "Tautan resmi ke profil Facebook. Statistik halaman tidak dipublikasikan lewat API terbuka.",
    statsNote: "Graph API memerlukan token dan tidak dipakai di situs ini.",
    provider: "none",
  },
  {
    id: "github",
    name: "GitHub",
    username: "atpansi-bot",
    identity: "atpansi-bot",
    url: "https://github.com/atpansi-bot",
    summary: "Akun GitHub publik. Repositori, pengikut, dan aktivitas publik diambil dari GitHub REST API.",
    statsNote: "Sumber: api.github.com, cache 15 menit.",
    provider: "github",
  },
  {
    id: "instagram",
    name: "Instagram",
    username: "atokataa",
    identity: "@atokataa",
    url: "https://www.instagram.com/atokataa",
    summary: "Profil Instagram. Jumlah pengikut dan unggahan tidak diambil karena tidak ada API publik yang sah tanpa token.",
    statsNote: "Tidak dipublikasikan tanpa koneksi resmi.",
    provider: "none",
  },
  {
    id: "myanimelist",
    name: "MyAnimeList",
    username: "Atocha",
    identity: "Atocha",
    url: "https://myanimelist.net/profile/Atocha",
    summary: "Profil MyAnimeList. Statistik hanya ditampilkan jika endpoint publik merespons.",
    statsNote: "Sumber percobaan: Jikan API (tidak resmi). Jika gagal, status data ditampilkan apa adanya.",
    provider: "myanimelist",
    aliases: ["mal"],
  },
  {
    id: "reddit",
    name: "Reddit",
    username: "ATOMNA",
    identity: "u/ATOMNA",
    url: "https://www.reddit.com/u/ATOMNA",
    summary: "Profil Reddit publik. Karma dan tanggal akun diambil dari endpoint about.json jika tersedia.",
    statsNote: "Sumber: reddit.com/user/ATOMNA/about.json, cache 30 menit.",
    provider: "reddit",
  },
  {
    id: "spotify",
    name: "Spotify",
    username: "atokata",
    identity: "Profil Spotify",
    url: "https://open.spotify.com/user/31gqbp2ckqe3z3ouvzyq6tjdyfwm",
    summary: "Profil pendengar Spotify. Data putar dan daftar putar privat tidak diambil tanpa OAuth.",
    statsNote: "Web API Spotify memerlukan otorisasi pengguna.",
    provider: "none",
  },
  {
    id: "tiktok",
    name: "TikTok",
    username: "atokata",
    identity: "@atokata",
    url: "https://www.tiktok.com/@atokata",
    summary: "Profil TikTok. Angka pengikut dan tayangan tidak diambil dari sumber tidak resmi.",
    statsNote: "Tidak ada API publik yang dipakai di situs ini.",
    provider: "none",
  },
  {
    id: "twitch",
    name: "Twitch",
    username: "atokataog",
    identity: "atokataog",
    url: "https://www.twitch.tv/atokataog",
    summary: "Kanal Twitch. Status siaran dan jumlah pengikut memerlukan kredensial Helix, jadi tidak dikarang.",
    statsNote: "Helix API tidak dihubungkan pada rilis ini.",
    provider: "none",
  },
  {
    id: "x",
    name: "X",
    username: "AtokataOG",
    identity: "@AtokataOG",
    url: "https://x.com/AtokataOG",
    summary: "Akun X. Jumlah pengikut dan unggahan tidak diambil tanpa token API resmi.",
    statsNote: "X API tidak dihubungkan pada rilis ini.",
    provider: "none",
  },
] as const;

export type SocialPlatformId = (typeof socialPlatforms)[number]["id"];
export type SocialPlatform = (typeof socialPlatforms)[number];

export function getSocialPlatform(id: string): SocialPlatform | undefined {
  const normalized = id.toLowerCase();
  return socialPlatforms.find((platform) => {
    if (platform.id === normalized) return true;
    if ("aliases" in platform && Array.isArray(platform.aliases)) {
      return platform.aliases.includes(normalized);
    }
    return false;
  });
}
