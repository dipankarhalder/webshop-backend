import crypto from 'crypto';
import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo
} from '@webshop/common';
import { Transaction } from '../models/transaction';
import {
    CARD_NUMBER_LENGTH,
    CARD_NUMBER_REGEX,
    DEFAULT_CURRENCY,
    DEFAULT_ITEM_TYPE,
    DEFAULT_PAYMENT_METHOD,
    PAYMENT_STATUS
} from '../constants';
import { ITransaction } from '../types';

const router = express.Router();

const generate16DigitNumber = (): string => {
    let digits = '';
    for (let i = 0; i < CARD_NUMBER_LENGTH; i++) {
        digits += String(crypto.randomInt(0, 10));
    }
    return digits;
};

const normalizeCardNumber = (raw: unknown): string =>
    String(raw ?? '').replace(/[\s-]/g, '');

const isValid16DigitNumber = (cardNumber: string): boolean =>
    CARD_NUMBER_REGEX.test(cardNumber);

// Generate a 16-digit reference number (internal, no payment gateway)
router.get('/api/v1/txns/generate-card', (_request: Request, response: Response) => {
    return response.status(200).send({
        status: 1,
        data: {
            card_number: generate16DigitNumber()
        },
        message: '16-digit number generated.'
    });
});

// Initiate a payment / order internally and return a 16-digit reference + initiated status
router.post('/api/v1/txns/create-payment-token', [
    body('user_id').trim().notEmpty().withMessage('Please provide user id.'),
    body('game_xsolla_id').trim().notEmpty().withMessage('Please provide game id.'),
    body('item_sku').trim().notEmpty().withMessage('Please provide item sku.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const {
        order_id,
        user_id,
        game_xsolla_id,
        item_sku,
        item_type,
        amount,
        currency
    } = request.body;

    const generatedOrderId = order_id || `ORD-${Date.now()}-${crypto.randomInt(1000, 9999)}`;
    const numericAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

    const transaction = await Transaction.create({
        order_id: generatedOrderId,
        user_id: String(user_id),
        game_xsolla_id: String(game_xsolla_id),
        item_sku,
        item_type: item_type || 'item',
        amount: numericAmount,
        currency: currency || 'USD',
        payment_method: 'internal_16_digit',
        status: 'initiated',
        payment_status_history: [
            {
                status: 'initiated',
                message: 'Payment initiated. Please provide a valid 16-digit number to complete.',
                timestamp: new Date()
            }
        ]
    });

    return response.status(201).send({
        status: 1,
        payment_status: transaction.status,
        data: {
            order_id: transaction.order_id,
            suggested_16_digit_number: generate16DigitNumber(),
            transaction,
            payment_status_history: transaction.payment_status_history
        },
        message: 'Payment initiated.'
    });
});

// Process or retry payment using a 16-digit number (accepts any amount; allows retry if invalid)
router.post('/api/v1/txns/pay', [
    body('user_id').optional().trim().notEmpty().withMessage('Please provide user id.'),
    body('game_xsolla_id').optional().trim().notEmpty().withMessage('Please provide game id.'),
    body('item_sku').optional().trim().notEmpty().withMessage('Please provide item sku.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const {
        order_id,
        user_id,
        game_xsolla_id,
        item_sku,
        item_type,
        amount,
        currency,
        card_number
    } = request.body;

    const cleanCard = normalizeCardNumber(card_number);
    const validCard = isValid16DigitNumber(cleanCard);
    const numericAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;

    let transaction = order_id ? await Transaction.findOne({ order_id }) : null;

    if (!transaction) {
        if (!user_id || !game_xsolla_id || !item_sku) {
            return response.status(400).send({
                status: 0,
                payment_status: 'failed',
                can_retry: true,
                data: [],
                message: 'Provide either an existing order_id or user_id, game_xsolla_id, and item_sku.'
            });
        }

        transaction = await Transaction.create({
            order_id: order_id || `ORD-${Date.now()}-${crypto.randomInt(1000, 9999)}`,
            user_id: String(user_id),
            game_xsolla_id: String(game_xsolla_id),
            item_sku,
            item_type: item_type || 'item',
            amount: numericAmount,
            currency: currency || 'USD',
            payment_method: 'internal_16_digit',
            status: 'initiated',
            payment_status_history: [
                {
                    status: 'initiated',
                    message: 'Payment initiated.',
                    timestamp: new Date()
                }
            ]
        });
    }

    if (!validCard) {
        transaction.status = 'failed';
        transaction.payment_status_history.push({
            status: 'failed',
            message: 'Invalid 16-digit number. Please re-initiate payment with a valid 16-digit number.',
            timestamp: new Date()
        });
        await transaction.save();

        return response.status(400).send({
            status: 0,
            payment_status: 'failed',
            can_retry: true,
            data: {
                order_id: transaction.order_id,
                transaction,
                payment_status_history: transaction.payment_status_history
            },
            message: 'Invalid 16-digit number. You can re-initiate the payment with a valid 16-digit number.'
        });
    }

    transaction.amount = numericAmount !== 0 ? numericAmount : transaction.amount;
    transaction.card_last4 = cleanCard.slice(-4);
    transaction.status = 'completed';
    transaction.payment_status_history.push({
        status: 'completed',
        message: 'Payment completed internally.',
        timestamp: new Date()
    });
    await transaction.save();

    return response.status(200).send({
        status: 1,
        payment_status: 'completed',
        can_retry: false,
        data: {
            order_id: transaction.order_id,
            transaction,
            payment_status_history: transaction.payment_status_history
        },
        message: 'Payment completed successfully.'
    });
});

// Query payment status and status history for an order
router.get('/api/v1/txns/status/:order_id', connectMongo, async (request: Request, response: Response) => {
    const transaction = await Transaction.findOne({ order_id: request.params.order_id }).lean<ITransaction>();
    if (!transaction) {
        return response.status(404).send({
            status: 0,
            payment_status: 'not_found',
            data: null,
            message: 'Transaction not found.'
        });
    }

    return response.status(200).send({
        status: 1,
        payment_status: transaction.status,
        can_retry: transaction.status === 'failed' || transaction.status === 'initiated',
        data: {
            order_id: transaction.order_id,
            status: transaction.status,
            payment_status_history: transaction.payment_status_history
        },
        message: ''
    });
});

export { router as internalPaymentRouter };
