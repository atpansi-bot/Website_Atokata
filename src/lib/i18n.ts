import { useEffect, useState, useSyncExternalStore } from "react";

export type Language = "en" | "jv" | "id" | "ja";

export const DEFAULT_LANGUAGE: Language = "en";
export const LANGUAGE_KEY = "atokata_locale";

export type LanguageOption = {
  code: Language;
  label: string;
  nativeLabel: string;
};

export const LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "jv", label: "Javanese", nativeLabel: "Basa Jawa" },
  { code: "id", label: "Indonesian", nativeLabel: "Bahasa Indonesia" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語" },
];

export const translations = {
  en: {
    nav: {
      home: "Home",
      profile: "Profile",
      projects: "Projects",
      social: "Social",
      hobbies: "Hobbies",
      games: "Games",
      activity: "Activity",
      help: "Help",
      faq: "FAQ",
      troubleshooting: "Troubleshooting",
      status: "Status",
      contact: "Contact",
      walkthruism: "Walkthruism",
      botforge: "Botforge",
      mainHub: "Main Hub",
    },
    common: {
      searchPlaceholder: "Search pages, games, topics...",
      searchPrompt: "Search",
      online: "Online",
      close: "Close",
      back: "Back",
      clear: "Clear",
      select: "Select",
      open: "Open",
      recentSearches: "Recent Searches",
      noResults: "No results found.",
      viewDetails: "Details",
      readMore: "Read",
      theme: "Theme",
      language: "Language",
      shortcut: "Shortcut",
      all: "All",
      page: "Page",
      project: "Project",
      quickTargets: "Quick Links",
      otherResults: "Other Results",
    },
    home: {
      tagline: "Personal projects, games, and tools.",
      introTitle: "Hey, I'm Atokata",
      introBadge: "Maker & Gamer",
      introBio:
        "I build simple web apps, tinker with bots, and write notes on the games I play. Nothing fancy, just useful stuff that works.",
      quote: "\"Keep it simple, keep it working.\"",
      card1Title: "What I Like Building",
      card1Desc: "Clean web interfaces, lightweight bots, and game notes that don't get in your way.",
      card2Title: "Current Focus",
      card2Desc: "Keeping Walkthruism and Botforge updated and usable for everyday needs.",
      card3Title: "Approach",
      card3Desc: "Straight to the point. No buzzwords, no fluff, just solid and reliable output.",
      statsTitle: "Quick Overview",
      topGamesTitle: "Favorite Games",
      recentProjectsTitle: "Active Projects",
      viewProfile: "Full Profile",
      exploreProjects: "Projects",
      socialLinks: "Social Links",
      hobbiesAndGear: "Hobbies & Notes",
      viewGames: "Game Rankings",
      activityLog: "Activity Log",
    },
    profile: {
      pageTitle: "Profile",
      handle: "@atokata on the web",
      bio: "I'm Atokata. I build websites, look after a couple of small communities, and play games in my free time.",
      presenceTitle: "Where to Find Me",
      presenceDesc: "Mostly around GitHub, Discord, and a few social channels.",
      statementTitle: "How I Work",
      statementText:
        "I prefer straightforward solutions over over-engineered setups. If something is worth building, it should be simple to maintain and easy to use.",
      workingOnTitle: "Core Projects",
      projectsSummary: "Projects",
      hobbiesTitle: "Hobbies & Interests",
    },
    walkthruism: {
      title: "Walkthruism",
      subtitle: "Game guides and personal database",
      desc: "A clean, straightforward catalog of games, walkthroughs, and notes across all genres.",
      searchButton: "Search Games",
      guidesButton: "Guides & Notes",
      statsHeading: "Catalog Overview",
      gamesCount: "Games Logged",
      genresCount: "Genres",
      platformsCount: "Platforms",
      guidesCount: "Guides & Articles",
    },
    botforge: {
      title: "Botforge",
      subtitle: "Simple bots that get the job done",
      desc: "A workspace for building and maintaining bots for communities and daily workflows.",
      targetTitle: "Goal",
      targetDesc: "Build and run bots that solve real problems, without unnecessary complexity.",
      conditionTitle: "Current State",
      conditionDesc: "Actively developed as a standalone project within the Atokata ecosystem.",
      catalogTitle: "Bot Catalog",
      noBotsYet: "New bots are currently being tested and will be listed here once stable.",
    },
    help: {
      title: "Help & FAQ",
      subtitle: "Quick answers and troubleshooting",
      desc: "Need a hand with any Atokata projects? Check the guides below or send a message.",
      faqButton: "FAQ",
      searchButton: "Search Topics",
      troubleshootButton: "Troubleshooting",
      contactButton: "Contact",
      statusButton: "System Status",
      projectsButton: "Project Help",
      allSystemsNormal: "All services running smoothly",
    },
    contact: {
      formTitle: "Send a Note",
      nameLabel: "Your Name",
      emailLabel: "Email (optional)",
      subjectLabel: "Subject",
      messageLabel: "Message",
      sendButton: "Send Message",
      sending: "Sending...",
      successToast: "Message sent! Thanks for reaching out.",
      errorToast: "Could not send message. Please try again.",
      disclaimer: "Messages are sent directly to configured endpoints. Your address is kept private.",
    },
    footer: {
      mainTagline: "A modest home for projects, games, and side experiments.",
      helpTagline: "Simple answers, system status, and direct contact.",
      walkthruismTagline: "A clear, accessible video game archive and guide.",
      botforgeTagline: "Lightweight, reliable bots for everyday community use.",
      ecosystemTitle: "Connected Sites",
      projectsTitle: "Projects",
      helpNavTitle: "Help Center",
    },
  },

  jv: {
    nav: {
      home: "Omah",
      profile: "Profil",
      projects: "Proyek",
      social: "Sosial",
      hobbies: "Klangenan",
      games: "Game",
      activity: "Aktivitas",
      help: "Pitulungan",
      faq: "Pitakon (FAQ)",
      troubleshooting: "Ngrampungake Masalah",
      status: "Kahanan",
      contact: "Kontak",
      walkthruism: "Walkthruism",
      botforge: "Botforge",
      mainHub: "Kaca Utama",
    },
    common: {
      searchPlaceholder: "Golek kaca, game, utawa topik...",
      searchPrompt: "Golek",
      online: "Online",
      close: "Tutup",
      back: "Mbalik",
      clear: "Resiki",
      select: "Pilih",
      open: "Bukak",
      recentSearches: "Golekan Sadurunge",
      noResults: "Ora nemu apa-apa.",
      viewDetails: "Rincian",
      readMore: "Waca",
      theme: "Tema",
      language: "Basa",
      shortcut: "Pintasan",
      all: "Kabeh",
      page: "Kaca",
      project: "Proyek",
      quickTargets: "Tautan Cepat",
      otherResults: "Kasil Liyane",
    },
    home: {
      tagline: "Proyek pribadi, dolanan game, lan perkakas cilik.",
      introTitle: "Halo, aku Atokata",
      introBadge: "Tukang Gawe & Dolanan",
      introBio:
        "Aku seneng gawe web prasaja, ngurusi bot cilik, lan nyathet game sing tak mainake. Prasaja wae, sing penting mlaku lan migunani.",
      quote: "\"Prasaja wae, sing penting mlaku temenan.\"",
      card1Title: "Sing Seneng Tak Garap",
      card1Desc: "Tampilan web resik, bot entheng, lan arsip game sing penak diwaca tanpa kakehan polah.",
      card2Title: "Fokus Saiki",
      card2Desc: "Ngopeni Walkthruism karo Botforge supaya tetep gampang diakses lan migunani.",
      card3Title: "Gaya Nyambut Gawe",
      card3Desc: "Langsung menyang inti. Ora kakehan tembung muluk-muluk, sing penting kasile cetha.",
      statsTitle: "Ringkesan",
      topGamesTitle: "Game Pilihan",
      recentProjectsTitle: "Proyek sing Mlaku",
      viewProfile: "Profil Lengkap",
      exploreProjects: "Proyek",
      socialLinks: "Tautan Sosial",
      hobbiesAndGear: "Klangenan & Cathetan",
      viewGames: "Daftar Game",
      activityLog: "Cathetan Aktivitas",
    },
    profile: {
      pageTitle: "Profil",
      handle: "@atokata ing internet",
      bio: "Jenengku Atokata. Sedina-dina seneng nggarap situs, ngancani komunitas cilik, lan dolanan game.",
      presenceTitle: "Papan Ketemu",
      presenceDesc: "Kerepe ana ing GitHub, Discord, lan akun medsos liyane.",
      statementTitle: "Prinsip Garapan",
      statementText:
        "Aku milih cara sing prasaja tinimbang setelan sing kakehan ribet. Yen pancen migunani, kudune gampang diopeni lan kepenak digunakake.",
      workingOnTitle: "Proyek Utama",
      projectsSummary: "Proyek",
      hobbiesTitle: "Klangenan & Minat",
    },
    walkthruism: {
      title: "Walkthruism",
      subtitle: "Panduan lan cathetan game pribadi",
      desc: "Kumpulan cathetan, panduan, lan data game sing cetha lan penak diwaca.",
      searchButton: "Golek Game",
      guidesButton: "Panduan & Cathetan",
      statsHeading: "Kahanan Katalog",
      gamesCount: "Judhul Game",
      genresCount: "Genre",
      platformsCount: "Platform",
      guidesCount: "Panduan & Tulisan",
    },
    botforge: {
      title: "Botforge",
      subtitle: "Bot prasaja sing beneran migunani",
      desc: "Panggonan gawe lan ngopeni bot kanggo komunitas lan kabutuhan saben dina.",
      targetTitle: "Tujuan",
      targetDesc: "Gawe bot sing beneran ngrampungi masalah, tanpa embel-embel sing mbingungake.",
      conditionTitle: "Kahanan Saiki",
      conditionDesc: "Lagi terus digarap minangka bagean saka ekosistem Atokata.",
      catalogTitle: "Daftar Bot",
      noBotsYet: "Bot anyar lagi diuji, bakal dilebokake kene yen wis siap.",
    },
    help: {
      title: "Pusat Pitulungan & FAQ",
      subtitle: "Wangsulan cepet lan cara ngrampungake masalah",
      desc: "Butuh pitulungan babagan proyek Atokata? Mangga deleng panduan ing ngisor utawa kirim pesen.",
      faqButton: "Tanya Jawab (FAQ)",
      searchButton: "Golek Topik",
      troubleshootButton: "Masalah Teknis",
      contactButton: "Kontak",
      statusButton: "Kahanan Layanan",
      projectsButton: "Pitulungan Proyek",
      allSystemsNormal: "Kabeh layanan mlaku lancar",
    },
    contact: {
      formTitle: "Kirim Pesen",
      nameLabel: "Jenengmu",
      emailLabel: "Email (ora wajib)",
      subjectLabel: "Babagan",
      messageLabel: "Isi Pesen",
      sendButton: "Kirim Pesen",
      sending: "Lagi dikirim...",
      successToast: "Pesen wis kekirim! Matur nuwun sanget.",
      errorToast: "Pesen gagal dikirim. Mangga coba sedhela maneh.",
      disclaimer: "Pesen langsung dikirim menyang server. Alamat pribadimu aman.",
    },
    footer: {
      mainTagline: "Omah prasaja kanggo proyek, game, lan eksperimen cilik.",
      helpTagline: "Pituduh prasaja, kahanan sistem, lan kontak langsung.",
      walkthruismTagline: "Arsip lan panduan game sing cetha lan penak diakses.",
      botforgeTagline: "Bot cilik sing tangguh kanggo kabutuhan saben dina.",
      ecosystemTitle: "Situs Nyambung",
      projectsTitle: "Proyek",
      helpNavTitle: "Pusat Bantuan",
    },
  },

  id: {
    nav: {
      home: "Beranda",
      profile: "Profil",
      projects: "Proyek",
      social: "Sosial",
      hobbies: "Hobi",
      games: "Game",
      activity: "Aktivitas",
      help: "Bantuan",
      faq: "FAQ",
      troubleshooting: "Kendala",
      status: "Status",
      contact: "Kontak",
      walkthruism: "Walkthruism",
      botforge: "Botforge",
      mainHub: "Hub Utama",
    },
    common: {
      searchPlaceholder: "Cari halaman, game, topik...",
      searchPrompt: "Cari",
      online: "Online",
      close: "Tutup",
      back: "Kembali",
      clear: "Bersihkan",
      select: "Pilih",
      open: "Buka",
      recentSearches: "Pencarian Terakhir",
      noResults: "Tidak ada hasil.",
      viewDetails: "Detail",
      readMore: "Baca",
      theme: "Tema",
      language: "Bahasa",
      shortcut: "Pintasan",
      all: "Semua",
      page: "Halaman",
      project: "Proyek",
      quickTargets: "Tautan Cepat",
      otherResults: "Hasil Lainnya",
    },
    home: {
      tagline: "Proyek santai, game, dan perkakas harian.",
      introTitle: "Halo, saya Atokata",
      introBadge: "Bikin Web & Main Game",
      introBio:
        "Saya suka bikin web simpel, ngurus bot, dan bikin catatan game yang saya mainkan. Santai aja, yang penting jalan rapi dan berguna.",
      quote: "\"Bikin simpel aja, yang penting jalan rapi.\"",
      card1Title: "Yang Biasa Dikerjakan",
      card1Desc: "Tampilan web yang bersih, bot ringan, dan arsip game yang gampang dibaca tanpa ribet.",
      card2Title: "Fokus Sekarang",
      card2Desc: "Ngerawat Walkthruism dan Botforge biar tetap enak dipakai sehari-hari.",
      card3Title: "Gaya Santai",
      card3Desc: "Langsung ke intinya. Nggak usah kebanyakan istilah ribet, yang penting hasilnya rapi.",
      statsTitle: "Ringkasan Singkat",
      topGamesTitle: "Game Favorit",
      recentProjectsTitle: "Proyek Aktif",
      viewProfile: "Profil Lengkap",
      exploreProjects: "Proyek",
      socialLinks: "Tautan Sosial",
      hobbiesAndGear: "Hobi & Catatan",
      viewGames: "Peringkat Game",
      activityLog: "Log Aktivitas",
    },
    profile: {
      pageTitle: "Profil",
      handle: "@atokata di web",
      bio: "Saya Atokata. Keseharian saya mengurus web kecil, nongkrong di beberapa komunitas, dan main game.",
      presenceTitle: "Tempat Ketemu",
      presenceDesc: "Biasanya nongkrong di GitHub, Discord, dan medsos yang ada di halaman sosial.",
      statementTitle: "Cara Kerja",
      statementText:
        "Saya lebih suka solusi yang simpel daripada konfigurasi yang terlalu ribet. Yang penting mudah dirawat dan nyaman dipakai.",
      workingOnTitle: "Proyek Utama",
      projectsSummary: "Proyek",
      hobbiesTitle: "Hobi & Minat",
    },
    walkthruism: {
      title: "Walkthruism",
      subtitle: "Katalog & panduan game santai",
      desc: "Kumpulan catatan, panduan, dan data game yang jelas tanpa basa-basi.",
      searchButton: "Cari Game",
      guidesButton: "Panduan & Catatan",
      statsHeading: "Statistik Katalog",
      gamesCount: "Judul Game",
      genresCount: "Genre",
      platformsCount: "Platform",
      guidesCount: "Panduan & Artikel",
    },
    botforge: {
      title: "Botforge",
      subtitle: "Bot simpel yang beneran dipakai",
      desc: "Tempat merawat dan membuat bot untuk kebutuhan komunitas atau kerjaan sehari-hari.",
      targetTitle: "Tujuan",
      targetDesc: "Bikin bot yang beneran menyelesaikan masalah, tanpa kerumitan yang nggak perlu.",
      conditionTitle: "Kondisi Saat Ini",
      conditionDesc: "Aktif dirawat sebagai bagian dari ekosistem Atokata.",
      catalogTitle: "Katalog Bot",
      noBotsYet: "Bot baru sedang diuji coba dan akan muncul di sini kalau sudah siap.",
    },
    help: {
      title: "Pusat Bantuan & Tanya Jawab",
      subtitle: "Jawaban singkat dan solusi kendala",
      desc: "Ada kendala di proyek Atokata? Cek panduan di bawah atau langsung kirim pesan.",
      faqButton: "Tanya Jawab (FAQ)",
      searchButton: "Cari Topik",
      troubleshootButton: "Solusi Kendala",
      contactButton: "Kontak",
      statusButton: "Status Layanan",
      projectsButton: "Bantuan Proyek",
      allSystemsNormal: "Semua layanan berjalan normal",
    },
    contact: {
      formTitle: "Kirim Pesan",
      nameLabel: "Nama Anda",
      emailLabel: "Email (opsional)",
      subjectLabel: "Topik",
      messageLabel: "Pesan",
      sendButton: "Kirim Pesan",
      sending: "Mengirim...",
      successToast: "Pesan terkirim! Terima kasih.",
      errorToast: "Gagal mengirim pesan. Silakan coba lagi.",
      disclaimer: "Pesan dikirim langsung ke server. Alamat pribadi Anda tetap aman.",
    },
    footer: {
      mainTagline: "Rumah sederhana untuk proyek, game, dan eksperimen santai.",
      helpTagline: "Panduan simpel, status layanan, dan kontak langsung.",
      walkthruismTagline: "Arsip dan panduan game yang gampang diakses.",
      botforgeTagline: "Bot ringan dan handal untuk kebutuhan sehari-hari.",
      ecosystemTitle: "Situs Terhubung",
      projectsTitle: "Proyek",
      helpNavTitle: "Pusat Bantuan",
    },
  },

  ja: {
    nav: {
      home: "ホーム",
      profile: "プロフィール",
      projects: "プロジェクト",
      social: "SNS",
      hobbies: "趣味",
      games: "ゲーム",
      activity: "アクティビティ",
      help: "ヘルプ",
      faq: "よくある質問",
      troubleshooting: "問題解決",
      status: "稼働状況",
      contact: "お問い合わせ",
      walkthruism: "Walkthruism",
      botforge: "Botforge",
      mainHub: "メインハブ",
    },
    common: {
      searchPlaceholder: "ページ、ゲーム、話題を検索...",
      searchPrompt: "検索",
      online: "稼働中",
      close: "閉じる",
      back: "戻る",
      clear: "クリア",
      select: "選択",
      open: "開く",
      recentSearches: "最近の検索",
      noResults: "見つかりませんでした。",
      viewDetails: "詳細",
      readMore: "読む",
      theme: "テーマ",
      language: "言語",
      shortcut: "ショートカット",
      all: "すべて",
      page: "ページ",
      project: "プロジェクト",
      quickTargets: "クイックリンク",
      otherResults: "その他の結果",
    },
    home: {
      tagline: "日々の制作、ゲーム、ツールの記録。",
      introTitle: "こんにちは、Atokataです",
      introBadge: "モノづくりとゲーム好き",
      introBio:
        "Webアプリや便利なBotを作ったり、遊んだゲームのメモを残したりしています。肩ひじ張らず、実際に使えるものを大切にしています。",
      quote: "「シンプルに、ちゃんと動くものを作る。」",
      card1Title: "好きな制作",
      card1Desc: "すっきりしたWebUI、軽快なBot、見やすいゲームの記録づくり。",
      card2Title: "現在のフォーカス",
      card2Desc: "WalkthruismとBotforgeを整理して、いつでも便利に使えるようにすること。",
      card3Title: "スタンス",
      card3Desc: "回りくどい言葉抜きで、要点をわかりやすく形にすること。",
      statsTitle: "概要",
      topGamesTitle: "お気に入りゲーム",
      recentProjectsTitle: "進行中のプロジェクト",
      viewProfile: "プロフィール詳細",
      exploreProjects: "プロジェクト一覧",
      socialLinks: "SNSリンク",
      hobbiesAndGear: "趣味・メモ",
      viewGames: "ゲーム一覧",
      activityLog: "更新ログ",
    },
    profile: {
      pageTitle: "プロフィール",
      handle: "Web上の名前: @atokata",
      bio: "Atokataです。ウェブ制作やちょっとしたコミュニティの運営、ゲームを楽しんでいます。",
      presenceTitle: "主な活動場所",
      presenceDesc: "GitHubやDiscord、各SNSによくいます。",
      statementTitle: "制作方針",
      statementText:
        "複雑すぎる仕組みよりも、シンプルで手入れしやすい設計を好みます。使いやすくて確実なものが一番です。",
      workingOnTitle: "主なプロジェクト",
      projectsSummary: "プロジェクト",
      hobbiesTitle: "趣味・関心事",
    },
    walkthruism: {
      title: "Walkthruism",
      subtitle: "ゲーム攻略と個人アーカイブ",
      desc: "ジャンルを問わず、遊んだゲームのガイドとデータをまとめたサイトです。",
      searchButton: "ゲームを探す",
      guidesButton: "ガイドとメモ",
      statsHeading: "カタログ統計",
      gamesCount: "収録タイトル",
      genresCount: "ジャンル",
      platformsCount: "対応プラットフォーム",
      guidesCount: "ガイド・記事",
    },
    botforge: {
      title: "Botforge",
      subtitle: "実際に役立つ実用ボット制作",
      desc: "コミュニティ運営や日常のちょっとした作業を助けるBotの作業場です。",
      targetTitle: "目的",
      targetDesc: "無駄な複雑さを省き、日々の困りごとを確実に解決するBotを作ること。",
      conditionTitle: "現在の状態",
      conditionDesc: "Atokataエコシステムの個別プロジェクトとして継続制作中。",
      catalogTitle: "Bot一覧",
      noBotsYet: "新しいBotはテスト中です。安定版になり次第掲載します。",
    },
    help: {
      title: "ヘルプ＆よくある質問",
      subtitle: "疑問の解決とトラブルシューティング",
      desc: "Atokataのプロジェクトに関する疑問は、ガイドを見るかメッセージでお問い合わせください。",
      faqButton: "よくある質問 (FAQ)",
      searchButton: "トピック検索",
      troubleshootButton: "トラブルシューティング",
      contactButton: "お問い合わせ",
      statusButton: "稼働状況",
      projectsButton: "プロジェクト案内",
      allSystemsNormal: "全サービス正常稼働中",
    },
    contact: {
      formTitle: "メッセージを送る",
      nameLabel: "お名前",
      emailLabel: "メールアドレス（任意）",
      subjectLabel: "件名",
      messageLabel: "本文",
      sendButton: "送信する",
      sending: "送信中...",
      successToast: "メッセージを送信しました。ありがとうございます。",
      errorToast: "送信に失敗しました。時間をおいて再試行してください。",
      disclaimer: "メッセージは安全にサーバーへ送信されます。個人情報は公開されません。",
    },
    footer: {
      mainTagline: "プロジェクトやゲーム、日々の制作をまとめた個人サイト。",
      helpTagline: "シンプルな案内、稼働状況、お問い合わせ窓口。",
      walkthruismTagline: "誰でも見やすいゲームの記録とガイド。",
      botforgeTagline: "日々のコミュニティで役立つ軽快なBotたち。",
      ecosystemTitle: "関連サイト",
      projectsTitle: "プロジェクト",
      helpNavTitle: "ヘルプ案内",
    },
  },
} as const;

export type TranslationDictionary = (typeof translations)[Language];

let currentLanguage: Language = DEFAULT_LANGUAGE;
const listeners = new Set<() => void>();

export function getStoredLanguage(): Language {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  try {
    const raw = localStorage.getItem(LANGUAGE_KEY);
    if (raw === "en" || raw === "jv" || raw === "id" || raw === "ja") {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_LANGUAGE;
}

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // Ignore storage errors
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): Language {
  return currentLanguage;
}

function getServerSnapshot(): Language {
  return DEFAULT_LANGUAGE;
}

export function useI18n() {
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    const stored = getStoredLanguage();
    if (stored !== currentLanguage) {
      setLanguage(stored);
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_KEY && e.newValue) {
        if (e.newValue === "en" || e.newValue === "jv" || e.newValue === "id" || e.newValue === "ja") {
          setLanguage(e.newValue);
        }
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const t = translations[lang] || translations.en;

  return {
    lang,
    setLang: setLanguage,
    t,
    languages: LANGUAGES,
  };
}
