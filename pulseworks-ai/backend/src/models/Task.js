import mongoose from 'mongoose';

const attachmentSchema = new mongoose.Schema({
  name: String,
  url: String,
  publicId: String,
  size: Number,
  type: String
}, { _id: true });

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, default: '' },
  status: { type: String, enum: ['todo', 'doing', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: Date,
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attachments: [attachmentSchema],
  aiSummary: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
