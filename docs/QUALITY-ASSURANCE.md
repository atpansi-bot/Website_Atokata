# Quality Assurance and Release Gate

This document defines the repeatable quality checks for the Atokata website ecosystem.

## Scope

The public sites are served by one application and resolved by hostname:

- `https://atokata.my.id`
- `https://help.atokata.my.id`
- `https://botforge.atokata.my.id`
- `https://walkthruism.atokata.my.id`
- `https://www.atokata.my.id` (permanent redirect to the apex hostname)

A shared deployment does not mean that every hostname has the same canonical identity. Route, canonical, sitemap, and robots behavior must remain host-aware.

## Local checks

Use the project's pinned Bun lockfile.

```sh
bun install --frozen-lockfile
bun run lint
bun run typecheck
bun run test
bun run walkthruism:check
bun run build
```

The application build also runs the data integrity pipeline and the repository's secret/leak scanner. Never commit generated local audit reports or secrets.

## Authentication environment check

Start the dev server in one terminal, then run the comparison in another. The probe reads the dev-only `/__app-env` endpoint; it is not a standalone headless CI check.

```sh
bun run dev
# second terminal, using the dev server URL reported by Vite:
bun run check:auth -- --dev-url http://127.0.0.1:3000
```

## Public audits

### Lighthouse and CrUX

```sh
PSI_API_KEY=... bun run audit:pagespeed
```

The script checks representative homepage, catalog, and FAQ URLs on mobile and desktop through the PageSpeed Insights API. The report includes:

- Lighthouse lab scores for performance, accessibility, best practices, and SEO.
- LCP, FCP, CLS, Total Blocking Time, Speed Index, Time to Interactive, and server response time where available.
- CrUX field distributions and p75 values for LCP, INP, CLS, FCP, and TTFB.

CrUX is a trailing 28-day real-user dataset and may not have enough eligible observations for a low-traffic URL or subdomain. Missing field data is reported as unavailable, never as zero. Lighthouse lab measurements are diagnostic evidence and must not be presented as CrUX field performance.

Reference Core Web Vitals thresholds are evaluated at the 75th percentile:

- LCP: 2.5 seconds or less.
- INP: 200 milliseconds or less.
- CLS: 0.1 or less.

A PageSpeed API key is recommended for scheduled automation to avoid anonymous quota constraints. Store it as the repository secret `PSI_API_KEY`; do not commit it. The audit records whether this key is configured. When Google reports daily quota exhaustion, the report marks the remaining measurements as unavailable and exits without presenting missing metrics as a successful performance result. Add a valid key or raise the Google API quota before using the workflow for release performance decisions.

### Accessibility

```sh
bunx playwright install --with-deps chromium
bun run audit:accessibility
```

The axe scan checks representative pages at 390 × 844 and 1440 × 1000 CSS pixels against automated WCAG 2.0/2.1 A/AA and WCAG 2.2 AA rule tags. Reports are saved under `reports/accessibility/`. For pull-request validation, CI builds the current branch, starts the built app locally, maps the production hostnames to that preview, and scans the branch output. Scheduled/manual public audits continue to scan the deployed public domains.

An automated axe scan is not WCAG certification. Before a release, manually complete the following checks:

1. Use only the keyboard to reach every link, button, form control, filter, dialog, disclosure, and menu. Confirm logical focus order, visible focus, no keyboard trap, and reliable Escape behavior.
2. Test a representative desktop flow with NVDA and a mobile flow with Android TalkBack. Confirm accessible names, roles, states, form labels, validation messages, and status announcements.
3. Verify text contrast of at least 4.5:1 for normal text and 3:1 for large text. Check controls, icons, focus indicators, and meaningful graphics against their adjacent colors.
4. Check reflow at 320 CSS pixels and browser zoom up to 400% without loss of content or two-dimensional scrolling except where essential.
5. Check target size and spacing against WCAG 2.2 SC 2.5.8, accounting for its defined exceptions.
6. Verify meaningful images have useful alternative text, decorative images are ignored by assistive technology, and the document language matches the active locale.
7. Test reduced-motion preferences, error recovery, loading announcements, and dialogs that open and close without moving focus unpredictably.

Do not mark a release WCAG 2.2 AA conformant solely because the automated scan has zero violations.

### Live host, canonical, and security headers

```sh
bun run audit:headers
```

This checks the public deployment for:

- HTTPS response availability.
- HSTS, Content Security Policy, nosniff, frame protection, Referrer Policy, and Permissions Policy.
- Exactly one canonical tag pointing to the current site's hostname.
- `robots.txt` and `sitemap.xml` response status.
- Permanent `www` to apex redirect while preserving the requested path.

A preview deployment can differ from production domain configuration. Run the live host audit after a production release as well as before one.

### Dependency and secret scanning

- `bun run security:scan` runs the repository's existing secret/leak scanner.
- The OSV Scanner workflow checks dependency lockfiles, including `bun.lock`, on pull requests, pushes to main, and weekly.
- The secret scanner examines the full repository tree, including source, server code, scripts, test/spec files, root deployment configuration, `.env*` files, workflow files, static assets, and generated build output. Test fixtures must construct fake credential values at runtime rather than embedding credential-shaped literals. The scanner also checks unquoted secret assignments in environment files.
- If any credential was committed to a public repository, remove it from the current source and rotate or revoke it at the issuing provider. A current-tree scan cannot erase prior Git history, forks, caches, or old deployment artifacts.
- Review and remediate high/critical advisories. Do not automatically upgrade major dependencies without validating compatibility.

The dependency scan is not a dynamic application security test. Security review must also cover authorization, input validation, output encoding, CSRF, SSRF, rate limiting, webhook verification, secret storage, and data retention.

## Walkthruism data quality

The build generates a data-quality report with:

- Coverage of required core fields.
- Optional metadata coverage for full release dates, engines, tags, long descriptions, alternative titles, official websites, and Metacritic.
- Guide counts, guides with actionable sections, and guides with linked references.

The required core-field percentage is not a claim that every game has exhaustive metadata. Empty optional values remain empty until verified from an attributable source. Missing third-party scores must not be replaced by zero or inferred from unrelated ratings.

Source timestamps and build timestamps are separate. A build time must never be represented as the time at which upstream data was checked.

Guide relationships accept both the legacy `game_id` identifier and the current `gameSlug`, then resolve to the canonical public game slug. Foreign-key failures must stop the data build.

## Release gate

A release is ready only when:

- Lint, TypeScript, authentication invariants, unit tests, and data integrity pass.
- No secrets are detected in the repository or generated client assets.
- Public hostname, canonical, redirect, sitemap, robots, and response-header checks pass. Representative nested routes are checked for the same security header policy as the homepage.
- No unresolved critical/high security findings remain without a documented exception.
- Accessibility automation has no unresolved critical/serious issue; manual keyboard and screen-reader checks are recorded.
- Performance reports are reviewed. CrUX absence is documented rather than treated as a pass.
- Product release labels match actual availability. Experimental prototypes must not be described as production services.

## Report retention

GitHub Actions uploads generated JSON reports as workflow artifacts. These artifacts are evidence for the specific run and date; they are not permanent monitoring history. Export reviewed findings to the project's changelog or release record when a decision depends on them.
