import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import ActivityLog from '../models/ActivityLog.js';
import { logger } from '../utils/logger.js';

export async function listTasks(req, res) {
  const { search = '', status, priority, sort = '-updatedAt' } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;
  if (priority && priority !== 'all') filter.priority = priority;
  if (search) filter.$or = [{ title: new RegExp(search, 'i') }, { description: new RegExp(search, 'i') }];
  if (req.user.role !== 'admin') filter.$or = [{ createdBy: req.user._id }, { assignee: req.user._id }];
  const tasks = await Task.find(filter).populate('assignee createdBy', 'name email role').sort(sort);
  res.json(tasks);
}

export async function getTask(req, res) {
  const task = await Task.findById(req.params.id).populate('assignee createdBy', 'name email role');
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && ![task.createdBy?._id?.toString(), task.assignee?._id?.toString()].includes(req.user._id.toString())) {
    return res.status(403).json({ message: 'Not authorized to view this task' });
  }
  res.json(task);
}

export async function createTask(req, res) {
  const { title, description, status, priority, dueDate, assignee } = req.body;
  if (!title || title.length < 3) return res.status(400).json({ message: 'Title must be at least 3 characters' });
  const task = await Task.create({ title, description, status, priority, dueDate: dueDate || undefined, assignee: assignee || null, createdBy: req.user._id });
  await ActivityLog.create({ actor: req.user._id, action: 'created', entity: 'task', entityId: task._id, details: { title } });
  logger.info(`Task created ${task._id} by ${req.user.email}`);
  if (assignee) await Notification.create({ recipient: assignee, sender: req.user._id, type: 'assignment', title: 'New task assigned', message: title, task: task._id });
  req.app.get('io')?.emit('task:updated', { taskId: task._id, action: 'created' });
  res.status(201).json(task);
}

export async function updateTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role !== 'admin' && task.createdBy.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized to update this task' });
  const allowed = ['title', 'description', 'status', 'priority', 'dueDate', 'assignee'];
  for (const key of allowed) if (req.body[key] !== undefined) task[key] = req.body[key] || null;
  await task.save();
  await ActivityLog.create({ actor: req.user._id, action: 'updated', entity: 'task', entityId: task._id, details: req.body });
  logger.info(`Task updated ${task._id} by ${req.user.email}`);
  req.app.get('io')?.emit('task:updated', { taskId: task._id, action: 'updated' });
  res.json(task);
}

export async function deleteTask(req, res) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Only admins can delete tasks' });
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  await ActivityLog.create({ actor: req.user._id, action: 'deleted', entity: 'task', entityId: task._id, details: { title: task.title } });
  logger.info(`Task deleted ${task._id} by ${req.user.email}`);
  req.app.get('io')?.emit('task:updated', { taskId: task._id, action: 'deleted' });
  res.json({ message: 'Task deleted' });
}
