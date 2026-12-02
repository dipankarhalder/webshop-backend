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
import { internalPaymentRouter } from './routes/internal-payment';

import { txnCrudActionsRouter } from './routes/crud-actions';
import { SERVICE_NAME } from './constants';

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

app.use(internalPaymentRouter);
app.use(manageTransactionsRouter);
app.use(getTransactionRouter);
app.use(createTransactionRouter);
app.use(txnCrudActionsRouter);
app.use(createPingRouter(SERVICE_NAME));

app.use(errorHandler);

export { app };
