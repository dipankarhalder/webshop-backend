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
import {
    ADMIN_STATUS_ACTIVE,
    DEFAULT_ACCESS_TOKEN_EXPIRY,
    DEFAULT_REFRESH_TOKEN_EXPIRY,
    PASSWORD_MAX_LENGTH,
    PASSWORD_MIN_LENGTH,
    REFRESH_TOKEN_COOKIE_NAME,
    REFRESH_TOKEN_MAX_AGE_MS
} from '../constants';
import { AuthTokenResponseData } from '../types';

const router = express.Router();

router.post('/api/v1/auth/signin', [
    body('admin_email')
        .isEmail()
        .withMessage('Please provide a valid email.'),
    body('admin_password')
        .trim()
        .notEmpty()
        .isLength({ min: PASSWORD_MIN_LENGTH, max: PASSWORD_MAX_LENGTH })
        .withMessage('Please provide a valid password.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { admin_email, admin_password } = request.body;

    const user = await AdminUser.findOne({
        admin_user_email: admin_email.toLowerCase(),
        admin_user_status: ADMIN_STATUS_ACTIVE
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
        expiresIn: (process.env.ACCESS_TOKEN_EXPIRY || DEFAULT_ACCESS_TOKEN_EXPIRY) as jwt.SignOptions['expiresIn']
    });

    const refreshToken = jwt.sign(
        { ...payload, jti: crypto.randomUUID() },
        getRefreshTokenSecret(),
        { expiresIn: (process.env.REFRESH_TOKEN_EXPIRY || DEFAULT_REFRESH_TOKEN_EXPIRY) as jwt.SignOptions['expiresIn'] }
    );

    user.refresh_token = await argon2.hash(refreshToken);
    await user.save();

    response.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: REFRESH_TOKEN_MAX_AGE_MS
    });

    const responseData: AuthTokenResponseData = {
        admin_user_id: adminUserId,
        admin_user_email: user.admin_user_email,
        token: accessToken,
        accessToken,
        refreshToken
    };

    return response.status(200).send({
        status: 1,
        data: responseData,
        message: ''
    });
});

export { router as signInRouter };
