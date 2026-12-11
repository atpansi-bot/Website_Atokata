import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import type { GalleryArtwork } from "@/data/gallery";

interface ArtworkFrameProps {
  artwork: GalleryArtwork;
  className?: string;
  priority?: boolean;
}

declare global {
  interface Window {
    instgrm?: {
      Embeds?: {
        process: () => void;
      };
    };
  }
}

/**
 * Displays the artwork from its original public Instagram post.
 * The official embed script is loaded once and reused across the home and gallery views.
 */
export function ArtworkFrame({ artwork, className = "", priority = false }: ArtworkFrameProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!artwork.sourceUrl) return;

    const processEmbeds = () => window.instgrm?.Embeds?.process();
    const existing = document.getElementById("atart-instagram-embed") as HTMLScriptElement | null;

    if (existing) {
      if (window.instgrm?.Embeds) {
        processEmbeds();
      } else {
        existing.addEventListener("load", processEmbeds);
        return () => existing.removeEventListener("load", processEmbeds);
      }
      return;
    }

    const script = document.createElement("script");
    script.id = "atart-instagram-embed";
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.addEventListener("load", processEmbeds);
    script.addEventListener("error", () => setFailed(true), { once: true });
    document.body.appendChild(script);

    return () => script.removeEventListener("load", processEmbeds);
  }, [artwork.sourceUrl]);

  if (artwork.sourceUrl && !failed) {
    const embedStyle: CSSProperties = {
      background: "#ffffff",
      border: 0,
      borderRadius: 12,
      boxShadow: "none",
      margin: "0 auto",
      maxWidth: 540,
      minWidth: 0,
      padding: 0,
      width: "100%",
    };

    return (
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-border bg-card p-2 sm:p-3 ${className}`}
        aria-label={`Original Instagram artwork by @atart_tm: ${artwork.title}`}
      >
        <blockquote
          className="instagram-media"
          data-instgrm-permalink={artwork.sourceUrl}
          data-instgrm-version="14"
          data-instgrm-captioned
          style={embedStyle}
        >
          <a
            href={artwork.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-72 items-center justify-center rounded-lg border border-border bg-secondary px-6 text-center text-sm font-medium text-foreground underline underline-offset-4"
          >
            {priority ? "Open original artwork by @atart_tm" : "View original artwork on Instagram"}
          </a>
        </blockquote>
      </div>
    );
  }

  const [c1, c2, c3] = artwork.paletteHint;
  return (
    <div
      className={`relative min-h-72 w-full overflow-hidden rounded-lg border border-border bg-secondary ${className}`}
      role="img"
      aria-label={artwork.title}
    >
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="400" height="300" fill={c3} />
        <circle cx="300" cy="86" r="38" fill={c1} fillOpacity="0.28" />
        <path d="M0 210 L400 185 L400 300 L0 300 Z" fill={c2} fillOpacity="0.22" />
        <line x1="36" y1="210" x2="364" y2="210" stroke={c2} strokeWidth="1.5" strokeOpacity="0.4" />
        <line x1="120" y1="70" x2="120" y2="230" stroke={c1} strokeWidth="1" strokeOpacity="0.35" />
      </svg>
      <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 text-xs">
        <div>
          <p className="font-mono text-[11px] text-muted-foreground">{artwork.figureCode}</p>
          <p className="font-medium text-foreground">{artwork.title}</p>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">{artwork.dimensions}</span>
      </div>
    </div>
  );
}
