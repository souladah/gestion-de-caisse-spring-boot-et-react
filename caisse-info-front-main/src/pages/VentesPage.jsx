import { useEffect, useState } from 'react'
import { ventesAPI } from '../../src/api/index.js'
import { PageLoader, EmptyState, StatCard } from '../../src/components/common/index.jsx'
import { fmt, fmtDate } from '../../src/utils/index.js'
import { printTicket } from '../../src/utils/ticketPrint.js'
import toast from 'react-hot-toast'
import { TrendingUp, CreditCard, Printer } from 'lucide-react'
import clsx from 'clsx'

const MODE_COLORS = {
  ESPECES: 'bg-green-100 text-green-700',
  CARTE: 'bg-blue-100 text-blue-700',
  CHEQUE: 'bg-purple-100 text-purple-700',
  MIXTE: 'bg-orange-100 text-orange-700',
}

export default function VentesPage() {
  const [ventes, setVentes] = useState([])
  const [ca, setCa] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([ventesAPI.getJour(), ventesAPI.getCaJour()])
      .then(([v, c]) => { setVentes(v.data.data || []); setCa(c.data.data || 0) })
      .catch(() => { })
      .finally(() => setLoading(false))
  }, [])

  const handlePrintTicket = vente => {
    const opened = printTicket(vente)
    if (!opened) toast.error('Autorisez les pop-ups pour imprimer le ticket')
  }

  if (loading) return <PageLoader />

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Ventes du jour</h2>
        <p className="text-slate-400 text-sm">Historique des encaissements aujourd'hui</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard icon={<TrendingUp size={20} />} label="CA du jour" value={fmt(ca)} color="brand" />
        <StatCard icon={<CreditCard size={20} />} label="Nb ventes" value={ventes.length} color="green" />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Commande</th>
              <th className="table-th">Caissier</th>
              <th className="table-th">Montant</th>
              <th className="table-th hidden md:table-cell">Mode</th>
              <th className="table-th hidden md:table-cell">Rendu</th>
              <th className="table-th hidden lg:table-cell">Heure</th>
              <th className="table-th">État</th>
              <th className="table-th">Ticket</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {ventes.length === 0 ? (
              <tr><td colSpan={8}><EmptyState icon="💳" title="Aucune vente" description="Les ventes d'aujourd'hui apparaîtront ici" /></td></tr>
            ) : ventes.map(v => (
              <tr key={v.idVente} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td font-mono text-xs">{v.commande?.numero}</td>
                <td className="table-td text-slate-500">{v.caissier?.nom}</td>
                <td className="table-td font-bold">{fmt(v.montantTotal)}</td>
                <td className="table-td hidden md:table-cell">
                  <span className={clsx('badge', MODE_COLORS[v.modePaiement] || 'bg-slate-100 text-slate-600')}>
                    {v.modePaiement}
                  </span>
                </td>
                <td className="table-td hidden md:table-cell text-green-600 font-medium">{fmt(v.montantRendu)}</td>
                <td className="table-td hidden lg:table-cell text-xs text-slate-400">{fmtDate(v.dateHeure)}</td>
                <td className="table-td">
                  <span className={`badge ${v.etat === 'PAYEE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                    {v.etat}
                  </span>
                </td>
                <td className="table-td">
                  <button
                    type="button"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                    onClick={() => handlePrintTicket(v)}
                    title="Imprimer ticket"
                  >
                    <Printer size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

