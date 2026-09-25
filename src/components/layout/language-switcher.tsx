import { useState, useRef, useEffect } from "react";
import { Globe, Check } from "lucide-react";
import { useI18n, type Language } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

export function LanguageSwitcher() {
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
    <div className="relative inline-block text-left" ref={containerRef}>
      <Button
        variant="outline"
        size="sm"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 items-center gap-1.5 rounded-full border-border/80 bg-card px-2.5 text-xs font-semibold text-foreground shadow-xs hover:border-primary/50"
        aria-label={`Change language, current is ${activeOption.label}`}
        aria-expanded={open}
      >
        <Globe className="size-3.5 text-muted-foreground" />
        <span className="uppercase text-[11px] font-bold tracking-wider">{activeOption.code}</span>
      </Button>

      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-44 origin-top-right rounded-2xl border-2 border-border/80 bg-card p-1.5 shadow-lg backdrop-blur-md animate-in fade-in zoom-in-95 duration-100">
          <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            Pilih Bahasa / Language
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
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-primary text-white"
                      : "text-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase opacity-80">
                      {item.code}
                    </span>
                    <span>{item.nativeLabel}</span>
                  </div>
                  {isSelected ? <Check className="size-3.5 stroke-[2.5]" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
