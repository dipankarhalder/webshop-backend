import express, { Request, Response } from 'express';
import argon2 from 'argon2';
import { body } from 'express-validator';

import {
    currentUser,
    requireAuth,
    validateRequest,
    connectMongo,
    AdminUser
} from '@webshop/common';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from '../constants';

const router = express.Router();

router.post('/api/v1/settings/change-password', [
    body('password')
        .trim()
        .isLength({ min: PASSWORD_MIN_LENGTH, max: PASSWORD_MAX_LENGTH })
        .withMessage(`Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`),
    body('confirm_password')
        .trim()
        .notEmpty()
        .withMessage('Please provide confirm password.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { password, confirm_password } = request.body;

    if (password !== confirm_password) {
        return response.status(400).send({
            status: 0,
            data: [],
            message: 'Password and confirm password mismatch'
        });
    }

    const hashed_password = await argon2.hash(password);
    const updatedUser = await AdminUser.findByIdAndUpdate(
        request.currentUser!.admin_user_id,
        { admin_user_password: hashed_password },
        { new: true }
    );

    if (!updatedUser) {
        return response.status(404).send({
            status: 0,
            data: [],
            message: 'Admin user not found.'
        });
    }

    return response.status(200).send({
        status: 1,
        data: [],
        message: 'Password has been changed succesfully.'
    });
});

export { router as changePasswordRouter };
