import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { ROLE_CONFIG } from '../../utils/index.js'
import clsx from 'clsx'
import {
  LayoutDashboard, ShoppingCart, CreditCard, Package,
  Tag, Table2, Users, BarChart3, LogOut, ChevronRight,
  Coffee, TrendingUp, Archive, ClipboardList
} from 'lucide-react'

const NAV = {
  ADMINISTRATEUR: [
    { to: '/dashboard',   icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/produits',    icon: Package,          label: 'Produits' },
    { to: '/categories',  icon: Tag,              label: 'Catégories' },
    { to: '/tables',      icon: Table2,           label: 'Tables' },
    { to: '/commandes',   icon: ClipboardList,    label: 'Commandes' },
    { to: '/ventes',      icon: CreditCard,       label: 'Ventes' },
    { to: '/utilisateurs',icon: Users,            label: 'Utilisateurs' },
    { to: '/clotures',    icon: Archive,          label: 'Clôtures' },
  ],
  GERANT: [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/rapports',   icon: BarChart3,        label: 'Rapports' },
    { to: '/commandes',  icon: ClipboardList,    label: 'Commandes' },
    { to: '/ventes',     icon: TrendingUp,       label: 'Ventes' },
    { to: '/produits',   icon: Package,          label: 'Produits' },
    { to: '/clotures',   icon: Archive,          label: 'Clôtures' },
  ],
  CAISSIER: [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/encaisser',  icon: CreditCard,       label: 'Encaisser' },
    { to: '/ventes',     icon: ShoppingCart,     label: 'Mes ventes' },
    { to: '/clotures',   icon: Archive,          label: 'Clôture caisse' },
  ],
  SERVEUR: [
    { to: '/dashboard',  icon: LayoutDashboard, label: 'Tableau de bord' },
    { to: '/commandes',  icon: ClipboardList,   label: 'Mes commandes' },
    { to: '/nouvelle-commande', icon: ShoppingCart, label: 'Nouvelle commande' },
  ],
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const role = user?.role || 'SERVEUR'
  const cfg  = ROLE_CONFIG[role] || ROLE_CONFIG.SERVEUR
  const links = NAV[role] || []

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="w-60 shrink-0 bg-slate-950 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-base shadow-lg shadow-brand-500/40">
            <Coffee size={16} className="text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-none">POS Caisse</p>
            <p className="text-slate-500 text-xs mt-0.5">v1.0</p>
          </div>
        </div>
      </div>

      {/* User profile */}
      <div className="px-4 py-4 border-b border-white/5">
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5">
          <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
            {user?.nom?.[0]?.toUpperCase() || '?'}
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-medium truncate">{user?.nom}</p>
            <span className={clsx('badge text-xs mt-0.5', cfg.color)}>
              {cfg.icon} {cfg.label}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx('sidebar-link', isActive && 'active')
            }
          >
            <Icon size={17} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-30" />
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-white/5">
        <button
          onClick={handleLogout}
          className="sidebar-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
        >
          <LogOut size={17} />
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
