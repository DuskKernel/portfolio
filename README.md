# Pontus Göth — Portfolio

Personal portfolio site built with Nuxt 4, featuring a blog and a resume page with server-side PDF generation.

## Tech stack

- **[Nuxt 4](https://nuxt.com)** — full-stack Vue meta-framework
- **[Tailwind CSS](https://tailwindcss.com)** — utility-first styling
- **[@nuxt/content](https://content.nuxt.com)** — Markdown-based blog
- **[@nuxtjs/i18n](https://i18n.nuxtjs.org)** — localisation (en, sv)
- **[Playwright](https://playwright.dev)** — server-side PDF generation for the resume page
- **[Bun](https://bun.sh)** — package manager and runtime

## Prerequisites

- [Bun](https://bun.sh) v1.4.5 for local development, or [Docker](https://www.docker.com/) / [Podman](https://podman.io/) for the Dev Container

## Dev container

The repository includes a Dev Container with Bun, Git, native build tools, and the Chromium browser and system libraries required by Playwright. You only need [Docker](https://www.docker.com/) with Docker Compose on the host; Bun and Chromium do not need to be installed locally.

In Zed:

1. Open the repository and select **Open in Container** when prompted.
2. If the prompt was dismissed, run **Project: Open Remote** from the command palette and choose **Connect Dev Container**.
3. Wait for the first-time setup to run `bun install --frozen-lockfile`.
4. Optionally copy `.env.example` to `.env`, then start the site with `bun run dev`.

Port `3000` is forwarded automatically. Use Docker as the container engine in your editor.

Dependencies and generated files (`node_modules`, `.nuxt`, `.output`, and `.data`) use dedicated Docker volumes owned by the container's `ubuntu` user. This prevents rootless Docker from treating host-generated dependencies as root-owned files and causing Bun's `Failed to link ... EEXIST` errors. After changing the Dev Container configuration, rebuild/recreate the container in your editor to apply the mounts. The workspace path is `/workspaces/portfolio`.

Other editors and tools that implement the Dev Container specification can open `.devcontainer/devcontainer.json` directly.

### Podman

Podman has its own configuration in `.devcontainer/podman/devcontainer.json`. It builds the same `.devcontainer/Dockerfile` but adds `--userns=keep-id:uid=1000,gid=1000` (maps your user to the container's `ubuntu` user so the bind-mounted workspace stays writable) and `--security-opt=label=disable` (avoids SELinux denials on the workspace). These flags are Podman-specific and rejected by Docker, so keep Docker users on the default configuration. When changing one file, mirror the change in the other.

1. Start the engine: `podman machine start` (Windows/macOS).
2. In VS Code, set `dev.containers.dockerPath` to `podman` (add the Podman install directory to `PATH` if the command is not found), then run **Dev Containers: Reopen in Container** and choose the **Portfolio (Bun + Nuxt, Podman)** configuration.
3. Without an editor: `npx @devcontainers/cli up --docker-path podman --workspace-folder . --config .devcontainer/podman/devcontainer.json`.

The Podman configuration uses its own volume names (`portfolio-podman-*`), so it does not share dependencies with a Docker-based container.

## Setup

### 1. Install dependencies

```bash
bun install --frozen-lockfile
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

The project builds with Nitro's `bun` preset to match its Bun runtime and SQLite connector. Rebuild after changing the preset; older `.output/` files may still target Node and fail to start with Bun (for example, with a missing `ofetch` package error).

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

The Docker image uses Bun for both build and runtime. Nuxt explicitly uses Nitro's `bun` preset so the standalone output includes Bun-compatible package exports.

Docker installs also use `--ignore-scripts` to avoid compiling optional native modules such as `better-sqlite3` in CI. This project's Bun-targeted server output uses `bun:sqlite`, so those native install scripts are not required for the container build.

The Docker image installs system Chromium via `apt-get` and sets `CHROMIUM_PATH=/usr/bin/chromium` automatically — no extra configuration needed.

## CI/CD

CI runs on Forgejo Actions (`.forgejo/workflows/ci.yml`) for branch pushes, tags, and pull requests. Pull requests from branches in this repository are already covered by their push run, so only pull requests from forks start a separate run.

- **validate** — runs ESLint, Nuxt/Vue type checking, and Bun unit tests.
- **build** — runs the production Nuxt build after validation succeeds.

Jobs use Bun `1.4.5`, install with `--frozen-lockfile --ignore-scripts`, and explicitly run `nuxt prepare`. Optional native install scripts are unnecessary with the Bun SQLite connector. Bun's download cache is keyed by the lockfile.

The workflow needs a Forgejo runner with the `ubuntu-latest` label and Node.js in the job image (required by `actions/checkout`). Application validation and builds do not require CI secrets or Chromium. Chromium is required at runtime for resume PDF generation.

Run the same checks locally:

```bash
bun run check
```

The pipeline validates and builds the application; publishing container images and deployment are not configured. The GitHub project feed has been removed while a new way to display projects is chosen.

## Resume page

The resume is available at `/resume`. It renders as a normal HTML page using the site layout.

Clicking **Download PDF** on that page triggers a server-side request to `GET /resume.pdf`. The Nitro server route launches a headless Chromium, renders `/resume?pdf=1` (a stripped layout with no header or footer), and streams back the generated PDF.
