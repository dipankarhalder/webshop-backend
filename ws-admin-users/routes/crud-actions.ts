import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { ShopUser } from '../models/user';
import { USER_STATUS } from '../constants';

const router = express.Router();

const buildUserQuery = (idOrEmail: string) =>
    mongoose.Types.ObjectId.isValid(idOrEmail)
        ? { $or: [{ _id: idOrEmail }, { email: idOrEmail.toLowerCase() }] }
        : { email: idOrEmail.toLowerCase() };

router.patch('/api/v1/users/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide user id or email.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await ShopUser.findOneAndUpdate(
        buildUserQuery(String(request.body.id)),
        { $set: { status: USER_STATUS.BLOCKED } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'User not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'User soft-deleted (blocked) successfully.' });
});

router.delete('/api/v1/users/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await ShopUser.findOneAndDelete(buildUserQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'User not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'User deleted permanently.' });
});

export { router as userCrudActionsRouter };
