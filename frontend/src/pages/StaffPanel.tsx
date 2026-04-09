import { useState, useEffect, useCallback } from 'react'
import { getMyBusiness } from '../api/business'
import { getQueue, updateEntryStatus } from '../api/queue'
import { useWebSocket } from '../hooks/useWebSocket'
import QueueCard from '../components/QueueCard'
import type { Business, QueueEntry } from '../types'
import toast from 'react-hot-toast'
import { Wifi, WifiOff, RefreshCw } from 'lucide-react'

export default function StaffPanel() {
  const [business, setBusiness] = useState<Business | null>(null)
  const [queue, setQueue] = useState<QueueEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [wsConnected, setWsConnected] = useState(false)

  const refreshQueue = useCallback(async (slug: string) => {
    const data = await getQueue(slug)
    setQueue(data)
  }, [])

  useEffect(() => {
    getMyBusiness().then(b => {
      setBusiness(b)
      return refreshQueue(b.slug)
    }).finally(() => setLoading(false))
  }, [refreshQueue])

  // WebSocket: re-fetch queue on any queue_updated event
  useWebSocket(business?.slug ?? null, {
    enabled: !!business,
    onMessage: useCallback((msg: Record<string, unknown>) => {
      if (msg.event === 'queue_updated' && business) {
        refreshQueue(business.slug)
        if (msg.action === 'joined') {
          toast('Nuevo cliente en la cola', { icon: '🔔' })
        }
      }
      setWsConnected(true)
    }, [business, refreshQueue]),
  })

  const handleStatusChange = async (id: number, status: QueueEntry['status']) => {
    if (!business) return
    try {
      await updateEntryStatus(business.slug, id, status)
      await refreshQueue(business.slug)
    } catch { toast.error('Error al actualizar estado') }
  }

  const waiting = queue.filter(e => e.status === 'waiting')
  const called = queue.filter(e => e.status === 'called' || e.status === 'in_service')

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ paddingTop: 64 }}>
      <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-6 py-8" style={{ paddingTop: 88 }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>
            Panel de cola
          </h1>
          <p className="text-sm mt-0.5" style={{ color: '#8898b3' }}>{business?.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
              background: wsConnected ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)',
              color: wsConnected ? '#34d399' : '#f87171',
              border: `1px solid ${wsConnected ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}`,
            }}>
            {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {wsConnected ? 'En tiempo real' : 'Reconectando...'}
          </div>
          <button onClick={() => business && refreshQueue(business.slug)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
            style={{ background: 'rgba(255,255,255,0.05)', color: '#8898b3', border: '1px solid rgba(255,255,255,0.08)' }}>
            <RefreshCw size={12} /> Actualizar
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Esperando', value: waiting.length, color: '#60a5fa' },
          { label: 'En atención', value: called.length, color: '#f59e0b' },
          { label: 'Total activos', value: queue.length, color: '#34d399' },
        ].map(s => (
          <div key={s.label} className="rounded-xl p-4 text-center"
            style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-2xl font-bold" style={{ color: s.color, fontFamily: 'system-ui' }}>{s.value}</p>
            <p className="text-xs mt-1" style={{ color: '#8898b3' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))' }}>
        {/* Waiting column */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-blue-400" />
            <h2 className="font-bold text-sm" style={{ color: '#f0f4fc' }}>Esperando ({waiting.length})</h2>
          </div>
          <div className="flex flex-col gap-2">
            {waiting.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: '#3f5070' }}>Cola vacía</p>
            ) : (
              waiting.map(e => (
                <QueueCard key={e.id} entry={e} showActions onStatusChange={handleStatusChange} />
              ))
            )}
          </div>
        </div>

        {/* In service column */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-amber-400" />
            <h2 className="font-bold text-sm" style={{ color: '#f0f4fc' }}>En atención ({called.length})</h2>
          </div>
          <div className="flex flex-col gap-2">
            {called.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: '#3f5070' }}>Ninguno en atención</p>
            ) : (
              called.map(e => (
                <QueueCard key={e.id} entry={e} showActions onStatusChange={handleStatusChange} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
