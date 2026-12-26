import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { GalleryArtwork } from "@/data/gallery";
import { useI18n } from "@/lib/i18n";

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
 * Shows the original public Instagram post. Embeds are loaded only when their
 * frame approaches the viewport to keep the gallery lightweight on mobile.
 */
export function ArtworkFrame({
  artwork,
  className = "",
  priority = false,
}: ArtworkFrameProps) {
  const { lang } = useI18n();
  const frameRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const [failed, setFailed] = useState(false);
  const isId = lang === "id";

  useEffect(() => {
    if (shouldLoad) return;

    const frame = frameRef.current;
    if (!frame) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "480px 0px" },
    );

    observer.observe(frame);
    return () => observer.disconnect();
  }, [shouldLoad]);

  useEffect(() => {
    if (!shouldLoad || failed) return;

    const processEmbeds = () => window.instgrm?.Embeds?.process();
    const onLoad = () => processEmbeds();
    const onError = () => setFailed(true);
    const existing = document.getElementById("atart-instagram-embed") as HTMLScriptElement | null;

    if (existing) {
      if (window.instgrm?.Embeds) {
        processEmbeds();
        return;
      }

      existing.addEventListener("load", onLoad);
      existing.addEventListener("error", onError);
      return () => {
        existing.removeEventListener("load", onLoad);
        existing.removeEventListener("error", onError);
      };
    }

    const script = document.createElement("script");
    script.id = "atart-instagram-embed";
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    script.addEventListener("load", onLoad);
    script.addEventListener("error", onError);
    document.body.appendChild(script);

    return () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };
  }, [failed, shouldLoad]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const artworkLabel = isId
      ? `Sematan Instagram untuk karya ${artwork.title} oleh @atart_tm`
      : `Instagram embed for ${artwork.title} by @atart_tm`;

    const applyFrameTitles = () => {
      const embeds = frame.querySelectorAll("iframe");
      embeds.forEach((embed, index) => {
        if (!embed.title.trim()) {
          embed.title = embeds.length > 1 ? `${artworkLabel} — ${index + 1}` : artworkLabel;
        }
      });
    };

    applyFrameTitles();
    if (!shouldLoad || failed || typeof MutationObserver === "undefined") return;

    const observer = new MutationObserver(applyFrameTitles);
    observer.observe(frame, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [artwork.title, failed, isId, shouldLoad]);

  const embedStyle: CSSProperties = {
    background: "#ffffff",
    border: 0,
    borderRadius: 12,
    boxShadow: "none",
    margin: "0 auto",
    maxWidth: 540,
    minHeight: 320,
    minWidth: 0,
    padding: 0,
    width: "100%",
  };

  const linkLabel = isId ? "Lihat karya asli di Instagram" : "View original artwork on Instagram";

  return (
    <div
      ref={frameRef}
      className={`relative w-full overflow-hidden rounded-lg border border-border bg-card p-2 sm:p-3 ${className}`}
      role="group"
      aria-label={`Original Instagram artwork by @atart_tm: ${artwork.title}`}
    >
      {failed ? (
        <div className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-lg bg-secondary px-6 py-10 text-center">
          <div className="max-w-sm">
            <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              @atart_tm · {artwork.figureCode}
            </p>
            <p className="mt-2 text-base font-semibold text-foreground">{artwork.title}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {isId
                ? "Embed Instagram tidak dapat dimuat di sini. Buka postingan asli untuk melihat karya."
                : "The Instagram embed could not be loaded here. Open the original public post to view the artwork."}
            </p>
          </div>
          <a
            href={artwork.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            {linkLabel}
          </a>
        </div>
      ) : shouldLoad ? (
        <blockquote
          className="instagram-media"
          data-instgrm-permalink={artwork.sourceUrl}
          data-instgrm-version="14"
          data-instgrm-captioned="true"
          style={embedStyle}
        >
          <a
            href={artwork.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-80 items-center justify-center rounded-lg border border-border bg-secondary px-6 text-center text-sm font-medium text-foreground underline underline-offset-4"
          >
            {linkLabel}
          </a>
        </blockquote>
      ) : (
        <div className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-lg bg-secondary px-6 py-10 text-center">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            @atart_tm · {artwork.figureCode}
          </p>
          <p className="text-sm font-medium text-foreground">
            {isId ? "Karya akan dimuat saat bagian ini mendekati layar." : "Artwork loads as this section approaches the screen."}
          </p>
          <a
            href={artwork.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
          >
            {linkLabel}
          </a>
        </div>
      )}
    </div>
  );
}
