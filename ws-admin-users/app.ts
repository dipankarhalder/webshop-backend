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

import { manageUsersRouter } from './routes/manage-users';
import { getUserRouter } from './routes/get-user';
import { updateUserRouter } from './routes/update-user';
import { userAuthRouter } from './routes/user-auth';

import { userCrudActionsRouter } from './routes/crud-actions';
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

app.use(userAuthRouter);
app.use(manageUsersRouter);
app.use(getUserRouter);
app.use(updateUserRouter);
app.use(userCrudActionsRouter);
app.use(createPingRouter(SERVICE_NAME));

app.use(errorHandler);

export { app };
