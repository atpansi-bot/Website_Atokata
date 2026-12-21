import { useState, useRef, useEffect } from "react";
import { Moon, Sun, Monitor, Check } from "lucide-react";
import { useTheme, type Theme } from "@/lib/theme";

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = "" }: ThemeToggleProps) {
  const { theme, resolvedTheme, setTheme, mounted } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      window.addEventListener("mousedown", handleClickOutside);
    }
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }
    if (open) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const options: Array<{ id: Theme; label: string; icon: typeof Sun }> = [
    { id: "system", label: "Sistem", icon: Monitor },
    { id: "light", label: "Terang", icon: Sun },
    { id: "dark", label: "Gelap", icon: Moon },
  ];

  const currentIcon = () => {
    if (!mounted) return <Monitor className="size-4 text-muted-foreground" aria-hidden="true" />;;
    if (theme === "system") return <Monitor className="size-4 text-muted-foreground" />;
    if (theme === "dark") return <Moon className="size-4 text-primary" />;
    return <Sun className="size-4 text-primary" />;
  };

  const currentLabel = () => {
    if (theme === "system") return `Sistem (${resolvedTheme})`;
    if (theme === "dark") return "Gelap";
    return "Terang";
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Pilih tema tampilan, saat ini: ${currentLabel()}`}
        title={`Tema: ${currentLabel()}`}
        className={`inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:border-foreground/35 hover:bg-secondary/60 focus-visible:ring-2 focus-visible:ring-ring ${className}`}
      >
        {currentIcon()}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Pilihan Tema"
          className="absolute right-0 top-full z-50 mt-2 w-40 rounded-lg border border-border bg-popover p-1 shadow-md"
        >
          {options.map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setTheme(opt.id);
                  setOpen(false);
                }}
                className={`flex min-h-10 w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-secondary ${
                  isSelected ? "bg-secondary text-primary font-semibold" : "text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon className={`size-3.5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                  <span>{opt.label}</span>
                </div>
                {isSelected && <Check className="size-3.5 text-primary" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
