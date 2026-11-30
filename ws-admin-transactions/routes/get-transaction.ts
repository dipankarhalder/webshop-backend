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

router.post('/api/v1/txns/get', [
    body('order_id').trim().notEmpty().withMessage('Please provide order id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const transaction = await Transaction.findOne({ order_id: request.body.order_id }).lean();

    return response.status(transaction ? 200 : 404).send({
        status: transaction ? 1 : 0,
        data: transaction || null,
        message: transaction ? '' : 'Transaction not found.'
    });
});

export { router as getTransactionRouter };
