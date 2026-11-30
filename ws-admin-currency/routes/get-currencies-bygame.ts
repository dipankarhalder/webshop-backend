import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth,
    parsePagination
} from '@webshop/common';
import { VirtualCurrency } from '../models/virtual-currency';

const router = express.Router();

router.post('/api/v1/currency/getall', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id } = request.body;
    const { page, limit, skip, projection } = parsePagination(request.query, request.body);
    const filter = { game_xsolla_id: String(game_xsolla_id) };

    const [currencies, total] = await Promise.all([
        VirtualCurrency.find(filter, projection).skip(skip).limit(limit).lean(),
        VirtualCurrency.countDocuments(filter)
    ]);

    return response.status(200).send({
        status: 1,
        data: { items: currencies },
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        message: ''
    });
});

export { router as getCurrenciesByGameRouter };
