import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { logger } from '../utils/logger.js';

export async function listUsers(req, res) {
  if (req.user.role === 'admin') {
    return res.json(await User.find().select('-password').sort('name'));
  }
  res.json(await User.find({ status: 'active', _id: { $ne: req.user._id } }).select('_id name email role').sort('name'));
}

export async function updateUser(req, res) {
  const allowed = {};
  if (req.body.name) allowed.name = req.body.name;
  if (req.body.role && ['admin', 'member'].includes(req.body.role)) allowed.role = req.body.role;
  if (req.body.status && ['active', 'inactive'].includes(req.body.status)) allowed.status = req.body.status;
  if (req.body.password?.length >= 8) allowed.password = await bcrypt.hash(req.body.password, 12);
  const user = await User.findByIdAndUpdate(req.params.id, allowed, { new: true, runValidators: true }).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  logger.info(`Admin ${req.user.email} updated user ${user.email}`);
  res.json(user);
}
