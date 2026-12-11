/**
 * Shared LIVE-PREVIEW OAuth client (server-only — NEVER import from the client).
 *
 * The sandbox serves each live preview on a dynamic URL, which can't be
 * pre-registered per app. The broker instead exposes ONE shared "preview"
 * client that accepts callback URLs. Baking it here lets the live preview do
 * REAL sign-in — no demo/mock users — with no platform injection. When
 * deployed the deployer injects a per-app `APP_AUTH_*` that overrides these
 * (see `server.ts`).
 */
export const PREVIEW_CLIENT_ID = "app_preview";
// Secret material must come from the server runtime, never from repository source.
 // Configure PREVIEW_CLIENT_SECRET in the deployment's encrypted environment.
 // If unset, federated preview authentication stays disabled (fail closed).
export const PREVIEW_CLIENT_SECRET = process.env.PREVIEW_CLIENT_SECRET?.trim() ?? "";

/** The shared auth broker issuer (OIDC discovery lives under it). */
export const AUTH_ISSUER_DEFAULT = "https://auth.atokata.my.id";
export const GATEWAY_ISSUER_DEFAULT = AUTH_ISSUER_DEFAULT;

/**
 * Host patterns whose callbacks the preview client accepts. Better Auth derives
 * the live preview's real origin from the request host and validates it against
 * this list (wildcard-matched), so the OAuth `redirect_uri` becomes the concrete
 * callback URL the broker allows.
 */
export const PREVIEW_ALLOWED_HOSTS = [
  "*.preview-sandbox.com",
  "*.sandbox.run.app",
  "*.app-sandbox.com",
] as const;
