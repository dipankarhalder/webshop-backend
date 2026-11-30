import crypto from 'crypto';
import express, { Request, Response } from 'express';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';

import {
    connectMongo,
    AdminUser,
    UserPayload,
    getAccessTokenSecret,
    getRefreshTokenSecret
} from '@webshop/common';

const router = express.Router();

router.post('/api/v1/auth/refresh', connectMongo, async (request: Request, response: Response) => {
    const refreshToken = request.body?.refreshToken || request.cookies?.refreshToken;

    if (!refreshToken) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Refresh token is required.'
        });
    }

    let decoded: UserPayload;
    try {
        decoded = jwt.verify(refreshToken, getRefreshTokenSecret()) as UserPayload;
    } catch (_error) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Invalid or expired refresh token.'
        });
    }

    const user = await AdminUser.findById(decoded.admin_user_id);
    if (!user || !user.refresh_token) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Refresh token revoked.'
        });
    }

    const isTokenValid = await argon2.verify(user.refresh_token, refreshToken);
    if (!isTokenValid) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Refresh token mismatch.'
        });
    }

    const payload: UserPayload = {
        admin_user_id: user._id.toString(),
        admin_user_email: user.admin_user_email
    };

    const newAccessToken = jwt.sign(payload, getAccessTokenSecret(), {
        expiresIn: (process.env.ACCESS_TOKEN_EXPIRY || '15m') as jwt.SignOptions['expiresIn']
    });
    const newRefreshToken = jwt.sign(
        { ...payload, jti: crypto.randomUUID() },
        getRefreshTokenSecret(),
        { expiresIn: (process.env.REFRESH_TOKEN_EXPIRY || '7d') as jwt.SignOptions['expiresIn'] }
    );

    user.refresh_token = await argon2.hash(newRefreshToken);
    await user.save();

    response.cookie('refreshToken', newRefreshToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return response.status(200).send({
        status: 1,
        data: {
            token: newAccessToken,
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        },
        message: 'Token refreshed successfully.'
    });
});

export { router as refreshTokenRouter };
