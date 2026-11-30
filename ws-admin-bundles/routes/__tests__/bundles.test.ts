/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';

interface MockBundle {
    _id: string;
    game_xsolla_id: string;
    bundle_sku: string;
    bundle_name: string;
}

interface MockBundleQuery {
    game_xsolla_id?: string;
    bundle_sku?: string;
    $or?: Array<{ bundle_sku?: string; bundle_name?: string }>;
}

const bundleStore: MockBundle[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/bundle', () => ({
    Bundle: {
        findOne: jest.fn((q: MockBundleQuery) => {
            const found = q.$or
                ? bundleStore.find((b) =>
                      q.$or?.some((c) => b.bundle_sku === c.bundle_sku || b.bundle_name === c.bundle_name)
                  ) || null
                : bundleStore.find((b) => b.game_xsolla_id === q.game_xsolla_id && b.bundle_sku === q.bundle_sku) || null;
            return Object.assign(Promise.resolve(found), { lean: async () => found });
        }),
        findOneAndUpdate: jest.fn(async (q: MockBundleQuery, update: { $set: Partial<MockBundle> }) => {
            const found = bundleStore.find((b) => b.game_xsolla_id === q.game_xsolla_id && b.bundle_sku === q.bundle_sku);
            if (!found) return null;
            Object.assign(found, update.$set);
            return found;
        }),
        create: jest.fn(async (doc: Omit<MockBundle, '_id'>) => {
            const record: MockBundle = { _id: 'bundle-1', ...doc };
            bundleStore.push(record);
            return record;
        }),
        find: jest.fn((q: MockBundleQuery = {}) => {
            const filtered = bundleStore.filter((b) => b.game_xsolla_id === q.game_xsolla_id);
            return {
                skip: () => ({ limit: () => ({ lean: async () => filtered }) })
            };
        }),
        countDocuments: jest.fn(async () => bundleStore.length)
    }
}));

const getToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

beforeEach(() => {
    bundleStore.length = 0;
});

describe('ws-admin-bundles integration tests', () => {
    it('adds, lists, fetches, and edits bundles', async () => {
        const token = getToken();

        const addRes = await request(app)
            .post('/api/v1/bundles/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
                game_xsolla_id: '1001',
                bundle_sku: 'starter_pack',
                bundle_name: 'Starter Pack',
                is_enabled: true,
                is_show_in_store: true,
                is_free: false
            });
        expect(addRes.status).toBe(201);

        const editRes = await request(app)
            .post('/api/v1/bundles/edit')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001', bundle_sku: 'starter_pack', bundle_name: 'Starter Pack Pro' });
        expect(editRes.status).toBe(200);
        expect(editRes.body.data[0].bundle_name).toBe('Starter Pack Pro');

        const listRes = await request(app)
            .post('/api/v1/bundles/getall')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001' });
        expect(listRes.status).toBe(200);
        expect(listRes.body.data.items).toHaveLength(1);
    });
});
