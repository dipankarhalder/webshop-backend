import crypto from 'crypto';
import express, { Request, Response } from 'express';
import argon2 from 'argon2';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';

import {
    validateRequest,
    connectMongo,
    AdminUser,
    getAccessTokenSecret,
    getRefreshTokenSecret
} from '@webshop/common';

const router = express.Router();

router.post('/api/v1/auth/signin', [
    body('admin_email')
        .isEmail()
        .withMessage('Please provide a valid email.'),
    body('admin_password')
        .trim()
        .notEmpty()
        .isLength({ min: 4, max: 64 })
        .withMessage('Please provide a valid password.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { admin_email, admin_password } = request.body;

    const user = await AdminUser.findOne({
        admin_user_email: admin_email.toLowerCase(),
        admin_user_status: 'Y'
    });

    if (!user) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Invalid Credentials'
        });
    }

    const isPasswordValid = await argon2.verify(user.admin_user_password, admin_password);
    if (!isPasswordValid) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Invalid Credentials'
        });
    }

    const adminUserId = user._id.toString();
    const payload = {
        admin_user_id: adminUserId,
        admin_user_email: user.admin_user_email
    };

    const accessToken = jwt.sign(payload, getAccessTokenSecret(), {
        expiresIn: (process.env.ACCESS_TOKEN_EXPIRY || '15m') as jwt.SignOptions['expiresIn']
    });

    const refreshToken = jwt.sign(
        { ...payload, jti: crypto.randomUUID() },
        getRefreshTokenSecret(),
        { expiresIn: (process.env.REFRESH_TOKEN_EXPIRY || '7d') as jwt.SignOptions['expiresIn'] }
    );

    user.refresh_token = await argon2.hash(refreshToken);
    await user.save();

    response.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return response.status(200).send({
        status: 1,
        data: {
            admin_user_id: adminUserId,
            admin_user_email: user.admin_user_email,
            token: accessToken,
            accessToken,
            refreshToken
        },
        message: ''
    });
});

export { router as signInRouter };
