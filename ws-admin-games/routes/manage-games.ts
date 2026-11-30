import express, { Request, Response } from 'express';
import {
    connectMongo,
    currentUser,
    requireAuth,
    parsePagination
} from '@webshop/common';
import { Game } from '../models/game';

const router = express.Router();

router.get(
    '/api/v1/manage',
    currentUser,
    requireAuth,
    connectMongo,
    async (request: Request, response: Response) => {
        const { page, limit, skip, projection } = parsePagination(request.query, request.body);

        const [results, total] = await Promise.all([
            Game.find({}, projection).skip(skip).limit(limit).lean(),
            Game.countDocuments({})
        ]);

        return response.status(200).send({
            status: 1,
            data: results,
            pagination: { page, limit, total, pages: Math.ceil(total / limit) },
            message: results.length > 0 ? '' : 'No games found'
        });
    }
);

export { router as manageGameRouter };
