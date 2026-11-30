import express, { Request, Response } from 'express';
import { currentUser, connectMongo, AdminUser } from '@webshop/common';

const router = express.Router();

router.post('/api/v1/auth/signout', currentUser, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser?.admin_user_id) {
        await AdminUser.findByIdAndUpdate(request.currentUser.admin_user_id, {
            refresh_token: null
        });
    }

    response.clearCookie('refreshToken');
    return response.status(200).send({
        status: 1,
        data: [],
        message: 'Signed out successfully.'
    });
});

export { router as signoutUserRouter };
