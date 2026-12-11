import type { Language } from "@/lib/i18n";

export const socialPlatforms = [
  {
    id: "discord",
    name: "Discord",
    username: "snYEEKxm",
    identity: "Community Server",
    identityId: "Server Komunitas",
    url: "https://discord.gg/snYEEKxm",
    summary:
      "Atokata Discord invite. This points to a community server rather than a personal user profile exposed over public APIs.",
    summaryId:
      "Undangan server Discord Atokata. Ini mengarah ke server komunitas, bukan profil pengguna yang tersedia lewat API publik.",
    statsNote: "Discord does not publish server member counts without bot credentials.",
    statsNoteId: "Discord tidak menyediakan jumlah anggota server lewat API publik tanpa kredensial bot.",
    provider: "none",
  },
  {
    id: "facebook",
    name: "Facebook",
    username: "Atokata",
    identity: "Facebook Profile",
    identityId: "Profil Facebook",
    url: "https://www.facebook.com/share/1C6i5AJjHg/",
    summary: "Direct link to Facebook profile. Page counts are not queried over an open API.",
    summaryId: "Tautan resmi ke profil Facebook. Statistik halaman tidak diambil lewat API terbuka.",
    statsNote: "Graph API requires tokens not used on this site.",
    statsNoteId: "Graph API memerlukan token dan tidak dipakai di situs ini.",
    provider: "none",
  },
  {
    id: "github",
    name: "GitHub",
    username: "atpansi-bot",
    identity: "atpansi-bot",
    identityId: "atpansi-bot",
    url: "https://github.com/atpansi-bot",
    summary: "Public GitHub profile. Repositories, followers, and public activity read from the GitHub REST API.",
    summaryId: "Akun GitHub publik. Repositori, pengikut, dan aktivitas publik diambil dari GitHub REST API.",
    statsNote: "Source: api.github.com, cached 15 minutes.",
    statsNoteId: "Sumber: api.github.com, cache 15 menit.",
    provider: "github",
  },
  {
    id: "instagram",
    name: "Instagram",
    username: "atokataa",
    identity: "@atokataa",
    identityId: "@atokataa",
    url: "https://www.instagram.com/atokataa",
    summary: "Instagram profile. Follower and post metrics stay hidden without an authorized API token.",
    summaryId: "Profil Instagram. Jumlah pengikut dan unggahan tidak diambil tanpa token API resmi.",
    statsNote: "Not fetched without official authorization.",
    statsNoteId: "Tidak diambil tanpa otorisasi resmi.",
    provider: "none",
  },
  {
    id: "instagram-art",
    name: "Instagram · Art",
    username: "atart_tm",
    identity: "ATART · @atart_tm",
    identityId: "ATART · @atart_tm",
    url: "https://www.instagram.com/atart_tm/",
    summary:
      "Dedicated illustration account and primary source for the visual archive on this site. Artwork is embedded from its original public Instagram posts.",
    summaryId:
      "Akun khusus ilustrasi dan sumber utama arsip visual di situs ini. Karya ditampilkan dari postingan publik Instagram aslinya.",
    statsNote: "Public profile metrics are not queried without an authorized Instagram API connection.",
    statsNoteId: "Statistik profil publik tidak diambil tanpa koneksi API Instagram yang berizin.",
    provider: "none",
  },
  {
    id: "myanimelist",
    name: "MyAnimeList",
    username: "Atocha",
    identity: "Atocha",
    identityId: "Atocha",
    url: "https://myanimelist.net/profile/Atocha",
    summary: "MyAnimeList profile. Stats appear only when the public endpoint responds cleanly.",
    summaryId: "Profil MyAnimeList. Statistik hanya tampil bila endpoint publik merespons normal.",
    statsNote: "Attempted source: Jikan API (unofficial). Shows raw status if unavailable.",
    statsNoteId: "Sumber percobaan: Jikan API (tidak resmi). Menampilkan status apa adanya bila gagal.",
    provider: "myanimelist",
    aliases: ["mal"],
  },
  {
    id: "reddit",
    name: "Reddit",
    username: "ATOMNA",
    identity: "u/ATOMNA",
    identityId: "u/ATOMNA",
    url: "https://www.reddit.com/u/ATOMNA",
    summary: "Public Reddit profile. Karma and account age load from about.json when available.",
    summaryId: "Profil Reddit publik. Karma dan tanggal akun diambil dari endpoint about.json bila tersedia.",
    statsNote: "Source: reddit.com/user/ATOMNA/about.json, cached 30 minutes.",
    statsNoteId: "Sumber: reddit.com/user/ATOMNA/about.json, cache 30 menit.",
    provider: "reddit",
  },
  {
    id: "spotify",
    name: "Spotify",
    username: "atokata",
    identity: "Spotify Profile",
    identityId: "Profil Spotify",
    url: "https://open.spotify.com/user/31gqbp2ckqe3z3ouvzyq6tjdyfwm",
    summary: "Listener profile on Spotify. Listening history and private playlists are never fetched without OAuth.",
    summaryId: "Profil pendengar Spotify. Riwayat putar dan daftar putar privat tidak diambil tanpa OAuth.",
    statsNote: "Spotify Web API requires user authorization.",
    statsNoteId: "Spotify Web API memerlukan otorisasi pengguna.",
    provider: "none",
  },
  {
    id: "tiktok",
    name: "TikTok",
    username: "atokata",
    identity: "@atokata",
    identityId: "@atokata",
    url: "https://www.tiktok.com/@atokata",
    summary: "TikTok profile. Follower and view metrics are not scraped from unofficial sources.",
    summaryId: "Profil TikTok. Angka pengikut dan tayangan tidak diambil dari sumber tidak resmi.",
    statsNote: "No public API connected.",
    statsNoteId: "Tidak ada API publik yang terhubung.",
    provider: "none",
  },
  {
    id: "twitch",
    name: "Twitch",
    username: "atokataog",
    identity: "atokataog",
    identityId: "atokataog",
    url: "https://www.twitch.tv/atokataog",
    summary: "Twitch channel. Stream state and follower counts require Helix credentials and are never mocked.",
    summaryId: "Kanal Twitch. Status siaran dan jumlah pengikut memerlukan kredensial Helix sehingga tidak dikarang.",
    statsNote: "Helix API not connected in this release.",
    statsNoteId: "Helix API tidak dihubungkan pada rilis ini.",
    provider: "none",
  },
  {
    id: "x",
    name: "X",
    username: "AtokataOG",
    identity: "@AtokataOG",
    identityId: "@AtokataOG",
    url: "https://x.com/AtokataOG",
    summary: "X account. Follower and post counts stay hidden without an official API token.",
    summaryId: "Akun X. Jumlah pengikut dan unggahan tidak diambil tanpa token API resmi.",
    statsNote: "X API not connected in this release.",
    statsNoteId: "X API tidak dihubungkan pada rilis ini.",
    provider: "none",
  },
] as const;

export type SocialPlatformId = (typeof socialPlatforms)[number]["id"];
export type SocialPlatform = (typeof socialPlatforms)[number];

export function localizeSocialPlatform(platform: SocialPlatform, lang: Language) {
  const isId = lang === "id";
  return {
    ...platform,
    displayIdentity: isId ? platform.identityId : platform.identity,
    displaySummary: isId ? platform.summaryId : platform.summary,
    displayStatsNote: isId ? platform.statsNoteId : platform.statsNote,
  };
}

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
