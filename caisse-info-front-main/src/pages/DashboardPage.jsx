import { useEffect, useState } from 'react'
import { useAuth } from '../../src/context/AuthContext.jsx'
import { rapportsAPI, commandesAPI, ventesAPI } from '../../src/api/index.js'
import { StatCard, PageLoader, EtatCommandeBadge, Alert } from '../../src/components/common/index.jsx'
import { fmt, fmtDate } from '../../src/utils/index.js'
import { TrendingUp, ShoppingCart, Package, AlertTriangle, CreditCard, ClipboardList } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function DashboardPage() {
  const { user } = useAuth()
  const role = user?.role

  if (role === 'ADMINISTRATEUR' || role === 'GERANT') return <GerantDashboard />
  if (role === 'CAISSIER') return <CaissierDashboard />
  if (role === 'SERVEUR') return <ServeurDashboard />
  return <div>Rôle inconnu</div>
}

// ── Gérant / Admin Dashboard ─────────────────────────────────────────────────
function GerantDashboard() {
  const [data, setData]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    rapportsAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  // Mock weekly data for chart
  const weekData = [
    { jour: 'Lun', ca: 1200 }, { jour: 'Mar', ca: 1850 },
    { jour: 'Mer', ca: 1400 }, { jour: 'Jeu', ca: 2100 },
    { jour: 'Ven', ca: 2800 }, { jour: 'Sam', ca: 3200 },
    { jour: "Dim", ca: data?.caDuJour || 0 },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Vue d'ensemble</h2>
        <p className="text-slate-400 text-sm">Activité d'aujourd'hui</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<TrendingUp size={20} />}   label="CA du jour"   value={fmt(data?.caDuJour)}      color="brand"  />
        <StatCard icon={<CreditCard size={20} />}    label="Ventes"       value={data?.nbVentes ?? 0}      color="green"  />
        <StatCard icon={<ClipboardList size={20} />} label="Commandes"    value={data?.nbCommandes ?? 0}   color="blue"   />
        <StatCard icon={<AlertTriangle size={20} />} label="Stock faible" value={data?.nbStockFaible ?? 0} color="red"    />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* CA Chart */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Chiffre d'affaires — 7 derniers jours</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekData} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="jour" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `${v} MAD`} />
              <Tooltip
                formatter={v => [fmt(v), 'CA']}
                contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,.08)', fontSize: 12 }}
              />
              <Bar dataKey="ca" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Low stock */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">⚠️ Stock faible</h3>
          {data?.stockFaible?.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Tout le stock est correct ✅</p>
          ) : (
            <div className="space-y-2">
              {(data?.stockFaible || []).slice(0, 6).map(p => (
                <div key={p.idProduit} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <p className="text-sm text-slate-700 truncate">{p.nom}</p>
                  <span className="badge bg-red-100 text-red-600 shrink-0">{p.stock} restants</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Caissier Dashboard ───────────────────────────────────────────────────────
function CaissierDashboard() {
  const [commandes, setCommandes] = useState([])
  const [ca, setCa]             = useState(0)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      commandesAPI.getByEtat('EN_ATTENTE'),
      ventesAPI.getCaJour(),
    ]).then(([cmd, caRes]) => {
      setCommandes(cmd.data.data || [])
      setCa(caRes.data.data || 0)
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Espace Caissier</h2>
        <p className="text-slate-400 text-sm">Commandes en attente de paiement</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={<CreditCard size={20} />}    label="CA encaissé"  value={fmt(ca)}           color="green" />
        <StatCard icon={<ClipboardList size={20} />} label="En attente"   value={commandes.length}  color="brand" />
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700">Commandes à encaisser</h3>
        </div>
        {commandes.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-3xl mb-2">🎉</p>
            <p className="text-sm text-slate-400">Aucune commande en attente</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {commandes.map(c => (
              <div key={c.idCommande} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.numero}</p>
                  <p className="text-xs text-slate-400">Table {c.table?.numero || '—'} · {c.serveur?.nom}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-800">{fmt(c.montantTotal)}</span>
                  <EtatCommandeBadge etat={c.etat} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Serveur Dashboard ────────────────────────────────────────────────────────
function ServeurDashboard() {
  const { user } = useAuth()
  const [commandes, setCommandes] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    commandesAPI.getMes()
      .then(r => setCommandes(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  const actives = commandes.filter(c => !['PAYEE', 'ANNULEE'].includes(c.etat))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Bonjour, {user?.nom} 👋</h2>
          <p className="text-slate-400 text-sm">Vos commandes en cours</p>
        </div>
        <a href="/nouvelle-commande" className="btn-primary text-sm">+ Nouvelle commande</a>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={<ShoppingCart size={20} />}  label="En cours"  value={actives.length}     color="brand" />
        <StatCard icon={<ClipboardList size={20} />} label="Total"     value={commandes.length}   color="blue"  />
      </div>

      <div className="card">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700">Mes commandes actives</h3>
        </div>
        {actives.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-3xl mb-2">😴</p>
            <p className="text-sm text-slate-400">Aucune commande active</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {actives.map(c => (
              <div key={c.idCommande} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.numero}</p>
                  <p className="text-xs text-slate-400">Table {c.table?.numero || 'À emporter'} · {fmtDate(c.dateHeure)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold">{fmt(c.montantTotal)}</span>
                  <EtatCommandeBadge etat={c.etat} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
