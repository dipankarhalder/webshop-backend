import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import sharp from 'sharp';
import {
    sanitizeInput,
    validateRequest,
    currentUser,
    requireAuth,
    parsePagination,
    errorHandler,
    verifyAndOptimizeUploadedFile,
    getAccessTokenSecret
} from '../index';

describe('@webshop/common middlewares & utilities', () => {
    test('sanitizeInput strips $ and . keys to prevent NoSQL injection', async () => {
        const app = express();
        app.use(express.json());
        app.use(sanitizeInput);
        app.post('/test', (req, res) => res.status(200).send(req.body));

        const res = await request(app)
            .post('/test')
            .send({ email: 'admin@test.com', $ne: 'hacked', 'nested.key': 'bad', nested: { $gt: 0, ok: 1 } });

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ email: 'admin@test.com', nested: { ok: 1 } });
    });

    test('validateRequest returns 400 with field errors when validation fails', async () => {
        const app = express();
        app.use(express.json());
        app.post('/test', [body('email').isEmail().withMessage('Invalid email')], validateRequest, (_req: express.Request, res: express.Response) => {
            res.status(200).send({ status: 1 });
        });

        const res = await request(app).post('/test').send({ email: 'not-an-email' });
        expect(res.status).toBe(400);
        expect(res.body.status).toBe(0);
        expect(res.body.message).toBe('Invalid email');
    });

    test('currentUser & requireAuth accept valid Bearer JWT and reject invalid JWT safely', async () => {
        const app = express();
        app.get('/protected', currentUser, requireAuth, (req, res) => {
            res.status(200).send({ status: 1, user: req.currentUser });
        });

        const invalidRes = await request(app)
            .get('/protected')
            .set('Authorization', 'Bearer invalid.jwt.token');
        expect(invalidRes.status).toBe(401);

        const token = jwt.sign(
            { admin_user_id: '123', admin_user_email: 'admin@webshop.com' },
            getAccessTokenSecret(),
            { expiresIn: '5m' }
        );

        const validRes = await request(app)
            .get('/protected')
            .set('Authorization', `Bearer ${token}`);
        expect(validRes.status).toBe(200);
        expect(validRes.body.user.admin_user_email).toBe('admin@webshop.com');
    });

    test('parsePagination computes page, limit, skip, and projection', () => {
        const opts = parsePagination({ page: '2', limit: '25', fields: 'name,sku' });
        expect(opts).toEqual({
            page: 2,
            limit: 25,
            skip: 25,
            projection: { name: 1, sku: 1 }
        });
    });

    test('verifyAndOptimizeUploadedFile rejects spoofed magic bytes and optimizes valid PNG', async () => {
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'webshop-upload-test-'));

        const fakePngPath = path.join(tmpDir, 'fake.png');
        fs.writeFileSync(fakePngPath, 'not-actually-a-png');

        await expect(
            verifyAndOptimizeUploadedFile({
                originalname: 'fake.png',
                path: fakePngPath,
                filename: 'fake.png'
            } as Express.Multer.File)
        ).rejects.toThrow('Invalid file content');
        expect(fs.existsSync(fakePngPath)).toBe(false);

        const realPngPath = path.join(tmpDir, 'real.png');
        await sharp({
            create: { width: 100, height: 100, channels: 3, background: { r: 255, g: 0, b: 0 } }
        })
            .png()
            .toFile(realPngPath);

        const filename = await verifyAndOptimizeUploadedFile({
            originalname: 'real.png',
            path: realPngPath,
            filename: 'real.png'
        } as Express.Multer.File);

        expect(filename).toBe('real.png');
        expect(fs.existsSync(realPngPath)).toBe(true);

        fs.rmSync(tmpDir, { recursive: true, force: true });
    });

    test('errorHandler formats AppError cleanly', async () => {
        const app = express();
        app.get('/boom', () => {
            throw new Error('Unexpected failure');
        });
        app.use(errorHandler);

        const res = await request(app).get('/boom');
        expect(res.status).toBe(500);
        expect(res.body.status).toBe(0);
    });
});
