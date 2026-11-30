import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Attribute } from '../models/attribute';

const router = express.Router();

router.post('/api/v1/attributes/get', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('attribute_external_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide attribute id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id, attribute_external_id } = request.body;

    const attribute = await Attribute.findOne({
        game_xsolla_id: String(game_xsolla_id),
        external_id: attribute_external_id
    }).lean();

    return response.status(200).send({
        status: attribute ? 1 : 0,
        data: attribute || null,
        message: attribute ? '' : 'Attribute not found'
    });
});

export { router as getAttributeByIdRouter };
