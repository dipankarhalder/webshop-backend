import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Attribute } from '../models/attribute';

const router = express.Router();

const buildAttributeQuery = (idOrExternalId: string) =>
    mongoose.Types.ObjectId.isValid(idOrExternalId)
        ? { $or: [{ _id: idOrExternalId }, { external_id: idOrExternalId }] }
        : { external_id: idOrExternalId };

router.patch('/api/v1/attributes/edit', [
    body('external_id').trim().notEmpty().withMessage('Please provide attribute external id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { external_id, attribute_name, attribute_status } = request.body;
    const updateFields: Record<string, unknown> = {};
    if (attribute_name !== undefined) updateFields.attribute_name = attribute_name;
    if (attribute_status !== undefined) updateFields.attribute_status = attribute_status;

    const updated = await Attribute.findOneAndUpdate(
        buildAttributeQuery(String(external_id)),
        { $set: updateFields },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Attribute not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Attribute updated successfully.' });
});

router.patch('/api/v1/attributes/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide attribute id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await Attribute.findOneAndUpdate(
        buildAttributeQuery(String(request.body.id)),
        { $set: { attribute_status: 'D' } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Attribute not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Attribute soft-deleted successfully.' });
});

router.delete('/api/v1/attributes/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await Attribute.findOneAndDelete(buildAttributeQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'Attribute not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'Attribute deleted permanently.' });
});

export { router as attributeCrudActionsRouter };
