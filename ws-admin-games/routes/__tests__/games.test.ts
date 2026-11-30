/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { getAccessTokenSecret } from '@webshop/common';
import { app } from '../../app';
import { IGameCustomImage } from '../../types';

interface MockGame {
    game_xsolla_id: string;
    game_xsolla_name: string;
    custom_images: IGameCustomImage[];
    save: () => Promise<void>;
}

const gamesStore: MockGame[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/game', () => ({
    Game: {
        findOne: jest.fn(async (q: { game_xsolla_id?: string }) =>
            gamesStore.find((g) => g.game_xsolla_id === q.game_xsolla_id) || null
        ),
        create: jest.fn(async (doc: { game_xsolla_id: string; game_xsolla_name: string }) => {
            const record: MockGame = { ...doc, custom_images: [], save: async () => {} };
            gamesStore.push(record);
            return record;
        }),
        find: jest.fn((q: { game_xsolla_id?: string } = {}) => {
            const filtered = q.game_xsolla_id
                ? gamesStore.filter((g) => g.game_xsolla_id === q.game_xsolla_id)
                : gamesStore;
            return {
                skip: () => ({ limit: () => ({ lean: async () => filtered }) }),
                lean: async () => filtered
            };
        }),
        countDocuments: jest.fn(async () => gamesStore.length)
    }
}));

const getToken = () =>
    jwt.sign({ admin_user_id: 'admin-1', admin_user_email: 'admin@webshop.com' }, getAccessTokenSecret());

beforeEach(() => {
    gamesStore.length = 0;
});

describe('ws-admin-games integration tests', () => {
    it('adds, lists with pagination, fetches, and updates a game', async () => {
        const token = getToken();

        const addRes = await request(app)
            .post('/api/v1/games/add')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001', game_xsolla_name: 'Cyber Quest' });
        expect(addRes.status).toBe(201);

        const listRes = await request(app)
            .get('/api/v1/manage?page=1&limit=10')
            .set('Authorization', `Bearer ${token}`);
        expect(listRes.status).toBe(200);
        expect(listRes.body.data).toHaveLength(1);
        expect(listRes.body.pagination.total).toBe(1);

        const getRes = await request(app)
            .post('/api/v1/get')
            .set('Authorization', `Bearer ${token}`)
            .send({ game_xsolla_id: '1001' });
        expect(getRes.status).toBe(200);
        expect(getRes.body.data[0].game_xsolla_name).toBe('Cyber Quest');

        const updateRes = await request(app)
            .post('/api/v1/update')
            .set('Authorization', `Bearer ${token}`)
            .send({
                game_xsolla_id: '1001',
                game_banner_image: 'http://localhost/banner.png',
                home_slider_images: ['http://localhost/slide1.png']
            });
        expect(updateRes.status).toBe(200);
        expect(gamesStore[0].custom_images).toHaveLength(2);
    });
});
