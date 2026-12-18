import mongoose from 'mongoose'

const scheduleBlockSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      default: null,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: 'Deep Focus Block', trim: true },
    blockType: {
      type: String,
      enum: ['Deep Focus', 'Meeting', 'AI Block', 'Shallow Work'],
      default: 'Deep Focus',
    },
    status: {
      type: String,
      enum: ['Active', 'Upcoming', 'AI Block', 'Completed'],
      default: 'Upcoming',
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    durationLabel: { type: String, default: '45m' },
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
)

export const ScheduleBlock =
  mongoose.models.ScheduleBlock ||
  mongoose.model('ScheduleBlock', scheduleBlockSchema)
