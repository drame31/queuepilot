import type { ReactNode } from 'react'

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  icon: ReactNode
  accent?: string
}

export default function StatCard({ label, value, sub, icon, accent = '#60a5fa' }: StatCardProps) {
  return (
    <div className="rounded-2xl p-5 flex items-start gap-4 transition-all duration-300"
      style={{ background: '#0f1d30', border: '1px solid rgba(255,255,255,0.07)' }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = `${accent}40`)}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)')}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${accent}15`, border: `1px solid ${accent}25`, color: accent }}>
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium mb-1" style={{ color: '#8898b3' }}>{label}</p>
        <p className="text-2xl font-bold" style={{ color: '#f0f4fc', fontFamily: 'system-ui' }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: '#3f5070' }}>{sub}</p>}
      </div>
    </div>
  )
}
