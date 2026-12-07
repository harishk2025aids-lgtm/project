import { protectSocket } from '../middleware/auth.js';
import Message from '../models/Message.js';
import { logger } from '../utils/logger.js';

export function setupSockets(io) {
  io.use(protectSocket);
  io.on('connection', socket => {
    socket.join(socket.userId);
    io.emit('presence:update', { userId: socket.userId, online: true });
    socket.on('message:send', async ({ recipient, text }) => {
      if (!recipient || !text?.trim()) return;
      const message = await Message.create({ sender: socket.userId, recipient, text: text.trim() });
      const payload = await message.populate('sender recipient', 'name');
      io.to(recipient).to(socket.userId).emit('message:new', payload);
    });
    socket.on('disconnect', () => io.emit('presence:update', { userId: socket.userId, online: false }));
  });
  logger.info('Socket.IO initialized');
}
