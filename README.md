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

- [Bun](https://bun.sh) v1.3.14 for local development, or [Docker](https://www.docker.com/) for the Dev Container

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

The repository is hosted at [GitLab](https://gitlab.com/Duskernel/portfolio). GitLab CI runs on branch pushes, merge requests, and tags. When a branch has an open merge request, push events use the merge request pipeline to avoid duplicate runs.

- **validate** — runs ESLint, Nuxt/Vue type checking, and Bun unit tests.
- **build** — runs the production Nuxt build after validation succeeds and keeps `.output/` as a downloadable artifact for one week.
- **security scans** — retain GitLab's SAST and secret detection templates, including merge request scanning.

Application jobs use Bun `1.3.14`, install with `--frozen-lockfile --ignore-scripts`, and explicitly run `nuxt prepare`. Optional native install scripts are unnecessary with the Bun SQLite connector. Bun's download cache is keyed by the lockfile.

Enable a Linux Docker-compatible GitLab runner (GitLab-hosted runners work) in **Settings → CI/CD → Runners**. Application validation and builds do not require CI secrets or Chromium. Chromium is required at runtime for resume PDF generation.

Run the same checks locally:

```bash
bun run check
```

The pipeline validates and builds the application; publishing container images and deployment are not configured. The GitHub project feed has been removed while a new way to display projects is chosen.

## Resume page

The resume is available at `/resume`. It renders as a normal HTML page using the site layout.

Clicking **Download PDF** on that page triggers a server-side request to `GET /resume.pdf`. The Nitro server route launches a headless Chromium, renders `/resume?pdf=1` (a stripped layout with no header or footer), and streams back the generated PDF.
