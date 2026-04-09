import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { LogOut, LayoutDashboard, Users, BarChart3 } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6"
      style={{ background: 'rgba(2,4,14,0.9)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
      <Link to="/" className="flex items-center gap-2 no-underline">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="2.5" strokeLinecap="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <span className="font-bold text-white" style={{ fontFamily: 'system-ui' }}>QueuePilot</span>
      </Link>

      <div className="flex items-center gap-2">
        {user?.role === 'owner' && (
          <>
            <Link to="/dashboard" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{ color: '#8898b3', textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#60a5fa')}
              onMouseLeave={e => (e.currentTarget.style.color = '#8898b3')}>
              <LayoutDashboard size={15} /> Dashboard
            </Link>
            <Link to="/staff" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{ color: '#8898b3', textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#60a5fa')}
              onMouseLeave={e => (e.currentTarget.style.color = '#8898b3')}>
              <Users size={15} /> Cola
            </Link>
            <Link to="/analytics" className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
              style={{ color: '#8898b3', textDecoration: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#60a5fa')}
              onMouseLeave={e => (e.currentTarget.style.color = '#8898b3')}>
              <BarChart3 size={15} /> Analytics
            </Link>
          </>
        )}
        {user ? (
          <div className="flex items-center gap-3 ml-2">
            <span className="text-sm" style={{ color: '#8898b3' }}>{user.name}</span>
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer transition-colors border"
              style={{ background: 'transparent', color: '#8898b3', borderColor: 'rgba(255,255,255,0.08)' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
              onMouseLeave={e => (e.currentTarget.style.color = '#8898b3')}>
              <LogOut size={14} /> Salir
            </button>
          </div>
        ) : (
          <Link to="/login"
            className="px-4 py-1.5 rounded-lg text-sm font-semibold no-underline"
            style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000' }}>
            Ingresar
          </Link>
        )}
      </div>
    </nav>
  )
}
