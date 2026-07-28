import { useEffect, useState } from 'react'
import { cloturesAPI, ventesAPI } from '../../api/index.js'
import { PageLoader, Modal, Spinner, StatCard } from '../../components/common/index.jsx'
import { fmt, fmtDate } from '../../utils/index.js'
import toast from 'react-hot-toast'
import { Archive, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react'
import clsx from 'clsx'

export default function ClotureCaissePage() {
  const [historique, setHistorique] = useState([])
  const [ca, setCa]                 = useState(0)
  const [loading, setLoading]       = useState(true)
  const [modalOpen, setModalOpen]   = useState(false)
  const [form, setForm]             = useState({ montantReel: '', commentaire: '' })
  const [saving, setSaving]         = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([cloturesAPI.getHistorique(), ventesAPI.getCaJour()])
      .then(([h, c]) => {
        setHistorique(h.data.data || [])
        setCa(c.data.data || 0)
      })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const todayCloture = historique.find(c => {
    const d = new Date(c.dateCloture)
    const today = new Date()
    return d.getFullYear() === today.getFullYear() &&
           d.getMonth() === today.getMonth() &&
           d.getDate() === today.getDate()
  })

  const handleCloture = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await cloturesAPI.cloturerCaisse({
        montantReel: parseFloat(form.montantReel),
        commentaire: form.commentaire || null,
      })
      toast.success('Caisse clôturée avec succès')
      setModalOpen(false)
      setForm({ montantReel: '', commentaire: '' })
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  if (loading) return <PageLoader />

  const previewDiff = form.montantReel
    ? parseFloat(form.montantReel) - ca
    : null

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Clôture de caisse</h2>
          <p className="text-slate-400 text-sm">Historique et clôture journalière</p>
        </div>
        {!todayCloture && (
          <button className="btn-primary" onClick={() => setModalOpen(true)}>
            <Archive size={16} /> Clôturer aujourd'hui
          </button>
        )}
      </div>

      {/* Today's status */}
      {todayCloture ? (
        <div className="card p-5 border-green-100 bg-green-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <CheckCircle size={20} className="text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-green-800">Caisse clôturée aujourd'hui</p>
              <p className="text-sm text-green-600">
                Total système : {fmt(todayCloture.totalSysteme)} · 
                Réel déclaré : {fmt(todayCloture.montantReel)} · 
                Écart : <strong className={todayCloture.difference < 0 ? 'text-red-600' : 'text-green-700'}>{fmt(todayCloture.difference)}</strong>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-5 border-amber-100 bg-amber-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <AlertTriangle size={20} className="text-amber-600" />
            </div>
            <div>
              <p className="font-semibold text-amber-800">Caisse non clôturée</p>
              <p className="text-sm text-amber-600">CA du jour enregistré : <strong>{fmt(ca)}</strong></p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard icon={<TrendingUp size={20} />} label="CA du jour"    value={fmt(ca)}               color="brand" />
        <StatCard icon={<Archive size={20} />}    label="Clôtures"      value={historique.length}     color="blue"  />
        <StatCard icon={<CheckCircle size={20} />} label="Dernière clôture"
          value={historique[0]?.dateCloture || '—'}
          sub={historique[0] ? `Écart: ${fmt(historique[0].difference)}` : ''}
          color="green"
        />
      </div>

      {/* Historique */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-700">Historique des clôtures</h3>
        </div>
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Date</th>
              <th className="table-th">Caissier</th>
              <th className="table-th">Total système</th>
              <th className="table-th">Déclaré</th>
              <th className="table-th">Écart</th>
              <th className="table-th">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {historique.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-sm text-slate-400">
                  Aucune clôture enregistrée
                </td>
              </tr>
            ) : historique.map(c => (
              <tr key={c.idCloture} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td font-medium">{c.dateCloture}</td>
                <td className="table-td text-slate-500">{c.caissier?.nom || '—'}</td>
                <td className="table-td font-semibold">{fmt(c.totalSysteme)}</td>
                <td className="table-td">{fmt(c.montantReel)}</td>
                <td className="table-td">
                  <span className={clsx('font-bold', c.difference < 0 ? 'text-red-500' : c.difference > 0 ? 'text-blue-500' : 'text-green-500')}>
                    {c.difference > 0 ? '+' : ''}{fmt(c.difference)}
                  </span>
                </td>
                <td className="table-td">
                  <span className={clsx('badge', {
                    'bg-green-100 text-green-700': c.statut === 'VALIDEE',
                    'bg-yellow-100 text-yellow-700': c.statut === 'EN_COURS',
                    'bg-red-100 text-red-600': c.statut === 'REJETEE',
                  })}>
                    {c.statut}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Clôture modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Clôturer la caisse" size="md">
        <form onSubmit={handleCloture} className="space-y-5">
          {/* Summary */}
          <div className="bg-slate-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">CA enregistré (système)</span>
              <span className="font-bold text-slate-800">{fmt(ca)}</span>
            </div>
          </div>

          <div>
            <label className="label">Montant réel en caisse (MAD)</label>
            <input
              type="number"
              step="0.01"
              className="input text-lg font-bold"
              placeholder="0.00"
              value={form.montantReel}
              onChange={e => setForm(f => ({ ...f, montantReel: e.target.value }))}
              required
            />
            {previewDiff !== null && (
              <div className={clsx(
                'mt-2 p-2.5 rounded-xl flex items-center justify-between text-sm',
                previewDiff < 0 ? 'bg-red-50' : previewDiff > 0 ? 'bg-blue-50' : 'bg-green-50'
              )}>
                <span className={clsx('font-medium',
                  previewDiff < 0 ? 'text-red-700' : previewDiff > 0 ? 'text-blue-700' : 'text-green-700'
                )}>
                  {previewDiff < 0 ? '⚠️ Déficit' : previewDiff > 0 ? '📈 Excédent' : '✅ Équilibré'}
                </span>
                <span className={clsx('font-bold',
                  previewDiff < 0 ? 'text-red-600' : previewDiff > 0 ? 'text-blue-600' : 'text-green-600'
                )}>
                  {previewDiff > 0 ? '+' : ''}{fmt(previewDiff)}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="label">Commentaire (optionnel)</label>
            <textarea
              className="input"
              rows={3}
              placeholder="Expliquer l'écart si nécessaire…"
              value={form.commentaire}
              onChange={e => setForm(f => ({ ...f, commentaire: e.target.value }))}
            />
          </div>

          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setModalOpen(false)}>
              Annuler
            </button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Spinner size="sm" /> : <><Archive size={15} /> Valider la clôture</>}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
