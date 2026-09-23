import { useEffect } from "react";
import { useUiStore } from "@/lib/ui-store";
import { useTheme } from "@/lib/theme";

export function useGlobalKeyboardShortcuts() {
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const searchOpen = useUiStore((s) => s.searchOpen);
  const { toggleTheme } = useTheme();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      // '/' to open search palette (when not typing in form controls)
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !isInput) {
        event.preventDefault();
        setSearchOpen(true);
        return;
      }

      // 'Escape' to close search palette
      if (event.key === "Escape") {
        if (searchOpen) {
          event.preventDefault();
          setSearchOpen(false);
          return;
        }
      }

      // 'Ctrl+K' or 'Cmd+K' to toggle search palette
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(!searchOpen);
        return;
      }

      // 'Alt+T' shortcut to toggle light/dark theme quickly
      if (event.altKey && event.key.toLowerCase() === "t" && !isInput) {
        event.preventDefault();
        toggleTheme();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchOpen, setSearchOpen, toggleTheme]);
}

export function GlobalKeyboardShortcuts() {
  useGlobalKeyboardShortcuts();
  return null;
}
