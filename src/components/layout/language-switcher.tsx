import { useState, useRef, useEffect } from "react";
import { Globe, Check } from "lucide-react";
import { useI18n, type Language } from "@/lib/i18n";
import type { SiteVariant } from "@/data/site";

export function LanguageSwitcher({ variant }: { variant?: SiteVariant }) {
  const { lang, setLang, languages } = useI18n();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const activeOption = languages.find((l) => l.code === lang) || languages[0];

  return (
    <div className="language-switcher relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/35 hover:bg-secondary/60"
        aria-label={`Change language, current is ${activeOption.label}`}
        aria-expanded={open}
      >
        <Globe className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className={`font-mono text-[11px] font-medium uppercase tracking-wider ${variant === "help" || variant === "main" ? "text-[#171717]" : "text-foreground"}`}>{activeOption.code}</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-44 origin-top-right rounded-lg border border-border bg-popover p-1 shadow-md">
          <div className="px-2 py-1 font-mono text-[10px] text-muted-foreground">
            Bahasa / Language
          </div>
          <div className="space-y-0.5">
            {languages.map((item) => {
              const isSelected = item.code === lang;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLang(item.code as Language);
                    setOpen(false);
                  }}
                  className={`flex min-h-9 w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? "bg-secondary text-primary font-semibold"
                      : "text-foreground hover:bg-secondary"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] uppercase text-muted-foreground">
                      {item.code}
                    </span>
                    <span>{item.nativeLabel}</span>
                  </div>
                  {isSelected ? <Check className="size-3.5 text-primary" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
