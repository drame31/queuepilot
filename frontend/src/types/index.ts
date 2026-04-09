export type UserRole = 'owner' | 'staff' | 'customer'

export type QueueStatus =
  | 'waiting'
  | 'called'
  | 'in_service'
  | 'completed'
  | 'no_show'
  | 'cancelled'

export type AppointmentStatus = 'scheduled' | 'completed' | 'no_show' | 'cancelled'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface Business {
  id: number
  owner_id: number
  name: string
  description: string | null
  address: string | null
  phone: string | null
  slug: string
  is_open: boolean
  created_at: string
}

export interface Service {
  id: number
  business_id: number
  name: string
  description: string | null
  duration_minutes: number
  price: number | null
  is_active: boolean
}

export interface QueueEntry {
  id: number
  business_id: number
  service_id: number | null
  customer_name: string
  customer_phone: string | null
  ticket_number: number
  position: number
  status: QueueStatus
  is_walkin: boolean
  notes: string | null
  joined_at: string
  called_at: string | null
  completed_at: string | null
  estimated_wait_minutes: number | null
}

export interface Appointment {
  id: number
  business_id: number
  service_id: number
  customer_name: string
  customer_phone: string | null
  customer_email: string | null
  scheduled_at: string
  status: AppointmentStatus
  notes: string | null
  created_at: string
}

export interface DailyStats {
  date: string
  total: number
  completed: number
  no_shows: number
  avg_wait_minutes: number | null
}

export interface AnalyticsSummary {
  total_served_today: number
  total_waiting_now: number
  avg_wait_minutes: number
  no_show_rate: number
  busiest_hour: number | null
  top_service: string | null
  weekly_trend: DailyStats[]
}

export interface Token {
  access_token: string
  refresh_token: string
  token_type: string
}
