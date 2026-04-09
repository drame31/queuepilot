import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/auth'
import { login } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const { fetchMe } = useAuthStore()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'owner' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('La contraseña debe tener al menos 6 caracteres'); return }
    setLoading(true)
    try {
      await register(form)
      const tokens = await login(form.email, form.password)
      localStorage.setItem('access_token', tokens.access_token)
      localStorage.setItem('refresh_token', tokens.refresh_token)
      await fetchMe()
      toast.success('Cuenta creada exitosamente')
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error al registrar'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ paddingTop: 64 }}>
      <div className="w-full max-w-sm">
        <div className="rounded-2xl p-8" style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}>
          <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'system-ui', color: '#f0f4fc' }}>
            Crear cuenta
          </h1>
          <p className="text-sm mb-7" style={{ color: '#8898b3' }}>Empieza a gestionar tu cola en minutos</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {[
              { label: 'Nombre completo', key: 'name', type: 'text', placeholder: 'Derek Muñoz' },
              { label: 'Email', key: 'email', type: 'email', placeholder: 'tu@email.com' },
              { label: 'Contraseña', key: 'password', type: 'password', placeholder: 'Mínimo 6 caracteres' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>{f.label}</label>
                <input
                  type={f.type}
                  required
                  value={form[f.key as keyof typeof form]}
                  onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                  style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}
                  onFocus={e => (e.currentTarget.style.borderColor = '#60a5fa')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                  placeholder={f.placeholder}
                />
              </div>
            ))}

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>Rol</label>
              <select
                value={form.role}
                onChange={e => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}>
                <option value="owner">Propietario de negocio</option>
                <option value="customer">Cliente</option>
              </select>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer transition-all mt-1"
              style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta gratis'}
            </button>
          </form>

          <p className="text-xs text-center mt-5" style={{ color: '#8898b3' }}>
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" style={{ color: '#60a5fa', textDecoration: 'none', fontWeight: 600 }}>Ingresar</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
