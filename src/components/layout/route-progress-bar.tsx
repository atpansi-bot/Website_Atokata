import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

/**
 * RouteProgressBar
 * A sleek, high-performance page-loading progress bar at the top of the viewport
 * that animates whenever the user navigates between routes.
 */
export function RouteProgressBar() {
  const routerState = useRouterState();
  const status = routerState?.status;
  const isLoading = Boolean(routerState?.isLoading);
  const href =
    routerState?.location?.href ||
    (routerState?.location?.pathname
      ? `${routerState.location.pathname}${routerState.location.searchStr || ""}`
      : "");

  const [mounted, setMounted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const prevHrefRef = useRef(href);
  const isInitialMountRef = useRef(true);
  const trickleTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const clearAllTimers = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  };

  const startProgress = () => {
    clearAllTimers();
    setVisible(true);
    setProgress(20);

    // Smooth natural trickle increments while loading
    trickleTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev < 50) {
          return prev + Math.floor(Math.random() * 12 + 6);
        }
        if (prev < 75) {
          return prev + Math.floor(Math.random() * 6 + 3);
        }
        if (prev < 90) {
          return prev + Math.floor(Math.random() * 3 + 1);
        }
        return prev;
      });
    }, 200);
  };

  const finishProgress = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }

    // Zip rapidly to 100%
    setProgress(100);

    // Hold at 100% briefly so the user sees completion, then fade out
    completeTimerRef.current = setTimeout(() => {
      setVisible(false);

      // Reset to 0 after fade transition finishes
      resetTimerRef.current = setTimeout(() => {
        setProgress(0);
      }, 350);
    }, 180);
  };

  // Track pending status from TanStack Router
  useEffect(() => {
    if (status === "pending" || isLoading) {
      startProgress();
    }
  }, [status, isLoading]);

  // Track route/URL navigation changes
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      prevHrefRef.current = href;
      return;
    }

    if (prevHrefRef.current !== href) {
      prevHrefRef.current = href;

      // If already started via pending status, finish it
      if (status === "idle" && !isLoading) {
        // Snappy route transition animation
        clearAllTimers();
        setVisible(true);
        setProgress(35);

        completeTimerRef.current = setTimeout(() => {
          finishProgress();
        }, 120);
      } else {
        finishProgress();
      }
    }
  }, [href, status, isLoading]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  if (!mounted || (!visible && progress === 0)) {
    return null;
  }

  return (
    <div
      role="progressbar"
      aria-hidden="true"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className={`fixed top-0 left-0 right-0 z-[9999] pointer-events-none transition-opacity duration-300 ease-out ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Background track (subtle line) */}
      <div className="relative h-[3px] w-full overflow-hidden bg-transparent">
        {/* Animated Progress Fill */}
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-primary to-rose-500 transition-all duration-200 ease-out relative"
          style={{
            width: `${progress}%`,
            boxShadow: "0 0 10px rgba(255, 85, 51, 0.7), 0 0 5px rgba(255, 85, 51, 0.4)",
          }}
        >
          {/* Glowing leading-edge spark */}
          <div className="absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-white opacity-80 shadow-[0_0_8px_#ffffff]" />
        </div>
      </div>
    </div>
  );
}
