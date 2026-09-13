import type { ErrorComponentProps } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { TriangleAlert } from "lucide-react";

const FALLBACK_MESSAGE = "Terjadi kesalahan. Muat ulang halaman, atau kembali ke beranda.";

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

export function AppErrorComponent({ error }: ErrorComponentProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <span className="text-destructive" aria-hidden="true">
        <TriangleAlert className="size-8" strokeWidth={1.75} />
      </span>
      <h1 className="font-serif text-3xl">Ada yang tidak beres</h1>
      <p className="max-w-md text-sm break-words text-muted-foreground">{errorMessage(error)}</p>
      <Link to="/" className="text-sm text-primary underline-offset-4 hover:underline">
        Kembali ke beranda
      </Link>
    </main>
  );
}

export function NotFoundComponent() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-xs tracking-[0.18em] text-muted-foreground uppercase">404</p>
      <h1 className="font-serif text-4xl">Halaman tidak ada</h1>
      <p className="max-w-md text-muted-foreground">
        Rute itu tidak tersedia. Gunakan menu atau pencarian untuk pindah ke halaman yang ada.
      </p>
      <Link to="/" className="text-sm text-primary underline-offset-4 hover:underline">
        Ke beranda
      </Link>
    </main>
  );
}
