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

import { addAttributeRouter } from './routes/add-attribute';
import { addAttributeValuesRouter } from './routes/add-attribute-values';
import { getAttributesByGameRouter } from './routes/manage-attribute';
import { getAttributeByIdRouter } from './routes/get-attributes-byid';

import { attributeCrudActionsRouter } from './routes/crud-actions';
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

app.use(addAttributeRouter);
app.use(addAttributeValuesRouter);
app.use(getAttributesByGameRouter);
app.use(getAttributeByIdRouter);
app.use(attributeCrudActionsRouter);
app.use(createPingRouter(SERVICE_NAME));

app.use(errorHandler);

export { app };
