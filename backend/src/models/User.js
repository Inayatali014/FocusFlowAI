import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      select: false,
    },
    roleTitle: {
      type: String,
      default: 'Product Lead',
      trim: true,
      maxlength: [60, 'Role title cannot exceed 60 characters'],
    },
    dailyFocusGoalMinutes: {
      type: Number,
      default: 300,
      min: [60, 'Daily focus goal must be at least 60 minutes'],
      max: [720, 'Daily focus goal cannot exceed 720 minutes'],
    },
    peakWindowStart: {
      type: String,
      default: '09:00',
      match: [/^\d{2}:\d{2}$/, 'Peak window start must use HH:MM format'],
    },
    peakWindowEnd: {
      type: String,
      default: '11:30',
      match: [/^\d{2}:\d{2}$/, 'Peak window end must use HH:MM format'],
    },
  },
  { timestamps: true }
)

export const User = mongoose.models.User || mongoose.model('User', userSchema)
