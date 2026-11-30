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

import { addVirtualItemRouter } from './routes/add-virtual-items';
import { getItemsByGameRouter } from './routes/get-items-bygame';
import { getItemByIdRouter } from './routes/get-items-byid';
import { uploadFileRouter } from './routes/upload-file';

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
app.use('/api/v1/items/images', createStaticMediaMiddleware('public/images'));

app.use(addVirtualItemRouter);
app.use(getItemsByGameRouter);
app.use(getItemByIdRouter);
app.use(uploadFileRouter);
app.use(createPingRouter('ws-admin-items'));

app.use(errorHandler);

export { app };
