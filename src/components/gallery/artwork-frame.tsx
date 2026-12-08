import { useState } from "react";
import type { GalleryArtwork } from "@/data/gallery";

interface ArtworkFrameProps {
  artwork: GalleryArtwork;
  className?: string;
  priority?: boolean;
}

/**
 * Resilient media frame for visual artworks.
 * Renders an editorial architectural SVG fallback if the image file is not yet placed or fails to load.
 */
export function ArtworkFrame({ artwork, className = "", priority = false }: ArtworkFrameProps) {
  const [failed, setFailed] = useState(false);

  const aspectClass = artwork.aspect === "16/9" ? "aspect-video" : "aspect-[4/3]";

  if (failed || !artwork.imagePath) {
    const [c1, c2, c3] = artwork.paletteHint;
    return (
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-border bg-secondary ${aspectClass} ${className}`}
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

  return (
    <div className={`relative w-full overflow-hidden rounded-lg border border-border bg-muted ${aspectClass} ${className}`}>
      <img
        src={artwork.imagePath}
        alt={`${artwork.title} — ${artwork.medium} (${artwork.year})`}
        referrerPolicy="no-referrer"
        loading={priority ? "eager" : "lazy"}
        onError={() => setFailed(true)}
        className="h-full w-full rounded-none object-cover transition-transform duration-300 ease-out group-hover:scale-[1.015]"
      />
    </div>
  );
}
