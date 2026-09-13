import { Link, createFileRoute } from "@tanstack/react-router";
import { pageHead } from "@/lib/seo";
import { listModules, EXAMPLE_MODULE_PROFILES, UNIVERSAL_ENTITY_KINDS } from "@/lib/walkthruism/universal";

export const Route = createFileRoute("/walkthruism/modules")({
  loader: () => ({ modules: listModules() }),
  head: () =>
    pageHead({
      title: "Game modules",
      description: "Per-game entity modules — only enabled kinds apply to each title.",
      path: "/walkthruism/modules",
    }),
  component: ModulesPage,
});

function ModulesPage() {
  const { modules } = Route.useLoaderData();
  return (
    <article>
      <h1 className="font-serif text-4xl">Game modules</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Setiap game mengaktifkan subset entity. Tidak ada schema gacha/karakter yang dipaksakan ke semua
        judul. Entity rows ditambahkan lewat data sumber — daftar di bawah adalah kinds yang diizinkan.
      </p>

      <section className="mt-8 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
        <h2 className="font-serif text-2xl">Kinds universal</h2>
        <p className="mt-2 text-xs text-muted-foreground">{UNIVERSAL_ENTITY_KINDS.join(" · ")}</p>
      </section>

      <section className="mt-6 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
        <h2 className="font-serif text-2xl">Profil contoh (dokumentasi)</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {Object.entries(EXAMPLE_MODULE_PROFILES).map(([k, kinds]) => (
            <li key={k}>
              <span className="font-medium">{k}</span>
              <span className="text-muted-foreground"> — {kinds.join(", ")}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="font-serif text-2xl">Modul per game ({modules.length})</h2>
        <ul className="mt-4 space-y-3">
          {modules.slice(0, 40).map((m) => (
            <li key={m.gameId} className="rounded-xl bg-card p-4 shadow-[var(--shadow-border)]">
              <Link
                to="/walkthruism/games/$slug"
                params={{ slug: m.gameSlug }}
                className="font-medium hover:underline"
              >
                {m.gameSlug}
              </Link>
              <p className="mt-1 text-xs text-muted-foreground">
                {m.label || "module"} · {m.enabledKinds.join(", ") || "(none)"}
              </p>
            </li>
          ))}
        </ul>
        {modules.length > 40 ? (
          <p className="mt-3 text-sm text-muted-foreground">Menampilkan 40 dari {modules.length} modul.</p>
        ) : null}
      </section>
    </article>
  );
}
