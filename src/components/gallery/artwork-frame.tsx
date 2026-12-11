import { useEffect } from "react";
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
 * Renders the original public Instagram post rather than a locally fabricated
 * preview. The official embed script is shared by every artwork frame.
 */
export function ArtworkFrame({ artwork, className = "", priority = false }: ArtworkFrameProps) {
  useEffect(() => {
    if (!artwork.sourceUrl) return;

    const processEmbeds = () => window.instgrm?.Embeds?.process();
    const existing = document.getElementById("atart-instagram-embed") as HTMLScriptElement | null;

    if (existing) {
      if (window.instgrm?.Embeds) {
        processEmbeds();
        return;
      }

      existing.addEventListener("load", processEmbeds);
      return () => existing.removeEventListener("load", processEmbeds);
    }

    const script = document.createElement("script");
    script.id = "atart-instagram-embed";
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.addEventListener("load", processEmbeds);
    document.body.appendChild(script);

    return () => script.removeEventListener("load", processEmbeds);
  }, [artwork.sourceUrl]);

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
