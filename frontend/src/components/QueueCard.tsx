import type { QueueEntry } from '../types'
import { Clock, Phone, CheckCircle, XCircle, Bell, Loader2 } from 'lucide-react'

const STATUS_CONFIG = {
  waiting: { label: 'Esperando', color: '#60a5fa', bg: 'rgba(96,165,250,0.1)', icon: <Clock size={13} /> },
  called: { label: 'Llamado', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: <Bell size={13} /> },
  in_service: { label: 'En servicio', color: '#34d399', bg: 'rgba(52,211,153,0.1)', icon: <Loader2 size={13} /> },
  completed: { label: 'Completado', color: '#6b7280', bg: 'rgba(107,114,128,0.1)', icon: <CheckCircle size={13} /> },
  no_show: { label: 'No asistió', color: '#f87171', bg: 'rgba(248,113,113,0.1)', icon: <XCircle size={13} /> },
  cancelled: { label: 'Cancelado', color: '#6b7280', bg: 'rgba(107,114,128,0.1)', icon: <XCircle size={13} /> },
}

interface QueueCardProps {
  entry: QueueEntry
  onStatusChange?: (id: number, status: QueueEntry['status']) => void
  showActions?: boolean
}

export default function QueueCard({ entry, onStatusChange, showActions = false }: QueueCardProps) {
  const cfg = STATUS_CONFIG[entry.status]

  return (
    <div className="rounded-2xl p-4 transition-all duration-300"
      style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0"
            style={{ background: 'linear-gradient(135deg,#60a5fa20,#a78bfa20)', border: '1px solid rgba(96,165,250,0.2)', color: '#60a5fa' }}>
            #{entry.ticket_number}
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: '#f0f4fc' }}>{entry.customer_name}</p>
            {entry.customer_phone && (
              <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: '#8898b3' }}>
                <Phone size={11} /> {entry.customer_phone}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium flex-shrink-0"
          style={{ background: cfg.bg, color: cfg.color }}>
          {cfg.icon}
          {cfg.label}
        </div>
      </div>

      {entry.estimated_wait_minutes !== null && entry.status === 'waiting' && (
        <p className="text-xs mt-2 flex items-center gap-1" style={{ color: '#3f5070' }}>
          <Clock size={11} />
          Espera estimada: ~{entry.estimated_wait_minutes} min
        </p>
      )}

      {showActions && onStatusChange && (
        <div className="flex gap-2 mt-3 flex-wrap">
          {entry.status === 'waiting' && (
            <button onClick={() => onStatusChange(entry.id, 'called')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.25)' }}>
              Llamar
            </button>
          )}
          {(entry.status === 'waiting' || entry.status === 'called') && (
            <button onClick={() => onStatusChange(entry.id, 'in_service')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }}>
              En servicio
            </button>
          )}
          {entry.status === 'in_service' && (
            <button onClick={() => onStatusChange(entry.id, 'completed')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }}>
              Completar
            </button>
          )}
          {entry.status !== 'completed' && entry.status !== 'no_show' && entry.status !== 'cancelled' && (
            <button onClick={() => onStatusChange(entry.id, 'no_show')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
              style={{ background: 'rgba(248,113,113,0.15)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
              No asistió
            </button>
          )}
        </div>
      )}
    </div>
  )
}
