import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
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
        .trim()
        .isBoolean()
        .withMessage('Please select currency status.'),
    body('is_free')
        .trim()
        .isBoolean()
        .withMessage('Please select price type.')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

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

    try {
        const existing = await VirtualCurrency.findOne({
            $or: [{ currency_sku }, { currency_name }]
        });

        if (existing) {
            return response.status(500).send({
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

        return response.status(200).send({
            status: 1,
            data: [currency],
            message: 'Virtual currency successfully added.'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Inserting virtual currency into MongoDB.'
        });
    }
});

export { router as addVirtualCurrencyRouter };
