import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { setupSockets } from './sockets/index.js';
import { logger } from './utils/logger.js';

await connectDB();

const app = createApp();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true } });
app.set('io', io);
setupSockets(io);

const port = process.env.PORT || 5000;
server.listen(port, () => logger.info(`PulseWorks API listening on ${port}`));
