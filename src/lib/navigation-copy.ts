import type { Language } from "./i18n.ts";

export type SiteNavigationVariant = "main" | "help" | "walkthruism" | "botforge";

type NavigationCopy = {
  brand: Record<SiteNavigationVariant, { descriptor: string; aria: string }>;
  botforge: {
    workspace: string;
    guidelines: string;
    projectNotes: string;
    project: string;
  };
  headerNavigation: Record<SiteNavigationVariant, string>;
  mobileNavigation: Record<SiteNavigationVariant, string>;
};

const navigationCopy: Record<Language, NavigationCopy> = {
  en: {
    brand: {
      main: { descriptor: "PERSONAL ARCHIVE", aria: "Atokata Personal Archive" },
      help: { descriptor: "HELP CENTER", aria: "Atokata Help Center" },
      walkthruism: { descriptor: "GAME REFERENCE", aria: "Walkthruism Game Reference" },
      botforge: { descriptor: "BOT WORKBENCH", aria: "BotForge multi-platform bot workbench" },
    },
    botforge: {
      workspace: "Workspace",
      guidelines: "Guidelines",
      projectNotes: "Project notes",
      project: "Project",
    },
    headerNavigation: {
      main: "Main Navigation",
      help: "Help Center Navigation",
      walkthruism: "Walkthruism Navigation",
      botforge: "Botforge Navigation",
    },
    mobileNavigation: {
      main: "Main mobile navigation",
      help: "Help Center mobile navigation",
      walkthruism: "Walkthruism mobile navigation",
      botforge: "Botforge mobile navigation",
    },
  },
  jv: {
    brand: {
      main: { descriptor: "ARSIP PRIBADI", aria: "Arsip pribadi Atokata" },
      help: { descriptor: "PUSAT PITULUNG", aria: "Pusat pitulung Atokata" },
      walkthruism: { descriptor: "REFERENSI GAME", aria: "Referensi game Walkthruism" },
      botforge: { descriptor: "BENGKEL BOT", aria: "Bengkel bot lintas platform BotForge" },
    },
    botforge: {
      workspace: "Papan gawe",
      guidelines: "Pituduh",
      projectNotes: "Cathetan proyek",
      project: "Proyek",
    },
    headerNavigation: {
      main: "Navigasi utama",
      help: "Navigasi Pusat Pitulung",
      walkthruism: "Navigasi Walkthruism",
      botforge: "Navigasi Botforge",
    },
    mobileNavigation: {
      main: "Navigasi utama seluler",
      help: "Navigasi Pusat Pitulung seluler",
      walkthruism: "Navigasi Walkthruism seluler",
      botforge: "Navigasi Botforge seluler",
    },
  },
  id: {
    brand: {
      main: { descriptor: "ARSIP PRIBADI", aria: "Arsip pribadi Atokata" },
      help: { descriptor: "PUSAT BANTUAN", aria: "Pusat bantuan Atokata" },
      walkthruism: { descriptor: "REFERENSI GAME", aria: "Referensi game Walkthruism" },
      botforge: { descriptor: "RUANG KERJA BOT", aria: "Ruang kerja bot lintas platform BotForge" },
    },
    botforge: {
      workspace: "Ruang kerja",
      guidelines: "Panduan",
      projectNotes: "Catatan proyek",
      project: "Proyek",
    },
    headerNavigation: {
      main: "Navigasi utama",
      help: "Navigasi Pusat Bantuan",
      walkthruism: "Navigasi Walkthruism",
      botforge: "Navigasi Botforge",
    },
    mobileNavigation: {
      main: "Navigasi utama seluler",
      help: "Navigasi Pusat Bantuan seluler",
      walkthruism: "Navigasi Walkthruism seluler",
      botforge: "Navigasi Botforge seluler",
    },
  },
  ja: {
    brand: {
      main: { descriptor: "個人アーカイブ", aria: "Atokata 個人アーカイブ" },
      help: { descriptor: "ヘルプセンター", aria: "Atokata ヘルプセンター" },
      walkthruism: { descriptor: "ゲーム資料", aria: "Walkthruism ゲーム資料" },
      botforge: { descriptor: "BOT ワークベンチ", aria: "BotForge マルチプラットフォーム・ボットワークベンチ" },
    },
    botforge: {
      workspace: "ワークスペース",
      guidelines: "ガイドライン",
      projectNotes: "プロジェクト情報",
      project: "プロジェクト",
    },
    headerNavigation: {
      main: "メインナビゲーション",
      help: "ヘルプセンターのナビゲーション",
      walkthruism: "Walkthruism のナビゲーション",
      botforge: "Botforge のナビゲーション",
    },
    mobileNavigation: {
      main: "メインナビゲーション（モバイル）",
      help: "ヘルプセンターのナビゲーション（モバイル）",
      walkthruism: "Walkthruism のナビゲーション（モバイル）",
      botforge: "Botforge のナビゲーション（モバイル）",
    },
  },
};

export function getSiteNavigationCopy(lang: Language): NavigationCopy {
  return navigationCopy[lang] ?? navigationCopy.en;
}
