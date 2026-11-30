import express, { Request, Response } from 'express';
import { currentUser } from '@webshop/common';

const router = express.Router();

router.get('/api/v1/auth/check', currentUser, (request: Request, response: Response) => {
    const isAuthed = request.currentUser != null;
    return response.status(isAuthed ? 200 : 401).send({
        status: isAuthed ? 1 : 0,
        data: request.currentUser || [],
        message: isAuthed ? 'Authorized Access' : 'Unauthorized Access'
    });
});

export { router as currentUserRouter };
