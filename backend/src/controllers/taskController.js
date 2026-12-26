import {
  generateTaskSuggestions,
  getAiTaskStatus,
} from '../services/aiTaskService.js'
import {
  addSubtask,
  createTask,
  deleteSubtask,
  deleteTask,
  getTaskById,
  getTaskSummary,
  listUserTasks,
  updateSubtask,
  updateTask,
  updateTaskStatus,
} from '../services/taskService.js'

export async function listTasks(req, res, next) {
  try {
    const tasks = await listUserTasks(req.userId, req.query || {})
    return res.status(200).json({ tasks })
  } catch (error) {
    return next(error)
  }
}

export async function getSummary(req, res, next) {
  try {
    const summary = await getTaskSummary(req.userId)
    return res.status(200).json({ summary })
  } catch (error) {
    return next(error)
  }
}

export async function getTask(req, res, next) {
  try {
    const task = await getTaskById(req.userId, req.params.taskId)
    return res.status(200).json({ task })
  } catch (error) {
    return next(error)
  }
}

export async function createNewTask(req, res, next) {
  try {
    const task = await createTask(req.userId, req.body || {})
    return res.status(201).json({ task })
  } catch (error) {
    return next(error)
  }
}

export async function editTask(req, res, next) {
  try {
    const task = await updateTask(req.userId, req.params.taskId, req.body || {})
    return res.status(200).json({ task })
  } catch (error) {
    return next(error)
  }
}

export async function patchTaskStatus(req, res, next) {
  try {
    const task = await updateTaskStatus(
      req.userId,
      req.params.taskId,
      req.body?.status
    )
    return res.status(200).json({ task })
  } catch (error) {
    return next(error)
  }
}

export async function removeTask(req, res, next) {
  try {
    const result = await deleteTask(req.userId, req.params.taskId)
    return res
      .status(200)
      .json({ message: 'Task deleted successfully.', id: result.id })
  } catch (error) {
    return next(error)
  }
}

export async function createSubtask(req, res, next) {
  try {
    const task = await addSubtask(
      req.userId,
      req.params.taskId,
      req.body || {}
    )
    return res.status(201).json({ task })
  } catch (error) {
    return next(error)
  }
}

export async function editSubtask(req, res, next) {
  try {
    const task = await updateSubtask(
      req.userId,
      req.params.taskId,
      req.params.subtaskId,
      req.body || {}
    )
    return res.status(200).json({ task })
  } catch (error) {
    return next(error)
  }
}

export async function removeSubtask(req, res, next) {
  try {
    const task = await deleteSubtask(
      req.userId,
      req.params.taskId,
      req.params.subtaskId
    )
    return res.status(200).json({ task })
  } catch (error) {
    return next(error)
  }
}

export function getAiStatus(_req, res) {
  return res.status(200).json(getAiTaskStatus())
}

export async function suggestTaskAttributes(req, res, next) {
  try {
    const result = await generateTaskSuggestions(req.body || {}, req.userId)
    return res.status(200).json(result)
  } catch (error) {
    return next(error)
  }
}
