import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';

export const validateRequest = (
    request: Request,
    response: Response,
    next: NextFunction
) => {
    const errors = validationResult(request);
    if (!errors.isEmpty()) {
        const formatted = errors.array().map((err) => ({
            message: err.msg,
            field: err.type === 'field' ? err.path : undefined
        }));

        return response.status(400).send({
            status: 0,
            data: formatted,
            message: formatted[0]?.message || 'Validation failed'
        });
    }

    return next();
};
