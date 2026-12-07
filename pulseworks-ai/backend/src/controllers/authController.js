import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { logger } from '../utils/logger.js';

function cookieOptions() {
  return { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name || !email || password?.length < 8) return res.status(400).json({ message: 'Valid name, email and 8-character password are required' });
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return res.status(409).json({ message: 'Email is already registered' });
  const passwordHash = await bcrypt.hash(password, 12);
  const count = await User.countDocuments();
  const user = await User.create({ name, email, password: passwordHash, role: count === 0 ? 'admin' : 'member' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, cookieOptions());
  logger.info(`User registered: ${user.email}`);
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password' });
  if (user.status !== 'active') return res.status(403).json({ message: 'Account is inactive' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, cookieOptions());
  logger.info(`Login: ${user.email}`);
  res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
}

export async function logout(req, res) {
  logger.info(`Logout: ${req.user.email}`);
  res.clearCookie('token', cookieOptions());
  res.json({ message: 'Logged out' });
}

export async function me(req, res) {
  res.json({ id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role, status: req.user.status });
}
