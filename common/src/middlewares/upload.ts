import fs from 'fs';
import path from 'path';
import express, { Request } from 'express';
import multer, { FileFilterCallback } from 'multer';
import sharp from 'sharp';
import { BadRequestError } from '../errors';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.doc', '.docx', '.pdf']);
const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/pdf'
]);

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);

const hasValidMagicBytes = async (filePath: string, ext: string): Promise<boolean> => {
    const fd = await fs.promises.open(filePath, 'r');
    try {
        const buffer = Buffer.alloc(8);
        const { bytesRead } = await fd.read(buffer, 0, 8, 0);
        if (bytesRead < 4) return false;

        if (ext === '.jpg' || ext === '.jpeg') {
            return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
        }
        if (ext === '.png') {
            return (
                buffer[0] === 0x89 &&
                buffer[1] === 0x50 &&
                buffer[2] === 0x4e &&
                buffer[3] === 0x47
            );
        }
        if (ext === '.pdf') {
            return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
        }
        if (ext === '.doc') {
            return (
                buffer[0] === 0xd0 &&
                buffer[1] === 0xcf &&
                buffer[2] === 0x11 &&
                buffer[3] === 0xe0
            );
        }
        if (ext === '.docx') {
            return (
                buffer[0] === 0x50 &&
                buffer[1] === 0x4b &&
                buffer[2] === 0x03 &&
                buffer[3] === 0x04
            );
        }
        return false;
    } finally {
        await fd.close();
    }
};

export const createUploadMiddleware = (destinationDir = './public/images') => {
    if (!fs.existsSync(destinationDir)) {
        fs.mkdirSync(destinationDir, { recursive: true });
    }

    const storageEngine = multer.diskStorage({
        destination: (_req, _file, cb) => {
            cb(null, destinationDir);
        },
        filename: (_req, file, cb) => {
            const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
            cb(null, `${Date.now()}--${safeName}`);
        }
    });

    const fileFilter = (
        _req: Request,
        file: Express.Multer.File,
        cb: FileFilterCallback
    ) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (ALLOWED_EXTENSIONS.has(ext) && ALLOWED_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new BadRequestError('Only .jpg, .jpeg, .png, .doc, .docx, and .pdf files are allowed.'));
        }
    };

    const maxSizeMb = Number(process.env.MAX_UPLOAD_SIZE_MB || 10);

    return multer({
        storage: storageEngine,
        fileFilter,
        limits: {
            fileSize: maxSizeMb * 1024 * 1024
        }
    });
};

export const verifyAndOptimizeUploadedFile = async (
    file: Express.Multer.File
): Promise<string> => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isValidSignature = await hasValidMagicBytes(file.path, ext);
    if (!isValidSignature) {
        await fs.promises.unlink(file.path).catch(() => {});
        throw new BadRequestError('Invalid file content: file signature does not match extension.');
    }

    if (IMAGE_EXTENSIONS.has(ext)) {
        const tempPath = `${file.path}.opt`;
        const pipeline = sharp(file.path).rotate().resize(1920, 1920, {
            fit: 'inside',
            withoutEnlargement: true
        });

        if (ext === '.png') {
            await pipeline.png({ compressionLevel: 8 }).toFile(tempPath);
        } else {
            await pipeline.jpeg({ quality: 85, mozjpeg: true }).toFile(tempPath);
        }

        await fs.promises.rename(tempPath, file.path);
    }

    return file.filename;
};

export const deleteUploadedFile = async (
    filename: string,
    destinationDir = './public/images'
): Promise<boolean> => {
    const safeFilename = path.basename(filename);
    const fullPath = path.join(destinationDir, safeFilename);
    if (!fs.existsSync(fullPath)) {
        return false;
    }
    await fs.promises.unlink(fullPath);
    return true;
};

export const buildUploadedFileUrl = (
    request: Request,
    filename: string,
    mediaPathPrefix = '/images'
): string => {
    if (process.env.UPLOAD_BASE_URL) {
        return `${process.env.UPLOAD_BASE_URL.replace(/\/+$/, '')}/${filename}`;
    }
    const normalizedPrefix = mediaPathPrefix.startsWith('/')
        ? mediaPathPrefix.replace(/\/+$/, '')
        : `/${mediaPathPrefix.replace(/\/+$/, '')}`;
    return `${request.protocol}://${request.get('host')}${normalizedPrefix}/${filename}`;
};

export const createStaticMediaMiddleware = (publicDir = 'public') =>
    express.static(publicDir, {
        maxAge: '30d',
        immutable: true,
        etag: true
    });
