import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { VirtualCurrency } from '../models/virtual-currency';

const router = express.Router();

const buildCurrencyQuery = (idOrSku: string) =>
    mongoose.Types.ObjectId.isValid(idOrSku)
        ? { $or: [{ _id: idOrSku }, { currency_sku: idOrSku }] }
        : { currency_sku: idOrSku };

router.patch('/api/v1/currency/edit', [
    body('currency_sku').trim().notEmpty().withMessage('Please provide currency sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { currency_sku, currency_name, description, long_description, is_enabled, is_free, image_url } = request.body;
    const updateFields: Record<string, unknown> = {};
    if (currency_name !== undefined) updateFields.currency_name = currency_name;
    if (description !== undefined) updateFields.description = description;
    if (long_description !== undefined) updateFields.long_description = long_description;
    if (is_enabled !== undefined) updateFields.is_enabled = Boolean(is_enabled);
    if (is_free !== undefined) updateFields.is_free = Boolean(is_free);
    if (image_url !== undefined) updateFields.image_url = image_url;

    const updated = await VirtualCurrency.findOneAndUpdate(
        buildCurrencyQuery(String(currency_sku)),
        { $set: updateFields },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Virtual currency not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Virtual currency updated successfully.' });
});

router.patch('/api/v1/currency/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide currency id or sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await VirtualCurrency.findOneAndUpdate(
        buildCurrencyQuery(String(request.body.id)),
        { $set: { is_enabled: false } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Virtual currency not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Virtual currency soft-deleted successfully.' });
});

router.delete('/api/v1/currency/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await VirtualCurrency.findOneAndDelete(buildCurrencyQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'Virtual currency not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'Virtual currency deleted permanently.' });
});

export { router as currencyCrudActionsRouter };
