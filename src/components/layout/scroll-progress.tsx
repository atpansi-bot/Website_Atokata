import { useEffect, useState } from "react";

export function ScrollProgress() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setValue(height <= 0 ? 0 : Math.min(1, window.scrollY / height));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="pointer-events-none fixed top-0 right-0 left-0 z-40 h-0.5 bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full bg-primary/70 origin-left"
        style={{ transform: `scaleX(${value})` }}
      />
    </div>
  );
}
