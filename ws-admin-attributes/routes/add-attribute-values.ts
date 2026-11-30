import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Attribute } from '../models/attribute';
import { IAttributeValue } from '../types';

const router = express.Router();

router.post('/api/v1/attributes/value/add', [
    body('attribute_external_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide attribute external Id.'),
    body('values')
        .isArray({ min: 1 })
        .withMessage('Please provide values for the attribute.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { attribute_external_id, values } = request.body;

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
            (v: IAttributeValue) => v.value_external_id === val.external_id || v.value === String(val.value)
        );
        if (exists) {
            return response.status(409).send({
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
});

export { router as addAttributeValuesRouter };
