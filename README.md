# Pontus Göth — Portfolio

Personal portfolio site built with Nuxt 4, featuring a blog, GitHub projects feed, and a resume page with server-side PDF generation.

## Tech stack

- **[Nuxt 4](https://nuxt.com)** — full-stack Vue meta-framework
- **[Tailwind CSS](https://tailwindcss.com)** — utility-first styling
- **[@nuxt/content](https://content.nuxt.com)** — Markdown-based blog
- **[@nuxtjs/i18n](https://i18n.nuxtjs.org)** — localisation (en, sv)
- **[Playwright](https://playwright.dev)** — server-side PDF generation for the resume page
- **[Bun](https://bun.sh)** — package manager and runtime

## Prerequisites

- [Bun](https://bun.sh) v1.3.14 for local development, or [Docker](https://www.docker.com/)/[Podman](https://podman.io/) for the Dev Container
- A GitHub personal access token (optional — without one the GitHub API falls back to 60 req/h)

## Dev container

The repository includes a Dev Container with Bun, Git, native build tools, and the Chromium browser and system libraries required by Playwright. You only need [Docker](https://www.docker.com/) or [Podman](https://podman.io/) on the host; Bun and Chromium do not need to be installed locally.

In Zed:

1. Open the repository and select **Open in Container** when prompted.
2. If the prompt was dismissed, run **Project: Open Remote** from the command palette and choose **Connect Dev Container**.
3. Wait for the first-time setup to run `bun install --frozen-lockfile`.
4. Optionally copy `.env.example` to `.env`, then start the site with `bun run dev`.

Port `3000` is forwarded automatically. If you use Podman, enable Zed's `use_podman` setting first.

Other editors and tools that implement the Dev Container specification can open `.devcontainer/devcontainer.json` directly.

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Download the Playwright browser

The resume page generates a downloadable PDF server-side using a headless Chromium browser managed by Playwright. Download it once with:

```bash
bun run setup:browsers
```

This saves Chromium to `~/.cache/ms-playwright/` and only needs to be done once per machine (or after a major Playwright version bump).

### 3. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `NUXT_GITHUB_TOKEN` | No | GitHub fine-grained token with "Public Repositories (read-only)" permission. Without it the API is limited to 60 requests/hour. |
| `NUXT_GITHUB_USERNAME` | No | GitHub username to fetch public repos for (defaults to `redines`). |
| `CHROMIUM_PATH` | No | Path to a system Chromium binary. **Leave unset locally** — Playwright uses its own downloaded browser. Only set this in Docker/CI. |

## Development

Start the development server on `http://localhost:3000`:

```bash
bun run dev
```

## Production

Build for production:

```bash
bun run build
```

Preview the production build locally:

```bash
bun run preview
```

## Docker

Build and run with Docker:

```bash
docker build -t portfolio .
docker run -p 3000:3000 portfolio
```

The Docker image uses Bun for both build and runtime. For this Nuxt app, the final image also installs the full production dependency tree into `server/node_modules`, because Bun resolves packages against the standalone server's local module tree and Nitro's traced copy can omit Bun-specific runtime files from transitive packages such as `ofetch`.

Docker installs also use `--ignore-scripts` to avoid compiling optional native modules such as `better-sqlite3` in CI. This project's Bun-targeted server output uses `bun:sqlite`, so those native install scripts are not required for the container build.

The Docker image installs system Chromium via `apt-get` and sets `CHROMIUM_PATH=/usr/bin/chromium` automatically — no extra configuration needed.

To pass a GitHub token at runtime:

```bash
docker run -p 3000:3000 -e NUXT_GITHUB_TOKEN=your_token portfolio
```

## CI/CD

On every push to `main`, the pipeline validates the application and analyzes it in parallel:

```
build
analyze ─→ sync-issues
```

- **build** — installs the frozen dependency graph, then runs linting, type checking, unit tests, and a production build
- **analyze** — runs a SonarQube scan and waits for the quality gate
- **sync-issues** — creates, updates, and closes Forgejo issues from SonarQube findings
- **publish** — the Docker publishing job is defined but currently disabled with `if: false`; re-enable it after registry deployment is ready

The following secrets must be set in your Forgejo user account (globally available to all repositories):

| Secret | Description |
|---|---|
| `REGISTRY_URL` | Hostname of the private Docker registry |
| `REGISTRY_USERNAME` | Username for the registry |
| `REGISTRY_PASSWORD` | Password for the registry |
| `SONAR_HOST_URL` | URL of your SonarQube instance |
| `SONAR_TOKEN` | SonarQube authentication token |
| `NUXT_GITHUB_TOKEN` | GitHub token — passed at container runtime, not needed at build time |

The published image is tagged with both `latest` and the commit SHA:

```
$REGISTRY_URL/portfolio:latest
$REGISTRY_URL/portfolio:<commit-sha>
```

To deploy, pull and run the latest image:

```bash
docker pull $REGISTRY_URL/portfolio:latest
docker run -p 3000:3000 \
  -e NUXT_GITHUB_TOKEN=your_token \
  $REGISTRY_URL/portfolio:latest
```

## Resume page

The resume is available at `/resume`. It renders as a normal HTML page using the site layout.

Clicking **Download PDF** on that page triggers a server-side request to `GET /resume.pdf`. The Nitro server route launches a headless Chromium, renders `/resume?pdf=1` (a stripped layout with no header or footer), and streams back the generated PDF.
