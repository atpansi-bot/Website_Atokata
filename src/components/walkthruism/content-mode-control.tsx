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
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Content filter</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Choose how strictly content ratings are filtered. Mature 18+ mode requires age confirmation and stays disabled by default.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Content filter">
        {(
          [
            { id: "safe" as const, label: "Safe" },
            { id: "mature" as const, label: "Mature" },
            { id: "adult" as const, label: "Unfiltered 18+" },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => requestMode(m.id)}
            className={
              mode === m.id
                ? "rounded-lg border border-foreground bg-foreground px-3 py-1.5 text-xs font-medium text-background"
                : "rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            }
            aria-pressed={mode === m.id}
          >
            {m.label}
          </button>
        ))}
      </div>
      {mode === "adult" ? (
        <button type="button" className="mt-2 text-xs text-muted-foreground underline" onClick={disableAdult}>
          Return to safe mode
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
            className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="age-gate-title" className="text-xl font-bold tracking-tight text-foreground">
              Age confirmation
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              This view includes titles carrying mature content classifications. Walkthruism remains a reference game catalog.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              By continuing, you confirm that you meet the legal age requirement in your region.
            </p>
            <label className="mt-4 flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                checked={affirmed}
                onChange={(e) => setAffirmed(e.target.checked)}
                className="mt-1"
              />
              <span>I am of legal age and want to enable this filter mode.</span>
            </label>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={!affirmed}
                onClick={confirmAdult}
                className="h-10 rounded-md bg-primary px-4 text-sm text-primary-foreground disabled:opacity-40"
              >
                Continue
              </button>
              <button type="button" onClick={closeGate} className="h-10 rounded-md bg-secondary px-4 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
