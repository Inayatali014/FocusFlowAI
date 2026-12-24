import mongoose from 'mongoose'

export const TASK_CATEGORIES = ['Work', 'Personal', 'Study', 'Health', 'Other']
export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent']
export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed']

const subtaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Subtask title is required'],
      trim: true,
      minlength: [1, 'Subtask title cannot be empty'],
      maxlength: [160, 'Subtask title cannot exceed 160 characters'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true, timestamps: true }
)

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Task owner is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title is required'],
      maxlength: [160, 'Task title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      enum: TASK_CATEGORIES,
      default: 'Work',
      index: true,
    },
    priority: {
      type: String,
      enum: TASK_PRIORITIES,
      default: 'Medium',
      index: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: 'To Do',
      index: true,
    },
    dueAt: {
      type: Date,
      default: null,
      index: true,
    },
    estimatedMinutes: {
      type: Number,
      default: 45,
      min: [5, 'Estimated duration must be at least 5 minutes'],
      max: [480, 'Estimated duration cannot exceed 480 minutes'],
    },
    subtasks: {
      type: [subtaskSchema],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 50,
        message: 'A task cannot have more than 50 subtasks.',
      },
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
)

taskSchema.index({ userId: 1, status: 1, dueAt: 1 })
taskSchema.index({ userId: 1, createdAt: -1 })

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)
