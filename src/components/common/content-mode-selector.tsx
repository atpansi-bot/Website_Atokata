import { useState, useEffect } from "react";
import {
  type ContentMode,
  getEffectiveMode,
  setClientContentMode,
} from "@/lib/walkthruism/content-mode";
import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";

export interface ContentModeSelectorProps {
  onModeChange?: (mode: ContentMode) => void;
  className?: string;
}

export function ContentModeSelector({ onModeChange, className = "" }: ContentModeSelectorProps) {
  const [activeMode, setActiveMode] = useState<ContentMode>("safe");

  useEffect(() => {
    const current = getEffectiveMode();
    setActiveMode(current);
  }, []);

  const handleSelect = (mode: ContentMode) => {
    setActiveMode(mode);
    setClientContentMode(mode);
    onModeChange?.(mode);
  };

  const modes: Array<{ id: ContentMode; label: string; desc: string; icon: typeof Shield }> = [
    { id: "safe", label: "Safe", desc: "All-ages catalog entries only", icon: ShieldCheck },
    { id: "mature", label: "Teen / Mature", desc: "Includes titles with mature themes or combat", icon: Shield },
    { id: "adult", label: "All Including 18+", desc: "Full catalog without age filtering", icon: ShieldAlert },
  ];

  return (
    <div
      role="group"
      aria-label="Content Visibility Mode"
      className={`inline-flex flex-wrap items-center gap-1 rounded-xl border border-border/80 bg-secondary/40 p-1 ${className}`}
    >
      {modes.map((m) => {
        const isSelected = activeMode === m.id;
        const Icon = m.icon;

        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => handleSelect(m.id)}
            title={m.desc}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              isSelected
                ? "bg-card text-foreground font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-card/40"
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
            <span>{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
