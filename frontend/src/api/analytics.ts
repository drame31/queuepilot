import api from './client'
import type { AnalyticsSummary } from '../types'

export const getAnalyticsSummary = () =>
  api.get<AnalyticsSummary>('/analytics/summary').then((r) => r.data)

export const getHeatmap = () =>
  api.get<{ hour: number; day_of_week: number; count: number }[]>('/analytics/heatmap').then(
    (r) => r.data,
  )
