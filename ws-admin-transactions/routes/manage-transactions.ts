import express, { Request, Response } from 'express';
import {
    connectMongo,
    currentUser,
    requireAuth,
    parsePagination
} from '@webshop/common';
import { Transaction } from '../models/transaction';

const router = express.Router();

const listTransactionsHandler = async (request: Request, response: Response) => {
    const { page, limit, skip, projection } = parsePagination(request.query, request.body);
    const filter: Record<string, unknown> = {};

    const gameId = request.query.game_xsolla_id || request.body?.game_xsolla_id;
    const status = request.query.status || request.body?.status;
    if (gameId) filter.game_xsolla_id = String(gameId);
    if (status) filter.status = String(status);

    const [transactions, total] = await Promise.all([
        Transaction.find(filter, projection).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Transaction.countDocuments(filter)
    ]);

    return response.status(200).send({
        status: 1,
        data: transactions,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        message: ''
    });
};

router.get('/api/v1/txns', currentUser, requireAuth, connectMongo, listTransactionsHandler);
router.post('/api/v1/txns/getall', currentUser, requireAuth, connectMongo, listTransactionsHandler);

export { router as manageTransactionsRouter };
