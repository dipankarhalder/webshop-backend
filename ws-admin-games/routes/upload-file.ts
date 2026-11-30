import express, { Request, Response } from 'express';
import {
    currentUser,
    requireAuth,
    createUploadMiddleware,
    verifyAndOptimizeUploadedFile,
    deleteUploadedFile,
    buildUploadedFileUrl
} from '@webshop/common';
import { MAX_SLIDER_IMAGES, MEDIA_PREFIX, UPLOAD_DIR } from '../constants';

const router = express.Router();
const upload = createUploadMiddleware(UPLOAD_DIR);

router.post(
    '/api/v1/upload/single',
    currentUser,
    requireAuth,
    upload.single('game_banner_image'),
    async (request: Request, response: Response) => {
        if (!request.file) {
            return response.status(400).send({
                status: 0,
                image_url: '',
                message: 'Image upload error: no valid file provided.'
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

router.post(
    '/api/v1/upload/multiple',
    currentUser,
    requireAuth,
    upload.array('home_slider_images', MAX_SLIDER_IMAGES),
    async (request: Request, response: Response) => {
        const files = (request.files as Express.Multer.File[]) || [];
        const images: string[] = [];

        for (const file of files) {
            const filename = await verifyAndOptimizeUploadedFile(file);
            images.push(buildUploadedFileUrl(request, filename, MEDIA_PREFIX));
        }

        return response.status(200).send({
            status: 1,
            image_url: images,
            message: ''
        });
    }
);

router.delete(
    '/api/v1/upload/:filename',
    currentUser,
    requireAuth,
    async (request: Request, response: Response) => {
        const deleted = await deleteUploadedFile(String(request.params.filename), UPLOAD_DIR);
        return response.status(deleted ? 200 : 404).send({
            status: deleted ? 1 : 0,
            data: [],
            message: deleted ? 'File deleted successfully.' : 'File not found.'
        });
    }
);

export { router as updateFileRouter };
