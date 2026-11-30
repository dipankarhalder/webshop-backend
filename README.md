# Webshop Backend Microservices

Backend microservices for the **Webshop** platform, built with **Node.js**, **TypeScript**, **Express**, and **MongoDB (Mongoose)**.

## Tech Stack

- **Runtime & Language:** Node.js, TypeScript (`ts-node-dev`)
- **Web Framework:** Express
- **Database & ODM:** MongoDB with Mongoose
- **Authentication:** JWT (`jsonwebtoken`)
- **File Uploads:** Local disk storage via `multer` (`./public/images`)
- **Containerization:** Docker (`node:alpine`)

## Microservices Overview

| Service | Description | Key Endpoints |
| :--- | :--- | :--- |
| `ws-admin-auth` | Admin authentication & session check | `/api/v1/auth/signin`, `/api/v1/auth/signout`, `/api/v1/auth/check` |
| `ws-admin-settings` | Admin account settings | `/api/v1/settings/change-password` |
| `ws-admin-games` | Game catalog, images & local sync | `/api/v1/manage`, `/api/v1/get`, `/api/v1/update`, `/api/v1/sync`, `/api/v1/games/add`, `/api/v1/upload/*` |
| `ws-admin-attributes` | Game attributes & attribute values | `/api/v1/attributes/add`, `/api/v1/attributes/value/add`, `/api/v1/attributes/getall`, `/api/v1/attributes/get` |
| `ws-admin-items` | Virtual items & media uploads | `/api/v1/items/add`, `/api/v1/items/getall`, `/api/v1/items/get`, `/api/v1/upload/*` |
| `ws-admin-bundles` | Product bundles & media uploads | `/api/v1/bundles/add`, `/api/v1/bundles/getall`, `/api/v1/bundles/get`, `/api/v1/upload/*` |
| `ws-admin-currency` | Virtual currencies & media uploads | `/api/v1/currency/add`, `/api/v1/currency/getall`, `/api/v1/currency/get`, `/api/v1/upload/*` |
| `ws-admin-transactions` | Transactions service *(health-check stub)* | `/api/v1/ping` |
| `ws-admin-users` | Users & wishlist service *(health-check stub)* | `/api/v1/ping` |

> Each service also exposes a health-check endpoint at `/api/v1/ping` (or `/ping` depending on service) and connects to MongoDB on startup.

## Environment Variables

Each service supports the following environment variables:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/webshop
JWT_KEY=your_jwt_secret
```

- `MONGODB_URI` — MongoDB connection string (defaults to `mongodb://127.0.0.1:27017/webshop`).
- `JWT_KEY` — Secret key used to sign/verify JWT tokens in `ws-admin-auth` (defaults to `gsg-webshop-xsolla` if unset).

## Running Locally

Make sure MongoDB is running locally (or provide `MONGODB_URI`), then inside any service directory:

```bash
cd ws-admin-auth
npm install
npm start
```

Each service listens on port `3000` by default.

## Docker

Each microservice includes its own `Dockerfile` (`node:alpine`, exposes port `3000`, runs `npm start`).

```bash
cd ws-admin-auth
docker build -t ws-admin-auth .
docker run -p 3000:3000 -e MONGODB_URI="mongodb://host.docker.internal:27017/webshop" ws-admin-auth
```
