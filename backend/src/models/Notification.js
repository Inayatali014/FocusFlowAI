import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['warning', 'ai', 'success'],
      default: 'ai',
    },
    unread: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Notification =
  mongoose.models.Notification ||
  mongoose.model('Notification', notificationSchema)
