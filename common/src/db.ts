import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { logger } from './logger';

export const getMongoUri = (): string =>
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/webshop';

export const connectToDatabase = async (): Promise<void> => {
    if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
        return;
    }
    const uri = getMongoUri();
    await mongoose.connect(uri, {
        maxPoolSize: Number(process.env.MONGO_MAX_POOL_SIZE || 20),
        minPoolSize: Number(process.env.MONGO_MIN_POOL_SIZE || 5),
        serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS || 5000)
    });
    logger.info('Connected to MongoDB');
};

export const disconnectFromDatabase = async (): Promise<void> => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
    }
};

export const isDatabaseReady = (): boolean => mongoose.connection.readyState === 1;

export const connectMongo = async (
    _request: Request,
    _response: Response,
    next: NextFunction
) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        next(error);
    }
};
