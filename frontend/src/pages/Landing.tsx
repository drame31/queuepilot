import { Link } from 'react-router-dom'
import { Zap, Clock, BarChart3, QrCode, Users, Shield } from 'lucide-react'

const features = [
  { icon: <Clock size={20} />, title: 'Cola en tiempo real', desc: 'Los clientes ven su posición actualizada al instante con WebSockets.', accent: '#60a5fa' },
  { icon: <QrCode size={20} />, title: 'QR Check-in', desc: 'Walk-ins escanean el QR del negocio y entran a la cola sin crear cuenta.', accent: '#a78bfa' },
  { icon: <BarChart3 size={20} />, title: 'Analytics', desc: 'Mapa de calor de horas pico, tasa de no-shows y tendencias semanales.', accent: '#34d399' },
  { icon: <Users size={20} />, title: 'Multi-rol', desc: 'Owner, staff y cliente con permisos independientes y vistas separadas.', accent: '#f472b6' },
  { icon: <Zap size={20} />, title: 'Espera estimada', desc: 'Cálculo automático del tiempo de espera basado en duración de servicios.', accent: '#fbbf24' },
  { icon: <Shield size={20} />, title: 'Auth segura', desc: 'JWT con access + refresh token rotation. Contraseñas con bcrypt.', accent: '#60a5fa' },
]

export default function Landing() {
  return (
    <div style={{ paddingTop: 64 }}>
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-28">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium mb-8"
          style={{ background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.18)', color: '#34d399' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Sistema de turnos en tiempo real
        </div>

        <h1 className="text-5xl font-bold leading-tight mb-6 max-w-3xl"
          style={{ fontFamily: 'system-ui', letterSpacing: '-1.5px', color: '#f0f4fc' }}>
          Gestiona la espera de tus{' '}
          <span style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            clientes
          </span>{' '}
          en tiempo real
        </h1>

        <p className="text-lg max-w-xl mb-10" style={{ color: '#8898b3', lineHeight: 1.75 }}>
          QueuePilot elimina las filas físicas para barberías, clínicas y negocios locales.
          Cola virtual, citas online y analytics — todo en un solo lugar.
        </p>

        <div className="flex gap-3 flex-wrap justify-center">
          <Link to="/register"
            className="px-7 py-3 rounded-xl font-semibold text-sm no-underline transition-all"
            style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000' }}>
            Crear cuenta gratis
          </Link>
          <Link to="/join/demo"
            className="px-7 py-3 rounded-xl font-semibold text-sm no-underline transition-all"
            style={{ background: 'transparent', color: '#f0f4fc', border: '1px solid rgba(255,255,255,0.1)' }}>
            Ver demo en vivo
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 pb-28 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs font-medium tracking-widest uppercase mb-3" style={{ color: '#60a5fa' }}>Funcionalidades</p>
          <h2 className="text-3xl font-bold" style={{ fontFamily: 'system-ui', letterSpacing: '-0.5px', color: '#f0f4fc' }}>
            Todo lo que necesita tu negocio
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))' }}>
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl p-6 transition-all duration-300"
              style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = `${f.accent}40`)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{ background: `${f.accent}15`, border: `1px solid ${f.accent}25`, color: f.accent }}>
                {f.icon}
              </div>
              <h3 className="font-bold mb-2" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>{f.title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: '#8898b3' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 pb-28 max-w-2xl mx-auto text-center">
        <div className="rounded-2xl p-10 relative overflow-hidden"
          style={{ background: '#0f1d30', border: '1px solid rgba(96,165,250,0.2)' }}>
          <div className="absolute top-0 left-0 right-0 h-px"
            style={{ background: 'linear-gradient(90deg,transparent,#60a5fa,transparent)' }} />
          <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'system-ui', color: '#f0f4fc' }}>
            Listo para empezar?
          </h2>
          <p className="mb-8" style={{ color: '#8898b3' }}>Registra tu negocio en menos de 2 minutos.</p>
          <Link to="/register"
            className="inline-block px-8 py-3 rounded-xl font-semibold text-sm no-underline"
            style={{ background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: '#000' }}>
            Empezar ahora — es gratis
          </Link>
        </div>
      </section>
    </div>
  )
}
