import 'dotenv/config';
import mongoose from 'mongoose';
import { startService } from '@webshop/common';
import { app } from './app';
import { SERVICE_NAME } from './constants';

startService(app, SERVICE_NAME, mongoose);
