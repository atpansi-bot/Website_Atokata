import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

type Listener = () => void;

let toasts: ToastMessage[] = [];
const listeners = new Set<Listener>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

export const toastStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot() {
    return toasts;
  },
  add(type: ToastType, title: string, options?: { description?: string; duration?: number }) {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const duration = options?.duration ?? (type === "error" ? 6000 : 4000);
    const newToast: ToastMessage = {
      id,
      type,
      title,
      description: options?.description,
      duration,
    };
    toasts = [...toasts, newToast];
    emitChange();

    if (duration > 0) {
      setTimeout(() => {
        toastStore.dismiss(id);
      }, duration);
    }
    return id;
  },
  dismiss(id: string) {
    toasts = toasts.filter((t) => t.id !== id);
    emitChange();
  },
  clear() {
    toasts = [];
    emitChange();
  },
};

export const toast = {
  success(title: string, options?: { description?: string; duration?: number }) {
    return toastStore.add("success", title, options);
  },
  error(title: string, options?: { description?: string; duration?: number }) {
    return toastStore.add("error", title, options);
  },
  info(title: string, options?: { description?: string; duration?: number }) {
    return toastStore.add("info", title, options);
  },
  dismiss(id: string) {
    toastStore.dismiss(id);
  },
};

const EMPTY_TOASTS: ToastMessage[] = [];
function getServerSnapshot(): ToastMessage[] {
  return EMPTY_TOASTS;
}

export function useToast() {
  const currentToasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    getServerSnapshot,
  );
  return {
    toasts: currentToasts,
    toast,
    dismiss: toastStore.dismiss,
  };
}

export function Toaster() {
  const { toasts, dismiss } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex max-w-md w-full flex-col gap-2 p-4 pointer-events-none sm:bottom-6 sm:right-6"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => {
        const isSuccess = t.type === "success";
        const isError = t.type === "error";

        return (
          <div
            key={t.id}
            role={isError ? "alert" : "status"}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border-2 p-4 shadow-lg transition-all transform duration-200 animate-in fade-in slide-in-from-bottom-5 ${
              isSuccess
                ? "border-emerald-500/40 bg-card text-card-foreground shadow-emerald-500/10"
                : isError
                  ? "border-destructive/40 bg-card text-card-foreground shadow-destructive/10"
                  : "border-primary/40 bg-card text-card-foreground shadow-primary/10"
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isSuccess ? (
                <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" />
              ) : isError ? (
                <AlertCircle className="size-5 text-destructive dark:text-red-400" />
              ) : (
                <Info className="size-5 text-primary" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-extrabold text-foreground leading-tight">
                {t.title}
              </h4>
              {t.description ? (
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                  {t.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="shrink-0 rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
              aria-label="Tutup notifikasi"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
