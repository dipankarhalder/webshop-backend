import { Request, Response, NextFunction } from 'express';

const sanitizeValue = (value: unknown): unknown => {
    if (Array.isArray(value)) {
        return value.map(sanitizeValue);
    }
    if (value !== null && typeof value === 'object') {
        const cleaned: Record<string, unknown> = {};
        for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
            if (key.startsWith('$') || key.includes('.')) {
                continue;
            }
            cleaned[key] = sanitizeValue(val);
        }
        return cleaned;
    }
    return value;
};

export const sanitizeInput = (
    request: Request,
    _response: Response,
    next: NextFunction
) => {
    if (request.body && typeof request.body === 'object') {
        request.body = sanitizeValue(request.body);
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
                request.query[key] = sanitizeValue(request.query[key]) as string | string[];
            }
        }
    }
    next();
};
