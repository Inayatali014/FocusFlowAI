import mongoose from 'mongoose'

const schedulingPreferenceSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    workingDays: {
      type: [Number],
      default: [1, 2, 3, 4, 5],
      validate: {
        validator: (days) =>
          Array.isArray(days) &&
          days.length >= 1 &&
          days.length <= 7 &&
          days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6),
        message: 'Working days must contain 1 to 7 integers between 0 (Sun) and 6 (Sat).',
      },
    },
    workStartTime: {
      type: String,
      default: '09:00',
      match: [/^\d{2}:\d{2}$/, 'Work start time must use HH:MM format'],
    },
    workEndTime: {
      type: String,
      default: '17:30',
      match: [/^\d{2}:\d{2}$/, 'Work end time must use HH:MM format'],
    },
    breakDurationMinutes: {
      type: Number,
      default: 15,
      min: [0, 'Break duration cannot be negative'],
      max: [60, 'Break duration cannot exceed 60 minutes'],
    },
    focusSessionMinutes: {
      type: Number,
      default: 60,
      min: [15, 'Focus session duration must be at least 15 minutes'],
      max: [180, 'Focus session duration cannot exceed 180 minutes'],
    },
    timezone: {
      type: String,
      default: 'UTC',
      trim: true,
      maxlength: [80, 'Time zone name is too long'],
    },
  },
  { timestamps: true }
)

export const SchedulingPreference =
  mongoose.models.SchedulingPreference ||
  mongoose.model('SchedulingPreference', schedulingPreferenceSchema)
