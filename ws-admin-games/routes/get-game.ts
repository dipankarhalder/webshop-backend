import express, { Request, Response } from 'express';
import { body } from 'express-validator';
const router = express.Router();

import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { Game } from '../models/game';

router.post('/api/v1/get', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide the game id.')
], currentUser, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id } = request.body;
    try {
        if (request.currentUser == null) {
            return response.status(401).send({
                status: 0,
                data: [],
                message: 'Unauthorized Access'
            });
        }

        const results = await Game.find({ game_xsolla_id: String(game_xsolla_id) }).lean();
        return response.status(200).send({
            status: 1,
            data: results,
            message: results.length > 0 ? '' : 'No games found'
        });
    } catch (error) {
        return response.status(500).send('ERROR: Some issue related to DB query').end();
    }
});

export { router as getGameRouter };
