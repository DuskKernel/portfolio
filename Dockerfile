# The official oven/bun images ship Bun's default x64 build, which requires AVX2
# and crashes with "Illegal instruction" on older or virtualised CPUs. Install
# Bun's "baseline" build instead (needs only SSE4.2) from the GitHub release,
# verified against the release checksums.
ARG BUN_VERSION=1.4.5
ARG DEBIAN_IMAGE=debian:bookworm-slim

FROM ${DEBIAN_IMAGE} AS bun
ARG BUN_VERSION
# Set by BuildKit/Buildah; defaults to amd64 for the legacy builder.
ARG TARGETARCH=amd64
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl unzip \
    && rm -rf /var/lib/apt/lists/*
RUN set -eux; \
    case "${TARGETARCH}" in \
      amd64) asset="bun-linux-x64-baseline" ;; \
      arm64) asset="bun-linux-aarch64" ;; \
      *) echo "unsupported architecture: ${TARGETARCH}" >&2; exit 1 ;; \
    esac; \
    base="https://github.com/oven-sh/bun/releases/download/bun-v${BUN_VERSION}"; \
    cd /tmp; \
    curl -fsSLO "${base}/${asset}.zip"; \
    curl -fsSL "${base}/SHASUMS256.txt" -o SHASUMS256.txt; \
    grep " ${asset}.zip\$" SHASUMS256.txt | sha256sum -c -; \
    unzip -q "${asset}.zip"; \
    install -m 0755 "${asset}/bun" /usr/local/bin/bun; \
    ln -s /usr/local/bin/bun /usr/local/bin/bunx; \
    rm -rf /tmp/*; \
    bun --version

FROM ${DEBIAN_IMAGE} AS base
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY --from=bun /usr/local/bin/bunx /usr/local/bin/bunx
WORKDIR /app

# install dependencies in dedicated layers for better caching
FROM base AS install
RUN mkdir -p /temp/dev /temp/prod
COPY package.json bun.lock* /temp/dev/
COPY package.json bun.lock* /temp/prod/
# Skip package install scripts to avoid compiling optional native modules such as
# better-sqlite3, which this Bun-targeted build replaces with bun:sqlite.
RUN cd /temp/dev && bun install --frozen-lockfile --ignore-scripts
RUN cd /temp/prod && bun install --frozen-lockfile --production --ignore-scripts

# build the Nuxt app with Bun
FROM base AS build
COPY --from=install /temp/dev/node_modules /app/node_modules
COPY . .
RUN bun --bun run build

# copy production dependencies and source code into final image
FROM base AS production
RUN apt-get update && apt-get install -y chromium --no-install-recommends \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd -r appuser && useradd -r -g appuser -m -d /home/appuser appuser

# copy the standalone server output
COPY --from=build --chown=appuser:appuser /app/.output /app

# Bun resolves packages against the server's local node_modules tree.
# Replace Nitro's traced runtime modules with a complete production install.
RUN rm -rf /app/server/node_modules
COPY --from=install --chown=appuser:appuser /temp/prod/node_modules /app/server/node_modules

USER appuser

ENV NODE_ENV=production \
    NITRO_HOST=0.0.0.0 \
    NITRO_PORT=3000 \
    CHROMIUM_PATH=/usr/bin/chromium

# run the app
EXPOSE 3000/tcp
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["bun", "-e", "const port = process.env.NITRO_PORT || '3000'; fetch('http://127.0.0.1:' + port + '/health').then((response) => { if (!response.ok) process.exit(1) }).catch(() => process.exit(1))"]
ENTRYPOINT ["bun", "--bun", "run", "/app/server/index.mjs"]
