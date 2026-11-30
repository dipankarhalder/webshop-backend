import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { Bundle } from '../models/bundle';

const router = express.Router();

router.post('/api/v1/bundles/add', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('bundle_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide bundle sku.'),
    body('bundle_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide bundle name.'),
    body('is_enabled')
        .trim()
        .isBoolean()
        .withMessage('Please select bundle status.'),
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
        bundle_sku,
        bundle_name,
        is_enabled,
        is_free,
        is_show_in_store,
        bundle_desc,
        bundle_long_desc,
        image_url,
        prices,
        vc_prices,
        attributes,
        content
    } = request.body;

    try {
        const existing = await Bundle.findOne({
            $or: [{ bundle_sku }, { bundle_name }]
        });

        if (existing) {
            return response.status(500).send({
                status: 0,
                data: [],
                message: 'Bundle already in the store.'
            });
        }

        const bundle = await Bundle.create({
            game_xsolla_id: String(game_xsolla_id),
            bundle_sku,
            bundle_name,
            bundle_desc: bundle_desc || '',
            bundle_long_desc: bundle_long_desc || '',
            is_free: is_free === 'true' || is_free === true,
            is_show_in_store: is_show_in_store === 'true' || is_show_in_store === true,
            bundle_status: is_enabled === 'true' || is_enabled === true,
            image_url: image_url || '',
            prices: Array.isArray(prices) ? prices : [],
            vc_prices: Array.isArray(vc_prices) ? vc_prices : [],
            attributes: Array.isArray(attributes) ? attributes : [],
            content: Array.isArray(content) ? content : []
        });

        return response.status(200).send({
            status: 1,
            data: [bundle],
            message: 'Bundle successfully added.'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Inserting bundle into MongoDB.'
        });
    }
});

export { router as addBundleRouter };
