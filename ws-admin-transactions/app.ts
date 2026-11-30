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
    sanitizeInput
} from '@webshop/common';

import { manageTransactionsRouter } from './routes/manage-transactions';
import { getTransactionRouter } from './routes/get-transaction';
import { createTransactionRouter } from './routes/create-transaction';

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

app.use(manageTransactionsRouter);
app.use(getTransactionRouter);
app.use(createTransactionRouter);
app.use(createPingRouter('ws-admin-transactions'));

app.use(errorHandler);

export { app };
