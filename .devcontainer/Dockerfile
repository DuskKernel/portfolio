# syntax=docker/dockerfile:1

# Match the Playwright version in package-lock.json so its bundled browser is compatible.
# The image already ships Node.js and npm.
FROM mcr.microsoft.com/playwright:v1.66.0-noble

RUN apt-get update \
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
