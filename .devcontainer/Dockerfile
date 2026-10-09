# syntax=docker/dockerfile:1

FROM docker.io/oven/bun:1.3.14 AS bun

# Match the Playwright version in bun.lock so its bundled browser is compatible.
FROM mcr.microsoft.com/playwright:v1.61.1-noble

COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun

RUN ln -s /usr/local/bin/bun /usr/local/bin/bunx \
    && apt-get update \
    && apt-get install -y --no-install-recommends \
        build-essential \
        ca-certificates \
        git \
        openssh-client \
        python3 \
    && rm -rf /var/lib/apt/lists/*

# Docker initializes new generated-file volumes from these directories,
# including their ownership, before mounting the host workspace over them.
RUN mkdir -p /workspaces/portfolio/node_modules \
        /workspaces/portfolio/.nuxt \
        /workspaces/portfolio/.output \
        /workspaces/portfolio/.data \
    && chown -R ubuntu:ubuntu /workspaces/portfolio

USER ubuntu

# Rootless Docker maps the host-owned Git checkout to root in the container.
# Trust only this workspace so Git and the hook installer work as ubuntu.
RUN git config --global --add safe.directory /workspaces/portfolio
