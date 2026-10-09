# Portfolio optimization handoff

_Historical snapshot from 2026-07-14. The GitLab migration removed the GitHub project feed, carousel, and Forgejo/SonarQube workflows. See the README for current setup and CI instructions._

## Current Git state

- Branch: `main`
- Nothing has been committed or stashed by the coding agent.
- The first optimization batch is currently staged.
- The continuation work from 2026-07-14 is currently unstaged, so several files show `MM`/`AM` in `git status`.
- Review both layers before committing. When satisfied, `git add -A` will update the staged snapshot to include the continuation work.

## Completed work

### Frontend, accessibility, and localization

- Fixed Keen Slider initialization by mounting the carousel only after overflow is known.
- Kept project cards in server-rendered HTML before client enhancement.
- Made carousel cards fit narrow screens and added localized controls/live status.
- Marked off-screen carousel slides `inert` and `aria-hidden`; real Chromium testing confirmed hidden links cannot receive focus.
- Simplified the language selector to disclosure/group semantics instead of an incomplete ARIA menu pattern, with its controlled panel kept in the DOM while collapsed.
- Added locale-aware `lang`, canonical, and `hreflang` metadata.
- Added localized SEO titles, errors, controls, and fallback text.
- Added deterministic UTC date formatting to prevent SSR/client timezone hydration differences.
- Fixed localized blog links, content lookup, ASCII-safe localized error responses, and normalized Swedish resume redirects.
- Added skip navigation, visible focus, navigation landmarks, `aria-current`, and reduced-motion behavior.
- Registered Font Awesome during SSR and removed unnecessary client-only wrappers/library registrations.
- Removed unused `SkillBadge.vue`, `WorkEntry.vue`, and their dead translation keys.
- Improved low-contrast text colors.

### Blog performance

- Moved Nuxt Content queries behind Nitro endpoints:
  - `GET /api/blog`
  - `GET /api/blog/:slug`
- Blog pages now use `useFetch` and no longer import the browser Content query client.
- Pinned Nuxt Content's server adapter to Bun's built-in `bun:sqlite`; this avoids a missing `better-sqlite3` native binding in the script-free production dependency install.
- The production client build no longer emits Nuxt Content SQLite WASM, worker, or OPFS assets.
- Real browser SPA navigation from `/` to `/blog` made no SQLite, WASM, or SQL dump requests.
- This removes the previously measured ~1.06 MB raw first-navigation Content database payload.

### Server reliability and security

- Restricted GitHub and PDF handlers to GET-specific routes.
- Added GitHub API request deadlines and a pure repository mapper.
- Replaced indefinite Nitro SWR behavior with explicit caching:
  - 10-minute fresh cache with downstream `max-age` limited to the remaining freshness
  - 1-hour hard stale ceiling
  - background refresh while stale
  - 60-second failure cooldown
  - `Retry-After` responses during cooldown
- Hardened runtime PDF generation:
  - one Chromium job at a time
  - concurrent request deduplication by locale
  - one-hour in-memory PDF cache
  - launch/navigation/readiness/render deadlines
  - internal-origin subresource restriction with canonical loopback origins, including default port 80
  - status and final-URL validation
  - 30-second negative-cache cooldown after renderer failures
  - `Retry-After` on failures
- Protected `/resume?pdf=1` and localized equivalents with a random per-process internal render token.
  - Direct requests, including trailing-slash and mixed-case variants, now return 404.
  - The public `/resume.pdf` endpoint passes the token internally and continues to work.
- Added a dependency-free `GET /health` endpoint.
- Added baseline response headers (`nosniff`, frame denial, referrer policy, and permissions policy).

### Assets and SEO

- Reduced `public/profile.jpg` from 4,954,254 bytes to 297,265 bytes.
- Removed all EXIF metadata, including GPS metadata.
- Removed the duplicate 4.95 MB source image.
- Added a metadata-free 1200×630 social image at `public/og-image.jpg` (57,877 bytes).
- Updated Open Graph/Twitter metadata to use the dedicated social image.
- Allowed crawlers to fetch `/_nuxt/` assets while excluding internal resume render routes.
- Enabled zero-runtime prerendered sitemaps and excluded hidden resume routes.

### Dependencies, tests, CI, and deployment

- Regenerated `bun.lock` from the current manifest, removing stale vulnerable dependency islands.
- Added `estree-walker@2.0.2` as a dev dependency to work around Bun 1.3.14 incorrectly deduplicating ESM-only v3 over CJS consumers.
- Reduced `bun audit` from 31 findings (including critical/high) to one low-severity advisory.
- Added Bun editor types and seven unit tests covering:
  - deterministic date formatting
  - GitHub filtering/mapping
  - resume locale validation
  - all protected internal resume path variants, including trailing slashes and mixed case
  - internal port precedence, validation, and default-port canonicalization
- Added `test` and expanded `check` scripts.
- CI now runs frozen install, lint, type checking, unit tests, and production build.
- SonarQube analysis now waits for the quality gate.
- Updated README CI documentation to match the currently disabled publish job.
- Added `.dockerignore`, pinned Bun 1.3.14 consistently across package metadata, CI, Docker, and the Dev Container, aligned Playwright versions, and optimized Docker ownership layers.
- Forced Nuxt CLI package scripts to use Bun so local checks, CI, and Docker all build the `bun:sqlite` runtime consistently.
- Loaded Tailwind's CommonJS color palette without ESM namespace enumeration, removing noisy legacy-color warnings under Bun.
- Added a port-aware Docker health check against `/health`.
- Made Compose exposure follow the configured Nitro port.

## Validation completed

### Project checks

- `bun install --frozen-lockfile` — passed with no changes.
- `bun run check` — passed:
  - ESLint
  - Nuxt/Vue type check
  - 7 Bun unit tests / 21 assertions
  - production build
- `git diff --check` — passed.
- Zed project diagnostics report no project-file errors or warnings; remaining warnings are inside dependencies.

### Dependency audit

`bun audit` now reports only:

- `esbuild >=0.27.3 <0.28.1`
- Severity: low
- Path: `@nuxt/fonts -> fontless@0.2.1 -> esbuild@0.27.x`
- Advisory affects `esbuild --serve` on Windows.
- The project builds and runs Nitro on Linux and does not expose the esbuild development server.
- `fontless@0.2.1` currently restricts esbuild to `^0.27.0`; do not force `0.28.x` until upstream permits it.

### Runtime checks

- Mobile Chromium (375×812):
  - carousel initialized and advanced
  - cards stayed within viewport
  - hidden slide links could not receive focus
  - no console/page errors
- SPA `/` → `/blog`:
  - no SQLite/WASM/SQL dump requests
  - `/api/blog` returned HTTP 200
- A simulated final Docker/Bun layout using the built `.output` plus the script-free production dependency tree passed:
  - `/health`: HTTP 200 with `Cache-Control: no-store`
  - `/`: HTTP 200 SSR HTML
  - `/_ipx/w_320/profile.jpg`: HTTP 200 JPEG
  - `/api/blog`: HTTP 200 JSON with the intended success cache header
  - `/resume.pdf?lang=en`: HTTP 200 and a valid `%PDF` response (~23 KB)
- The simulation initially exposed a missing `better-sqlite3` native binding; explicitly selecting Nuxt Content's `bun:sqlite` connector fixed the production-only failure.
- GitHub endpoint headers were verified over HTTP:
  - initial fresh success: `Cache-Control: public, max-age=600`
  - an aging fresh hit returned a reduced `max-age=276` instead of restarting the ten-minute lifetime
  - stale success: `Cache-Control: no-cache` and warning `110`
  - upstream failure: HTTP 502, `Cache-Control: no-store`, `Retry-After: 60`
  - immediate cooldown request: HTTP 503, `Cache-Control: no-store`, `Retry-After: 60`
- PDF success path: valid `%PDF` response, ~23 KB, under one second in this environment.
- PDF failure path with invalid Chromium:
  - first failure: HTTP 503 with `Retry-After: 30`
  - immediate repeat: rejected from cooldown in ~3 ms without relaunching Chromium
- Direct lowercase, trailing-slash, and mixed-case internal render attempts (for example `/Resume?pdf=1` and `/sv/Resume/?pdf=1`): HTTP 404.
- `/Resume` redirects once to `/`; `/SV/Resume` redirects once to `/sv` without a case-induced loop.
- Malformed English and Swedish blog slugs return ASCII-safe HTTP 400 responses; Swedish user-facing text remains localized.
- `/sv/resume`: redirects to `/sv`.
- `/resume.pdf`: remains HTTP 200 and renders through the protected internal route.

## Remaining work / decisions

### Requires product or infrastructure decisions

1. **Resume publication policy**
   - The internal HTML render route is now protected.
   - `/resume.pdf` remains publicly downloadable, matching the README.
   - Decide whether the PDF should remain public once real personal information replaces placeholders.

2. **Docker validation**
   - Docker is not installed in this environment.
   - The equivalent final Bun filesystem layout was smoke-tested successfully, including health, SSR, IPX, blog queries, protected resume paths, GitHub caching, and PDF generation.
   - Build and run the actual image elsewhere to verify Docker layering, distro Chromium, the health check, and non-root filesystem/process behavior.

3. **Blog content**
   - No `content/blog/*.md` files exist yet, so post rendering with real content cannot be exercised end-to-end.

4. **Publishing**
   - `.forgejo/workflows/main.yml` still intentionally disables the publish job with `if: false`.
   - Re-enable only when registry/deployment infrastructure is ready.

### Optional follow-ups

- Replace runtime PDF generation with build-time static PDFs to remove Chromium from request handling.
- Add a Docker-image build/smoke job when the Forgejo runner supports containers.
- Add a tested CSP and HSTS at the TLS reverse proxy.
- Use shared/distributed GitHub and PDF caches if deploying multiple replicas.
- Add explicit 405 fallback handlers if strict method semantics are preferred over Nitro's method-route 404 behavior.
- Add integration tests once real blog content exists.
- Update `@nuxt/fonts`/`fontless` when an upstream release permits fixed `esbuild@0.28.1+`.

## Suggested resume commands

```bash
git status --short
bun install --frozen-lockfile
bun run check
bun audit
```

When Docker is available:

```bash
docker compose config
docker build -t portfolio:review .
docker run --rm -p 3000:3000 portfolio:review
```

## Suggested Conventional Commit split (not performed)

```text
fix(server): harden content, GitHub, and PDF endpoints
feat(ui): improve localized rendering and accessibility
perf(content): move blog queries to server APIs
perf(assets): optimize profile and social images
test: add utility unit coverage
build: improve dependency and container reproducibility
ci: enforce tests and SonarQube quality gate
```
