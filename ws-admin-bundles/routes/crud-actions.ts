import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Bundle } from '../models/bundle';

const router = express.Router();

const buildBundleQuery = (idOrSku: string) =>
    mongoose.Types.ObjectId.isValid(idOrSku)
        ? { $or: [{ _id: idOrSku }, { bundle_sku: idOrSku }] }
        : { bundle_sku: idOrSku };

router.patch('/api/v1/bundles/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide bundle id or sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await Bundle.findOneAndUpdate(
        buildBundleQuery(String(request.body.id)),
        { $set: { bundle_status: false } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Bundle not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Bundle soft-deleted successfully.' });
});

router.delete('/api/v1/bundles/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await Bundle.findOneAndDelete(buildBundleQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'Bundle not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'Bundle deleted permanently.' });
});

export { router as bundleCrudActionsRouter };
