import express, { Request, Response } from 'express';
import { body } from 'express-validator';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { currentUser } from '../middlewares/current-user';
import { Game } from '../models/game';

const router = express.Router();

router.post('/api/v1/update', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide the game id.'),
    body('game_banner_image')
        .trim()
        .notEmpty()
        .withMessage('Please provide an image for game page banner')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    try {
        const { game_xsolla_id, game_banner_image, home_slider_images } = request.body;

        if (!Array.isArray(home_slider_images) || home_slider_images.length === 0) {
            return response.status(500).send({
                status: 0,
                data: [],
                message: 'ERROR: Please provide home page slider images.'
            });
        }

        const game = await Game.findOne({ game_xsolla_id: String(game_xsolla_id) });
        if (!game) {
            return response.status(404).send({
                status: 0,
                data: [],
                message: 'ERROR: Game not found.'
            });
        }

        game.custom_images = game.custom_images.map((img: any) => ({
            ...img.toObject?.() ?? img,
            status: 'D'
        }));

        game.custom_images.push({
            image: game_banner_image,
            purpose: 'game_page',
            status: 'Y'
        });

        for (const image of home_slider_images) {
            game.custom_images.push({
                image,
                purpose: 'home_page',
                status: 'Y'
            });
        }

        await game.save();

        return response.status(200).send({
            status: 1,
            data: [],
            message: 'Game has been updated successfully.'
        });
    } catch (error) {
        return response.status(500).send({
            status: 0,
            image_url: '',
            message: 'ERROR: Check the code - ' + error
        });
    }
});

export { router as updateGameRouter };
