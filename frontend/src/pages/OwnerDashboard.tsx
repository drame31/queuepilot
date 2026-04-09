import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMyBusiness, createBusiness, updateBusiness, listMyServices, createService, deleteService, getQRCode } from '../api/business'
import type { Business, Service } from '../types'
import toast from 'react-hot-toast'
import { Plus, Trash2, QrCode, Power, Edit3, Clock, DollarSign } from 'lucide-react'

export default function OwnerDashboard() {
  const [business, setBusiness] = useState<Business | null>(null)
  const [services, setServices] = useState<Service[]>([])
  const [qr, setQr] = useState<string | null>(null)
  const [showQR, setShowQR] = useState(false)
  const [showSetup, setShowSetup] = useState(false)
  const [showServiceForm, setShowServiceForm] = useState(false)
  const [loadingBiz, setLoadingBiz] = useState(true)

  const [setupForm, setSetupForm] = useState({ name: '', description: '', address: '', phone: '', slug: '' })
  const [serviceForm, setServiceForm] = useState({ name: '', description: '', duration_minutes: 30, price: '' })

  useEffect(() => {
    getMyBusiness()
      .then(b => { setBusiness(b); return listMyServices().then(setServices) })
      .catch(() => setShowSetup(true))
      .finally(() => setLoadingBiz(false))
  }, [])

  const handleCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const b = await createBusiness({ ...setupForm })
      setBusiness(b)
      setShowSetup(false)
      toast.success('Negocio creado!')
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error')
    }
  }

  const toggleOpen = async () => {
    if (!business) return
    const updated = await updateBusiness({ is_open: !business.is_open })
    setBusiness(updated)
    toast.success(updated.is_open ? 'Negocio abierto' : 'Negocio cerrado')
  }

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const s = await createService({
        name: serviceForm.name,
        description: serviceForm.description || undefined,
        duration_minutes: serviceForm.duration_minutes,
        price: serviceForm.price ? parseFloat(serviceForm.price) : undefined,
      })
      setServices([...services, s])
      setServiceForm({ name: '', description: '', duration_minutes: 30, price: '' })
      setShowServiceForm(false)
      toast.success('Servicio agregado')
    } catch { toast.error('Error al agregar servicio') }
  }

  const handleDeleteService = async (id: number) => {
    await deleteService(id)
    setServices(services.filter(s => s.id !== id))
    toast.success('Servicio eliminado')
  }

  const handleQR = async () => {
    if (!qr) {
      const data = await getQRCode()
      setQr(data.qr_base64)
    }
    setShowQR(true)
  }

  if (loadingBiz) return (
    <div className="min-h-screen flex items-center justify-center" style={{ paddingTop: 64 }}>
      <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
    </div>
  )

  if (showSetup) return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ paddingTop: 64 }}>
      <div className="w-full max-w-md rounded-2xl p-8" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
        <h2 className="text-2xl font-bold mb-2" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>Configura tu negocio</h2>
        <p className="text-sm mb-6" style={{ color: '#8898b3' }}>Completa la información para empezar a recibir clientes.</p>
        <form onSubmit={handleCreateBusiness} className="flex flex-col gap-4">
          {[
            { label: 'Nombre del negocio', key: 'name', placeholder: 'Barbería Atlas', required: true },
            { label: 'Descripción', key: 'description', placeholder: 'Cortes modernos y clásicos', required: false },
            { label: 'Dirección', key: 'address', placeholder: 'San José, Costa Rica', required: false },
            { label: 'Teléfono', key: 'phone', placeholder: '+506 8888-9999', required: false },
            { label: 'Slug (URL única)', key: 'slug', placeholder: 'barberia-atlas', required: true },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>{f.label}</label>
              <input
                required={f.required}
                value={setupForm[f.key as keyof typeof setupForm]}
                onChange={e => setSetupForm({ ...setupForm, [f.key]: e.target.value })}
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none"
                style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}
                placeholder={f.placeholder}
              />
            </div>
          ))}
          <button type="submit"
            className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer mt-1"
            style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000' }}>
            Crear negocio
          </button>
        </form>
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto px-6 py-8" style={{ paddingTop: 88 }}>
      {/* Business header */}
      <div className="rounded-2xl p-6 mb-6 relative overflow-hidden"
        style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="absolute top-0 left-0 right-0 h-px"
          style={{ background: 'linear-gradient(90deg,transparent,#60a5fa,transparent)' }} />
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold mb-1" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>{business?.name}</h1>
            {business?.address && <p className="text-sm" style={{ color: '#8898b3' }}>{business.address}</p>}
            <p className="text-xs mt-1 font-mono" style={{ color: '#3f5070' }}>/{business?.slug}</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button onClick={toggleOpen}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all"
              style={{
                background: business?.is_open ? 'rgba(52,211,153,0.15)' : 'rgba(248,113,113,0.15)',
                color: business?.is_open ? '#34d399' : '#f87171',
                border: `1px solid ${business?.is_open ? 'rgba(52,211,153,0.3)' : 'rgba(248,113,113,0.3)'}`,
              }}>
              <Power size={14} />
              {business?.is_open ? 'Abierto' : 'Cerrado'}
            </button>
            <button onClick={handleQR}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.3)' }}>
              <QrCode size={14} /> Ver QR
            </button>
            <Link to="/staff"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold no-underline"
              style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.3)' }}>
              <Edit3 size={14} /> Gestionar cola
            </Link>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="rounded-2xl p-6" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>Servicios</h2>
          <button onClick={() => setShowServiceForm(!showServiceForm)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
            style={{ background: 'rgba(96,165,250,0.15)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.25)' }}>
            <Plus size={13} /> Agregar
          </button>
        </div>

        {showServiceForm && (
          <form onSubmit={handleAddService} className="rounded-xl p-4 mb-4 flex flex-col gap-3"
            style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <input required value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })}
                  placeholder="Nombre del servicio"
                  className="w-full rounded-xl px-3 py-2 text-sm outline-none"
                  style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }} />
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Clock size={13} style={{ color: '#8898b3' }} />
                <input type="number" min={5} value={serviceForm.duration_minutes}
                  onChange={e => setServiceForm({ ...serviceForm, duration_minutes: parseInt(e.target.value) })}
                  className="flex-1 bg-transparent outline-none text-sm" style={{ color: '#f0f4fc' }} />
                <span className="text-xs" style={{ color: '#8898b3' }}>min</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.08)' }}>
                <DollarSign size={13} style={{ color: '#8898b3' }} />
                <input type="number" min={0} step="0.01" value={serviceForm.price}
                  onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })}
                  placeholder="Precio (opcional)"
                  className="flex-1 bg-transparent outline-none text-sm" style={{ color: '#f0f4fc' }} />
              </div>
            </div>
            <div className="flex gap-2">
              <button type="submit"
                className="px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000' }}>Guardar</button>
              <button type="button" onClick={() => setShowServiceForm(false)}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ background: 'rgba(255,255,255,0.05)', color: '#8898b3', border: '1px solid rgba(255,255,255,0.08)' }}>Cancelar</button>
            </div>
          </form>
        )}

        {services.length === 0 ? (
          <p className="text-sm text-center py-6" style={{ color: '#3f5070' }}>
            Aún no hay servicios. Agrega el primero.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {services.map(s => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl"
                style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.05)' }}>
                <div>
                  <p className="font-medium text-sm" style={{ color: '#f0f4fc' }}>{s.name}</p>
                  <p className="text-xs mt-0.5" style={{ color: '#8898b3' }}>
                    {s.duration_minutes} min{s.price ? ` · $${s.price}` : ''}
                  </p>
                </div>
                <button onClick={() => handleDeleteService(s.id)}
                  className="p-1.5 rounded-lg cursor-pointer transition-colors"
                  style={{ background: 'transparent', border: 'none', color: '#3f5070' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#3f5070')}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QR Modal */}
      {showQR && qr && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowQR(false)}>
          <div className="rounded-2xl p-8 text-center" style={{ background: '#0f1d30', border: '1px solid rgba(96,165,250,0.3)' }}
            onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-lg mb-2" style={{ color: '#f0f4fc' }}>QR de tu negocio</h3>
            <p className="text-xs mb-5" style={{ color: '#8898b3' }}>Los clientes escanean esto para entrar a la cola</p>
            <img src={qr} alt="QR Code" className="w-48 h-48 mx-auto rounded-xl" />
            <button onClick={() => setShowQR(false)}
              className="mt-5 px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              style={{ background: 'rgba(255,255,255,0.05)', color: '#8898b3', border: '1px solid rgba(255,255,255,0.08)' }}>
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
