import http from 'http';
import compression from 'compression';
import express, { Express, Request, Response } from 'express';
import mongoose from 'mongoose';
import { connectToDatabase, disconnectFromDatabase, isDatabaseReady } from '../db';
import { logger } from '../logger';

export const compressionMiddleware = () => compression();

export const getAllowedOrigins = (): string[] => {
    const envOrigins = process.env.CORS_ORIGINS;
    if (envOrigins) {
        return envOrigins.split(',').map((o) => o.trim()).filter(Boolean);
    }
    return [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001',
        'http://localhost:4000',
        'http://localhost:4200',
        'http://localhost:8080'
    ];
};

export const createPingRouter = (serviceName: string) => {
    const router = express.Router();

    const healthHandler = (_req: Request, res: Response) => {
        const dbReady = isDatabaseReady();
        const statusCode = dbReady ? 200 : 503;
        return res.status(statusCode).send({
            status: dbReady ? 1 : 0,
            service: serviceName,
            database: dbReady ? 'connected' : 'disconnected',
            uptime: process.uptime(),
            timestamp: new Date().toISOString()
        });
    };

    router.get('/api/v1/ping', healthHandler);
    router.get('/health', healthHandler);
    router.get('/ready', healthHandler);

    return router;
};

export const startService = async (
    app: Express,
    serviceName: string,
    serviceMongoose?: typeof mongoose
): Promise<void> => {
    const port = Number(process.env.PORT || 3000);

    try {
        await connectToDatabase();
        if (serviceMongoose && serviceMongoose !== mongoose) {
            await connectToDatabase(serviceMongoose);
        }
    } catch (error) {
        logger.error({ err: error, service: serviceName }, 'Initial MongoDB connection failed');
    }

    const server: http.Server = app.listen(port, () => {
        logger.info({ port, service: serviceName }, `${serviceName} listening on port ${port}`);
    });

    const shutdown = async (signal: string) => {
        logger.info({ signal, service: serviceName }, 'Graceful shutdown initiated');
        server.close(async () => {
            try {
                await disconnectFromDatabase();
                if (serviceMongoose && serviceMongoose !== mongoose) {
                    await disconnectFromDatabase(serviceMongoose);
                }
                logger.info({ service: serviceName }, 'Shutdown complete');
                process.exit(0);
            } catch (err) {
                logger.error({ err, service: serviceName }, 'Error during shutdown');
                process.exit(1);
            }
        });

        setTimeout(() => {
            logger.error({ service: serviceName }, 'Forced shutdown after timeout');
            process.exit(1);
        }, 10000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
};
