import Task from '../models/Task.js';
import { configureCloudinary } from '../config/cloudinary.js';

export async function uploadAttachment(req, res) {
  if (!req.file) return res.status(400).json({ message: 'A valid file of 5 MB or less is required' });
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (!process.env.CLOUDINARY_CLOUD_NAME) return res.status(503).json({ message: 'Cloudinary is not configured' });
  const cloudinary = configureCloudinary();
  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ resource_type: 'auto', folder: 'pulseworks/tasks' }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
    stream.end(req.file.buffer);
  });
  task.attachments.push({ name: req.file.originalname, url: result.secure_url, publicId: result.public_id, size: req.file.size, type: req.file.mimetype });
  await task.save();
  res.status(201).json(task.attachments.at(-1));
}

export async function deleteAttachment(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  const attachment = task.attachments.id(req.params.attachmentId);
  if (!attachment) return res.status(404).json({ message: 'Attachment not found' });
  if (process.env.CLOUDINARY_CLOUD_NAME && attachment.publicId) {
    await configureCloudinary().uploader.destroy(attachment.publicId);
  }
  task.attachments.pull(attachment._id);
  await task.save();
  res.json({ message: 'Attachment deleted' });
}
