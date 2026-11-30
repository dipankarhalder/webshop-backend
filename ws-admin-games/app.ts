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

import { manageGameRouter } from './routes/manage-games';
import { getGameRouter } from './routes/get-game';
import { syncGameRouter } from './routes/sync-games';
import { updateGameRouter } from './routes/update-game';
import { updateFileRouter } from './routes/upload-file';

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
app.use('/images', createStaticMediaMiddleware('public/images'));
app.use('/api/v1/games/images', createStaticMediaMiddleware('public/images'));

app.use(getGameRouter);
app.use(manageGameRouter);
app.use(syncGameRouter);
app.use(updateGameRouter);
app.use(updateFileRouter);
app.use(createPingRouter('ws-admin-games'));

app.use(errorHandler);

export { app };
