import { useState, useEffect } from "react";
import { ShieldAlert, CheckCircle2, Lock } from "lucide-react";
import { isAgeGatePassed, setAgeGatePassed } from "@/lib/data-boundary";

export interface AgeGateProps {
  onPassed?: () => void;
  title?: string;
  description?: string;
  minimumAge?: number;
  children?: React.ReactNode;
}

export function AgeGate({
  onPassed,
  title = "Mature Content Age Check",
  description = "Entries in this category are intended for readers aged 18 and older. Confirm your age to continue.",
  minimumAge = 18,
  children,
}: AgeGateProps) {
  const [passed, setPassed] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const isPassed = isAgeGatePassed();
    setPassed(isPassed);
    setChecked(true);
  }, []);

  const handleConfirm = () => {
    setAgeGatePassed(true);
    setPassed(true);
    onPassed?.();
  };

  if (!checked) return null;

  if (passed) {
    return <>{children}</>;
  }

  return (
    <div
      role="region"
      aria-label="Age verification"
      className="rounded-2xl border border-warn/40 bg-card p-6 shadow-[var(--shadow-border)] text-center max-w-lg mx-auto my-8"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warn/15 text-warn mb-4">
        <Lock className="h-6 w-6" aria-hidden="true" />
      </div>

      <h2 className="font-serif text-xl font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
        {description}
      </p>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>I am {minimumAge}+ years old</span>
        </button>
      </div>

      <p className="mt-4 text-[11px] text-muted-foreground/80">
        This preference is stored locally on your device.
      </p>
    </div>
  );
}
