import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { Attribute } from '../models/attribute';

const router = express.Router();

router.post('/api/v1/attributes/add', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide a valid game Id.'),
    body('external_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide attribute external Id.'),
    body('attribute_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide a attribute name.')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    const { game_xsolla_id, external_id, attribute_name } = request.body;

    try {
        const existing = await Attribute.findOne({
            $or: [{ external_id }, { attribute_name }]
        });

        if (existing) {
            return response.status(500).send({
                status: 0,
                data: [],
                message: 'Attribute already in the store.'
            });
        }

        const attr = await Attribute.create({
            game_xsolla_id: String(game_xsolla_id),
            external_id,
            attribute_name,
            attribute_status: 'Y',
            values: []
        });

        return response.status(200).send({
            status: 1,
            data: [{
                attribute_id: attr._id.toString(),
                external_id: attr.external_id,
                attribute_name: attr.attribute_name
            }],
            message: 'Attribute has been added successfully.'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Some issue related to DB query'
        });
    }
});

export { router as addAttributeRouter };
