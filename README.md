# Pontus Göth — Portfolio

Personal portfolio site built with Nuxt 4, featuring a blog and a resume page with server-side PDF generation.

## Tech stack

- **[Nuxt 4](https://nuxt.com)** — full-stack Vue meta-framework
- **[Tailwind CSS](https://tailwindcss.com)** — utility-first styling
- **[@nuxt/content](https://content.nuxt.com)** — Markdown-based blog
- **[@nuxtjs/i18n](https://i18n.nuxtjs.org)** — localisation (en, sv)
- **[Playwright](https://playwright.dev)** — server-side PDF generation for the resume page
- **[Node.js](https://nodejs.org)** 26 LTS + npm — runtime and package manager

## Prerequisites

- [Node.js](https://nodejs.org) 24 or newer (26 LTS recommended) with npm for local development, or [Docker](https://www.docker.com/) / [Podman](https://podman.io/) for the Dev Container

## Dev container

The repository includes a Dev Container with Node.js, Git, native build tools, and the Chromium browser and system libraries required by Playwright. You only need [Docker](https://www.docker.com/) with Docker Compose on the host; Node.js and Chromium do not need to be installed locally.

In Zed:

1. Open the repository and select **Open in Container** when prompted.
2. If the prompt was dismissed, run **Project: Open Remote** from the command palette and choose **Connect Dev Container**.
3. Wait for the first-time setup to run `npm ci`.
4. Optionally copy `.env.example` to `.env`, then start the site with `npm run dev`.

Port `3000` is forwarded automatically. Use Docker as the container engine in your editor.

Dependencies and generated files (`node_modules`, `.nuxt`, `.output`, and `.data`) use dedicated Docker volumes owned by the container's `ubuntu` user. This prevents rootless Docker from treating host-generated dependencies as root-owned files and causing permission errors during installs. After changing the Dev Container configuration, rebuild/recreate the container in your editor to apply the mounts. The workspace path is `/workspaces/portfolio`.

Other editors and tools that implement the Dev Container specification can open `.devcontainer/devcontainer.json` directly.

### Podman

Podman has its own configuration in `.devcontainer/podman/devcontainer.json`. It builds the same `.devcontainer/Dockerfile` but adds `--userns=keep-id:uid=1000,gid=1000` (maps your user to the container's `ubuntu` user so the bind-mounted workspace stays writable) and `--security-opt=label=disable` (avoids SELinux denials on the workspace). These flags are Podman-specific and rejected by Docker, so keep Docker users on the default configuration. When changing one file, mirror the change in the other.

1. Start the engine: `podman machine start` (Windows/macOS).
2. In VS Code, set `dev.containers.dockerPath` to `podman` (add the Podman install directory to `PATH` if the command is not found), then run **Dev Containers: Reopen in Container** and choose the **Portfolio (Node.js + Nuxt, Podman)** configuration.
3. Without an editor: `npx @devcontainers/cli up --docker-path podman --workspace-folder . --config .devcontainer/podman/devcontainer.json`.

The Podman configuration uses its own volume names (`portfolio-podman-*`), so it does not share dependencies with a Docker-based container.

## Setup

### 1. Install dependencies

```bash
npm ci
```

### 2. Download the Playwright browser

The resume page generates a downloadable PDF server-side using a headless Chromium browser managed by Playwright. Download it once with:

```bash
npm run setup:browsers
```

This saves Chromium to `~/.cache/ms-playwright/` and only needs to be done once per machine (or after a major Playwright version bump).

### 3. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

| Variable | Required | Description |
|---|---|---|
| `CHROMIUM_PATH` | No | Path to a system Chromium binary. **Leave unset locally** — Playwright uses its own downloaded browser. Only set this in Docker/CI. |

## Development

Start the development server on `http://localhost:3000`:

```bash
npm run dev
```

## Production

Build for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

The project builds a standalone Node.js server with Nitro's `node-server` preset; start it with `node .output/server/index.mjs`. Nuxt Content uses Node's built-in `node:sqlite` (`sqliteConnector: 'native'`), so no native SQLite module has to be compiled.

## Docker

Build and run with Docker Compose:

```bash
docker compose up --build -d
```

Open `http://localhost:3000`. Compose publishes the application port on localhost. Set `PORTFOLIO_PORT` to change the host port, for example `PORTFOLIO_PORT=4000 docker compose up --build -d`.

View logs or stop the application:

```bash
docker compose logs -f portfolio
docker compose down
```

Alternatively, build and run directly with Docker:

```bash
docker build -t portfolio .
docker run -p 3000:3000 portfolio
```

The Docker image builds on the official `node:26-trixie-slim` image. The production stage contains only Node.js, system Chromium and the standalone `.output` directory: Nitro traces the runtime modules it needs, so dev dependencies, the full `node_modules` tree, npm and corepack are not shipped. The container runs as an unprivileged `appuser`.

Installs use `npm ci --ignore-scripts`: no dependency needs a lifecycle script, because Nuxt Content uses `node:sqlite`.

The Docker image installs system Chromium via `apt-get` and sets `CHROMIUM_PATH=/usr/bin/chromium` automatically — no extra configuration needed.

## CI/CD

CI runs on Forgejo Actions (`.forgejo/workflows/ci.yml`) for branch pushes, tags, and pull requests. Pull requests from branches in this repository are already covered by their push run, so only pull requests from forks start a separate run.

- **validate** — runs `npm audit` on production dependencies, ESLint, Nuxt/Vue type checking, and Vitest unit tests.
- **build** — runs the production Nuxt build after validation succeeds.

Jobs use Node.js 26, install with `npm ci --ignore-scripts`, and explicitly run `nuxt prepare`. The npm cache is keyed by `package-lock.json`.

The workflow needs a Forgejo runner with the `ubuntu-latest` label and Node.js in the job image (required by `actions/checkout`). Application validation and builds do not require CI secrets or Chromium. Chromium is required at runtime for resume PDF generation.

Run the same checks locally:

```bash
npm run check
```

The pipeline validates and builds the application; publishing container images and deployment are not configured. The GitHub project feed has been removed while a new way to display projects is chosen.

## Resume page

The resume is available at `/resume`. It renders as a normal HTML page using the site layout.

Clicking **Download PDF** on that page triggers a server-side request to `GET /resume.pdf`. The Nitro server route launches a headless Chromium, renders `/resume?pdf=1` (a stripped layout with no header or footer), and streams back the generated PDF.
