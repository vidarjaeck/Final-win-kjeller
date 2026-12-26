# syntax=docker/dockerfile:1

# ---------- 1. Build the React frontend ----------
FROM node:24-alpine AS frontend
WORKDIR /build
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.ts tsconfig.json ./
COPY src ./src
COPY public ./public
RUN npm run build

# ---------- 2. Compile the Node API to JavaScript ----------
FROM node:24-alpine AS server-build
WORKDIR /build/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY server/tsconfig.json server/tsconfig.build.json ./
COPY server/src ./src
RUN npm run build:prod

# ---------- 3. Runtime image (API + built frontend + backup script) ----------
FROM node:24-alpine AS runtime
ENV NODE_ENV=production \
    PORT=8787 \
    DB_PATH=/data/wine.db
WORKDIR /app
COPY server/package.json server/package-lock.json ./server/
RUN cd server && npm ci --omit=dev --no-audit --no-fund
COPY --from=server-build /build/server/dist ./server/dist
COPY server/scripts ./server/scripts
COPY --from=frontend /build/dist ./dist
RUN mkdir -p /data /backup && chown -R node:node /app /data /backup
USER node
EXPOSE 8787
VOLUME ["/data"]
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:8787/api/health >/dev/null 2>&1 || exit 1
CMD ["node", "server/dist/index.js"]
