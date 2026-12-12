# syntax=docker/dockerfile:1
# Expresso Pizza Lille — image multi-stage (VPS Hostinger)
#   cible "app"   : serveur Express (API + site statique Vite) sur le port 5000, dépendances de production seules
#   cible "tools" : espace de travail complet (drizzle-kit, tsc) pour les opérations ponctuelles (schéma)
ARG NODE_IMAGE=node:22-bookworm-slim

# ---------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,id=epl-npm,target=/root/.npm npm ci --no-audit --no-fund

# ---------------------------------------------------------------------------
FROM deps AS tools
COPY . .

# ---------------------------------------------------------------------------
FROM tools AS build
RUN npm run check && npm run build

# ---------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,id=epl-npm,target=/root/.npm npm ci --omit=dev --no-audit --no-fund

# ---------------------------------------------------------------------------
FROM ${NODE_IMAGE} AS app
ENV NODE_ENV=production PORT=5000
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY package.json ./
COPY --from=build /app/dist ./dist
COPY scripts/admin-set-password.mjs ./scripts/
USER node
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "--enable-source-maps", "dist/index.js"]
