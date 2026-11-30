import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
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
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    const { game_xsolla_id, currency_sku } = request.body;

    try {
        const currency = await VirtualCurrency.findOne({
            game_xsolla_id: String(game_xsolla_id),
            currency_sku
        }).lean();

        return response.status(200).send({
            status: currency ? 1 : 0,
            data: currency || null,
            message: currency ? '' : 'Virtual currency not found'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Some issue related to DB query'
        }).end();
    }
});

export { router as getCurrencyByIdRouter };
