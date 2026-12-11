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

  return (
    <div
      className={`flex min-h-72 w-full flex-col items-center justify-center gap-4 rounded-lg border border-border bg-secondary px-6 py-10 text-center ${className}`}
      role="group"
      aria-label={`Instagram post by @atart_tm: ${artwork.title}`}
    >
      <div className="max-w-sm">
        <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          @atart_tm · {artwork.figureCode}
        </p>
        <p className="mt-2 text-base font-semibold text-foreground">
          {artwork.title}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The Instagram embed could not be loaded here. Open the original public post to view the artwork.
        </p>
      </div>
      <a
        href={artwork.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-semibold text-primary underline-offset-4 hover:underline"
      >
        View original artwork on Instagram ↗
      </a>
    </div>
  );
}
}
