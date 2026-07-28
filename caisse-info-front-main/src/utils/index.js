export const ROLE_CONFIG = {
  ADMINISTRATEUR: {
    label: 'Administrateur',
    color: 'bg-purple-100 text-purple-700',
    dot:   'bg-purple-500',
    icon:  '👑',
  },
  GERANT: {
    label: 'Gérant',
    color: 'bg-blue-100 text-blue-700',
    dot:   'bg-blue-500',
    icon:  '📊',
  },
  CAISSIER: {
    label: 'Caissier',
    color: 'bg-green-100 text-green-700',
    dot:   'bg-green-500',
    icon:  '💰',
  },
  SERVEUR: {
    label: 'Serveur',
    color: 'bg-orange-100 text-orange-700',
    dot:   'bg-orange-500',
    icon:  '🍽️',
  },
}

export const ETAT_COMMANDE = {
  EN_ATTENTE:  { label: 'En attente',    color: 'bg-yellow-100 text-yellow-700' },
  EN_COURS:    { label: 'En cours',      color: 'bg-blue-100 text-blue-700' },
  PRETE:       { label: 'Prête',         color: 'bg-green-100 text-green-700' },
  PAYEE:       { label: 'Payée',         color: 'bg-slate-100 text-slate-500' },
  ANNULEE:     { label: 'Annulée',       color: 'bg-red-100 text-red-600' },
}

export const ETAT_TABLE = {
  LIBRE:    { label: 'Libre',    color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-400' },
  OCCUPEE:  { label: 'Occupée', color: 'bg-red-100 text-red-600',         dot: 'bg-red-400' },
  RESERVEE: { label: 'Réservée',color: 'bg-amber-100 text-amber-700',     dot: 'bg-amber-400' },
  FERMEE:   { label: 'Fermée',  color: 'bg-slate-100 text-slate-500',     dot: 'bg-slate-400' },
}

export function fmt(amount) {
  return new Intl.NumberFormat('fr-MA', { style: 'currency', currency: 'MAD' }).format(amount ?? 0)
}

export function fmtDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleString('fr-MA', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}
