# syntax=docker/dockerfile:1

# Node.js LTS on Debian (trixie) for installing and building.
ARG NODE_IMAGE=node:26-trixie-slim
# Playwright image used only to render the resume PDFs at build time. Keep its
# version equal to `playwright` in package.json (and .devcontainer/Dockerfile).
ARG PLAYWRIGHT_IMAGE=mcr.microsoft.com/playwright:v1.66.0-noble
# Distroless runtime: Node.js and glibc only, no shell, package manager or
# browser, running as the unprivileged `nonroot` user. Keep the Node major in
# step with NODE_IMAGE.
ARG RUNTIME_IMAGE=gcr.io/distroless/nodejs26-debian13:nonroot

FROM ${NODE_IMAGE} AS base
WORKDIR /app

# install all dependencies (dev included) for the build
FROM base AS install
COPY package.json package-lock.json ./
# Lifecycle scripts are skipped: no dependency needs a native build (Nuxt Content
# uses Node's built-in node:sqlite) and `nuxt prepare` runs in the build stage.
RUN --mount=type=cache,target=/root/.npm \
    npm ci --ignore-scripts --no-audit --no-fund

# build the Nuxt app
FROM base AS build
COPY --from=install /app/node_modules /app/node_modules
COPY . .
RUN npm run build

# Render the resume PDFs into .output/public/downloads with the browser that
# ships in the Playwright image, using the same Node.js as the build.
FROM ${PLAYWRIGHT_IMAGE} AS pdf
COPY --from=base /usr/local/bin/node /usr/local/bin/node
WORKDIR /app
COPY --from=build /app /app
RUN node scripts/render-resume-pdfs.ts

# The production image holds only the standalone Nitro output: Nitro traces the
# runtime modules it needs into .output/server/node_modules. The files stay
# owned by root, so the app cannot modify itself.
FROM ${RUNTIME_IMAGE} AS production
COPY --from=pdf /app/.output /app

# Nuxt Content writes its SQLite database to the working directory; /tmp is the
# only writable location the app needs.
WORKDIR /tmp

ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000

EXPOSE 3000/tcp
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["/nodejs/bin/node", "-e", "fetch('http://127.0.0.1:' + (process.env.NITRO_PORT || '3000') + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
# The distroless entrypoint is Node itself.
CMD ["/app/server/index.mjs"]
