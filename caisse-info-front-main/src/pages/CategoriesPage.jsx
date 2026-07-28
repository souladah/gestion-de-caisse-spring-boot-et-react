import { useEffect, useState } from 'react'
import { categoriesAPI } from '../../src/api/index.js'
import { PageLoader, Modal, Spinner, ConfirmDialog } from '../../src/components/common/index.jsx'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const EMPTY = { libelle: '', description: '', icon: '🍽️' }
const ICONS  = ['☕','🍵','🥤','🍊','🥪','🍽️','🍰','📦','🍕','🌮','🥗','🍺','🍷','🧃','🍫']

export default function CategoriesPage() {
  const [cats, setCats]     = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]   = useState(null)
  const [form, setForm]     = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const load = () => {
    setLoading(true)
    categoriesAPI.getAll().then(r => setCats(r.data.data || [])).catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setForm(EMPTY); setModal('create') }
  const openEdit   = c => { setForm({ libelle: c.libelle, description: c.description || '', icon: c.icon || '🍽️', _id: c.idCategorie }); setModal('edit') }

  const handleSave = async e => {
    e.preventDefault(); setSaving(true)
    try {
      if (modal === 'create') await categoriesAPI.create({ libelle: form.libelle, description: form.description, icon: form.icon })
      else await categoriesAPI.update(form._id, { idCategorie: form._id, libelle: form.libelle, description: form.description, icon: form.icon })
      toast.success(modal === 'create' ? 'Catégorie créée' : 'Mise à jour')
      setModal(null); load()
    } catch (err) { toast.error(err.response?.data?.message || 'Erreur') }
    finally { setSaving(false) }
  }

  const handleDelete = async id => {
    try { await categoriesAPI.delete(id); toast.success('Supprimé'); load() }
    catch { toast.error('Erreur') }
    setConfirm(null)
  }

  if (loading) return <PageLoader />

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Catégories</h2>
          <p className="text-slate-400 text-sm">{cats.length} catégories</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Ajouter</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cats.map(c => (
          <div key={c.idCategorie} className="card p-4 flex items-center gap-4">
            <div className="text-3xl w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center">{c.icon}</div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800">{c.libelle}</p>
              {c.description && <p className="text-xs text-slate-400 truncate">{c.description}</p>}
            </div>
            <div className="flex gap-1">
              <button className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-400" onClick={() => openEdit(c)}><Pencil size={14} /></button>
              <button className="p-1.5 rounded-lg hover:bg-red-50 text-red-400" onClick={() => setConfirm(c.idCategorie)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Nouvelle catégorie' : 'Modifier'} size="sm">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Icône</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {ICONS.map(icon => (
                <button key={icon} type="button"
                  onClick={() => setForm(f => ({...f, icon}))}
                  className={`text-xl p-1.5 rounded-lg transition-all ${form.icon === icon ? 'bg-brand-100 ring-2 ring-brand-400' : 'hover:bg-slate-100'}`}
                >{icon}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Libellé</label>
            <input className="input" value={form.libelle} onChange={e => setForm(f => ({...f, libelle: e.target.value}))} required />
          </div>
          <div>
            <label className="label">Description</label>
            <input className="input" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setModal(null)}>Annuler</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Spinner size="sm" /> : 'Enregistrer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm)} title="Supprimer la catégorie" description="Cette action est irréversible." />
    </div>
  )
}
