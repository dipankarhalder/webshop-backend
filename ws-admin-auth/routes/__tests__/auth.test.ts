/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { AdminUser } from '@webshop/common';
import { app } from '../../app';

interface MockUserRecord {
    _id: string;
    admin_user_email: string;
    admin_user_password: string;
    admin_user_status: string;
    refresh_token: string | null;
    save: () => Promise<void>;
}

interface MockUserQuery {
    admin_user_email?: string;
    admin_user_status?: string;
}

const store = new Map<string, MockUserRecord>();
let idCounter = 1;

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next(),
        AdminUser: {
            countDocuments: jest.fn(async () => store.size),
            findOne: jest.fn(async (query: MockUserQuery) => {
                for (const user of store.values()) {
                    const emailMatch = !query.admin_user_email || user.admin_user_email === query.admin_user_email;
                    const statusMatch = !query.admin_user_status || user.admin_user_status === query.admin_user_status;
                    if (emailMatch && statusMatch) return user;
                }
                return null;
            }),
            findById: jest.fn(async (id: string) => store.get(id) || null),
            findByIdAndUpdate: jest.fn(async (id: string, update: Partial<MockUserRecord>) => {
                const user = store.get(id);
                if (!user) return null;
                Object.assign(user, update);
                return user;
            }),
            create: jest.fn(async (doc: Partial<MockUserRecord>) => {
                const id = String(idCounter++);
                const record: MockUserRecord = {
                    _id: id,
                    admin_user_email: doc.admin_user_email || '',
                    admin_user_password: doc.admin_user_password || '',
                    admin_user_status: doc.admin_user_status || 'Y',
                    refresh_token: doc.refresh_token || null,
                    save: async () => {
                        store.set(id, record);
                    }
                };
                store.set(id, record);
                return record;
            })
        }
    };
});

beforeAll(() => {
    process.env.JWT_KEY = 'test-access-secret';
    process.env.JWT_REFRESH_KEY = 'test-refresh-secret';
    process.env.ADMIN_SETUP_SECRET = 'test-setup-secret';
    process.env.AUTH_RATE_LIMIT_MAX = '1000';
});

beforeEach(() => {
    store.clear();
    idCounter = 1;
    jest.clearAllMocks();
});

describe('ws-admin-auth integration tests', () => {
    it('allows bootstrap signup for first admin, blocks open second signup, and allows with setup secret', async () => {
        const firstRes = await request(app)
            .post('/api/v1/auth/signup')
            .send({ admin_email: 'admin1@webshop.com', admin_password: 'Password123!' });

        expect(firstRes.status).toBe(201);
        expect(firstRes.body.status).toBe(1);
        expect(firstRes.body.data.accessToken).toBeDefined();
        expect(firstRes.body.data.refreshToken).toBeDefined();

        // Second signup without auth or setup secret must be blocked (403)
        const blockedRes = await request(app)
            .post('/api/v1/auth/signup')
            .send({ admin_email: 'attacker@webshop.com', admin_password: 'Password123!' });

        expect(blockedRes.status).toBe(403);
        expect(blockedRes.body.status).toBe(0);

        // Second signup with valid setup secret succeeds
        const allowedRes = await request(app)
            .post('/api/v1/auth/signup')
            .set('x-admin-setup-secret', 'test-setup-secret')
            .send({ admin_email: 'admin2@webshop.com', admin_password: 'Password123!' });

        expect(allowedRes.status).toBe(201);
        expect(allowedRes.body.status).toBe(1);
        expect(AdminUser.create).toHaveBeenCalledTimes(2);
    });

    it('authenticates with Argon2, checks session, rotates refresh token, and revokes on signout', async () => {
        await request(app)
            .post('/api/v1/auth/signup')
            .send({ admin_email: 'admin@webshop.com', admin_password: 'SecretPassword123' });

        // Wrong password
        const badLogin = await request(app)
            .post('/api/v1/auth/signin')
            .send({ admin_email: 'admin@webshop.com', admin_password: 'WrongPassword' });
        expect(badLogin.status).toBe(401);

        // Valid login
        const loginRes = await request(app)
            .post('/api/v1/auth/signin')
            .send({ admin_email: 'admin@webshop.com', admin_password: 'SecretPassword123' });
        expect(loginRes.status).toBe(200);
        const { accessToken, refreshToken } = loginRes.body.data;
        expect(accessToken).toBeDefined();
        expect(refreshToken).toBeDefined();

        // Check session with access token
        const checkRes = await request(app)
            .get('/api/v1/auth/check')
            .set('Authorization', `Bearer ${accessToken}`);
        expect(checkRes.status).toBe(200);
        expect(checkRes.body.data.admin_user_email).toBe('admin@webshop.com');

        // Refresh token rotation
        const refreshRes = await request(app)
            .post('/api/v1/auth/refresh')
            .send({ refreshToken });
        expect(refreshRes.status).toBe(200);
        expect(refreshRes.body.data.accessToken).toBeDefined();
        expect(refreshRes.body.data.refreshToken).toBeDefined();

        // Old refresh token should now be rejected
        const reusedRefresh = await request(app)
            .post('/api/v1/auth/refresh')
            .send({ refreshToken });
        expect(reusedRefresh.status).toBe(401);

        // Signout revokes refresh token
        const signoutRes = await request(app)
            .post('/api/v1/auth/signout')
            .set('Authorization', `Bearer ${refreshRes.body.data.accessToken}`);
        expect(signoutRes.status).toBe(200);

        const postSignoutRefresh = await request(app)
            .post('/api/v1/auth/refresh')
            .send({ refreshToken: refreshRes.body.data.refreshToken });
        expect(postSignoutRefresh.status).toBe(401);
    });
});
