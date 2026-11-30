import { Request, Response, NextFunction } from 'express';
import { logger } from './logger';

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly errors?: Array<{ message: string; field?: string }>;

    constructor(
        message: string,
        statusCode = 500,
        errors?: Array<{ message: string; field?: string }>
    ) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export class BadRequestError extends AppError {
    constructor(message: string, errors?: Array<{ message: string; field?: string }>) {
        super(message, 400, errors);
        Object.setPrototypeOf(this, BadRequestError.prototype);
    }
}

export class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized Access') {
        super(message, 401);
        Object.setPrototypeOf(this, UnauthorizedError.prototype);
    }
}

export class NotFoundError extends AppError {
    constructor(message = 'Resource not found') {
        super(message, 404);
        Object.setPrototypeOf(this, NotFoundError.prototype);
    }
}

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).send({
            status: 0,
            data: err.errors || [],
            message: err.message
        });
    }

    // Handle Multer errors cleanly
    if (err.name === 'MulterError') {
        return res.status(400).send({
            status: 0,
            data: [],
            message: err.message
        });
    }

    logger.error({ err, path: req.path, method: req.method }, 'Unhandled error');
    return res.status(500).send({
        status: 0,
        data: [],
        message: process.env.NODE_ENV === 'production'
            ? 'Internal server error'
            : err.message || 'Internal server error'
    });
};
