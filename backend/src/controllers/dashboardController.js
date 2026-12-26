import { getDashboardOverview } from '../services/dashboardService.js'

export async function getDashboard(req, res, next) {
  try {
    const data = await getDashboardOverview(req.userId)
    return res.status(200).json(data)
  } catch (error) {
    return next(error)
  }
}
