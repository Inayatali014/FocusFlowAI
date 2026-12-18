import mongoose from 'mongoose'

const aiRecommendationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      index: true,
    },
    title: { type: String, required: true, trim: true },
    rationale: { type: String, required: true, trim: true },
    impactLabel: { type: String, default: '+30m saved' },
    status: {
      type: String,
      enum: ['Active', 'Applied', 'Dismissed'],
      default: 'Active',
    },
  },
  { timestamps: true }
)

export const AiRecommendation =
  mongoose.models.AiRecommendation ||
  mongoose.model('AiRecommendation', aiRecommendationSchema)
