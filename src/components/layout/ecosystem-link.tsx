import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ecosystemHref, type EcosystemSite } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Links to an ecosystem site (Walkthruism, Botforge, Help).
 * Production → https://help.atokata.my.id (etc.), never atokata.my.id/help.
 * Preview / local → in-app path so the sandbox remains usable.
 */
export function EcosystemLink({
  site,
  path = "",
  className,
  children,
}: {
  site: EcosystemSite;
  path?: string;
  className?: string;
  children: ReactNode;
}) {
  // SSR + first paint: absolute subdomain (production-correct).
  // After mount: recompute for preview hosts.
  const [href, setHref] = useState(() => ecosystemHref(site, path));

  useEffect(() => {
    setHref(ecosystemHref(site, path, window.location.hostname));
  }, [site, path]);

  const isExternal = href.startsWith("http");

  if (isExternal) {
    return (
      <a href={href} className={cn(className)} rel="noopener">
        {children}
      </a>
    );
  }

  return (
    <Link to={href} className={cn(className)}>
      {children}
    </Link>
  );
}
