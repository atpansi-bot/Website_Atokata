import { Children, useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "@/styles/content-carousel.css";

type ContentCarouselProps = {
  label: string;
  children: ReactNode;
  className?: string;
};

/**
 * A native, user-controlled carousel. It keeps touch scrolling and scroll snap,
 * while exposing its current position and moving one card per control action.
 */
export function ContentCarousel({ label, children, className = "" }: ContentCarouselProps) {
  const id = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const itemCount = Children.toArray(children).length;

  const syncEdges = useCallback(() => {
    const node = trackRef.current;
    if (!node) return;

    const maxScroll = Math.max(0, node.scrollWidth - node.clientWidth);
    const nextBack = node.scrollLeft > 2;
    const nextForward = node.scrollLeft < maxScroll - 2;
    const trackLeft = node.getBoundingClientRect().left;
    const items = Array.from(node.children) as HTMLElement[];
    const visibleIndex = items.findIndex((item) => item.getBoundingClientRect().right > trackLeft + 3);
    const nextIndex = visibleIndex < 0 ? 0 : visibleIndex;
    const nextProgress = maxScroll > 2
      ? Math.max(0, Math.min(100, (node.scrollLeft / maxScroll) * 100))
      : 0;

    setCanScrollBack((current) => current === nextBack ? current : nextBack);
    setCanScrollForward((current) => current === nextForward ? current : nextForward);
    setIsOverflowing((current) => current === (maxScroll > 2) ? current : maxScroll > 2);
    setActiveIndex((current) => current === nextIndex ? current : nextIndex);
    setProgress((current) => Math.abs(current - nextProgress) < 0.5 ? current : nextProgress);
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

    const items = Array.from(node.children) as HTMLElement[];
    const targetIndex = Math.max(0, Math.min(items.length - 1, activeIndex + direction));
    const target = items[targetIndex];
    if (!target) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetLeft = node.scrollLeft + target.getBoundingClientRect().left - node.getBoundingClientRect().left;
    const distance = targetLeft - node.scrollLeft;
    node.scrollBy({ left: distance, behavior: reducedMotion ? "auto" : "smooth" });
  };

  const current = Math.min(itemCount, activeIndex + 1);
  const percentage = Math.round(progress);

  return (
    <section
      className={["content-carousel", className].filter(Boolean).join(" ")}
      data-overflowing={isOverflowing ? "true" : "false"}
    >
      {isOverflowing ? (
        <div className="content-carousel__toolbar">
          <span className="content-carousel__index" aria-live="off">
            <strong>{String(current).padStart(2, "0")}</strong>
            <span aria-hidden="true">/</span>
            <span>{String(itemCount).padStart(2, "0")}</span>
          </span>
          <div className="content-carousel__controls" role="group" aria-label={label + " controls"}>
            <button
              type="button"
              aria-label={"Previous items: " + label}
              aria-controls={id}
              disabled={!canScrollBack}
              onClick={() => move(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={"Next items: " + label}
              aria-controls={id}
              disabled={!canScrollForward}
              onClick={() => move(1)}
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}

      <div
        id={id}
        ref={trackRef}
        className="content-carousel__track"
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>

      {isOverflowing ? (
        <div className="content-carousel__footer">
          <div
            className="content-carousel__progress"
            role="progressbar"
            aria-label={label + " position"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
          >
            <span style={{ width: percentage + "%" }} />
          </div>
          <span className="content-carousel__count" aria-hidden="true">
            {current} of {itemCount}
          </span>
        </div>
      ) : null}
    </section>
  );
}
