import { useEffect, useState } from 'react'
import { commandesAPI } from '../../src/api/index.js'
import { PageLoader, EtatCommandeBadge, EmptyState } from '../../src/components/common/index.jsx'
import { fmt, fmtDate } from '../../src/utils/index.js'
import { useAuth } from '../../src/context/AuthContext.jsx'
import toast from 'react-hot-toast'
import clsx from 'clsx'

const ETATS = ['EN_ATTENTE', 'EN_COURS', 'PRETE', 'PAYEE', 'ANNULEE']

export default function CommandesPage() {
  const { user } = useAuth()
  const isServeur = user?.role === 'SERVEUR'
  const [commandes, setCommandes] = useState([])
  const [loading, setLoading]     = useState(true)
  const [filterEtat, setFilterEtat] = useState('EN_ATTENTE')

  const load = async () => {
    setLoading(true)
    try {
      const res = isServeur
        ? await commandesAPI.getMes()
        : await commandesAPI.getByEtat(filterEtat)
      setCommandes(res.data.data || [])
    } catch { toast.error('Erreur') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filterEtat])

  const handleEtat = async (id, etat) => {
    try {
      await commandesAPI.changerEtat(id, etat)
      toast.success('État mis à jour')
      load()
    } catch { toast.error('Erreur') }
  }

  const filtered = isServeur
    ? commandes.filter(c => !filterEtat || c.etat === filterEtat)
    : commandes

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Commandes</h2>
          <p className="text-slate-400 text-sm">{commandes.length} résultats</p>
        </div>
        {isServeur && (
          <a href="/nouvelle-commande" className="btn-primary text-sm">+ Nouvelle</a>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit flex-wrap">
        {ETATS.map(e => (
          <button
            key={e}
            onClick={() => setFilterEtat(e)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              filterEtat === e ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            {e.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="table-th">N° Commande</th>
                <th className="table-th">Table / Type</th>
                <th className="table-th hidden md:table-cell">Serveur</th>
                <th className="table-th">Total</th>
                <th className="table-th hidden lg:table-cell">Date</th>
                <th className="table-th">État</th>
                <th className="table-th">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState icon="📋" title="Aucune commande" description={`Aucune commande avec l'état ${filterEtat}`} /></td></tr>
              ) : filtered.map(c => (
                <tr key={c.idCommande} className="hover:bg-slate-50/50 transition-colors">
                  <td className="table-td font-mono text-xs font-bold">{c.numero}</td>
                  <td className="table-td">
                    {c.table ? `Table ${c.table.numero}` : <span className="badge bg-blue-50 text-blue-600">{c.typeCommande}</span>}
                  </td>
                  <td className="table-td hidden md:table-cell text-slate-500">{c.serveur?.nom || '—'}</td>
                  <td className="table-td font-semibold">{fmt(c.montantTotal)}</td>
                  <td className="table-td hidden lg:table-cell text-xs text-slate-400">{fmtDate(c.dateHeure)}</td>
                  <td className="table-td"><EtatCommandeBadge etat={c.etat} /></td>
                  <td className="table-td">
                    {!['PAYEE', 'ANNULEE'].includes(c.etat) && (
                      <select
                        className="text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white"
                        defaultValue={c.etat}
                        onChange={e => handleEtat(c.idCommande, e.target.value)}
                      >
                        {ETATS.filter(e => e !== 'PAYEE').map(e => (
                          <option key={e} value={e}>{e}</option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
