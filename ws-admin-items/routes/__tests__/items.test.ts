/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';

interface MockItem {
    _id: string;
    game_xsolla_id: string;
    virtual_item_sku: string;
    virtual_item_name: string;
}

interface MockItemQuery {
    game_xsolla_id?: string;
    virtual_item_sku?: string;
    $or?: Array<{ virtual_item_sku?: string; virtual_item_name?: string }>;
}

const itemStore: MockItem[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/virtual-item', () => ({
    VirtualItem: {
        findOne: jest.fn((q: MockItemQuery) => {
            const found = q.$or
                ? itemStore.find((i) =>
                      q.$or?.some((c) => i.virtual_item_sku === c.virtual_item_sku || i.virtual_item_name === c.virtual_item_name)
                  ) || null
                : itemStore.find((i) => i.game_xsolla_id === q.game_xsolla_id && i.virtual_item_sku === q.virtual_item_sku) || null;
            return Object.assign(Promise.resolve(found), { lean: async () => found });
        }),
        create: jest.fn(async (doc: Omit<MockItem, '_id'>) => {
            const record: MockItem = { _id: 'item-1', ...doc };
            itemStore.push(record);
            return record;
        }),
        find: jest.fn((q: MockItemQuery = {}) => {
            const filtered = itemStore.filter((i) => i.game_xsolla_id === q.game_xsolla_id);
            return {
                skip: () => ({ limit: () => ({ lean: async () => filtered }) })
            };
        }),
        countDocuments: jest.fn(async () => itemStore.length)
    }
}));

const getToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

beforeEach(() => {
    itemStore.length = 0;
});

describe('ws-admin-items integration tests', () => {
    it('adds, lists with pagination, and fetches virtual items', async () => {
        const token = getToken();

        const addRes = await request(app)
            .post('/api/v1/items/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
                game_xsolla_id: '1001',
                virtual_item_sku: 'sword_01',
                virtual_item_name: 'Flame Sword',
                virtual_item_status: true,
                is_show_in_store: true,
                is_free: false
            });
        expect(addRes.status).toBe(201);

        const listRes = await request(app)
            .post('/api/v1/items/getall')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001' });
        expect(listRes.status).toBe(200);
        expect(listRes.body.data.items).toHaveLength(1);

        const getRes = await request(app)
            .post('/api/v1/items/get')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001', item_sku: 'sword_01' });
        expect(getRes.status).toBe(200);
        expect(getRes.body.data.virtual_item_name).toBe('Flame Sword');
    });
});
