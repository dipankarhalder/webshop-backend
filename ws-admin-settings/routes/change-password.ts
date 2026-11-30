import express, { Request, Response } from 'express';
import md5 from 'md5';
import { body } from 'express-validator';

import { currentUser } from '../middlewares/current-user';
import { validateRequest } from '../middlewares/validate-request';
import { connectMongo } from '../middlewares/mongo-connect';
import { AdminUser } from '../models/admin-user';

const router = express.Router();

router.post('/api/v1/settings/change-password', [
    body('password')
        .trim()
        .notEmpty()
        .withMessage('Please provide your password.'),
    body('confirm_password')
        .trim()
        .notEmpty()
        .withMessage('Please provide confirm password.')
], currentUser, validateRequest, connectMongo, async (request: Request, response: Response) => {
    if (request.currentUser == null) {
        return response.status(401).send({
            status: 0,
            data: [],
            message: 'Unauthorized Access'
        });
    }

    const { password, confirm_password } = request.body;
    const hashed_password = md5(password);
    const hashed_confirm_password = md5(confirm_password);

    if (hashed_password !== hashed_confirm_password) {
        return response.status(400).send({
            status: 0,
            data: [],
            message: 'Password and confirm password mismatch'
        });
    }

    try {
        const updatedUser = await AdminUser.findByIdAndUpdate(
            request.currentUser.admin_user_id,
            { admin_user_password: hashed_password },
            { new: true }
        );

        if (updatedUser) {
            return response.status(200).send({
                status: 1,
                data: [],
                message: 'Password has been changed succesfully.'
            });
        } else {
            return response.status(500).send({
                status: 0,
                data: [],
                message: 'ERROR: There is some technical error, please contact the API team.'
            }).end();
        }
    } catch (error) {
        return response.status(500).send('ERROR: Some issue related to DB query').end();
    }
});

export { router as changePasswordRouter };
