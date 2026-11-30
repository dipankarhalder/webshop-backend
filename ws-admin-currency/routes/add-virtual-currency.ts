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

router.post('/api/v1/currency/add', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('currency_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide currency sku.'),
    body('currency_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide currency name.'),
    body('is_enabled')
        .isBoolean()
        .withMessage('Please select currency status.'),
    body('is_free')
        .isBoolean()
        .withMessage('Please select price type.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const {
        game_xsolla_id,
        currency_sku,
        currency_name,
        is_enabled,
        is_free,
        order,
        description,
        long_description,
        image_url,
        price,
        attributes
    } = request.body;

    const existing = await VirtualCurrency.findOne({
        $or: [{ currency_sku }, { currency_name }]
    });

    if (existing) {
        return response.status(409).send({
            status: 0,
            data: [],
            message: 'Virtual currency already in the store.'
        });
    }

    const currency = await VirtualCurrency.create({
        game_xsolla_id: String(game_xsolla_id),
        currency_sku,
        currency_name,
        description: description || '',
        long_description: long_description || '',
        is_free: is_free === 'true' || is_free === true,
        is_enabled: is_enabled === 'true' || is_enabled === true,
        order: order || 1,
        image_url: image_url || '',
        prices: Array.isArray(price) ? price : [],
        attributes: Array.isArray(attributes) ? attributes : []
    });

    return response.status(201).send({
        status: 1,
        data: [currency],
        message: 'Virtual currency successfully added.'
    });
});

export { router as addVirtualCurrencyRouter };
