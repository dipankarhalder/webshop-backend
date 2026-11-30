import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { VirtualItem } from '../models/virtual-item';

const router = express.Router();

router.post('/api/v1/items/add', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('virtual_item_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide item sku.'),
    body('virtual_item_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide item name.'),
    body('virtual_item_status')
        .trim()
        .isBoolean()
        .withMessage('Please select currency status.'),
    body('is_show_in_store')
        .trim()
        .isBoolean()
        .withMessage('Please select visibility.'),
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
        virtual_item_sku,
        virtual_item_name,
        virtual_item_desc,
        virtual_item_long_desc,
        virtual_item_status,
        is_show_in_store,
        is_free,
        image_url,
        prices,
        vc_prices,
        attributes
    } = request.body;

    try {
        const existing = await VirtualItem.findOne({
            $or: [{ virtual_item_sku }, { virtual_item_name }]
        });

        if (existing) {
            return response.status(500).send({
                status: 0,
                data: [],
                message: 'Virtual item already in the store.'
            });
        }

        const item = await VirtualItem.create({
            game_xsolla_id: String(game_xsolla_id),
            virtual_item_sku,
            virtual_item_name,
            virtual_item_desc: virtual_item_desc || '',
            virtual_item_long_desc: virtual_item_long_desc || '',
            virtual_item_status: virtual_item_status === 'true' || virtual_item_status === true,
            is_show_in_store: is_show_in_store === 'true' || is_show_in_store === true,
            is_free: is_free === 'true' || is_free === true,
            image_url: image_url || '',
            prices: Array.isArray(prices) ? prices : [],
            vc_prices: Array.isArray(vc_prices) ? vc_prices : [],
            attributes: Array.isArray(attributes) ? attributes : []
        });

        return response.status(200).send({
            status: 1,
            data: [item],
            message: 'Virtual item successfully added.'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Inserting virtual item into MongoDB.'
        });
    }
});

export { router as addVirtualItemRouter };
