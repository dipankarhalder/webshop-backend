import pino from 'pino';
import pinoHttp from 'pino-http';

export const logger = pino({
    level: process.env.LOG_LEVEL || 'info',
    base: {
        service: process.env.SERVICE_NAME || 'webshop-service'
    },
    timestamp: pino.stdTimeFunctions.isoTime
});

export const httpLogger = pinoHttp({
    logger,
    autoLogging: {
        ignore: (req) => req.url === '/api/v1/ping' || req.url === '/health'
    }
});
