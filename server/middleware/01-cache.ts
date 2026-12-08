import { defineEventHandler, getRequestURL, setResponseHeader } from "h3";

export default defineEventHandler((event) => {
  const url = getRequestURL(event);
  const pathname = url.pathname || "/";

  // Cache headers for hashed assets
  if (
    pathname.startsWith("/_build/") ||
    pathname.startsWith("/assets/") ||
    pathname.startsWith("/_server/")
  ) {
    setResponseHeader(
      event,
      "cache-control",
      "public, max-age=31536000, immutable",
    );
    return;
  }

  // Cache headers for static walkthruism data JSON files
  if (pathname.startsWith("/walkthruism/data/") || pathname.startsWith("/data/")) {
    const hasVersion = url.searchParams.has("v");
    if (hasVersion) {
      // Versioned JSON datasets can be immutably cached at CDN & browser
      setResponseHeader(
        event,
        "cache-control",
        "public, max-age=31536000, immutable",
      );
    } else {
      setResponseHeader(
        event,
        "cache-control",
        "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000",
      );
    }
    return;
  }

  // Static icons and media
  if (
    pathname === "/favicon.svg" ||
    pathname === "/icon-192.png" ||
    pathname === "/icon-512.png" ||
    pathname === "/og.jpg"
  ) {
    setResponseHeader(
      event,
      "cache-control",
      "public, max-age=86400, s-maxage=604800",
    );
    return;
  }

  // HTML pages: Edge CDN cache with SWR
  if (
    !pathname.startsWith("/api") &&
    !pathname.startsWith("/auth") &&
    !pathname.startsWith("/__")
  ) {
    setResponseHeader(
      event,
      "cache-control",
      "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    );
  }
});
