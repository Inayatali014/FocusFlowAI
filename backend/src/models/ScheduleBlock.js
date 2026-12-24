import mongoose from 'mongoose'

export const SCHEDULE_ITEM_TYPES = ['task', 'time_block']
export const TIME_BLOCK_TYPES = [
  'Focus Session',
  'Break',
  'Personal',
  'Meeting',
  'Other',
]
export const SCHEDULE_STATUSES = ['Scheduled', 'Active', 'Completed', 'Missed']

const scheduleBlockSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner userId is required'],
      index: true,
    },
    itemType: {
      type: String,
      enum: SCHEDULE_ITEM_TYPES,
      default: 'time_block',
      required: true,
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [1, 'Title is required'],
      maxlength: [160, 'Title cannot exceed 160 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    blockType: {
      type: String,
      enum: TIME_BLOCK_TYPES,
      default: 'Focus Session',
    },
    date: {
      type: String,
      required: [true, 'Date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must use YYYY-MM-DD format'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time (HH:MM) is required'],
      match: [/^\d{2}:\d{2}$/, 'Start time must use HH:MM format'],
    },
    endTime: {
      type: String,
      required: [true, 'End time (HH:MM) is required'],
      match: [/^\d{2}:\d{2}$/, 'End time must use HH:MM format'],
    },
    startMinutes: {
      type: Number,
      required: true,
      min: 0,
      max: 1439,
    },
    endMinutes: {
      type: Number,
      required: true,
      min: 1,
      max: 1440,
    },
    startAt: {
      type: Date,
      default: null,
    },
    endAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: SCHEDULE_STATUSES,
      default: 'Scheduled',
    },
    fixed: {
      type: Boolean,
      default: false,
    },
    aiSuggested: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

scheduleBlockSchema.index({ userId: 1, date: 1, startMinutes: 1 })
scheduleBlockSchema.index(
  { userId: 1, taskId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      itemType: 'task',
      taskId: { $type: 'objectId' },
    },
  }
)

export const ScheduleBlock =
  mongoose.models.ScheduleBlock ||
  mongoose.model('ScheduleBlock', scheduleBlockSchema)
