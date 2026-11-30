import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Transaction } from '../models/transaction';

const router = express.Router();

router.post('/api/v1/txns/create-order', [
    body('user_id').trim().notEmpty().withMessage('Please provide user id.'),
    body('game_xsolla_id').trim().notEmpty().withMessage('Please provide game id.'),
    body('item_sku').trim().notEmpty().withMessage('Please provide item sku.'),
    body('amount').isFloat({ min: 0 }).withMessage('Please provide a valid amount.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const {
        order_id,
        user_id,
        game_xsolla_id,
        item_sku,
        item_type,
        amount,
        currency,
        payment_method
    } = request.body;

    const generatedOrderId = order_id || `ORD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const transaction = await Transaction.create({
        order_id: generatedOrderId,
        user_id: String(user_id),
        game_xsolla_id: String(game_xsolla_id),
        item_sku,
        item_type: item_type || 'item',
        amount: Number(amount),
        currency: currency || 'USD',
        payment_method: payment_method || 'card',
        status: 'pending'
    });

    return response.status(201).send({
        status: 1,
        data: transaction,
        message: 'Order created successfully.'
    });
});

router.patch('/api/v1/txns/status', [
    body('order_id').trim().notEmpty().withMessage('Please provide order id.'),
    body('status').isIn(['pending', 'completed', 'failed', 'refunded']).withMessage('Invalid transaction status.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { order_id, status } = request.body;
    const updated = await Transaction.findOneAndUpdate(
        { order_id },
        { $set: { status } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({
            status: 0,
            data: [],
            message: 'Transaction not found.'
        });
    }

    return response.status(200).send({
        status: 1,
        data: updated,
        message: 'Transaction status updated.'
    });
});

export { router as createTransactionRouter };
