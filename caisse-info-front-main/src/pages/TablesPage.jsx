import { useEffect, useState } from 'react'
import { tablesAPI } from '../../src/api/index.js'
import { PageLoader, Modal, Spinner, EtatTableBadge, ConfirmDialog } from '../../src/components/common/index.jsx'
import { useAuth } from '../../src/context/AuthContext.jsx'
import toast from 'react-hot-toast'
import { Plus, Trash2 } from 'lucide-react'
import clsx from 'clsx'

export default function TablesPage() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMINISTRATEUR'
  const [tables, setTables]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [form, setForm]       = useState({ numero: '', nbPlaces: 4 })
  const [saving, setSaving]   = useState(false)

  const load = () => {
    setLoading(true)
    tablesAPI.getAll()
      .then(r => setTables(r.data.data || []))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCreate = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await tablesAPI.create({ numero: Number(form.numero), nbPlaces: Number(form.nbPlaces) })
      toast.success('Table créée')
      setModalOpen(false)
      setForm({ numero: '', nbPlaces: 4 })
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleEtat = async (id, etat) => {
    try {
      await tablesAPI.changerEtat(id, etat)
      toast.success('État modifié')
      load()
    } catch { toast.error('Erreur') }
  }

  const handleDelete = async id => {
    try {
      await tablesAPI.delete(id)
      toast.success('Table supprimée')
      load()
    } catch { toast.error('Erreur') }
    setConfirm(null)
  }

  if (loading) return <PageLoader />

  const ETATS = ['LIBRE', 'OCCUPEE', 'RESERVEE', 'FERMEE']
  const colors = {
    LIBRE:    'ring-emerald-200 bg-emerald-50',
    OCCUPEE:  'ring-red-200 bg-red-50',
    RESERVEE: 'ring-amber-200 bg-amber-50',
    FERMEE:   'ring-slate-200 bg-slate-50',
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Tables</h2>
          <p className="text-slate-400 text-sm">{tables.length} tables configurées</p>
        </div>
        {isAdmin && (
          <button className="btn-primary" onClick={() => setModalOpen(true)}><Plus size={16} /> Ajouter</button>
        )}
      </div>

      {/* Legend */}
      <div className="flex gap-3 flex-wrap">
        {ETATS.map(e => <EtatTableBadge key={e} etat={e} />)}
      </div>

      {/* Grid of tables */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {tables.map(t => (
          <div key={t.idTable} className={clsx('rounded-2xl ring-2 p-4 transition-all hover:shadow-md', colors[t.etat] || colors.LIBRE)}>
            <div className="text-center mb-3">
              <p className="text-2xl font-black text-slate-800">T{t.numero}</p>
              <p className="text-xs text-slate-400">{t.nbPlaces} places</p>
              <div className="mt-1.5 flex justify-center"><EtatTableBadge etat={t.etat} /></div>
            </div>
            {(isAdmin || user?.role === 'CAISSIER') && (
              <div className="space-y-1">
                <select
                  className="w-full text-xs border border-slate-200 rounded-lg px-2 py-1 bg-white focus:outline-none"
                  value={t.etat}
                  onChange={e => handleEtat(t.idTable, e.target.value)}
                >
                  {ETATS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
                {isAdmin && (
                  <button
                    className="w-full text-xs text-red-400 hover:text-red-600 flex items-center justify-center gap-1 mt-1"
                    onClick={() => setConfirm(t.idTable)}
                  >
                    <Trash2 size={11} /> Supprimer
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
        {tables.length === 0 && (
          <div className="col-span-full py-16 text-center">
            <p className="text-4xl mb-2">🪑</p>
            <p className="text-slate-400 text-sm">Aucune table configurée</p>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouvelle table" size="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Numéro de table</label>
            <input type="number" className="input" min={1} placeholder="Ex: 5" value={form.numero} onChange={e => setForm(f => ({...f, numero: e.target.value}))} required />
          </div>
          <div>
            <label className="label">Nombre de places</label>
            <input type="number" className="input" min={1} value={form.nbPlaces} onChange={e => setForm(f => ({...f, nbPlaces: e.target.value}))} required />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setModalOpen(false)}>Annuler</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Spinner size="sm" /> : 'Créer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Supprimer la table"
        description="Cette action est irréversible."
      />
    </div>
  )
}
