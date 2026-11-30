import { Request, Response, NextFunction } from 'express';

export const validateFile = (request: Request, response: Response, next: NextFunction) => {
    
    console.log(request.file);
    next();
}