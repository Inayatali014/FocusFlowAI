const SYSTEM_INSTRUCTION = [
  'You are FocusFlow AI Smart Planner.',
  'You must produce realistic, constraint-respecting scheduling proposals strictly as valid JSON.',
  'Never invent task IDs, tasks, meetings, or deadlines.',
  'Only use taskId values that explicitly appear in the provided user task list.',
  'Never schedule Completed tasks.',
  'Never move fixed items unless explicitly instructed.',
  'Preserve working hours and reasonable breaks between sessions.',
  'If a task cannot fit, put it in unscheduledTasks with a clear reason.',
  'Do not include markdown code fences or prose outside the JSON object.',
].join(' ')

const PROPOSAL_SCHEMA_DOC = `{
  "summary": "1-2 concise sentences summarizing the plan.",
  "actions": [
    {
      "action": "schedule" | "reschedule",
      "taskId": "exact existing taskId from input (required for task actions)",
      "scheduleId": "exact existing scheduleId when rescheduling an existing scheduled task",
      "date": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "reason": "brief explanation"
    }
  ],
  "unscheduledTasks": [
    {
      "taskId": "exact taskId",
      "reason": "why it could not fit or was deferred"
    }
  ],
  "warnings": ["optional concise warnings about tight deadlines or capacity"],
  "needsClarification": false,
  "clarificationQuestion": ""
}`

function serializeContext({ tasks, scheduleItems, preferences, freeSlotsByDate }) {
  const safeTasks = tasks
    .filter((t) => t.status !== 'Completed')
    .map((t) => ({
      taskId: String(t._id || t.id),
      title: t.title,
      category: t.category,
      priority: t.priority,
      status: t.status,
      estimatedMinutes: t.estimatedMinutes || 45,
      dueDate: t.dueAt ? new Date(t.dueAt).toISOString().slice(0, 10) : null,
    }))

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
      preferences: {
        workingDays: preferences.workingDays,
        workStartTime: preferences.workStartTime,
        workEndTime: preferences.workEndTime,
        breakDurationMinutes: preferences.breakDurationMinutes,
        focusSessionMinutes: preferences.focusSessionMinutes,
        timezone: preferences.timezone,
      },
      tasks: safeTasks,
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

export function buildDailyPlanPrompt({ date, contextData }) {
  return [
    `Create a realistic daily plan for ${date}.`,
    'Prioritize Urgent/High tasks and nearest deadlines while respecting freeSlotsByDate and breakDurationMinutes.',
    'Do NOT overlap with existingSchedule items.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext(contextData),
  ].join('\n')
}

export function buildWeeklyPlanPrompt({ dates, contextData }) {
  return [
    `Create a balanced weekly plan across dates: ${dates.join(', ')}.`,
    'Schedule tasks only on dates listed in preferences.workingDays.',
    'Balance workload across days, keep free buffer time, and never overlap existingSchedule.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext(contextData),
  ].join('\n')
}

export function buildTaskSlotPrompt({ task, dates, contextData }) {
  return [
    `Suggest up to 3 suitable time slots for this single task across dates: ${dates.join(', ')}.`,
    `Target taskId: ${String(task._id || task.id)} (${task.title}, priority=${task.priority}, estimatedMinutes=${task.estimatedMinutes}, dueDate=${task.dueAt ? new Date(task.dueAt).toISOString().slice(0, 10) : 'none'}).`,
    'Every entry in "actions" should use action="schedule" and target this taskId with different candidate slots ordered best-first.',
    'Do NOT overlap existingSchedule items.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext(contextData),
  ].join('\n')
}

export function buildReschedulePrompt({ date, dates, reason, contextData }) {
  return [
    `Reorganize remaining non-fixed, non-completed scheduled tasks starting from ${date} across dates: ${dates.join(', ')}.`,
    `User reason / change: ${reason || 'Rebalance unfinished tasks and remaining day.'}`,
    'Use action="reschedule" with both scheduleId and taskId when moving an existing scheduled task, or action="schedule" for unscheduled tasks.',
    'Never move items with fixed=true or status="Completed". Never overlap existing fixed commitments.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext(contextData),
  ].join('\n')
}

export function buildConflictResolutionPrompt({ conflicts, dates, contextData }) {
  return [
    `Resolve these detected scheduling conflicts across dates: ${dates.join(', ')}.`,
    'Detected conflicts:',
    JSON.stringify(conflicts, null, 2),
    'Suggest minimal action="reschedule" adjustments for non-fixed, non-completed task entries. Never move fixed commitments automatically.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext(contextData),
  ].join('\n')
}

export function buildAssistantPrompt({ message, date, dates, contextData }) {
  return [
    `Interpret this natural-language planning request using ONLY the provided real tasks and schedule context.`,
    `Today / active planner date: ${date}. Available planning window: ${dates.join(', ')}.`,
    `User request: "${message}"`,
    'If essential details are missing (e.g., which meeting duration or date), set needsClarification=true and ask one concise question in clarificationQuestion, leaving actions empty.',
    'Never invent tasks, meetings, availability, or deadlines.',
    'Return ONLY JSON matching this schema:',
    PROPOSAL_SCHEMA_DOC,
    '',
    'CONTEXT:',
    serializeContext(contextData),
  ].join('\n')
}
