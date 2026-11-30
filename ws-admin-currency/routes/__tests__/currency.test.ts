/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';

interface MockCurrency {
    _id: string;
    game_xsolla_id: string;
    currency_sku: string;
    currency_name: string;
}

interface MockCurrencyQuery {
    game_xsolla_id?: string;
    currency_sku?: string;
    $or?: Array<{ currency_sku?: string; currency_name?: string }>;
}

const currencyStore: MockCurrency[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/virtual-currency', () => ({
    VirtualCurrency: {
        findOne: jest.fn((q: MockCurrencyQuery) => {
            const found = q.$or
                ? currencyStore.find((c) =>
                      q.$or?.some((cond) => c.currency_sku === cond.currency_sku || c.currency_name === cond.currency_name)
                  ) || null
                : currencyStore.find((c) => c.game_xsolla_id === q.game_xsolla_id && c.currency_sku === q.currency_sku) || null;
            return Object.assign(Promise.resolve(found), { lean: async () => found });
        }),
        create: jest.fn(async (doc: Omit<MockCurrency, '_id'>) => {
            const record: MockCurrency = { _id: 'curr-1', ...doc };
            currencyStore.push(record);
            return record;
        }),
        find: jest.fn((q: MockCurrencyQuery = {}) => {
            const filtered = currencyStore.filter((c) => c.game_xsolla_id === q.game_xsolla_id);
            return {
                skip: () => ({ limit: () => ({ lean: async () => filtered }) })
            };
        }),
        countDocuments: jest.fn(async () => currencyStore.length)
    }
}));

const getToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

beforeEach(() => {
    currencyStore.length = 0;
});

describe('ws-admin-currency integration tests', () => {
    it('adds, lists, and fetches virtual currencies', async () => {
        const token = getToken();

        const addRes = await request(app)
            .post('/api/v1/currency/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
                game_xsolla_id: '1001',
                currency_sku: 'gems',
                currency_name: 'Gold Gems',
                is_enabled: true,
                is_free: false
            });
        expect(addRes.status).toBe(201);

        const listRes = await request(app)
            .post('/api/v1/currency/getall')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001' });
        expect(listRes.status).toBe(200);
        expect(listRes.body.data.items).toHaveLength(1);

        const getRes = await request(app)
            .post('/api/v1/currency/get')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001', currency_sku: 'gems' });
        expect(getRes.status).toBe(200);
        expect(getRes.body.data.currency_name).toBe('Gold Gems');
    });
});
