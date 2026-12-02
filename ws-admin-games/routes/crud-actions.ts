import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import mongoose from 'mongoose';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Game } from '../models/game';
import { STATUS_DELETED } from '../constants';

const router = express.Router();

const buildGameQuery = (idOrGameId: string) =>
    mongoose.Types.ObjectId.isValid(idOrGameId)
        ? { $or: [{ _id: idOrGameId }, { game_xsolla_id: idOrGameId }] }
        : { game_xsolla_id: idOrGameId };

router.patch('/api/v1/games/edit', [
    body('game_xsolla_id').trim().notEmpty().withMessage('Please provide game id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id, game_xsolla_name, game_xsolla_desc, game_xsolla_status } = request.body;
    const updateFields: Record<string, unknown> = {};
    if (game_xsolla_name !== undefined) updateFields.game_xsolla_name = game_xsolla_name;
    if (game_xsolla_desc !== undefined) updateFields.game_xsolla_desc = game_xsolla_desc;
    if (game_xsolla_status !== undefined) updateFields.game_xsolla_status = game_xsolla_status;

    const updated = await Game.findOneAndUpdate(
        buildGameQuery(String(game_xsolla_id)),
        { $set: updateFields },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Game not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Game updated successfully.' });
});

router.patch('/api/v1/games/soft-delete', [
    body('id').trim().notEmpty().withMessage('Please provide game id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const updated = await Game.findOneAndUpdate(
        buildGameQuery(String(request.body.id)),
        { $set: { game_xsolla_status: STATUS_DELETED } },
        { new: true }
    );

    if (!updated) {
        return response.status(404).send({ status: 0, data: [], message: 'Game not found.' });
    }
    return response.status(200).send({ status: 1, data: updated, message: 'Game soft-deleted successfully.' });
});

router.delete('/api/v1/games/:id', currentUser, requireAuth, connectMongo, async (request: Request, response: Response) => {
    const deleted = await Game.findOneAndDelete(buildGameQuery(String(request.params.id)));
    if (!deleted) {
        return response.status(404).send({ status: 0, data: [], message: 'Game not found.' });
    }
    return response.status(200).send({ status: 1, data: deleted, message: 'Game deleted permanently.' });
});

export { router as gameCrudActionsRouter };
