import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  done: { type: Boolean, default: false },
  category: { type: String, default: 'Général' },
  dueDate: { type: Date, default: null },
  assignedTo: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const Task = mongoose.model('Task', TaskSchema);