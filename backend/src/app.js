import express from 'express';
import cookieParser from 'cookie-parser';
import apiRoutes from './routes/index.js';
import { ensureDatabase } from './services/storage.service.js';
import {
  apiLimiter,
  securityCors,
  securityHelmet,
} from './middleware/security.js';
import { sanitizeInput } from './middleware/validate.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

await ensureDatabase();

export const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(securityHelmet);
app.use(securityCors);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(sanitizeInput);

app.use('/api', apiLimiter, apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
