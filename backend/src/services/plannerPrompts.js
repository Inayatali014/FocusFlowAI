const SYSTEM_INSTRUCTION = [
  'You are FocusFlow AI Smart Planner.',
  'Produce realistic, constraint-respecting scheduling proposals strictly as valid JSON.',
  'Never invent task IDs, tasks, meetings, or deadlines.',
  'Only use taskId values that explicitly appear in the provided input lists.',
  'Never schedule Completed tasks.',
  'Never use action="schedule" on a task listed in alreadyScheduledTaskIds — use action="reschedule" with its scheduleId only when explicitly asked to reorganize or resolve conflicts.',
  'Respect workingDays, working hours, breakDurationMinutes, exact task estimatedMinutes, and peakFocusWindow (place High/Urgent deep work in peakFocusWindow when free).',
  'If a task cannot fit in freeSlotsByDate, place it in unscheduledTasks with a specific reason.',
  'Keep summary and reason text direct, specific, and concise — no filler or generic advice.',
  'Do not include markdown code fences or prose outside the JSON object.',
].join(' ')

const PROPOSAL_SCHEMA_DOC = `{
  "summary": "1-2 direct sentences summarizing exact tasks scheduled and any overflow.",
  "actions": [
    {
      "action": "schedule" | "reschedule",
      "taskId": "exact existing taskId from input",
      "scheduleId": "exact existing scheduleId when action=reschedule (null when action=schedule)",
      "date": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "reason": "brief concrete reason (deadline, priority, peak window, or free slot fit)"
    }
  ],
  "unscheduledTasks": [
    {
      "taskId": "exact taskId",
      "reason": "specific reason it could not fit or was deferred"
    }
  ],
  "warnings": ["optional concise warnings about tight deadlines or capacity"],
  "needsClarification": false,
  "clarificationQuestion": ""
}`

function serializeContext({
  todayStr,
  peakWindow,
  tasks,
  unscheduledTasks,
  scheduledTaskIds,
  scheduleItems,
  preferences,
  freeSlotsByDate,
}) {
  const scheduledSet =
    scheduledTaskIds instanceof Set
      ? scheduledTaskIds
      : new Set(
          (scheduleItems || [])
            .filter((i) => i.itemType === 'task' && i.taskId)
            .map((i) => String(i.taskId))
        )

  const formatTask = (t) => {
    const dueDate = t.dueAt
      ? new Date(t.dueAt).toISOString().slice(0, 10)
      : t.dueDate || null
    return {
      taskId: String(t._id || t.id),
      title: t.title,
      category: t.category,
      priority: t.priority,
      status: t.status,
      estimatedMinutes: t.estimatedMinutes || 45,
      dueDate,
      isOverdue: Boolean(dueDate && todayStr && dueDate < todayStr),
      isAlreadyScheduled: scheduledSet.has(String(t._id || t.id)),
    }
  }

  const unscheduledList = Array.isArray(unscheduledTasks)
    ? unscheduledTasks.map(formatTask)
    : tasks
        .filter(
          (t) =>
            t.status !== 'Completed' && !scheduledSet.has(String(t._id || t.id))
        )
        .map(formatTask)

  const safeSchedule = scheduleItems.map((item) => ({
    scheduleId: String(item._id || item.id),
    itemType: item.itemType,
    taskId: item.taskId ? String(item.taskId) : null,
    title: item.title,
    date: item.date,
    startTime: item.startTime,
    endTime: item.endTime,
    status: item.status,
    fixed: Boolean(item.fixed),
  }))

  return JSON.stringify(
    {
      todayDate: todayStr || null,
      peakFocusWindow: peakWindow || null,
      preferences: {
        workingDays: preferences.workingDays,
        workStartTime: preferences.workStartTime,
        workEndTime: preferences.workEndTime,
        breakDurationMinutes: preferences.breakDurationMinutes,
        focusSessionMinutes: preferences.focusSessionMinutes,
        timezone: preferences.timezone,
      },
      unscheduledTasks: unscheduledList,
      alreadyScheduledTaskIds: [...scheduledSet],
      existingSchedule: safeSchedule,
      freeSlotsByDate,
    },
    null,
    2
  )
}

export function getPlannerSystemInstruction() {
  return SYSTEM_INSTRUCTION
}

export function buildDailyPlanPrompt({ date, todayStr, peakWindow, contextData }) {
  return [
    `Create a realistic daily plan for ${date} using ONLY tasks from unscheduledTasks.`,
    'Do NOT propose any task in alreadyScheduledTaskIds.',
    'Order by overdue -> Urgent/High -> nearest dueDate. Place heavy focus work inside peakFocusWindow when available.',
    'Match each slot duration to the task estimatedMinutes and leave breakDurationMinutes between consecutive blocks.',
    'Do NOT overlap with existingSchedule items.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext({ ...contextData, todayStr, peakWindow }),
  ].join('\n')
}

export function buildWeeklyPlanPrompt({ dates, todayStr, peakWindow, contextData }) {
  return [
    `Create a balanced weekly plan across dates: ${dates.join(', ')} using ONLY tasks from unscheduledTasks.`,
    'Do NOT propose any task in alreadyScheduledTaskIds.',
    'Schedule tasks only on dates listed in preferences.workingDays and on or before each task dueDate whenever feasible.',
    'Balance daily workload evenly, respect breakDurationMinutes, and never overlap existingSchedule.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext({ ...contextData, todayStr, peakWindow }),
  ].join('\n')
}

export function buildTaskSlotPrompt({ task, dates, todayStr, peakWindow, contextData }) {
  const dueStr = task.dueAt ? new Date(task.dueAt).toISOString().slice(0, 10) : 'none'
  return [
    `Suggest up to 3 suitable candidate time slots for this single task across dates: ${dates.join(', ')}.`,
    `Target taskId: ${String(task._id || task.id)} (${task.title}, priority=${task.priority}, estimatedMinutes=${task.estimatedMinutes || 45}, dueDate=${dueStr}).`,
    'Use action="schedule" with different non-overlapping candidate slots ordered best-first (prefer peakFocusWindow for High/Urgent tasks and dates on or before dueDate).',
    'Match slot duration to estimatedMinutes and do NOT overlap existingSchedule items.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext({ ...contextData, todayStr, peakWindow }),
  ].join('\n')
}

export function buildReschedulePrompt({ date, dates, reason, todayStr, peakWindow, contextData }) {
  return [
    `Reorganize remaining non-fixed, non-completed scheduled tasks starting from ${date} across dates: ${dates.join(', ')}.`,
    `User reason / change: ${reason || 'Rebalance unfinished tasks and remaining day.'}`,
    'Use action="reschedule" with both scheduleId and taskId when moving an existing scheduled task, or action="schedule" ONLY for tasks in unscheduledTasks.',
    'Never move items with fixed=true or status="Completed". Never overlap existing fixed commitments.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext({ ...contextData, todayStr, peakWindow }),
  ].join('\n')
}

export function buildConflictResolutionPrompt({ conflicts, dates, todayStr, peakWindow, contextData }) {
  return [
    `Resolve these detected scheduling conflicts across dates: ${dates.join(', ')}.`,
    'Detected conflicts:',
    JSON.stringify(conflicts, null, 2),
    'Suggest minimal action="reschedule" adjustments for non-fixed, non-completed task entries. Never move fixed commitments automatically.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext({ ...contextData, todayStr, peakWindow }),
  ].join('\n')
}

export function buildAssistantPrompt({ message, date, dates, todayStr, peakWindow, contextData }) {
  return [
    'Interpret this natural-language planning request using ONLY the provided real tasks and schedule context.',
    `Active planner date: ${date}. Available planning window: ${dates.join(', ')}.`,
    `User request: "${message}"`,
    'For tasks in alreadyScheduledTaskIds, ONLY use action="reschedule" with their scheduleId from existingSchedule.',
    'If essential details are missing (e.g., which meeting duration or date), set needsClarification=true and ask one concise question in clarificationQuestion, leaving actions empty.',
    'Never invent tasks, meetings, availability, or deadlines.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext({ ...contextData, todayStr, peakWindow }),
  ].join('\n')
}
