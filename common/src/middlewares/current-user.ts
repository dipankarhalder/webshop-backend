import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface UserPayload {
    admin_user_id: string;
    admin_user_email: string;
}

declare global {
    namespace Express {
        interface Request {
            currentUser?: UserPayload;
        }
    }
}

export const getAccessTokenSecret = (): string =>
    process.env.JWT_KEY || 'gsg-webshop-access-secret';

export const getRefreshTokenSecret = (): string =>
    process.env.JWT_REFRESH_KEY || 'gsg-webshop-refresh-secret';

const extractToken = (authHeader?: string): string | null => {
    if (!authHeader) return null;

    // Standard Bearer token
    if (authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim() || null;
    }

    // Legacy semicolon-separated cookie-style Authorization header
    if (authHeader.includes('=')) {
        const parts = authHeader.split(';');
        for (const part of parts) {
            const [name, ...rest] = part.split('=');
            if (name?.trim() && rest.length > 0) {
                const value = rest.join('=').trim();
                if (value) {
                    return decodeURIComponent(value);
                }
            }
        }
    }

    // Raw JWT token
    return authHeader.trim() || null;
};

export const currentUser = (
    request: Request,
    _response: Response,
    next: NextFunction
) => {
    try {
        const token = extractToken(request.headers.authorization);
        if (!token) {
            return next();
        }

        const payload = jwt.verify(token, getAccessTokenSecret()) as UserPayload;
        request.currentUser = payload;
    } catch (_error) {
        // Invalid or expired access token -> leave request.currentUser undefined
    }

    return next();
};

export const requireAuth = (
    request: Request,
    response: Response,
    next: NextFunction
) => {
    if (!request.currentUser) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }
    return next();
};
