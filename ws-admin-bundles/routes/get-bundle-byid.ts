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

router.post('/api/v1/bundles/get', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('bundle_sku')
        .trim()
        .notEmpty()
        .withMessage('Please provide bundle sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id, bundle_sku } = request.body;

    const bundle = await Bundle.findOne({
        game_xsolla_id: String(game_xsolla_id),
        bundle_sku
    }).lean();

    return response.status(200).send({
        status: bundle ? 1 : 0,
        data: bundle || null,
        message: bundle ? '' : 'Bundle not found'
    });
});

export { router as getBundleByIdRouter };
