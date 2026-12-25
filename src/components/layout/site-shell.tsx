import type { ReactNode } from "react";
import "@/styles/creative-studio.css";
import "@/styles/help-center.css";
import "@/styles/botforge-console.css";
import "@/styles/walkthruism-atlas.css";
import "@/styles/clean-archive.css";
import "@/styles/accessible-controls.css";
import "@/styles/art-direction.css";
import "@/styles/product-type.css";
import "@/styles/site-experience-refresh.css";
import "@/styles/brand-identity.css";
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

export function SiteShell({ children, variant = "main" }: { children: ReactNode; variant?: SiteVariant }) {
  const showMobileNav = variant === "main" || variant === "help" || variant === "walkthruism" || variant === "botforge";
  return (
    <div data-site={variant} className={`site-shell site-shell--${variant} min-h-dvh bg-background text-foreground`}>
      <HostGuard /><HostPathSync /><SkipLink /><ScrollProgress />
      <Header variant={variant} />
      <main id="main" className="site-main page-enter mx-auto w-full max-w-6xl px-5 py-10 md:px-8 md:py-14">{children}</main>
      <Footer variant={variant} />
      {showMobileNav ? <MobileNav variant={variant} /> : null}
      <BackToTop /><CommandPalette />
    </div>
  );
}
