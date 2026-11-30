import express, {Request, Response, NextFunction} from 'express';
import 'express-async-error';
import {json} from 'body-parser';
import cors from 'cors';
import cookieSession from 'cookie-session';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';
/*********************************************** */
/********** Routers as middlewire ****************/
/*********************************************** */
import {manageGameRouter} from './routes/manage-games';
import {getGameRouter} from './routes/get-game';
import {syncGameRouter} from './routes/sync-games';
import {updateGameRouter} from './routes/update-game';
import {updateFileRouter} from './routes/upload-file';
import { pingService } from './routes/ping';
/*********************************************** */
/*********************************************** */

const app = express();
app.set('trust proxy', true);
// app.use(cookieSession({
//     signed: false,
//     secure: false
// }));
app.use(json());
app.use(cors({
  credentials: true,
  origin: [
      'http://localhost:3000', 'http://localhost:8080', 'http://localhost:4200', 'http://localhost:4000', 'http://webshop-admin.godspeedgames.com'
  ]
}));
app.use((req, res, next) => {
    const allowedOrigins = ['http://127.0.0.1:3000', 'http://localhost:3000', 'http://webshop-admin.godspeedgames.com'];
    const origin: any = req.headers.origin;
    if (allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }

    //res.header("Access-Control-Allow-Origin", allowedOrigins);
    res.header("Access-Control-Allow-Credentials", "true");
    res.header(
      "Access-Control-Allow-Headers", 
      "Origin, X-Requested-With, Content-Type, Authorization"
    );
    if (req.method === 'OPTIONS') {
      res.header(
        'Access-Control-Allow-Methods', 
        'PUT, POST, PATCH, DELETE, GET'
      );
      return res.status(200).json({});
    }
    next();
});






app.use(cookieParser());

app.use(express.static('public'))

app.use(getGameRouter);
app.use(manageGameRouter);
app.use(syncGameRouter);
app.use(updateGameRouter);
app.use(updateFileRouter);
app.use(pingService);

export {app}
