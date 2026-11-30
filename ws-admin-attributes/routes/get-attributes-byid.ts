import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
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
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    const { game_xsolla_id, attribute_external_id } = request.body;

    try {
        const attribute = await Attribute.findOne({
            game_xsolla_id: String(game_xsolla_id),
            external_id: attribute_external_id
        }).lean();

        return response.status(200).send({
            status: 1,
            data: attribute || null,
            message: ''
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Some issue related to DB query'
        }).end();
    }
});

export { router as getAttributeByIdRouter };
