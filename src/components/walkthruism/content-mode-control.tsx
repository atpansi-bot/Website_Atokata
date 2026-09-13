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

export function ContentModeControl({ onModeChange }: Props) {
  const [mode, setMode] = useState<ContentMode>("safe");
  const [gateOpen, setGateOpen] = useState(false);
  const [affirmed, setAffirmed] = useState(false);

  useEffect(() => {
    const pref = readContentModePreference();
    setMode(pref.mode);
    onModeChange?.(pref.mode);
  }, [onModeChange]);

  useEffect(() => {
    if (!gateOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setGateOpen(false);
        setAffirmed(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [gateOpen]);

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
      setAffirmed(false);
      return;
    }
    if (next === "mature") {
      setContentModeMature();
      apply("mature");
      setGateOpen(false);
      setAffirmed(false);
      return;
    }
    setAffirmed(false);
    setGateOpen(true);
  }

  function confirmAdult() {
    if (!affirmed) return;
    setContentModeAdultConfirmed();
    apply("adult");
    setGateOpen(false);
    setAffirmed(false);
  }

  function closeGate() {
    setGateOpen(false);
    setAffirmed(false);
  }

  function disableAdult() {
    clearAdultAccess();
    apply("safe");
    closeGate();
  }

  return (
    <div className="rounded-2xl border border-border bg-card/40 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Mode konten</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Pilih seberapa longgar filter konten. Mode dewasa memerlukan konfirmasi usia dan tidak aktif
        secara default.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mode konten">
        {(
          [
            { id: "safe" as const, label: "Aman" },
            { id: "mature" as const, label: "Dewasa" },
            { id: "adult" as const, label: "Ketat 18+" },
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
          Kembali ke mode aman
        </button>
      ) : null}

      {gateOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="age-gate-title"
          onClick={closeGate}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-background p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="age-gate-title" className="font-serif text-2xl">
              Konfirmasi usia
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Mode ini dapat menampilkan klasifikasi konten untuk pemain dewasa. Walkthruism tetap
              merupakan katalog game, bukan platform konten seksual.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Dengan melanjutkan, Anda menyatakan sudah cukup umur menurut hukum di wilayah Anda.
            </p>
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={affirmed}
                onChange={(e) => setAffirmed(e.target.checked)}
                className="mt-1"
              />
              <span>Saya sudah cukup umur dan ingin mengaktifkan mode ini.</span>
            </label>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!affirmed}
                onClick={confirmAdult}
                className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground disabled:opacity-40"
              >
                Lanjutkan
              </button>
              <button type="button" onClick={closeGate} className="h-10 rounded-md bg-secondary px-4 text-sm">
                Batal
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
