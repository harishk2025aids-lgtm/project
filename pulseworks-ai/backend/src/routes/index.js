import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import * as tasks from '../controllers/taskController.js';
import * as users from '../controllers/userController.js';
import * as ai from '../controllers/aiController.js';
import * as dashboard from '../controllers/dashboardController.js';
import * as uploads from '../controllers/uploadController.js';
import { auth as protect, requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';
import Message from '../models/Message.js';

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

router.post('/auth/register', loginLimiter, auth.register);
router.post('/auth/login', loginLimiter, auth.login);
router.post('/auth/logout', protect, auth.logout);
router.get('/auth/me', protect, auth.me);

router.get('/dashboard', protect, dashboard.getDashboard);
router.get('/analytics', protect, dashboard.getAnalytics);

router.get('/users', protect, users.listUsers);
router.patch('/users/:id', protect, requireAdmin, users.updateUser);

router.get('/tasks', protect, tasks.listTasks);
router.post('/tasks', protect, tasks.createTask);
router.get('/tasks/:id', protect, tasks.getTask);
router.patch('/tasks/:id', protect, tasks.updateTask);
router.delete('/tasks/:id', protect, tasks.deleteTask);
router.post('/tasks/:id/attachments', protect, upload.single('file'), uploads.uploadAttachment);
router.delete('/tasks/:id/attachments/:attachmentId', protect, uploads.deleteAttachment);
router.post('/tasks/:id/summarize', protect, ai.summarize);
router.post('/tasks/:id/ask', protect, ai.askDocuments);
router.post('/chat/assistant', protect, ai.chatAssistant);

router.get('/notifications', protect, async (req, res) => res.json(await Notification.find({ recipient: req.user._id }).populate('sender', 'name').sort('-createdAt')));
router.patch('/notifications/:id/read', protect, async (req, res) => res.json(await Notification.findOneAndUpdate({ _id: req.params.id, recipient: req.user._id }, { read: true }, { new: true })));
router.get('/activity', protect, async (req, res) => res.json(await ActivityLog.find().populate('actor', 'name').sort('-createdAt').limit(30)));
router.get('/messages/:userId', protect, async (req, res) => res.json(await Message.find({ $or: [{ sender: req.user._id, recipient: req.params.userId }, { sender: req.params.userId, recipient: req.user._id }] }).populate('sender recipient', 'name').sort('createdAt')));

export default router;
