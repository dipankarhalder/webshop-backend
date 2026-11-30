import crypto from 'crypto';
import express, { Request, Response } from 'express';
import argon2 from 'argon2';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';
import {
    validateRequest,
    connectMongo,
    getAccessTokenSecret,
    getRefreshTokenSecret
} from '@webshop/common';
import { ShopUser } from '../models/user';

const router = express.Router();

// Password-based player registration (no OTP)
router.post('/api/v1/users/signup', [
    body('email').isEmail().withMessage('Please provide a valid email.'),
    body('username').trim().notEmpty().withMessage('Please provide a username.'),
    body('password')
        .trim()
        .isLength({ min: 6, max: 64 })
        .withMessage('Password must be between 6 and 64 characters.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { email, username, password } = request.body;
    const normalizedEmail = String(email).toLowerCase();

    const existing = await ShopUser.findOne({ email: normalizedEmail });
    if (existing) {
        return response.status(409).send({
            status: 0,
            data: [],
            message: 'User already exists.'
        });
    }

    const hashedPassword = await argon2.hash(password);
    const user = await ShopUser.create({
        email: normalizedEmail,
        username,
        password: hashedPassword,
        status: 'active',
        is_tagged: true
    });

    const payload = {
        user_id: user._id.toString(),
        email: user.email,
        username: user.username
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

    return response.status(201).send({
        status: 1,
        data: {
            user_id: user._id.toString(),
            email: user.email,
            username: user.username,
            token: accessToken,
            accessToken,
            refreshToken
        },
        message: 'User registered successfully.'
    });
});

// Password-based player sign-in (no OTP)
router.post('/api/v1/users/signin', [
    body('email').isEmail().withMessage('Please provide a valid email.'),
    body('password').trim().notEmpty().withMessage('Please provide a password.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { email, password } = request.body;
    const normalizedEmail = String(email).toLowerCase();

    const user = await ShopUser.findOne({ email: normalizedEmail, status: 'active' }).select('+password');
    if (!user || !user.password) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Invalid Credentials'
        });
    }

    const isValid = await argon2.verify(user.password, password);
    if (!isValid) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Invalid Credentials'
        });
    }

    const payload = {
        user_id: user._id.toString(),
        email: user.email,
        username: user.username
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

    return response.status(200).send({
        status: 1,
        data: {
            user_id: user._id.toString(),
            email: user.email,
            username: user.username,
            token: accessToken,
            accessToken,
            refreshToken
        },
        message: ''
    });
});

export { router as userAuthRouter };
