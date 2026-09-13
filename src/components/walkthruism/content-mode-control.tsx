import { useCallback, useEffect, useState } from "react";
import {
  type ContentMode,
  readContentModePreference,
  setContentModeSafe,
  setContentModeMature,
  setContentModeAdultConfirmed,
  clearAdultAccess,
} from "@/lib/walkthruism/content-mode";

type Props = {
  onModeChange?: (mode: ContentMode) => void;
};

/**
 * Content Mode control — separate from search filters.
 * Adult stays OFF until age gate is completed.
 * Preference stored in localStorage only after consent.
 */
export function ContentModeControl({ onModeChange }: Props) {
  const [mode, setMode] = useState<ContentMode>("safe");
  const [gateOpen, setGateOpen] = useState(false);
  const [affirmed, setAffirmed] = useState(false);

  useEffect(() => {
    const pref = readContentModePreference();
    setMode(pref.mode);
    onModeChange?.(pref.mode);
  }, [onModeChange]);

  const apply = useCallback(
    (next: ContentMode) => {
      setMode(next);
      onModeChange?.(next);
    },
    [onModeChange],
  );

  function requestMode(next: ContentMode) {
    if (next === "safe") {
      setContentModeSafe();
      apply("safe");
      setGateOpen(false);
      return;
    }
    if (next === "mature") {
      setContentModeMature();
      apply("mature");
      setGateOpen(false);
      return;
    }
    // Adult: never auto-enable
    setAffirmed(false);
    setGateOpen(true);
  }

  function confirmAdult() {
    if (!affirmed) return;
    setContentModeAdultConfirmed();
    apply("adult");
    setGateOpen(false);
  }

  function disableAdult() {
    clearAdultAccess();
    apply("safe");
    setGateOpen(false);
  }

  return (
    <div className="rounded-2xl border border-border bg-card/40 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Content mode</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Kontrol akses konten untuk UX (bukan DRM / security barrier). Data adult tidak ada di payload
        default; dimuat terpisah setelah konfirmasi. Bukan platform konten seksual. Default: Safe.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Content mode">
        {(
          [
            { id: "safe" as const, label: "Safe" },
            { id: "mature" as const, label: "Mature" },
            { id: "adult" as const, label: "Adult" },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => requestMode(m.id)}
            className={
              mode === m.id
                ? "rounded-full bg-primary px-3 py-1.5 text-xs text-primary-foreground"
                : "rounded-full bg-secondary px-3 py-1.5 text-xs text-muted-foreground"
            }
            aria-pressed={mode === m.id}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === "adult" ? (
        <button type="button" className="mt-2 text-xs text-muted-foreground underline" onClick={disableAdult}>
          Matikan Adult / kembali ke Safe
        </button>
      ) : null}

      {gateOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-xl">
            <h2 id="age-gate-title" className="font-serif text-2xl">
              Konfirmasi usia
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Mode Adult memuat payload klasifikasi adult secara terpisah setelah Anda setuju. Ini
              kontrol akses UX, bukan pengamanan kriptografis. Walkthruism tetap database game —
              tidak membuat atau menyimpan konten seksual eksplisit baru.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Dengan melanjutkan, Anda menyatakan bahwa Anda sudah cukup umur menurut hukum yang
              berlaku di wilayah Anda, dan Anda memilih untuk melihat klasifikasi tersebut.
            </p>
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={affirmed}
                onChange={(e) => setAffirmed(e.target.checked)}
                className="mt-1"
              />
              <span>Saya sudah cukup umur menurut hukum di wilayah saya dan ingin mengaktifkan mode Adult.</span>
            </label>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!affirmed}
                onClick={confirmAdult}
                className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground disabled:opacity-40"
              >
                Aktifkan Adult
              </button>
              <button
                type="button"
                onClick={() => setGateOpen(false)}
                className="h-10 rounded-md bg-secondary px-4 text-sm"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
