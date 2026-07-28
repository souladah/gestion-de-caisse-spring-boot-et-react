import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import { Bell, Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

const PAGE_TITLES = {
  '/dashboard':         'Tableau de bord',
  '/produits':          'Produits & Stock',
  '/categories':        'Catégories',
  '/tables':            'Gestion des Tables',
  '/commandes':         'Commandes',
  '/nouvelle-commande': 'Nouvelle Commande',
  '/encaisser':         'Encaisser',
  '/ventes':            'Ventes',
  '/utilisateurs':      'Utilisateurs',
  '/rapports':          'Rapports',
  '/clotures':          'Clôtures de Caisse',
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const title = PAGE_TITLES[pathname] || 'POS'
  const now = new Date().toLocaleDateString('fr-MA', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="h-14 bg-white border-b border-slate-100 flex items-center px-6 gap-4 shrink-0">
          <div className="flex-1">
            <h1 className="text-base font-semibold text-slate-800">{title}</h1>
            <p className="text-xs text-slate-400 capitalize">{now}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative hidden md:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-8 py-1.5 text-sm w-48"
                placeholder="Rechercher…"
                readOnly
              />
            </div>
            <button className="p-2 rounded-xl hover:bg-slate-100 text-slate-400 relative">
              <Bell size={17} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-500 rounded-full" />
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
