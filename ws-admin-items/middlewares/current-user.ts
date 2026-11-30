import {Request, Response, NextFunction} from 'express';
import jwt from 'jsonwebtoken';

interface UserPayload {
    admin_user_id: String,
    admin_user_email: String
}

declare global {
    namespace Express {
        interface Request {
            currentUser?: UserPayload
        }
    }
}

export const currentUser = (request: Request, response: Response, next: NextFunction) => {
    
    const token: any = request.headers.authorization;
    let payload: any;

    // request.currentUser = token;
    // return next();

    if (!token) {
        return next();
    } else {
        token.split(`;`).forEach(function(cookie: any) {
            let [ name, ...rest] = cookie.split(`=`);
            name = name?.trim();
            if (!name) {
                return next();
            } 

            const value = rest.join(`=`).trim();
            if (!value) {
                return next();
            }
            //return response.status(200).send(decodeURIComponent(value));
            payload = jwt.verify(decodeURIComponent(value), "gsg-webshop-xsolla") as UserPayload;
        });
    }

    try {
        if(!payload) {
            return next();
        } else {
            request.currentUser = payload;
        }

        next();

    } catch(error) {
        next();
    }
}