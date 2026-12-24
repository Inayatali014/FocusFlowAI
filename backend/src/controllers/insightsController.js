import {
  generateAiProductivityInsights,
  getInsightsAiStatus,
} from '../services/insightsAiService.js'
import { getProductivityInsights } from '../services/insightsService.js'

export async function getInsights(req, res, next) {
  try {
    const data = await getProductivityInsights(req.userId, req.query || {})
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}

export function getAiStatus(_req, res) {
  return res.status(200).json(getInsightsAiStatus())
}

export async function postGenerateAiInsights(req, res, next) {
  try {
    const data = await generateAiProductivityInsights(
      req.userId,
      req.body || {}
    )
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}
