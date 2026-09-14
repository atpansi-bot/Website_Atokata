import React, { useState } from "react";
import { cn } from "@/lib/utils";

export interface ResponsiveImageSource {
  srcSet: string;
  type?: string;
  media?: string;
}

export interface ResponsiveImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  sources?: ResponsiveImageSource[];
  aspectRatio?: string | number;
  priority?: boolean;
  fallbackText?: string;
  containerClassName?: string;
}

export function ResponsiveImage({
  src,
  alt,
  sources,
  aspectRatio,
  priority = false,
  fallbackText,
  className,
  containerClassName,
  style,
  ...props
}: ResponsiveImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const containerStyle: React.CSSProperties = {
    ...(aspectRatio ? { aspectRatio: String(aspectRatio) } : {}),
    ...style,
  };

  if (error && fallbackText) {
    return (
      <div
        className={cn(
          "grid place-items-center rounded bg-muted/40 p-2 text-xs text-muted-foreground",
          containerClassName,
        )}
        style={containerStyle}
      >
        <span>{fallbackText}</span>
      </div>
    );
  }

  const imgElement = (
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={priority ? "high" : "auto"}
      onLoad={(e) => {
        setLoaded(true);
        props.onLoad?.(e);
      }}
      onError={(e) => {
        setError(true);
        props.onError?.(e);
      }}
      className={cn(
        "h-full w-full object-cover transition-opacity duration-300",
        loaded ? "opacity-100" : "opacity-0",
        className,
      )}
      {...props}
    />
  );

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-muted/20",
        containerClassName,
      )}
      style={containerStyle}
    >
      {!loaded && !error && (
        <div className="absolute inset-0 animate-pulse bg-muted/30" />
      )}
      {sources && sources.length > 0 ? (
        <picture>
          {sources.map((source, index) => (
            <source
              key={index}
              srcSet={source.srcSet}
              type={source.type}
              media={source.media}
            />
          ))}
          {imgElement}
        </picture>
      ) : (
        imgElement
      )}
    </div>
  );
}
