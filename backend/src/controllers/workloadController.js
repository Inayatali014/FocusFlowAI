import {
  generateWorkloadAiInsights,
  getWorkloadAiStatus,
} from '../services/workloadAiService.js'
import { getWorkloadIntelligence } from '../services/workloadService.js'

export async function getWorkload(req, res, next) {
  try {
    const data = await getWorkloadIntelligence(req.userId, req.query || {})
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export function getAiStatus(_req, res) {
  return res.status(200).json(getWorkloadAiStatus())
}

export async function postGenerateWorkloadAi(req, res, next) {
  try {
    const data = await generateWorkloadAiInsights(req.userId, req.body || {})
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}
