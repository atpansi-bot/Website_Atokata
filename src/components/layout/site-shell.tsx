import type { ReactNode } from "react";
import { BackToTop } from "./back-to-top";
import { Footer } from "./footer";
import { Header } from "./header";
import { HostGuard } from "./host-guard";
import { HostPathSync } from "./host-path-sync";
import { MobileNav } from "./mobile-nav";
import { ScrollProgress } from "./scroll-progress";
import { SkipLink } from "./skip-link";
import { CommandPalette } from "@/components/search/command-palette";
import type { SiteVariant } from "@/data/site";

export function SiteShell({
  children,
  variant = "main",
}: {
  children: ReactNode;
  variant?: SiteVariant;
}) {
  const showMobileNav = variant === "main" || variant === "help";
  const showSearch = variant === "main" || variant === "help";

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <HostGuard />
      <HostPathSync />
      <SkipLink />
      <ScrollProgress />
      <Header variant={variant} />
      <main id="main" className="page-enter mx-auto w-full max-w-6xl px-4 py-8 md:px-6 md:py-12">
        {children}
      </main>
      <Footer variant={variant} />
      {showMobileNav ? <MobileNav variant={variant} /> : null}
      <BackToTop />
      {showSearch ? <CommandPalette /> : null}
    </div>
  );
}
