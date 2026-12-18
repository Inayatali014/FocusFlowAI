import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    category: { type: String, default: 'Focus', trim: true },
    estimatedMinutes: { type: Number, default: 45, min: 5, max: 480 },
    dueAt: { type: Date },
    dueLabel: { type: String, default: 'No due date' },
    deadlineStatus: {
      type: String,
      enum: ['High Risk', 'Due Soon', 'On Track'],
      default: 'On Track',
    },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date, default: null },
    deepWork: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)
