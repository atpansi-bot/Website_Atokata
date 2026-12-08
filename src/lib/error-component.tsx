import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { AlertCircle, FileQuestion, Database, Calculator, Filter, ShieldAlert } from "lucide-react";
import { sanitizeErrorForUser, type AppErrorCode } from "./errors/app-error";
import { resolveLocalized, useI18n } from "./i18n";

function IconForError({ code }: { code: AppErrorCode }) {
  const className = "size-8 stroke-[1.75]";
  switch (code) {
    case "NOT_FOUND":
    case "ENTITY_NOT_FOUND":
      return <FileQuestion className={`${className} text-amber-500`} />;
    case "DATA_UNAVAILABLE":
    case "SOURCE_UNAVAILABLE":
      return <Database className={`${className} text-blue-500`} />;
    case "INVALID_QUERY":
    case "INVALID_FILTER":
      return <Filter className={`${className} text-orange-500`} />;
    case "CALCULATION_ERROR":
      return <Calculator className={`${className} text-purple-500`} />;
    case "BUILD_VALIDATION_FAILURE":
      return <ShieldAlert className={`${className} text-destructive`} />;
    default:
      return <AlertCircle className={`${className} text-destructive`} />;
  }
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  const { lang, t } = useI18n();
  const sanitized = sanitizeErrorForUser(error);

  return (
    <main
      role="alert"
      className="flex min-h-[65vh] flex-col items-center justify-center gap-4 bg-background px-6 py-12 text-center text-foreground"
    >
      <div className="rounded-xl border border-border bg-card p-3" aria-hidden="true">
        <IconForError code={sanitized.code} />
      </div>

      <div className="space-y-1">
        <p className="font-mono text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {sanitized.code.replace(/_/g, " ")} · {sanitized.statusCode}
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {sanitized.title}
        </h1>
      </div>

      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {sanitized.message}
      </p>

      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        {sanitized.actionHref ? (
          <Link
            to={sanitized.actionHref}
            className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            {sanitized.actionText || resolveLocalized(lang, "Go back", "Kembali", "Bali", "戻る")}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            {sanitized.actionText || resolveLocalized(lang, "Reload page", "Muat ulang", "Muat maneh", "再読み込み")}
          </button>
        )}
        <Link
          to="/"
          className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          {t.nav.home}
        </Link>
      </div>
    </main>
  );
}

export function NotFoundComponent() {
  const { lang, t } = useI18n();

  return (
    <main
      role="region"
      aria-label="Page not found"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <div className="rounded-xl border border-border bg-card p-3" aria-hidden="true">
        <FileQuestion className="size-8 stroke-[1.75] text-amber-500" />
      </div>
      <p className="font-mono text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
        404 · NOT FOUND
      </p>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        {resolveLocalized(lang, "Page Not Found", "Halaman Tidak Ditemukan", "Kaca Ora Ketemu", "ページが見つかりません")}
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        {resolveLocalized(
          lang,
          "The route or link you requested is not available on this site. Use the navigation or search to find what you need.",
          "Rute atau tautan yang Anda tuju tidak tersedia di situs ini. Gunakan navigasi atau pencarian untuk menemukan halaman yang sesuai.",
          "Rute utawa tautan sing dituju ora kasedhiya ing situs iki. Gunakake navigasi utawa goleki kanggo nemokake kaca sing cocog.",
          "指定されたページは見つかりませんでした。ナビゲーションまたは検索からお探しください。",
        )}
      </p>
      <div className="mt-2 flex gap-3">
        <Link
          to="/"
          className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          {t.nav.home}
        </Link>
        <Link
          to="/search"
          className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
        >
          {t.nav.search}
        </Link>
      </div>
    </main>
  );
}
