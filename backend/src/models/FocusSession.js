import mongoose from 'mongoose'

const focusSessionSchema = new mongoose.Schema(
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
    plannedSeconds: { type: Number, required: true, min: 60 },
    elapsedSeconds: { type: Number, default: 0, min: 0 },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

export const FocusSession =
  mongoose.models.FocusSession ||
  mongoose.model('FocusSession', focusSessionSchema)
