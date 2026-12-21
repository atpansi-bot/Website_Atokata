import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "@/styles/content-carousel.css";

type ContentCarouselProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

/** A user-controlled native scroll rail: no autoplay or third-party runtime. */
export function ContentCarousel({ label, children, className = "" }: ContentCarouselProps) {
  const id = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  const syncEdges = useCallback(() => {
    const node = trackRef.current;
    if (!node) return;
    const maxScroll = Math.max(0, node.scrollWidth - node.clientWidth);
    const nextBack = node.scrollLeft > 2;
    const nextForward = node.scrollLeft < maxScroll - 2;
    setCanScrollBack((current) => current === nextBack ? current : nextBack);
    setCanScrollForward((current) => current === nextForward ? current : nextForward);
  }, []);

  useEffect(() => {
    const node = trackRef.current;
    if (!node) return;
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(syncEdges);
    observer?.observe(node);
    Array.from(node.children).forEach((child) => observer?.observe(child));
    node.addEventListener("scroll", syncEdges, { passive: true });
    window.addEventListener("resize", syncEdges);
    syncEdges();
    return () => {
      node.removeEventListener("scroll", syncEdges);
      window.removeEventListener("resize", syncEdges);
      observer?.disconnect();
    };
  }, [children, syncEdges]);

  const move = (direction: -1 | 1) => {
    const node = trackRef.current;
    if (!node) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({
      left: direction * Math.max(220, node.clientWidth * 0.82),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <section className={["content-carousel", className].filter(Boolean).join(" ")}>
      <div className="content-carousel__controls" role="group" aria-label={label + " controls"}>
        <button type="button" aria-label={"Previous items: " + label} aria-controls={id} disabled={!canScrollBack} onClick={() => move(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" aria-label={"Next items: " + label} aria-controls={id} disabled={!canScrollForward} onClick={() => move(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div id={id} ref={trackRef} className="content-carousel__track" role="region" aria-roledescription="carousel" aria-label={label} tabIndex={0}>
        {children}
      </div>
    </section>
  );
}
