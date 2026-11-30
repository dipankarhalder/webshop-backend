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

router.post('/api/v1/users/add', [
    body('email').isEmail().withMessage('Please provide a valid email.'),
    body('username').trim().notEmpty().withMessage('Please provide a username.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { email, username, is_tagged, wishlist } = request.body;
    const normalizedEmail = String(email).toLowerCase();

    const existing = await ShopUser.findOne({ email: normalizedEmail });
    if (existing) {
        return response.status(409).send({
            status: 0,
            data: [],
            message: 'User already exists.'
        });
    }

    const user = await ShopUser.create({
        email: normalizedEmail,
        username,
        is_tagged: is_tagged !== undefined ? Boolean(is_tagged) : true,
        wishlist: Array.isArray(wishlist) ? wishlist : []
    });

    return response.status(201).send({
        status: 1,
        data: user,
        message: 'User created successfully.'
    });
});

router.patch('/api/v1/users/update', [
    body('email').isEmail().withMessage('Please provide a valid email.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { email, username, status, is_tagged, wishlist } = request.body;
    const updateFields: Record<string, unknown> = {};

    if (username !== undefined) updateFields.username = username;
    if (status !== undefined) updateFields.status = status;
    if (is_tagged !== undefined) updateFields.is_tagged = Boolean(is_tagged);
    if (Array.isArray(wishlist)) updateFields.wishlist = wishlist;

    const updated = await ShopUser.findOneAndUpdate(
        { email: String(email).toLowerCase() },
        { $set: updateFields },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({
            status: 0,
            data: [],
            message: 'User not found.'
        });
    }

    return response.status(200).send({
        status: 1,
        data: updated,
        message: 'User updated successfully.'
    });
});

export { router as updateUserRouter };
