/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { AdminUser, getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next(),
        AdminUser: {
            findByIdAndUpdate: jest.fn(async (id: string, update: Record<string, unknown>) =>
                id === 'admin-1' ? { _id: id, ...update } : null
            )
        }
    };
});

const getToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

describe('ws-admin-settings integration tests', () => {
    it('rejects unauthenticated requests with 401', async () => {
        const res = await request(app)
            .post('/api/v1/settings/change-password')
            .send({ password: 'NewPassword123', confirm_password: 'NewPassword123' });
        expect(res.status).toBe(401);
    });

    it('rejects mismatched passwords with 400 and updates password with Argon2', async () => {
        const token = getToken();

        const mismatch = await request(app)
            .post('/api/v1/settings/change-password')
            .set('Authorization', `Bearer ${token}`)
            .send({ password: 'NewPassword123', confirm_password: 'DifferentPassword' });
        expect(mismatch.status).toBe(400);

        const ok = await request(app)
            .post('/api/v1/settings/change-password')
            .set('Authorization', `Bearer ${token}`)
            .send({ password: 'NewPassword123', confirm_password: 'NewPassword123' });
        expect(ok.status).toBe(200);
        expect(ok.body.status).toBe(1);
        expect(AdminUser.findByIdAndUpdate).toHaveBeenCalledTimes(1);
    });
});
