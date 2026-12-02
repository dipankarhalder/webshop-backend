import { bundleCrudActionsRouter } from './routes/crud-actions';
import express from 'express';
import 'express-async-error';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import {
    httpLogger,
    errorHandler,
    getAllowedOrigins,
    createPingRouter,
    compressionMiddleware,
    sanitizeInput,
    createStaticMediaMiddleware
} from '@webshop/common';

import { addBundleRouter } from './routes/add-bundle';
import { getBundleByGameRouter } from './routes/get-bundles-bygame';
import { getBundleByIdRouter } from './routes/get-bundle-byid';
import { updateBundleRouter } from './routes/update-bundle';
import { uploadFileRouter } from './routes/upload-file';

import { MEDIA_PREFIX, SERVICE_NAME, STATIC_IMAGES_ROUTE, UPLOAD_DIR } from './constants';

const app = express();
app.set('trust proxy', true);

app.use(helmet());
app.use(compressionMiddleware());
app.use(httpLogger);
app.use(cors({
    credentials: true,
    origin: getAllowedOrigins()
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(sanitizeInput);
app.use(STATIC_IMAGES_ROUTE, createStaticMediaMiddleware(UPLOAD_DIR));
app.use(MEDIA_PREFIX, createStaticMediaMiddleware(UPLOAD_DIR));

app.use(addBundleRouter);
app.use(getBundleByGameRouter);
app.use(getBundleByIdRouter);
app.use(updateBundleRouter);
app.use(uploadFileRouter);
app.use(bundleCrudActionsRouter);
app.use(createPingRouter(SERVICE_NAME));

app.use(errorHandler);

export { app };
