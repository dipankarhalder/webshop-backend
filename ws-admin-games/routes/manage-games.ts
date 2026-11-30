import express, { Request, Response } from 'express';
const router = express.Router();

import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { Game } from '../models/game';

router.get('/api/v1/manage', currentUser, connectMongo, async (request: Request, response: Response) => {
    try {
        if (request.currentUser == null) {
            return response.status(401).send({
                status: 0,
                data: [],
                message: 'Unauthorized Access'
            });
        }

        const results = await Game.find({}).lean();
        return response.status(200).send({
            status: 1,
            data: results,
            message: results.length > 0 ? '' : 'No games found'
        });
    } catch (error) {
        return response.status(500).send('ERROR: Some issue related to DB query').end();
    }
});

export { router as manageGameRouter };
