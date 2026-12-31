FROM node:22-bookworm-slim AS build
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
# Use npm 11 dependency resolution for the lockfile.
RUN npm install --global npm@11.19.1 --no-audit --no-fund \
    && npm ci --ignore-scripts \
    && npm rebuild better-sqlite3 esbuild

COPY . .
ENV NUXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=8899 \
    DB_PATH=/data/app.db \
    UPLOADS_PATH=/data/uploads \
    NUXT_TELEMETRY_DISABLED=1

COPY --from=build /app/.output ./.output

EXPOSE 8899
CMD ["node", ".output/server/index.mjs"]
