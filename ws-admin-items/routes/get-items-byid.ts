import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { VirtualItem } from '../models/virtual-item';

const router = express.Router();

router.post('/api/v1/items/get', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('item_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide item sku.')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    const { game_xsolla_id, item_sku } = request.body;

    try {
        const item = await VirtualItem.findOne({
            game_xsolla_id: String(game_xsolla_id),
            virtual_item_sku: item_sku
        }).lean();

        return response.status(200).send({
            status: item ? 1 : 0,
            data: item || null,
            message: item ? '' : 'Virtual item not found'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Some issue related to DB query'
        }).end();
    }
});

export { router as getItemByIdRouter };
