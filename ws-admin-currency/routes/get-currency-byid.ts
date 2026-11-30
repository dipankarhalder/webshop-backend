import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { VirtualCurrency } from '../models/virtual-currency';

const router = express.Router();

router.post('/api/v1/currency/get', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('currency_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide currency sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id, currency_sku } = request.body;

    const currency = await VirtualCurrency.findOne({
        game_xsolla_id: String(game_xsolla_id),
        currency_sku
    }).lean();

    return response.status(200).send({
        status: currency ? 1 : 0,
        data: currency || null,
        message: currency ? '' : 'Virtual currency not found'
    });
});

export { router as getCurrencyByIdRouter };
