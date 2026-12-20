import { useState, useRef, useEffect } from "react";
import { Globe, Check } from "lucide-react";
import { useI18n, type Language } from "@/lib/i18n";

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
    <div className="language-switcher relative inline-block text-left" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-foreground/35 hover:bg-secondary/60"
        aria-label={`Change language, current is ${activeOption.label}`}
        aria-expanded={open}
      >
        <Globe className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider">{activeOpti¶»§q«^