import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import routes from './routes/index.js';
import { logger } from './utils/logger.js';

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use('/api', routes);
  app.use((error, req, res, next) => {
    logger.error(error.stack || error.message);
    if (error.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Maximum file size is 5 MB' });
    res.status(error.status || 500).json({ message: error.message || 'Server error' });
  });
  return app;
}
