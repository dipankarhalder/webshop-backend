import express, { Request, Response } from 'express';
import {
    currentUser,
    requireAuth,
    createUploadMiddleware,
    verifyAndOptimizeUploadedFile,
    deleteUploadedFile,
    buildUploadedFileUrl
} from '@webshop/common';
import { MEDIA_PREFIX, UPLOAD_DIR } from '../constants';

const router = express.Router();
const upload = createUploadMiddleware(UPLOAD_DIR);

router.post(
    ['/api/v1/currency/upload', '/api/v1/upload/single'],
    currentUser,
    requireAuth,
    upload.single('currency_image'),
    async (request: Request, response: Response) => {
        if (!request.file) {
            return response.status(400).send({
                status: 0,
                image_url: '',
                message: 'File upload error: no valid file provided.'
            });
        }

        const filename = await verifyAndOptimizeUploadedFile(request.file);

        return response.status(200).send({
            status: 1,
            image_url: buildUploadedFileUrl(request, filename, MEDIA_PREFIX),
            message: ''
        });
    }
);

router.delete(
    '/api/v1/currency/upload/:filename',
    currentUser,
    requireAuth,
    async (request: Request, response: Response) => {
        const deleted = await deleteUploadedFile(String(request.params.filename), './public/images');
        return response.status(deleted ? 200 : 404).send({
            status: deleted ? 1 : 0,
            data: [],
            message: deleted ? 'File deleted successfully.' : 'File not found.'
        });
    }
);

export { router as uploadFileRouter };
