# Build stage (build from backend/ context: docker build -f ws-admin-users/Dockerfile .)
FROM node:22-alpine AS builder
WORKDIR /app

COPY common/package*.json ./common/
COPY common/tsconfig.json ./common/
COPY common/src ./common/src
RUN cd common && npm install --no-audit --no-fund && npm run build

COPY ws-admin-users/package*.json ./ws-admin-users/
COPY ws-admin-users/tsconfig.json ./ws-admin-users/
RUN cd ws-admin-users && npm install --no-audit --no-fund

COPY ws-admin-users ./ws-admin-users
RUN cd ws-admin-users && npm run build

# Production stage
FROM node:22-alpine AS runner
WORKDIR /app/ws-admin-users
ENV NODE_ENV=production

COPY --from=builder /app/common/package*.json /app/common/
COPY --from=builder /app/common/dist /app/common/dist
COPY --from=builder /app/common/node_modules /app/common/node_modules

COPY --from=builder /app/ws-admin-users/package*.json ./
COPY --from=builder /app/ws-admin-users/dist ./dist
COPY --from=builder /app/ws-admin-users/node_modules ./node_modules

RUN mkdir -p public/images && chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "dist/index.js"]
