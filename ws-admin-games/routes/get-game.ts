import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    connectMongo,
    currentUser,
    requireAuth,
    validateRequest
} from '@webshop/common';
import { Game } from '../models/game';

const router = express.Router();

router.post('/api/v1/get', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide the game id.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id } = request.body;
    const results = await Game.find({ game_xsolla_id: String(game_xsolla_id) }).lean();

    return response.status(200).send({
        status: 1,
        data: results,
        message: results.length > 0 ? '' : 'No games found'
    });
});

export { router as getGameRouter };
