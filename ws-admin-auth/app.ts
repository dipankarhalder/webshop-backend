import express from 'express';
import 'express-async-error';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import {
    httpLogger,
    errorHandler,
    getAllowedOrigins,
    createPingRouter,
    compressionMiddleware,
    sanitizeInput
} from '@webshop/common';

import { signInRouter } from './routes/signin';
import { signUpRouter } from './routes/signup';
import { refreshTokenRouter } from './routes/refresh-token';
import { currentUserRouter } from './routes/current-user';
import { signoutUserRouter } from './routes/signout';

const app = express();
app.set('trust proxy', 1);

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

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Number(process.env.AUTH_RATE_LIMIT_MAX || 30),
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        status: 0,
        data: [],
        message: 'Too many authentication attempts, please try again later.'
    }
});

app.use('/api/v1/auth/signin', authLimiter);
app.use('/api/v1/auth/signup', authLimiter);

app.use(signInRouter);
app.use(signUpRouter);
app.use(refreshTokenRouter);
app.use(currentUserRouter);
app.use(signoutUserRouter);
app.use(createPingRouter('ws-admin-auth'));

app.use(errorHandler);

export { app };
