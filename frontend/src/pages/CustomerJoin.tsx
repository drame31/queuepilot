import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { getBusinessBySlug, listPublicServices } from '../api/business'
import { joinQueue, getQueue } from '../api/queue'
import { useWebSocket } from '../hooks/useWebSocket'
import type { Business, Service, QueueEntry } from '../types'
import toast from 'react-hot-toast'
import { Users, Clock, CheckCircle } from 'lucide-react'

export default function CustomerJoin() {
  const { slug } = useParams<{ slug: string }>()
  const [business, setBusiness] = useState<Business | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [queue, setQueue] = useState<QueueEntry[]>([])
  const [myTicket, setMyTicket] = useState<QueueEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [joining, setJoining] = useState(false)
  const [form, setForm] = useState({ customer_name: '', customer_phone: '', service_id: '' })

  const refreshQueue = useCallback(async () => {
    if (!slug) return
    const q = await getQueue(slug)
    setQueue(q)
    if (myTicket) {
      const updated = q.find(e => e.id === myTicket.id)
      if (updated) setMyTicket(updated)
    }
  }, [slug, myTicket])

  useEffect(() => {
    if (!slug) return
    Promise.all([
      getBusinessBySlug(slug),
      listPublicServices(slug),
      getQueue(slug),
    ]).then(([b, s, q]) => { setBusiness(b); setServices(s); setQueue(q) })
      .finally(() => setLoading(false))
  }, [slug])

  useWebSocket(slug ?? null, {
    onMessage: useCallback((msg: Record<string, unknown>) => {
      if (msg.event === 'queue_updated') refreshQueue()
    }, [refreshQueue]),
  })

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!slug) return
    setJoining(true)
    try {
      const entry = await joinQueue(slug, {
        customer_name: form.customer_name,
        customer_phone: form.customer_phone || undefined,
        service_id: form.service_id ? parseInt(form.service_id) : undefined,
        is_walkin: true,
      })
      setMyTicket(entry)
      toast.success(`Ticket #${entry.ticket_number} — Eres el #${entry.position}`)
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error al unirse')
    } finally {
      setJoining(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ paddingTop: 64 }}>
      <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
    </div>
  )

  const waitingCount = queue.filter(e => e.status === 'waiting').length

  // Ticket view
  if (myTicket) {
    const current = queue.find(e => e.id === myTicket.id) ?? myTicket
    const isDone = current.status === 'completed' || current.status === 'no_show' || current.status === 'cancelled'
    const isCalled = current.status === 'called' || current.status === 'in_service'

    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ paddingTop: 64 }}>
        <div className="w-full max-w-sm text-center">
          <div className="rounded-2xl p-8 relative overflow-hidden"
            style={{ background: '#0f1d30', border: `1px solid ${isCalled ? 'rgba(245,158,11,0.4)' : isDone ? 'rgba(52,211,153,0.3)' : 'rgba(96,165,250,0.2)'}` }}>
            <div className="absolute top-0 left-0 right-0 h-px"
              style={{ background: isCalled ? 'linear-gradient(90deg,transparent,#f59e0b,transparent)' : 'linear-gradient(90deg,transparent,#60a5fa,transparent)' }} />

            {isDone ? (
              <CheckCircle className="mx-auto mb-4" size={48} style={{ color: '#34d399' }} />
            ) : (
              <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center text-3xl font-bold"
                style={{
                  background: isCalled ? 'rgba(245,158,11,0.15)' : 'rgba(96,165,250,0.15)',
                  border: `2px solid ${isCalled ? 'rgba(245,158,11,0.4)' : 'rgba(96,165,250,0.3)'}`,
                  color: isCalled ? '#f59e0b' : '#60a5fa',
                  fontFamily: 'system-ui',
                }}>
                #{current.ticket_number}
              </div>
            )}

            <h2 className="text-xl font-bold mb-1" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>
              {isDone ? '¡Listo!' : isCalled ? '¡Es tu turno!' : `Posición #${current.position}`}
            </h2>
            <p className="text-sm mb-6" style={{ color: '#8898b3' }}>
              {isDone ? 'Tu atención ha sido completada.' :
                isCalled ? 'Por favor, acércate al mostrador.' :
                  current.estimated_wait_minutes
                    ? `Espera aproximada: ${current.estimated_wait_minutes} min`
                    : `Hay ${current.position - 1} persona(s) antes que tú`}
            </p>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
              style={{
                background: isCalled ? 'rgba(245,158,11,0.1)' : isDone ? 'rgba(52,211,153,0.1)' : 'rgba(96,165,250,0.1)',
                color: isCalled ? '#f59e0b' : isDone ? '#34d399' : '#60a5fa',
              }}>
              {isCalled ? '🔔 Llamado' : isDone ? '✓ Completado' : <><Clock size={14} /> Esperando</>}
            </div>

            {!isDone && (
              <p className="text-xs mt-6" style={{ color: '#3f5070' }}>
                Esta página se actualiza automáticamente
              </p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ paddingTop: 64 }}>
      <div className="w-full max-w-sm">
        {/* Business info */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-1" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>{business?.name}</h1>
          {business?.address && <p className="text-sm" style={{ color: '#8898b3' }}>{business.address}</p>}
          <div className="flex items-center justify-center gap-4 mt-3">
            <span className="flex items-center gap-1.5 text-xs"
              style={{ color: business?.is_open ? '#34d399' : '#f87171' }}>
              <span className={`w-1.5 h-1.5 rounded-full ${business?.is_open ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
              {business?.is_open ? 'Abierto' : 'Cerrado'}
            </span>
            <span className="flex items-center gap-1.5 text-xs" style={{ color: '#8898b3' }}>
              <Users size={12} /> {waitingCount} esperando
            </span>
          </div>
        </div>

        {!business?.is_open ? (
          <div className="rounded-2xl p-8 text-center" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
            <p style={{ color: '#8898b3' }}>El negocio está cerrado en este momento.</p>
          </div>
        ) : (
          <div className="rounded-2xl p-6" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
            <h2 className="font-bold text-lg mb-5" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>Unirse a la cola</h2>
            <form onSubmit={handleJoin} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>Tu nombre *</label>
                <input required value={form.customer_name}
                  onChange={e => setForm({ ...form, customer_name: e.target.value })}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                  style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}
                  placeholder="María García" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>Teléfono (opcional)</label>
                <input value={form.customer_phone}
                  onChange={e => setForm({ ...form, customer_phone: e.target.value })}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                  style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}
                  placeholder="+506 8888-9999" />
              </div>
              {services.length > 0 && (
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>Servicio</label>
                  <select value={form.service_id}
                    onChange={e => setForm({ ...form, service_id: e.target.value })}
                    className="w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                    style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}>
                    <option value="">Sin preferencia</option>
                    {services.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.duration_minutes} min{s.price ? ` · $${s.price}` : ''})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <button type="submit" disabled={joining}
                className="w-full py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all"
                style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000', opacity: joining ? 0.7 : 1 }}>
                {joining ? 'Uniéndose...' : 'Unirse a la cola'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
