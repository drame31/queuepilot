import api from './client'
import type { QueueEntry, QueueStatus } from '../types'

export const joinQueue = (
  slug: string,
  data: {
    customer_name: string
    customer_phone?: string
    service_id?: number
    notes?: string
    is_walkin?: boolean
  },
) => api.post<QueueEntry>(`/queue/${slug}/join`, data).then((r) => r.data)

export const getQueue = (slug: string) =>
  api.get<QueueEntry[]>(`/queue/${slug}`).then((r) => r.data)

export const updateEntryStatus = (slug: string, entryId: number, status: QueueStatus) =>
  api.patch<QueueEntry>(`/queue/${slug}/entries/${entryId}`, { status }).then((r) => r.data)

export const removeFromQueue = (slug: string, entryId: number) =>
  api.delete(`/queue/${slug}/entries/${entryId}`)
