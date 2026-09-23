import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toast";
import { GlobalKeyboardShortcuts } from "@/lib/keyboard-shortcuts";

/**
 * App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
 *
 *   <AuthProvider><Outlet /></AuthProvider>
 *
 * Provides global client-side singletons: Toaster feedback notifications and
 * global keyboard shortcuts across all subdomains and routes.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <GlobalKeyboardShortcuts />
      {children}
      <Toaster />
    </>
  );
}

