import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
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
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id, item_sku } = request.body;

    const item = await VirtualItem.findOne({
        game_xsolla_id: String(game_xsolla_id),
        virtual_item_sku: item_sku
    }).lean();

    return response.status(200).send({
        status: item ? 1 : 0,
        data: item || null,
        message: item ? '' : 'Virtual item not found'
    });
});

export { router as getItemByIdRouter };
