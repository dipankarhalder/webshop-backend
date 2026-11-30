/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';

interface MockUser {
    _id: string;
    email: string;
    username: string;
    password?: string;
    refresh_token?: string | null;
    save: () => Promise<void>;
}

const userStore: MockUser[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/user', () => ({
    ShopUser: {
        findOne: jest.fn((q: { email?: string }) => {
            const found = userStore.find((u) => u.email === q.email) || null;
            return Object.assign(Promise.resolve(found), {
                select: async () => found,
                lean: async () => found
            });
        }),
        create: jest.fn(async (doc: Omit<MockUser, '_id' | 'save'>) => {
            const record: MockUser = {
                _id: `user-${userStore.length + 1}`,
                ...doc,
                save: async () => {}
            };
            userStore.push(record);
            return record;
        }),
        find: jest.fn(() => ({
            sort: () => ({ skip: () => ({ limit: () => ({ lean: async () => userStore }) }) })
        })),
        countDocuments: jest.fn(async () => userStore.length)
    }
}));

const getAdminToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

beforeEach(() => {
    userStore.length = 0;
});

describe('ws-admin-users password auth & management tests', () => {
    it('registers and signs in a player with Argon2 password (no OTP) and lists users', async () => {
        const signupRes = await request(app)
            .post('/api/v1/users/signup')
            .send({ email: 'player1@webshop.com', username: 'player1', password: 'PlayerPassword123' });
        expect(signupRes.status).toBe(201);
        expect(signupRes.body.data.accessToken).toBeDefined();

        const badSignin = await request(app)
            .post('/api/v1/users/signin')
            .send({ email: 'player1@webshop.com', password: 'WrongPassword' });
        expect(badSignin.status).toBe(401);

        const signinRes = await request(app)
            .post('/api/v1/users/signin')
            .send({ email: 'player1@webshop.com', password: 'PlayerPassword123' });
        expect(signinRes.status).toBe(200);
        expect(signinRes.body.data.accessToken).toBeDefined();

        const listRes = await request(app)
            .get('/api/v1/users')
            .set('Authorization', `Bearer ${getAdminToken()}`);
        expect(listRes.status).toBe(200);
        expect(listRes.body.data).toHaveLength(1);
    });
});
