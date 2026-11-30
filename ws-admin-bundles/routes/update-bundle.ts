import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Bundle } from '../models/bundle';

const router = express.Router();

router.post('/api/v1/bundles/edit', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('bundle_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide bundle sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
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

    const updateFields: Record<string, unknown> = {};
    if (bundle_name !== undefined) updateFields.bundle_name = bundle_name;
    if (bundle_desc !== undefined) updateFields.bundle_desc = bundle_desc;
    if (bundle_long_desc !== undefined) updateFields.bundle_long_desc = bundle_long_desc;
    if (image_url !== undefined) updateFields.image_url = image_url;
    if (is_enabled !== undefined) updateFields.bundle_status = is_enabled === 'true' || is_enabled === true;
    if (is_free !== undefined) updateFields.is_free = is_free === 'true' || is_free === true;
    if (is_show_in_store !== undefined) updateFields.is_show_in_store = is_show_in_store === 'true' || is_show_in_store === true;
    if (Array.isArray(prices)) updateFields.prices = prices;
    if (Array.isArray(vc_prices)) updateFields.vc_prices = vc_prices;
    if (Array.isArray(attributes)) updateFields.attributes = attributes;
    if (Array.isArray(content)) updateFields.content = content;

    const updated = await Bundle.findOneAndUpdate(
        { game_xsolla_id: String(game_xsolla_id), bundle_sku },
        { $set: updateFields },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({
            status: 0,
            data: [],
            message: 'Bundle not found.'
        });
    }

    return response.status(200).send({
        status: 1,
        data: [updated],
        message: 'Bundle updated successfully.'
    });
});

export { router as updateBundleRouter };
