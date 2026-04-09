import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const { fetchMe } = useAuthStore()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const tokens = await login(form.email, form.password)
      localStorage.setItem('access_token', tokens.access_token)
      localStorage.setItem('refresh_token', tokens.refresh_token)
      await fetchMe()
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || 'Error al iniciar sesión'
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
            Bienvenido de vuelta
          </h1>
          <p className="text-sm mb-7" style={{ color: '#8898b3' }}>Ingresa a tu cuenta de QueuePilot</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
                style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}
                onFocus={e => (e.currentTarget.style.borderColor = '#60a5fa')}
                onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#8898b3' }}>Contraseña</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full rounded-xl px-4 py-2.5 pr-10 text-sm outline-none transition-all"
                  style={{ background: '#060c1a', border: '1px solid rgba(255,255,255,0.08)', color: '#f0f4fc' }}
                  onFocus={e => (e.currentTarget.style.borderColor = '#60a5fa')}
                  onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)')}
                  placeholder="••••••••"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ background: 'none', border: 'none', color: '#3f5070', padding: 0 }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer transition-all mt-1"
              style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </button>
          </form>

          <p className="text-xs text-center mt-5" style={{ color: '#8898b3' }}>
            ¿No tienes cuenta?{' '}
            <Link to="/register" style={{ color: '#60a5fa', textDecoration: 'none', fontWeight: 600 }}>
              Regístrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
