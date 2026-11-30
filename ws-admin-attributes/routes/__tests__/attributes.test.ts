/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';
import { IAttributeValue } from '../../types';

interface MockAttr {
    _id: string;
    game_xsolla_id: string;
    external_id: string;
    attribute_name: string;
    values: IAttributeValue[];
    save: () => Promise<void>;
}

interface MockAttrQuery {
    external_id?: string;
    attribute_name?: string;
    game_xsolla_id?: string;
    $or?: Array<{ external_id?: string; attribute_name?: string }>;
}

const attrStore: MockAttr[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/attribute', () => ({
    Attribute: {
        findOne: jest.fn(async (q: MockAttrQuery) => {
            if (q.$or) {
                return attrStore.find((a) =>
                    q.$or?.some((cond) => a.external_id === cond.external_id || a.attribute_name === cond.attribute_name)
                ) || null;
            }
            return attrStore.find((a) => a.external_id === q.external_id) || null;
        }),
        create: jest.fn(async (doc: Omit<MockAttr, '_id' | 'save'>) => {
            const record: MockAttr = { _id: 'attr-1', ...doc, save: async () => {} };
            attrStore.push(record);
            return record;
        }),
        find: jest.fn((q: MockAttrQuery = {}) => {
            const filtered = attrStore.filter((a) => a.game_xsolla_id === q.game_xsolla_id);
            return {
                skip: () => ({ limit: () => ({ lean: async () => filtered }) })
            };
        }),
        countDocuments: jest.fn(async () => attrStore.length)
    }
}));

const getToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

beforeEach(() => {
    attrStore.length = 0;
});

describe('ws-admin-attributes integration tests', () => {
    it('creates attribute, adds values, and lists attributes', async () => {
        const token = getToken();

        const addRes = await request(app)
            .post('/api/v1/attributes/add')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001', external_id: 'rarity', attribute_name: 'Rarity' });
        expect(addRes.status).toBe(201);

        const valRes = await request(app)
            .post('/api/v1/attributes/value/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
                attribute_external_id: 'rarity',
                values: [{ external_id: 'epic', value: 'Epic' }]
            });
        expect(valRes.status).toBe(200);

        const listRes = await request(app)
            .post('/api/v1/attributes/getall')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001' });
        expect(listRes.status).toBe(200);
        expect(listRes.body.data).toHaveLength(1);
    });
});
