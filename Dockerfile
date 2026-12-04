# The management app on Cloud Run: the Nuxt build, served by Node on $PORT.
# Node and pnpm at the pinned versions (.nvmrc, packageManager); build with --platform linux/amd64.

FROM node:24.22.1-trixie-slim AS build

ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable

WORKDIR /app

# postinstall runs `nuxt prepare`, which reads the config.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml nuxt.config.ts tsconfig.json ./
COPY patches ./patches
RUN pnpm install --frozen-lockfile

COPY src ./src
COPY server ./server
COPY shared ./shared
RUN pnpm build


FROM node:24.22.1-trixie-slim

ENV NODE_ENV=production \
    PORT=8080

WORKDIR /app

# The build is self-contained: no node_modules, no pnpm at run time.
COPY --from=build --chown=node:node /app/.output ./.output

USER node

# Settings from a .env file (KEY=value), e.g. a Secret Manager secret mounted as a file: the one
# DOTENV_PATH names, which must exist, else /opt/neo/cross-faq/secrets/env if it is there
# (server/utils/settings.ts). Variables set on the service win over either.
CMD ["sh", "-c", "if [ -n \"$DOTENV_PATH\" ]; then exec node --env-file=\"$DOTENV_PATH\" .output/server/index.mjs; else exec node --env-file-if-exists=/opt/neo/cross-faq/secrets/env .output/server/index.mjs; fi"]
