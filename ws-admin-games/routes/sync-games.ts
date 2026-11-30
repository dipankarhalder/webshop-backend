import express, { Request, Response } from 'express';
import { connectMongo } from '../middlewares/mongo-connect';
import { Game } from '../models/game';

const router = express.Router();

// Local MongoDB game sync / creation (Xsolla external sync removed)
router.get('/api/v1/sync', connectMongo, async (request: Request, response: Response) => {
    try {
        const games = await Game.find({}).lean();
        return response.status(200).send({
            status: 1,
            data: games,
            message: 'Games loaded from MongoDB successfully.'
        });
    } catch (error) {
        return response.status(500).send('ERROR: Some issue related to DB query').end();
    }
});

router.post('/api/v1/games/add', connectMongo, async (request: Request, response: Response) => {
    try {
        const { game_xsolla_id, game_xsolla_name, game_xsolla_desc, game_xsolla_profileImg, game_xsolla_status } = request.body;

        const existing = await Game.findOne({ game_xsolla_id: String(game_xsolla_id) });
        if (existing) {
            return response.status(400).send({
                status: 0,
                data: [],
                message: 'Game already exists in MongoDB.'
            });
        }

        const game = await Game.create({
            game_xsolla_id: String(game_xsolla_id),
            game_xsolla_name,
            game_xsolla_desc: game_xsolla_desc || '',
            game_xsolla_profileImg: game_xsolla_profileImg || '',
            game_xsolla_status: game_xsolla_status || 'Y'
        });

        return response.status(200).send({
            status: 1,
            data: game,
            message: 'Game added successfully.'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            data: [],
            message: 'ERROR: Failed to add game - ' + error
        });
    }
});

export { router as syncGameRouter };
