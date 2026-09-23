import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { Button } from "@/components/ui/button";

export function ThemeToggle({ className }: { className?: string }) {
  const { isDark, toggleTheme, mounted } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className={`relative size-9 rounded-full border-border/80 bg-card text-foreground shadow-xs transition-colors hover:border-primary hover:bg-secondary ${className ?? ""}`}
      title={mounted ? (isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap") : "Ganti tema"}
      aria-label={mounted ? (isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap") : "Ganti tema"}
    >
      {mounted ? (
        isDark ? (
          <Sun className="size-4 text-amber-400 transition-transform hover:rotate-45" />
        ) : (
          <Moon className="size-4 text-slate-700 transition-transform hover:-rotate-12" />
        )
      ) : (
        <span className="size-4 opacity-0" />
      )}
    </Button>
  );
}
