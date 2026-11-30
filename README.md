# Webshop Backend Microservices

Backend microservices for the **Webshop** platform, built with **Node.js**, **TypeScript**, **Express**, and **MongoDB (Mongoose)**.

## Tech Stack

- **Runtime & Language:** Node.js, TypeScript (`tsc` for production, `ts-node-dev` for local dev)
- **Web Framework:** Express with `helmet`, `compression`, `cors`, `express-rate-limit`, and `express-validator`
- **Database & ODM:** MongoDB with Mongoose (connection pooling, compound & text indexes, NoSQL input sanitization)
- **Authentication:** Argon2 (`argon2`) password hashing + JWT Access & Refresh tokens (`jsonwebtoken`)
- **Media Uploads:** Local `multer` disk storage with magic-byte verification, `sharp` image optimization, and persistent volumes (`.jpg`, `.jpeg`, `.png`, `.doc`, `.docx`, `.pdf`)
- **Logging:** Structured JSON logging via `pino` & `pino-http`
- **Testing:** Jest & Supertest
- **Containerization & Orchestration:** Multi-stage Docker (`node:22-alpine`), Docker Compose, and Kubernetes (`k8s/`)

## Architecture

- `common/` (`@webshop/common`) — Shared middlewares, Pino logger, global error handler, MongoDB connection helper, Multer/Sharp upload pipeline, pagination helper, and shared `AdminUser` model.
- `ws-admin-auth` — Admin authentication (bootstrap/protected signup, sign-in, token refresh, session check, sign-out).
- `ws-admin-settings` — Admin account settings and password updates.
- `ws-admin-games` — Game catalog, banner/slider media uploads, and local sync.
- `ws-admin-attributes` — Game attributes and attribute values.
- `ws-admin-items` — Virtual items catalog and media uploads.
- `ws-admin-bundles` — Product bundles catalog and media uploads.
- `ws-admin-currency` — Virtual currencies catalog and media uploads.
- `ws-admin-transactions` — Order and transaction management.
- `ws-admin-users` — Storefront user, tagging, and wishlist management.

## Environment Variables

Each service includes a `.env.example` file. Copy it to `.env` before running locally:

```bash
cp ws-admin-auth/.env.example ws-admin-auth/.env
```

Key variables:
- `PORT` — Service port (default `3000`)
- `MONGODB_URI` — MongoDB connection string (default `mongodb://127.0.0.1:27017/webshop`)
- `JWT_KEY` / `JWT_REFRESH_KEY` — Secrets for access and refresh tokens
- `ADMIN_SETUP_SECRET` — Optional setup secret for creating additional admins in `ws-admin-auth`
- `CORS_ORIGINS` — Comma-separated list of allowed frontend origins
- `UPLOAD_BASE_URL` / `MAX_UPLOAD_SIZE_MB` — Media upload URL prefix and size limit

## Running Locally

1. Build the shared package:
   ```bash
   cd common && npm install && npm run build
   ```
2. Build and start any microservice:
   ```bash
   cd ws-admin-auth && npm install && npm run build && npm start
   ```

## Running Tests

```bash
cd common && npm test
cd ws-admin-auth && npm test
```

## Docker Compose & Kubernetes

Run the full backend stack (MongoDB + all 9 microservices) locally with Docker Compose:

```bash
docker compose up --build
```

Production-ready Kubernetes manifests (Namespace, ConfigMap, Secret, MongoDB + PVC, Media PVC, Deployments with `/health` & `/ready` probes, Services, and NGINX Ingress) are located in `k8s/`:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/
```
