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

import { uploadFileRouter } from './routes/upload-file';
import { addVirtualCurrencyRouter } from './routes/add-virtual-currency';
import { getCurrenciesByGameRouter } from './routes/get-currencies-bygame';
import { getCurrencyByIdRouter } from './routes/get-currency-byid';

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
app.use('/api/v1/currency/images', createStaticMediaMiddleware('public/images'));

app.use(uploadFileRouter);
app.use(addVirtualCurrencyRouter);
app.use(getCurrenciesByGameRouter);
app.use(getCurrencyByIdRouter);
app.use(createPingRouter('ws-admin-currency'));

app.use(errorHandler);

export { app };
