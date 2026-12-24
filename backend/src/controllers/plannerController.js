import {
  generateConflictResolutionProposal,
  generateDailyPlan,
  generateRescheduleProposal,
  generateWeeklyPlan,
  getPlannerAiStatus,
  runPlanningAssistant,
  suggestTaskSlot,
} from '../services/plannerAiService.js'
import {
  applyApprovedProposal,
  checkConflictsForRange,
  createTimeBlock,
  deleteTimeBlock,
  getDaySchedule,
  getOrCreatePreferences,
  getWeekSchedule,
  removeScheduledTask,
  scheduleTask,
  updatePreferences,
  updateScheduledTask,
  updateTimeBlock,
} from '../services/plannerService.js'

export async function getPreferences(req, res, next) {
  try {
    const preferences = await getOrCreatePreferences(req.userId)
    return res.status(200).json({ preferences })
  } catch (error) {
    return next(error)
  }
}

export async function patchPreferences(req, res, next) {
  try {
    const preferences = await updatePreferences(req.userId, req.body || {})
    return res.status(200).json({ preferences })
  } catch (error) {
    return next(error)
  }
}

export async function getDay(req, res, next) {
  try {
    const data = await getDaySchedule(req.userId, req.query.date)
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function getWeek(req, res, next) {
  try {
    const data = await getWeekSchedule(req.userId, req.query.date)
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function getConflicts(req, res, next) {
  try {
    const data = await checkConflictsForRange(req.userId, req.query || {})
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function postScheduledTask(req, res, next) {
  try {
    const data = await scheduleTask(req.userId, req.body || {})
    return res.status(201).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function patchScheduledTask(req, res, next) {
  try {
    const data = await updateScheduledTask(
      req.userId,
      req.params.blockId,
      req.body || {}
    )
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function deleteScheduledTask(req, res, next) {
  try {
    const result = await removeScheduledTask(req.userId, req.params.blockId)
    return res
      .status(200)
      .json({ message: 'Task removed from schedule.', ...result })
  } catch (error) {
    return next(error)
  }
}

export async function postTimeBlock(req, res, next) {
  try {
    const data = await createTimeBlock(req.userId, req.body || {})
    return res.status(201).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function patchTimeBlock(req, res, next) {
  try {
    const data = await updateTimeBlock(
      req.userId,
      req.params.blockId,
      req.body || {}
    )
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export async function removeTimeBlock(req, res, next) {
  try {
    const result = await deleteTimeBlock(req.userId, req.params.blockId)
    return res.status(200).json({ message: 'Time block deleted.', ...result })
  } catch (error) {
    return next(error)
  }
}

export async function getAiStatus(_req, res) {
  const status = await getPlannerAiStatus()
  return res.status(200).json(status)
}

export async function postAiDailyPlan(req, res, next) {
  try {
    const proposal = await generateDailyPlan(req.userId, req.body || {})
    return res.status(200).json({ proposal })
  } catch (error) {
    return next(error)
  }
}

export async function postAiWeeklyPlan(req, res, next) {
  try {
    const proposal = await generateWeeklyPlan(req.userId, req.body || {})
    return res.status(200).json({ proposal })
  } catch (error) {
    return next(error)
  }
}

export async function postAiSuggestSlot(req, res, next) {
  try {
    const proposal = await suggestTaskSlot(req.userId, req.body || {})
    return res.status(200).json({ proposal })
  } catch (error) {
    return next(error)
  }
}

export async function postAiReschedule(req, res, next) {
  try {
    const proposal = await generateRescheduleProposal(req.userId, req.body || {})
    return res.status(200).json({ proposal })
  } catch (error) {
    return next(error)
  }
}

export async function postAiResolveConflicts(req, res, next) {
  try {
    const proposal = await generateConflictResolutionProposal(
      req.userId,
      req.body || {}
    )
    return res.status(200).json({ proposal })
  } catch (error) {
    return next(error)
  }
}

export async function postAiAssistant(req, res, next) {
  try {
    const proposal = await runPlanningAssistant(req.userId, req.body || {})
    return res.status(200).json({ proposal })
  } catch (error) {
    return next(error)
  }
}

export async function postApplyProposal(req, res, next) {
  try {
    const result = await applyApprovedProposal(req.userId, req.body || {})
    return res.status(200).json(result)
  } catch (error) {
    return next(error)
  }
}
