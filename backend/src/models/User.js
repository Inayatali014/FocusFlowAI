import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    roleTitle: { type: String, default: 'Product Lead', trim: true },
    dailyFocusGoalMinutes: { type: Number, default: 300, min: 30, max: 720 },
    peakWindowStart: { type: String, default: '09:00' },
    peakWindowEnd: { type: String, default: '11:30' },
  },
  { timestamps: true }
)

export const User = mongoose.models.User || mongoose.model('User', userSchema)
