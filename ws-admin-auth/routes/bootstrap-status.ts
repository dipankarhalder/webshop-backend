import express, { Request, Response } from 'express';
import { connectMongo, AdminUser } from '@webshop/common';

const router = express.Router();

router.get(
    '/api/v1/auth/bootstrap-status',
    connectMongo,
    async (_request: Request, response: Response) => {
        const count = await AdminUser.countDocuments({});
        return response.status(200).send({
            status: 1,
            data: {
                hasAdmin: count > 0
            },
            message: ''
        });
    }
);

export { router as bootstrapStatusRouter };
