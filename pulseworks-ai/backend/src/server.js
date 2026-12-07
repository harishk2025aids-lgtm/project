import 'dotenv/config';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import routes from './routes/index.js';
import { setupSockets } from './sockets/index.js';
import { logger } from './utils/logger.js';

await connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true } });
app.set('io', io);
setupSockets(io);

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

const port = process.env.PORT || 5000;
server.listen(port, () => logger.info(`PulseWorks API listening on ${port}`));
