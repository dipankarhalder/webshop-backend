import crypto from 'crypto';
import express, { Request, Response } from 'express';
import argon2 from 'argon2';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';

import {
    validateRequest,
    connectMongo,
    currentUser,
    AdminUser,
    getAccessTokenSecret,
    getRefreshTokenSecret
} from '@webshop/common';

const router = express.Router();

router.post('/api/v1/auth/signup', [
    body('first_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide first name.'),
    body('last_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide last name.'),
    body('admin_email')
        .isEmail()
        .withMessage('Please provide a valid email.'),
    body('admin_password')
        .trim()
        .isLength({ min: 6, max: 64 })
        .withMessage('Password must be between 6 and 64 characters.'),
    body('country')
        .trim()
        .notEmpty()
        .withMessage('Please select a country.'),
    body('country_code')
        .trim()
        .notEmpty()
        .withMessage('Please provide country dial code.'),
    body('phone')
        .trim()
        .matches(/^[0-9]{5,15}$/)
        .withMessage('Please provide a valid phone number (5-15 digits).')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const adminCount = await AdminUser.countDocuments({});
    const setupSecret = process.env.ADMIN_SETUP_SECRET;
    const providedSecret = request.headers['x-admin-setup-secret'];
    const hasValidSecret = Boolean(setupSecret && providedSecret === setupSecret);
    const isAuthenticatedAdmin = Boolean(request.currentUser);

    // Allow open signup only for the very first bootstrap admin;
    // subsequent signups require an authenticated admin or ADMIN_SETUP_SECRET.
    if (adminCount > 0 && !isAuthenticatedAdmin && !hasValidSecret) {
        return response.status(403).send({
            status: 0,
            data: [],
            message: 'Forbidden: Admin authentication or valid setup secret required.'
        });
    }

    const {
        first_name,
        last_name,
        admin_email,
        admin_password,
        country,
        country_code,
        phone
    } = request.body;
    const email = admin_email.toLowerCase();

    const existing = await AdminUser.findOne({ admin_user_email: email });
    if (existing) {
        return response.status(409).send({
            status: 0,
            data: [],
            message: 'Admin user already exists.'
        });
    }

    const hashedPassword = await argon2.hash(admin_password);
    const user = await AdminUser.create({
        first_name: first_name.trim(),
        last_name: last_name.trim(),
        admin_user_email: email,
        admin_user_password: hashedPassword,
        country: country.trim(),
        country_code: country_code.trim(),
        phone: phone.trim(),
        admin_user_status: 'Y'
    });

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

    return response.status(201).send({
        status: 1,
        data: {
            admin_user_id: adminUserId,
            admin_user_email: user.admin_user_email,
            first_name: user.first_name,
            last_name: user.last_name,
            country: user.country,
            country_code: user.country_code,
            phone: user.phone,
            token: accessToken,
            accessToken,
            refreshToken
        },
        message: 'Admin user created successfully.'
    });
});

export { router as signUpRouter };
