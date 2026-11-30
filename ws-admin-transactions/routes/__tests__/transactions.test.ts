/// <reference types="jest" />
import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { app } from '../../app';
import { IPaymentStatusEntry } from '../../types';

interface MockTransaction {
    order_id: string;
    status: string;
    amount: number;
    card_last4?: string;
    payment_status_history: IPaymentStatusEntry[];
    save: () => Promise<void>;
}

const txnStore: MockTransaction[] = [];

jest.mock('@webshop/common', () => {
    const actual = jest.requireActual('@webshop/common');
    return {
        ...actual,
        connectMongo: (_req: Request, _res: Response, next: NextFunction) => next()
    };
});

jest.mock('../../models/transaction', () => ({
    Transaction: {
        findOne: jest.fn((q: { order_id?: string }) => {
            const found = txnStore.find((t) => t.order_id === q.order_id) || null;
            if (!found) {
                return Object.assign(Promise.resolve(null), { lean: async () => null });
            }
            return Object.assign(Promise.resolve(found), { lean: async () => found });
        }),
        create: jest.fn(async (doc: Omit<MockTransaction, 'save'>) => {
            const record: MockTransaction = {
                ...doc,
                payment_status_history: doc.payment_status_history || [],
                save: async () => {}
            };
            txnStore.push(record);
            return record;
        }),
        find: jest.fn(() => ({
            sort: () => ({ skip: () => ({ limit: () => ({ lean: async () => txnStore }) }) })
        })),
        countDocuments: jest.fn(async () => txnStore.length)
    }
}));

beforeEach(() => {
    txnStore.length = 0;
});

describe('ws-admin-transactions internal 16-digit payment tests', () => {
    it('generates a 16-digit card number', async () => {
        const res = await request(app).get('/api/v1/txns/generate-card');
        expect(res.status).toBe(200);
        expect(res.body.data.card_number).toMatch(/^\d{16}$/);
    });

    it('initiates payment, fails with invalid 16-digit number (allowing retry), and completes on valid 16-digit number', async () => {
        const initRes = await request(app)
            .post('/api/v1/txns/create-payment-token')
            .send({ user_id: 'user-1', game_xsolla_id: '1001', item_sku: 'sword_01', amount: 49.99 });

        expect(initRes.status).toBe(201);
        expect(initRes.body.payment_status).toBe('initiated');
        const { order_id, suggested_16_digit_number } = initRes.body.data;
        expect(suggested_16_digit_number).toMatch(/^\d{16}$/);

        // Attempt with invalid card number -> failed + can_retry: true
        const failRes = await request(app)
            .post('/api/v1/txns/pay')
            .send({ order_id, card_number: '12345' });
        expect(failRes.status).toBe(400);
        expect(failRes.body.payment_status).toBe('failed');
        expect(failRes.body.can_retry).toBe(true);

        // Retry with valid 16-digit number & arbitrary amount -> completed
        const retryRes = await request(app)
            .post('/api/v1/txns/pay')
            .send({ order_id, card_number: suggested_16_digit_number, amount: 999 });
        expect(retryRes.status).toBe(200);
        expect(retryRes.body.payment_status).toBe('completed');
        expect(retryRes.body.can_retry).toBe(false);
        expect(
            retryRes.body.data.payment_status_history.map((s: IPaymentStatusEntry) => s.status)
        ).toEqual([
            'initiated',
            'failed',
            'completed'
        ]);

        // Status endpoint returns full status history
        const statusRes = await request(app).get(`/api/v1/txns/status/${order_id}`);
        expect(statusRes.status).toBe(200);
        expect(statusRes.body.payment_status).toBe('completed');
    });
});
