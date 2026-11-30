import 'dotenv/config';
import { startService } from '@webshop/common';
import { app } from './app';
import { SERVICE_NAME } from './constants';

startService(app, SERVICE_NAME);
