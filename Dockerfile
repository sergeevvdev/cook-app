FROM node:22-bookworm-slim AS build
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
    && rm -rf /var/lib/apt/lists/*
COPY next-app/package.json next-app/package-lock.json ./next-app/
RUN npm ci --prefix next-app

COPY shared ./shared
COPY next-app ./next-app
WORKDIR /app/next-app
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_STANDALONE=1
RUN npm run build

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000 \
    DB_PATH=/data/app.db \
    UPLOADS_PATH=/data/uploads \
    NEXT_TELEMETRY_DISABLED=1

COPY --from=build /app/next-app/.next/standalone ./
COPY --from=build /app/next-app/.next/static ./next-app/.next/static
COPY --from=build /app/next-app/public ./next-app/public
WORKDIR /app/next-app

EXPOSE 3000
CMD ["node", "server.js"]
