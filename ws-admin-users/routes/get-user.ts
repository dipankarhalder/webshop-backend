import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { ShopUser } from '../models/user';

const router = express.Router();

router.post('/api/v1/users/get', [
    body('email').optional().isEmail().withMessage('Please provide a valid email.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { id, email } = request.body;

    if (!id && !email) {
        return response.status(400).send({
            status: 0,
            data: [],
            message: 'Please provide user id or email.'
        });
    }

    const user = id
        ? await ShopUser.findById(id).lean()
        : await ShopUser.findOne({ email: String(email).toLowerCase() }).lean();

    return response.status(user ? 200 : 404).send({
        status: user ? 1 : 0,
        data: user || null,
        message: user ? '' : 'User not found.'
    });
});

export { router as getUserRouter };
