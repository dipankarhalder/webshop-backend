import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    connectMongo,
    currentUser,
    requireAuth,
    validateRequest,
    parsePagination
} from '@webshop/common';
import { Game } from '../models/game';

const router = express.Router();

router.get(
    '/api/v1/sync',
    currentUser,
    requireAuth,
    connectMongo,
    async (request: Request, response: Response) => {
        const { page, limit, skip, projection } = parsePagination(request.query, request.body);
        const games = await Game.find({}, projection).skip(skip).limit(limit).lean();

        return response.status(200).send({
            status: 1,
            data: games,
            message: 'Games loaded from MongoDB successfully.'
        });
    }
);

router.post('/api/v1/games/add', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide the game id.'),
    body('game_xsolla_name')
        .trim()
        .notEmpty()
        .withMessage('Please provide the game name.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const {
        game_xsolla_id,
        game_xsolla_name,
        game_xsolla_desc,
        game_xsolla_profileImg,
        game_xsolla_status
    } = request.body;

    const existing = await Game.findOne({ game_xsolla_id: String(game_xsolla_id) });
    if (existing) {
        return response.status(409).send({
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

    return response.status(201).send({
        status: 1,
        data: game,
        message: 'Game added successfully.'
    });
});

export { router as syncGameRouter };
