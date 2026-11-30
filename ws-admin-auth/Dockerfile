# Build stage (build from backend/ context: docker build -f ws-admin-auth/Dockerfile .)
FROM node:22-alpine AS builder
WORKDIR /app

COPY common/package*.json ./common/
COPY common/tsconfig.json ./common/
COPY common/src ./common/src
RUN cd common && npm install --no-audit --no-fund && npm run build

COPY ws-admin-auth/package*.json ./ws-admin-auth/
COPY ws-admin-auth/tsconfig.json ./ws-admin-auth/
RUN cd ws-admin-auth && npm install --no-audit --no-fund

COPY ws-admin-auth ./ws-admin-auth
RUN cd ws-admin-auth && npm run build

# Production stage
FROM node:22-alpine AS runner
WORKDIR /app/ws-admin-auth
ENV NODE_ENV=production

COPY --from=builder /app/common/package*.json /app/common/
COPY --from=builder /app/common/dist /app/common/dist
COPY --from=builder /app/common/node_modules /app/common/node_modules

COPY --from=builder /app/ws-admin-auth/package*.json ./
COPY --from=builder /app/ws-admin-auth/dist ./dist
COPY --from=builder /app/ws-admin-auth/node_modules ./node_modules

RUN mkdir -p public/images && chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "dist/index.js"]
