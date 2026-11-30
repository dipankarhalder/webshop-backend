import express, { Request, Response } from 'express';
import {
    connectMongo,
    currentUser,
    requireAuth,
    parsePagination
} from '@webshop/common';
import { ShopUser } from '../models/user';

const router = express.Router();

const listUsersHandler = async (request: Request, response: Response) => {
    const { page, limit, skip, projection } = parsePagination(request.query, request.body);
    const filter: Record<string, unknown> = {};

    const isTagged = request.query.is_tagged ?? request.body?.is_tagged;
    const status = request.query.status ?? request.body?.status;
    if (isTagged !== undefined) {
        filter.is_tagged = isTagged === 'true' || isTagged === true;
    }
    if (status) {
        filter.status = String(status);
    }

    const [users, total] = await Promise.all([
        ShopUser.find(filter, projection).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        ShopUser.countDocuments(filter)
    ]);

    return response.status(200).send({
        status: 1,
        data: users,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
        message: ''
    });
};

router.get('/api/v1/users', currentUser, requireAuth, connectMongo, listUsersHandler);
router.post('/api/v1/users/getall', currentUser, requireAuth, connectMongo, listUsersHandler);

export { router as manageUsersRouter };
