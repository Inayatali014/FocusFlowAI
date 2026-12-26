import {
  applyCoachAction,
  createConversation,
  deleteConversation,
  evaluateWhatIfScenario,
  getCoachOverview,
  getConversation,
  listConversations,
  sendCoachMessage,
  updateCoachGoals,
} from '../services/coachService.js'

export async function getOverview(req, res, next) {
  try {
    const data = await getCoachOverview(req.userId)
    res.json(data)
  } catch (err) {
    next(err)
  }
}

export async function patchGoals(req, res, next) {
  try {
    const data = await updateCoachGoals(req.userId, req.body || {})
    res.json(data)
  } catch (err) {
    next(err)
  }
}

export async function getConversations(req, res, next) {
  try {
    const conversations = await listConversations(req.userId)
    res.json({ conversations })
  } catch (err) {
    next(err)
  }
}

export async function postConversation(req, res, next) {
  try {
    const conversation = await createConversation(req.userId, req.body?.title)
    res.status(201).json({ conversation })
  } catch (err) {
    next(err)
  }
}

export async function getConversationById(req, res, next) {
  try {
    const conversation = await getConversation(
      req.userId,
      req.params.conversationId
    )
    res.json({ conversation })
  } catch (err) {
    next(err)
  }
}

export async function removeConversation(req, res, next) {
  try {
    const deleted = await deleteConversation(
      req.userId,
      req.params.conversationId
    )
    res.json(deleted)
  } catch (err) {
    next(err)
  }
}

export async function postChat(req, res, next) {
  try {
    const result = await sendCoachMessage(req.userId, {
      conversationId: req.body?.conversationId,
      message: req.body?.message,
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
}

export async function postWhatIf(req, res, next) {
  try {
    const scenario = await evaluateWhatIfScenario(req.userId, req.body || {})
    res.json({ scenario })
  } catch (err) {
    next(err)
  }
}

export async function postApplyAction(req, res, next) {
  try {
    const result = await applyCoachAction(req.userId, {
      conversationId: req.body?.conversationId,
      messageId: req.body?.messageId,
      actionId: req.body?.actionId,
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
}
