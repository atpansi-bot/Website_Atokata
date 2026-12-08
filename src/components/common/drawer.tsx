import { useEffect, useRef } from "react";
import { X } from "lucide-react";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  position?: "bottom" | "left" | "right";
  footer?: React.ReactNode;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  children,
  position = "bottom",
  footer,
  className = "",
}: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        onClose();
      }
    };
    if (open) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // Lock body scroll
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const positionClasses = {
    bottom: "inset-x-0 bottom-0 max-h-[85vh] rounded-t-3xl border-t animate-in slide-in-from-bottom duration-300",
    left: "inset-y-0 left-0 w-full max-w-md border-r animate-in slide-in-from-left duration-300",
    right: "inset-y-0 right-0 w-full max-w-md border-l animate-in slide-in-from-right duration-300",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      aria-describedby={description ? "drawer-desc" : undefined}
      className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs transition-opacity"
    >
      {/* Backdrop click to dismiss */}
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      {/* Drawer content */}
      <div
        ref={drawerRef}
        className={`relative z-10 flex flex-col bg-background border-border shadow-2xl overflow-hidden ${positionClasses[position]} ${className}`}
      >
        {position === "bottom" && (
          <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full mx-auto mt-3 shrink-0" aria-hidden="true" />
        )}

        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border/60 px-5 py-4 shrink-0">
          <div>
            <h2 id="drawer-title" className="font-serif text-lg font-medium text-foreground">
              {title}
            </h2>
            {description && (
              <p id="drawer-desc" className="text-xs text-muted-foreground mt-0.5">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5 overscroll-contain">
          {children}
        </div>

        {/* Drawer Footer */}
        {footer && (
          <div className="border-t border-border/60 bg-card/60 p-4 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
