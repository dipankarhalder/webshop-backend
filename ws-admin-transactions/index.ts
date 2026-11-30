import 'dotenv/config';
import { startService } from '@webshop/common';
import { app } from './app';

startService(app, 'ws-admin-transactions');
