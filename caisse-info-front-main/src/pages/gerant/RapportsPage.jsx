import { useEffect, useState } from 'react'
import { rapportsAPI } from '../../api/index.js'
import { PageLoader, StatCard, Alert } from '../../components/common/index.jsx'
import { fmt, fmtDate } from '../../utils/index.js'
import { TrendingUp, ShoppingCart, AlertTriangle, CreditCard, Package } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import clsx from 'clsx'

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ef4444', '#06b6d4']

export default function RapportsPage() {
  const [data, setData]       = useState(null)
  const [ventes, setVentes]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([rapportsAPI.getDashboard(), rapportsAPI.getVentesJour()])
      .then(([d, v]) => {
        setData(d.data.data)
        setVentes(v.data.data || [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <PageLoader />

  // Build payment mode breakdown from ventes
  const modeMap = ventes.reduce((acc, v) => {
    acc[v.modePaiement] = (acc[v.modePaiement] || 0) + parseFloat(v.montantTotal)
    return acc
  }, {})
  const pieData = Object.entries(modeMap).map(([name, value]) => ({ name, value }))

  // CA by hour
  const hourMap = ventes.reduce((acc, v) => {
    const h = new Date(v.dateHeure).getHours()
    const key = `${h}h`
    acc[key] = (acc[key] || 0) + parseFloat(v.montantTotal)
    return acc
  }, {})
  const hourData = Object.entries(hourMap)
    .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
    .map(([heure, ca]) => ({ heure, ca }))

  // Top products from ventes lignes
  const prodMap = {}
  ventes.forEach(v => {
    (v.lignes || []).forEach(l => {
      const nom = l.produit?.nom || 'Inconnu'
      if (!prodMap[nom]) prodMap[nom] = { nom, qty: 0, ca: 0 }
      prodMap[nom].qty += l.quantite
      prodMap[nom].ca += parseFloat(l.totalLigne || 0)
    })
  })
  const topProduits = Object.values(prodMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 8)

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Rapports</h2>
        <p className="text-slate-400 text-sm">Analyse de la journée en cours</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<TrendingUp size={20} />}    label="CA du jour"    value={fmt(data?.caDuJour)}      color="brand"  />
        <StatCard icon={<CreditCard size={20} />}     label="Ventes"        value={data?.nbVentes ?? 0}      color="green"  />
        <StatCard icon={<ShoppingCart size={20} />}   label="Commandes"     value={data?.nbCommandes ?? 0}   color="blue"   />
        <StatCard icon={<AlertTriangle size={20} />}  label="Stock faible"  value={data?.nbStockFaible ?? 0} color="red"    />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* CA par heure */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">CA par heure</h3>
          {hourData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
              Aucune vente aujourd'hui
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={hourData} barCategoryGap="40%">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="heure" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                  tickFormatter={v => `${v} MAD`} />
                <Tooltip
                  formatter={v => [fmt(v), 'CA']}
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,.08)', fontSize: 12 }}
                />
                <Bar dataKey="ca" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Mode de paiement pie */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">Répartition par mode de paiement</h3>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
              Aucune vente aujourd'hui
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={v => fmt(v)} contentStyle={{ borderRadius: 12, border: 'none', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top produits */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">🏆 Produits les plus vendus</h3>
          {topProduits.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">Aucune donnée</p>
          ) : (
            <div className="space-y-3">
              {topProduits.map((p, i) => (
                <div key={p.nom} className="flex items-center gap-3">
                  <span className={clsx(
                    'w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold shrink-0',
                    i === 0 ? 'bg-yellow-100 text-yellow-700' :
                    i === 1 ? 'bg-slate-200 text-slate-600' :
                    i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-500'
                  )}>
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-sm font-medium text-slate-700 truncate">{p.nom}</p>
                      <p className="text-xs text-slate-400 shrink-0 ml-2">{p.qty} vendus</p>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full">
                      <div
                        className="h-1.5 bg-brand-400 rounded-full transition-all"
                        style={{ width: `${(p.qty / (topProduits[0]?.qty || 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-slate-600 shrink-0">{fmt(p.ca)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stock faible */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-700 mb-4">⚠️ Alertes stock faible</h3>
          {(data?.stockFaible || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8">
              <span className="text-3xl mb-2">✅</span>
              <p className="text-sm text-slate-400">Tous les stocks sont corrects</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(data?.stockFaible || []).map(p => (
                <div key={p.idProduit} className="flex items-center justify-between p-2.5 bg-red-50 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Package size={14} className="text-red-400" />
                    <p className="text-sm font-medium text-slate-700">{p.nom}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-16 bg-red-100 rounded-full">
                      <div
                        className="h-1.5 bg-red-400 rounded-full"
                        style={{ width: `${Math.min(100, (p.stock / p.seuilAlerte) * 100)}%` }}
                      />
                    </div>
                    <span className="badge bg-red-100 text-red-600 text-xs">{p.stock} restants</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ventes récentes */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-700">Dernières ventes du jour</h3>
          <span className="badge bg-slate-100 text-slate-500">{ventes.length} ventes</span>
        </div>
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Commande</th>
              <th className="table-th">Caissier</th>
              <th className="table-th">Montant</th>
              <th className="table-th hidden md:table-cell">Mode</th>
              <th className="table-th hidden lg:table-cell">Heure</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {ventes.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-slate-400">
                  Aucune vente enregistrée aujourd'hui
                </td>
              </tr>
            ) : ventes.slice(0, 10).map(v => (
              <tr key={v.idVente} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td font-mono text-xs">{v.commande?.numero}</td>
                <td className="table-td text-slate-500">{v.caissier?.nom}</td>
                <td className="table-td font-bold">{fmt(v.montantTotal)}</td>
                <td className="table-td hidden md:table-cell">
                  <span className="badge bg-slate-100 text-slate-600">{v.modePaiement}</span>
                </td>
                <td className="table-td hidden lg:table-cell text-xs text-slate-400">{fmtDate(v.dateHeure)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
