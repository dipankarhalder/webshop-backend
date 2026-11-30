import express, { Request, Response } from 'express';
import md5 from 'md5';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';

import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { AdminUser } from '../models/admin-user';

const router = express.Router();

router.post('/api/v1/auth/signin', [
    body('admin_email')
        .isEmail()
        .withMessage('Please provide a valid email.'),
    body('admin_password')
        .trim()
        .notEmpty()
        .isLength({ min: 4, max: 20 })
        .withMessage('Please provide a valid password.')
], validateRequest, connectMongo, async (request: Request, response: Response) => {
    const { admin_email, admin_password } = request.body;
    try {
        const user = await AdminUser.findOne({
            admin_user_email: admin_email.toLowerCase(),
            admin_user_password: md5(admin_password)
        });

        if (user) {
            const adminUserId = user._id.toString();
            const userjwt = jwt.sign({
                admin_user_id: adminUserId,
                admin_user_email: user.admin_user_email
            }, process.env.JWT_KEY || 'gsg-webshop-xsolla');

            return response.status(200).send({
                status: 1,
                data: {
                    admin_user_id: adminUserId,
                    admin_user_email: user.admin_user_email,
                    token: userjwt
                },
                message: ''
            });
        } else {
            return response.status(404).send({
                status: 0,
                data: [],
                message: 'Invalid Credentials'
            });
        }
    } catch (error) {
        console.error(error);
        return response.status(500).send('Unable to load page. Please check the application logs for more details.').end();
    }
});

export { router as signInRouter };
