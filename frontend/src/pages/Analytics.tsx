import { useState, useEffect } from 'react'
import { getAnalyticsSummary } from '../api/analytics'
import type { AnalyticsSummary } from '../types'
import StatCard from '../components/StatCard'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Area, AreaChart
} from 'recharts'
import { Users, Clock, TrendingUp, AlertTriangle, Star, Zap } from 'lucide-react'

const TOOLTIP_STYLE = {
  background: '#0f1d30',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10,
  color: '#f0f4fc',
  fontSize: 12,
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAnalyticsSummary().then(setData).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ paddingTop: 64 }}>
      <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
    </div>
  )

  if (!data) return null

  return (
    <div className="max-w-5xl mx-auto px-6 py-8" style={{ paddingTop: 88 }}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>Analytics</h1>
        <p className="text-sm" style={{ color: '#8898b3' }}>Rendimiento de tu negocio en los últimos 7 días</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))' }}>
        <StatCard label="Atendidos hoy" value={data.total_served_today} icon={<Users size={16} />} accent="#60a5fa" />
        <StatCard label="En espera ahora" value={data.total_waiting_now} icon={<Clock size={16} />} accent="#a78bfa" />
        <StatCard
          label="Espera promedio"
          value={`${data.avg_wait_minutes} min`}
          icon={<TrendingUp size={16} />}
          accent="#34d399"
        />
        <StatCard
          label="Tasa de no-shows"
          value={`${data.no_show_rate}%`}
          sub="últimos 30 días"
          icon={<AlertTriangle size={16} />}
          accent="#f59e0b"
        />
        {data.top_service && (
          <StatCard label="Servicio top" value={data.top_service} icon={<Star size={16} />} accent="#f472b6" />
        )}
        {data.busiest_hour !== null && (
          <StatCard
            label="Hora pico"
            value={`${data.busiest_hour}:00`}
            icon={<Zap size={16} />}
            accent="#60a5fa"
          />
        )}
      </div>

      {/* Weekly chart */}
      <div className="rounded-2xl p-6 mb-4" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h2 className="font-bold mb-5" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>Tendencia semanal</h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data.weekly_trend}>
            <defs>
              <linearGradient id="gTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#34d399" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#8898b3', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8898b3', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Area type="monotone" dataKey="total" stroke="#60a5fa" fill="url(#gTotal)" strokeWidth={2} name="Total" />
            <Area type="monotone" dataKey="completed" stroke="#34d399" fill="url(#gCompleted)" strokeWidth={2} name="Completados" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* No-shows bar chart */}
      <div className="rounded-2xl p-6" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h2 className="font-bold mb-5" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>No-shows por día</h2>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data.weekly_trend}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="date" tick={{ fill: '#8898b3', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: '#8898b3', fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Bar dataKey="no_shows" fill="#f87171" radius={[4, 4, 0, 0]} name="No-shows" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
