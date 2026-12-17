# Node.js LTS on Debian (trixie). The official images are rebuilt regularly with
# Debian security updates, and Node itself is tracked by image scanners.
ARG NODE_IMAGE=node:26-trixie-slim

FROM ${NODE_IMAGE} AS base
WORKDIR /app

# install all dependencies (dev included) for the build
FROM base AS install
COPY package.json package-lock.json ./
# Lifecycle scripts are skipped: no dependency needs a native build (Nuxt Content
# uses Node's built-in node:sqlite) and `nuxt prepare` runs in the build stage.
RUN npm ci --ignore-scripts --no-audit --no-fund

# build the Nuxt app
FROM base AS build
COPY --from=install /app/node_modules /app/node_modules
COPY . .
RUN npm run build

# The production image holds only the standalone Nitro output: Nitro traces the
# runtime modules it needs into .output/server/node_modules, so no npm, no full
# node_modules and no dev dependencies ship in it.
FROM ${NODE_IMAGE} AS production
RUN apt-get update \
    && apt-get upgrade -y \
    && apt-get install -y --no-install-recommends chromium \
    && rm -rf /var/lib/apt/lists/* \
    # npm/corepack are not needed at runtime; removing them drops their bundled
    # dependencies (and any advisories against them) from the image.
    && rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack \
    && groupadd -r appuser && useradd -r -g appuser -m -d /home/appuser appuser

WORKDIR /app
COPY --from=build --chown=appuser:appuser /app/.output /app

USER appuser

ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000 \
    CHROMIUM_PATH=/usr/bin/chromium

EXPOSE 3000/tcp
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + (process.env.NITRO_PORT || '3000') + '/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]
ENTRYPOINT ["node", "/app/server/index.mjs"]
