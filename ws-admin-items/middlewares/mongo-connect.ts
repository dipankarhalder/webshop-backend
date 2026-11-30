import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/webshop';

export const connectToDatabase = async (): Promise<void> => {
    if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
        return;
    }
    await mongoose.connect(MONGODB_URI);
};

export const connectMongo = async (request: Request, response: Response, next: NextFunction) => {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        return next(error);
    }
};
