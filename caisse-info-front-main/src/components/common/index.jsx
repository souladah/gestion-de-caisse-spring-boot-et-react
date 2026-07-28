import { X, AlertTriangle, CheckCircle, Info } from 'lucide-react'
import { ROLE_CONFIG, ETAT_COMMANDE, ETAT_TABLE } from '../../utils/index.js'
import clsx from 'clsx'

export function Spinner({ size = 'md' }) {
  const s = size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-10 w-10' : 'h-6 w-6'
  return (
    <div className={clsx('animate-spin rounded-full border-2 border-slate-200 border-t-brand-500', s)} />
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm text-slate-400">Chargement…</p>
      </div>
    </div>
  )
}

export function RoleBadge({ role }) {
  const cfg = ROLE_CONFIG[role] || { label: role, color: 'bg-slate-100 text-slate-600', icon: '👤' }
  return (
    <span className={clsx('badge', cfg.color)}>
      <span>{cfg.icon}</span>
      {cfg.label}
    </span>
  )
}

export function EtatCommandeBadge({ etat }) {
  const cfg = ETAT_COMMANDE[etat] || { label: etat, color: 'bg-slate-100 text-slate-600' }
  return <span className={clsx('badge', cfg.color)}>{cfg.label}</span>
}

export function EtatTableBadge({ etat }) {
  const cfg = ETAT_TABLE[etat] || { label: etat, color: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400' }
  return (
    <span className={clsx('badge', cfg.color)}>
      <span className={clsx('w-1.5 h-1.5 rounded-full', cfg.dot)} />
      {cfg.label}
    </span>
  )
}

export function StatCard({ icon, label, value, sub, color = 'brand' }) {
  const colors = {
    brand:  'bg-brand-50 text-brand-600',
    blue:   'bg-blue-50 text-blue-600',
    green:  'bg-emerald-50 text-emerald-600',
    red:    'bg-red-50 text-red-600',
    purple: 'bg-purple-50 text-purple-600',
  }
  return (
    <div className="card p-5 animate-slide-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
        <div className={clsx('p-2.5 rounded-xl', colors[color])}>
          {icon}
        </div>
      </div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-2xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className={clsx('card w-full p-6 animate-slide-in', widths[size])}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-slate-800">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-colors">
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <p className="font-semibold text-slate-700">{title}</p>
      <p className="text-sm text-slate-400 mt-1 max-w-xs">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Alert({ type = 'info', children }) {
  const cfg = {
    info:    { cls: 'bg-blue-50 text-blue-700 border-blue-100',    Icon: Info },
    warning: { cls: 'bg-amber-50 text-amber-700 border-amber-100', Icon: AlertTriangle },
    success: { cls: 'bg-green-50 text-green-700 border-green-100', Icon: CheckCircle },
    error:   { cls: 'bg-red-50 text-red-700 border-red-100',       Icon: AlertTriangle },
  }
  const { cls, Icon } = cfg[type]
  return (
    <div className={clsx('flex items-start gap-2 p-3 rounded-xl border text-sm', cls)}>
      <Icon size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-slate-500 mb-5">{description}</p>
      <div className="flex gap-2 justify-end">
        <button className="btn-secondary" onClick={onClose}>Annuler</button>
        <button className="btn-danger" onClick={onConfirm} disabled={loading}>
          {loading ? <Spinner size="sm" /> : 'Confirmer'}
        </button>
      </div>
    </Modal>
  )
}
