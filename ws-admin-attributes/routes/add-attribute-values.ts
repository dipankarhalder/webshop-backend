import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { Attribute } from '../models/attribute';

const router = express.Router();

router.post('/api/v1/attributes/value/add', [
    body('attribute_external_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide attribute external Id.'),
    body('values')
        .notEmpty()
        .withMessage('Please provide values for the attribute.')
        .isArray()
        .withMessage('Please provide values for the attribute.')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    const { attribute_external_id, values } = request.body;

    try {
        const attribute = await Attribute.findOne({ external_id: attribute_external_id });
        if (!attribute) {
            return response.status(404).send({
                status: 0,
                data: [],
                message: 'Attribute not found.'
            });
        }

        for (const val of values) {
            const exists = attribute.values.some(
                (v: any) => v.value_external_id === val.external_id || v.value === String(val.value)
            );
            if (exists) {
                return response.status(500).send({
                    status: 0,
                    data: [],
                    message: 'Attribute value already in the store.'
                });
            }
        }

        for (const val of values) {
            attribute.values.push({
                value_external_id: val.external_id,
                value: String(val.value),
                value_status: 'Y'
            });
        }

        await attribute.save();

        return response.status(200).send({
            status: 1,
            data: [],
            message: 'Attribute values has been added successfully.'
        });
    } catch (error) {
        return response.status(500).send('ERROR: Some issue related to DB query').end();
    }
});

export { router as addAttributeValuesRouter };
