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

CMD ["node", ".output/server/index.mjs"]
