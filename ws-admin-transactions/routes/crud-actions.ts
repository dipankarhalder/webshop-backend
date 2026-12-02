import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Transaction } from '../models/transaction';
import { PAYMENT_STATUS } from '../constants';

const router = express.Router();

const buildTxnQuery = (idOrOrderId: string) =>
    mongoose.Types.ObjectId.isValid(idOrOrderId)
        ? { $or: [{ _id: idOrOrderId }, { order_id: idOrOrderId }] }
        : { order_id: idOrOrderId };

router.patch('/api/v1/txns/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide transaction id or order id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await Transaction.findOneAndUpdate(
        buildTxnQuery(String(request.body.id)),
        { $set: { status: PAYMENT_STATUS.REFUNDED } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Transaction not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Transaction soft-deleted (marked refunded).' });
});

router.delete('/api/v1/txns/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await Transaction.findOneAndDelete(buildTxnQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'Transaction not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'Transaction deleted permanently.' });
});

export { router as txnCrudActionsRouter };
