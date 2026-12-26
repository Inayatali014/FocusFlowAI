import mongoose from 'mongoose'

const recommendationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    why: { type: String, default: '', trim: true },
    benefit: { type: String, default: '', trim: true },
    actionHint: { type: String, default: '', trim: true },
  },
  { _id: false }
)

const proposedActionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'create_task',
        'update_priority',
        'update_deadline',
        'schedule_task',
        'add_subtasks',
      ],
      required: true,
    },
    label: { type: String, required: true, trim: true },
    summary: { type: String, default: '', trim: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} },
    applied: { type: Boolean, default: false },
    appliedAt: { type: Date, default: null },
  },
  { _id: false }
)

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: { type: String, required: true, trim: true },
    recommendations: { type: [recommendationSchema], default: [] },
    proposedActions: { type: [proposedActionSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const coachConversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New coaching chat',
      trim: true,
      maxlength: 120,
    },
    messages: { type: [messageSchema], default: [] },
  },
  { timestamps: true }
)

coachConversationSchema.index({ userId: 1, updatedAt: -1 })

export const CoachConversation =
  mongoose.models.CoachConversation ||
  mongoose.model('CoachConversation', coachConversationSchema)
