import express, {Request, Response} from 'express';

import {currentUser} from '../middlewares/current-user';
const router = express.Router();



router.get('/api/v1/auth/check', currentUser, (request: Request, response: Response) => {
//router.get('/api/v1/auth/check', (request: Request, response: Response) => {

    // const list = {};
    // const cookieHeader = request.headers.authorization;
    // if (!cookieHeader) {
    //     return response.status(200).send("No cookie found");
    // } else {
    //     cookieHeader.split(`;`).forEach(function(cookie) {
    //         let [ name, ...rest] = cookie.split(`=`);
    //         name = name?.trim();
    //         if (!name) {
    //             return response.status(200).send("No cookie name found");
    //         } 

    //         const value = rest.join(`=`).trim();
    //         if (!value) {
    //             return response.status(200).send("No cookie value found");
    //         }

    //         return response.status(200).send(decodeURIComponent(value));
    //     });
    // }

    //return response.status(200).send(request.currentUser);

    let data;
    let status;
    data = {
        'status': request.currentUser == null ? 0 : 1,
        'data': request.currentUser || [],
        'message': request.currentUser == null ? 'Unauthorized Access' : 'Authorized Access'
    };

    request.currentUser == null ? status = 401 : status = 200;
    return response.status(status).send(data);
});

export {router as currentUserRouter}


