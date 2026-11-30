import { Request, Response, NextFunction } from 'express';

const sanitizeObject = (obj: any): any => {
    if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
    }
    if (obj !== null && typeof obj === 'object') {
        const cleaned: Record<string, any> = {};
        for (const [key, value] of Object.entries(obj)) {
            if (key.startsWith('$') || key.includes('.')) {
                continue;
            }
            cleaned[key] = sanitizeObject(value);
        }
        return cleaned;
    }
    return obj;
};

export const sanitizeInput = (
    request: Request,
    _response: Response,
    next: NextFunction
) => {
    if (request.body && typeof request.body === 'object') {
        request.body = sanitizeObject(request.body);
    }
    if (request.params && typeof request.params === 'object') {
        for (const key of Object.keys(request.params)) {
            if (key.startsWith('$') || key.includes('.')) {
                delete request.params[key];
            }
        }
    }
    if (request.query && typeof request.query === 'object') {
        for (const key of Object.keys(request.query)) {
            if (key.startsWith('$') || key.includes('.')) {
                delete request.query[key];
            } else {
                request.query[key] = sanitizeObject(request.query[key]);
            }
        }
    }
    next();
};
