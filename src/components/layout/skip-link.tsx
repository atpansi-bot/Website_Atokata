import { useI18n } from "@/lib/i18n";

const labels = {
  en: "Skip to content",
  jv: "Liwati menyang isi",
  id: "Lewati ke konten",
  ja: "コンテンツへスキップ",
} as const;

export function SkipLink() {
  const { lang } = useI18n();

  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
    >
      {labels[lang]}
    </a>
  );
}
