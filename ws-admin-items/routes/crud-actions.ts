import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { VirtualItem } from '../models/virtual-item';

const router = express.Router();

const buildItemQuery = (idOrSku: string) =>
    mongoose.Types.ObjectId.isValid(idOrSku)
        ? { $or: [{ _id: idOrSku }, { virtual_item_sku: idOrSku }] }
        : { virtual_item_sku: idOrSku };

const editItemHandler = async (request: Request, response: Response) => {
    const {
        id,
        virtual_item_sku,
        virtual_item_name,
        virtual_item_desc,
        virtual_item_long_desc,
        virtual_item_status,
        is_show_in_store,
        is_free,
        image_url
    } = request.body;

    const lookup = String(id || virtual_item_sku || '');
    if (!lookup) {
        return response.status(400).send({ status: 0, data: [], message: 'Please provide item sku or id.' });
    }

    const updateFields: Record<string, unknown> = {};
    if (virtual_item_name !== undefined) updateFields.virtual_item_name = virtual_item_name;
    if (virtual_item_desc !== undefined) updateFields.virtual_item_desc = virtual_item_desc;
    if (virtual_item_long_desc !== undefined) updateFields.virtual_item_long_desc = virtual_item_long_desc;
    if (virtual_item_status !== undefined) updateFields.virtual_item_status = Boolean(virtual_item_status);
    if (is_show_in_store !== undefined) updateFields.is_show_in_store = Boolean(is_show_in_store);
    if (is_free !== undefined) updateFields.is_free = Boolean(is_free);
    if (image_url !== undefined) updateFields.image_url = image_url;

    const updated = await VirtualItem.findOneAndUpdate(
        buildItemQuery(lookup),
        { $set: updateFields },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Virtual item not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Virtual item updated successfully.' });
};

router.post('/api/v1/items/update', currentUser, requireAuth, connectMongo, editItemHandler);
router.patch('/api/v1/items/update', currentUser, requireAuth, connectMongo, editItemHandler);

router.patch('/api/v1/items/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide item id or sku.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await VirtualItem.findOneAndUpdate(
        buildItemQuery(String(request.body.id)),
        { $set: { virtual_item_status: false } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Virtual item not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Virtual item soft-deleted successfully.' });
});

router.delete('/api/v1/items/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await VirtualItem.findOneAndDelete(buildItemQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'Virtual item not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'Virtual item deleted permanently.' });
});

export { router as itemCrudActionsRouter };
