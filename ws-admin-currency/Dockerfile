# Build stage (build from backend/ context: docker build -f ws-admin-currency/Dockerfile .)
FROM node:22-alpine AS builder
WORKDIR /app

COPY common/package*.json ./common/
COPY common/tsconfig.json ./common/
COPY common/src ./common/src
RUN cd common && npm install --no-audit --no-fund && npm run build

COPY ws-admin-currency/package*.json ./ws-admin-currency/
COPY ws-admin-currency/tsconfig.json ./ws-admin-currency/
RUN cd ws-admin-currency && npm install --no-audit --no-fund

COPY ws-admin-currency ./ws-admin-currency
RUN cd ws-admin-currency && npm run build

# Production stage
FROM node:22-alpine AS runner
WORKDIR /app/ws-admin-currency
ENV NODE_ENV=production

COPY --from=builder /app/common/package*.json /app/common/
COPY --from=builder /app/common/dist /app/common/dist
COPY --from=builder /app/common/node_modules /app/common/node_modules

COPY --from=builder /app/ws-admin-currency/package*.json ./
COPY --from=builder /app/ws-admin-currency/dist ./dist
COPY --from=builder /app/ws-admin-currency/node_modules ./node_modules

RUN mkdir -p public/images && chown -R node:node /app
USER node

EXPOSE 3000
CMD ["node", "dist/index.js"]
