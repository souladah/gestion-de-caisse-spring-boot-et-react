import { useEffect, useState } from 'react'
import { commandesAPI, ventesAPI } from '../../api/index.js'
import { PageLoader, Modal, Spinner, EtatCommandeBadge } from '../../components/common/index.jsx'
import { fmt, fmtDate } from '../../utils/index.js'
import { printTicket } from '../../utils/ticketPrint.js'
import toast from 'react-hot-toast'
import { CreditCard, Banknote, Check, Printer } from 'lucide-react'
import clsx from 'clsx'

const MODES = [
  { value: 'ESPECES', label: 'Espèces', icon: '💵' },
  { value: 'CARTE', label: 'Carte', icon: '💳' },
  { value: 'CHEQUE', label: 'Chèque', icon: '📝' },
]

export default function EncaisserPage() {
  const [commandes, setCommandes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [mode, setMode] = useState('ESPECES')
  const [montantDonne, setMontantDonne] = useState('')
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(null)

  const load = () => {
    setLoading(true)
    commandesAPI.getByEtat('PRETE')
      .then(r => setCommandes(r.data.data || []))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openModal = c => {
    setSelected(c)
    setMode('ESPECES')
    setMontantDonne(String(Math.ceil(c.montantTotal)))
    setSuccess(null)
  }

  const rendu = selected
    ? Math.max(0, parseFloat(montantDonne || 0) - selected.montantTotal)
    : 0

  const handleEncaisser = async () => {
    if (!selected) return
    setSaving(true)
    try {
      const res = await ventesAPI.encaisser({
        idCommande: selected.idCommande,
        modePaiement: mode,
        montantDonne: parseFloat(montantDonne),
      })
      setSuccess(res.data.data)
      toast.success('Encaissement réussi !')
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handlePrintTicket = () => {
    if (!success) return
    const opened = printTicket(success)
    if (!opened) toast.error('Autorisez les pop-ups pour imprimer le ticket')
  }

  if (loading) return <PageLoader />

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h2 className="text-lg font-bold text-slate-800">Encaisser</h2>
        <p className="text-slate-400 text-sm">{commandes.length} commande(s) en attente de paiement</p>
      </div>

      {commandes.length === 0 ? (
        <div className="card py-16 text-center">
          <p className="text-5xl mb-3">🎉</p>
          <p className="font-semibold text-slate-700">Aucune commande en attente</p>
          <p className="text-sm text-slate-400 mt-1">Toutes les commandes sont encaissées</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {commandes.map(c => (
            <div key={c.idCommande} className="card p-4 hover:shadow-md transition-all cursor-pointer" onClick={() => openModal(c)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-slate-800 font-mono text-sm">{c.numero}</p>
                  <p className="text-xs text-slate-400">{fmtDate(c.dateHeure)}</p>
                </div>
                <EtatCommandeBadge etat={c.etat} />
              </div>
              <div className="text-xs text-slate-500 mb-3">
                <p>Table: {c.table?.numero || 'À emporter'}</p>
                <p>Serveur: {c.serveur?.nom}</p>
                <p>{c.lignes?.length || 0} article(s)</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xl font-black text-slate-800">{fmt(c.montantTotal)}</span>
                <button className="btn-primary text-xs py-1.5">
                  <CreditCard size={13} /> Encaisser
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Encaissement modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Encaisser la commande" size="md">
        {success ? (
          <div className="text-center py-6">
            <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <Check size={28} className="text-green-500" />
            </div>
            <h3 className="font-bold text-slate-800 mb-1">Paiement reçu !</h3>
            <p className="text-slate-500 text-sm">Total : <strong>{fmt(success.montantTotal)}</strong></p>
            <p className="text-slate-500 text-sm">Rendu : <strong className="text-green-600">{fmt(success.montantRendu)}</strong></p>
            <div className="flex gap-2 justify-center mt-4">
              <button className="btn-primary" onClick={handlePrintTicket}>
                <Printer size={15} /> Imprimer ticket
              </button>
              <button className="btn-secondary" onClick={() => setSelected(null)}>
                Fermer
              </button>
            </div>
          </div>
        ) : selected && (
          <div className="space-y-4">
            {/* Order summary */}
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-slate-500 mb-2">Détail commande {selected.numero}</p>
              <div className="space-y-1">
                {(selected.lignes || []).map((l, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-slate-600">{l.quantite}× {l.produit?.nom}</span>
                    <span className="font-medium">{fmt(l.sousTotal || l.prixUnitaire * l.quantite)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 mt-2 pt-2 flex justify-between font-bold text-slate-800">
                <span>Total</span>
                <span className="text-brand-600">{fmt(selected.montantTotal)}</span>
              </div>
            </div>

            {/* Mode paiement */}
            <div>
              <label className="label">Mode de paiement</label>
              <div className="grid grid-cols-3 gap-2">
                {MODES.map(m => (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setMode(m.value)}
                    className={clsx(
                      'py-2.5 rounded-xl text-sm font-medium border-2 transition-all',
                      mode === m.value
                        ? 'border-brand-400 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    )}
                  >
                    <div className="text-lg">{m.icon}</div>
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Montant donné */}
            {mode === 'ESPECES' && (
              <div>
                <label className="label">Montant reçu (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  className="input text-lg font-bold"
                  value={montantDonne}
                  onChange={e => setMontantDonne(e.target.value)}
                  min={selected.montantTotal}
                />
                {rendu > 0 && (
                  <div className="mt-2 p-2 bg-green-50 rounded-xl flex items-center justify-between">
                    <span className="text-sm text-green-700 font-medium">Monnaie à rendre</span>
                    <span className="text-lg font-black text-green-600">{fmt(rendu)}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <button className="btn-secondary flex-1 justify-center" onClick={() => setSelected(null)}>Annuler</button>
              <button
                className="btn-primary flex-1 justify-center"
                onClick={handleEncaisser}
                disabled={saving || (mode === 'ESPECES' && parseFloat(montantDonne || 0) < selected.montantTotal)}
              >
                {saving ? <Spinner size="sm" /> : <><Banknote size={15} /> Valider</>}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
