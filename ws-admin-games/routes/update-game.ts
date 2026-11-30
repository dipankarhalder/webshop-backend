import express, { Request, Response } from 'express';
import { body } from 'express-validator';
import {
    validateRequest,
    connectMongo,
    currentUser,
    requireAuth
} from '@webshop/common';
import { Game } from '../models/game';
import { IGameCustomImage } from '../types';

const router = express.Router();

router.post('/api/v1/update', [
    body('game_xsolla_id')
        .trim()
        .notEmpty()
        .withMessage('Please provide the game id.'),
    body('game_banner_image')
        .trim()
        .notEmpty()
        .withMessage('Please provide an image for game page banner'),
    body('home_slider_images')
        .isArray({ min: 1 })
        .withMessage('Please provide home page slider images.')
], currentUser, requireAuth, validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { game_xsolla_id, game_banner_image, home_slider_images } = request.body;

    const game = await Game.findOne({ game_xsolla_id: String(game_xsolla_id) });
    if (!game) {
        return response.status(404).send({
            status: 0,
            data: [],
            message: 'ERROR: Game not found.'
        });
    }

    game.custom_images = game.custom_images.map((img: IGameCustomImage) => ({
        image: img.image,
        purpose: img.purpose,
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
});

export { router as updateGameRouter };
