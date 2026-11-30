import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';

export const validateRequest = (request: Request, response: Response, next: NextFunction) => {
    const errors = validationResult(request);
    if(!errors.isEmpty()) {
        //throw new Error(parseJSON(errors.array()));
        //return response.status(400).send('')
        console.log(errors);
    }

    next();
}