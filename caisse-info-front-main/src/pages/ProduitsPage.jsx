import { useEffect, useState } from 'react'
import { produitsAPI, categoriesAPI } from '../../src/api/index.js'
import { PageLoader, Modal, Spinner, EmptyState, ConfirmDialog } from '../../src/components/common/index.jsx'
import { fmt } from '../../src/utils/index.js'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Search, AlertTriangle, Package } from 'lucide-react'
import clsx from 'clsx'
import { useAuth } from '../../src/context/AuthContext.jsx'

const EMPTY_FORM = { nom: '', idCategorie: '', prixHt: '', tauxTva: 20, stock: 0, seuilAlerte: 5, codeBarre: '', description: '', statut: 'ACTIF' }

export default function ProduitsPage() {
  const { user } = useAuth()
  const canManage = user?.role === 'ADMINISTRATEUR' || user?.role === 'GERANT'
  const [produits, setProduits] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('')
  const [modal, setModal] = useState(null) // null | 'create' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const load = () => {
    setLoading(true)
    Promise.all([produitsAPI.getAll(), categoriesAPI.getAll()])
      .then(([p, c]) => { setProduits(p.data.data || []); setCategories(c.data.data || []) })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = produits.filter(p => {
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase())
    const matchCat = !filterCat || p.categorie?.idCategorie == filterCat
    return matchSearch && matchCat
  })

  const openCreate = () => { setForm(EMPTY_FORM); setModal('create') }
  const openEdit = p => {
    setForm({
      nom: p.nom, idCategorie: p.categorie?.idCategorie || '',
      prixHt: p.prixHt, tauxTva: p.tauxTva, stock: p.stock,
      seuilAlerte: p.seuilAlerte, codeBarre: p.codeBarre || '',
      description: p.description || '', statut: p.statut,
      _id: p.idProduit,
    })
    setModal('edit')
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      nom: form.nom,
      categorie: form.idCategorie ? { idCategorie: Number(form.idCategorie) } : null,
      prixHt: parseFloat(form.prixHt),
      tauxTva: parseFloat(form.tauxTva),
      stock: parseInt(form.stock),
      seuilAlerte: parseInt(form.seuilAlerte),
      codeBarre: form.codeBarre || null,
      description: form.description || null,
      statut: form.statut,
    }
    try {
      if (modal === 'create') await produitsAPI.create(payload)
      else await produitsAPI.update(form._id, payload)
      toast.success(modal === 'create' ? 'Produit créé' : 'Produit mis à jour')
      setModal(null)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleDelete = async id => {
    try {
      await produitsAPI.delete(id)
      toast.success('Produit désactivé')
      load()
    } catch { toast.error('Erreur') }
    setConfirm(null)
  }

  if (loading) return <PageLoader />

  const stockFaible = produits.filter(p => p.stock <= p.seuilAlerte && p.statut === 'ACTIF')

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Produits</h2>
          <p className="text-slate-400 text-sm">{produits.length} produits actifs</p>
        </div>
        {canManage && (
          <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Ajouter</button>
        )}
      </div>

      {stockFaible.length > 0 && (
        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-700">
          <AlertTriangle size={15} />
          <span><strong>{stockFaible.length} produit(s)</strong> en stock faible : {stockFaible.map(p => p.nom).join(', ')}</span>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9 w-56" placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="">Toutes catégories</option>
          {categories.map(c => <option key={c.idCategorie} value={c.idCategorie}>{c.libelle}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Produit</th>
              <th className="table-th">Catégorie</th>
              <th className="table-th">Prix TTC</th>
              <th className="table-th">Stock</th>
              <th className="table-th hidden md:table-cell">Statut</th>
              {canManage && <th className="table-th">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={canManage ? 6 : 5}><EmptyState icon="📦" title="Aucun produit" description="Ajoutez votre premier produit" /></td></tr>
            ) : filtered.map(p => {
              const faible = p.stock <= p.seuilAlerte
              return (
                <tr key={p.idProduit} className="hover:bg-slate-50/50 transition-colors">
                  <td className="table-td">
                    <div>
                      <p className="font-medium text-slate-800">{p.nom}</p>
                      {p.codeBarre && <p className="text-xs font-mono text-slate-400">{p.codeBarre}</p>}
                    </div>
                  </td>
                  <td className="table-td">
                    <span className="badge bg-slate-100 text-slate-600">
                      {p.categorie?.icon} {p.categorie?.libelle || '—'}
                    </span>
                  </td>
                  <td className="table-td font-semibold">{fmt(p.prixTtc || (p.prixHt * (1 + p.tauxTva / 100)))}</td>
                  <td className="table-td">
                    <span className={clsx('badge', faible ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700')}>
                      {faible && <AlertTriangle size={11} />}
                      {p.stock}
                    </span>
                  </td>
                  <td className="table-td hidden md:table-cell">
                    <span className={`badge ${p.statut === 'ACTIF' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      {p.statut}
                    </span>
                  </td>
                  {canManage && (
                    <td className="table-td">
                      <div className="flex gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-400" onClick={() => openEdit(p)}><Pencil size={14} /></button>
                        <button className="p-1.5 rounded-lg hover:bg-red-50 text-red-400" onClick={() => setConfirm(p.idProduit)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'create' ? 'Nouveau produit' : 'Modifier le produit'} size="lg">
        <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="label">Nom du produit</label>
            <input className="input" placeholder="Ex: Café noir" value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} required />
          </div>
          <div>
            <label className="label">Catégorie</label>
            <select className="input" value={form.idCategorie} onChange={e => setForm(f => ({ ...f, idCategorie: e.target.value }))}>
              <option value="">Sans catégorie</option>
              {categories.map(c => <option key={c.idCategorie} value={c.idCategorie}>{c.icon} {c.libelle}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Code-barres</label>
            <input className="input" placeholder="Optionnel" value={form.codeBarre} onChange={e => setForm(f => ({ ...f, codeBarre: e.target.value }))} />
          </div>
          <div>
            <label className="label">Prix HT (MAD)</label>
            <input type="number" step="0.01" className="input" placeholder="0.00" value={form.prixHt} onChange={e => setForm(f => ({ ...f, prixHt: e.target.value }))} required />
          </div>
          <div>
            <label className="label">TVA (%)</label>
            <input type="number" step="0.01" className="input" value={form.tauxTva} onChange={e => setForm(f => ({ ...f, tauxTva: e.target.value }))} />
          </div>
          <div>
            <label className="label">Stock actuel</label>
            <input type="number" className="input" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} />
          </div>
          <div>
            <label className="label">Seuil d'alerte</label>
            <input type="number" className="input" value={form.seuilAlerte} onChange={e => setForm(f => ({ ...f, seuilAlerte: e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="label">Description</label>
            <textarea className="input" rows={2} placeholder="Description optionnelle…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="col-span-2 flex gap-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setModal(null)}>Annuler</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Spinner size="sm" /> : (modal === 'create' ? 'Créer' : 'Enregistrer')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Désactiver le produit"
        description="Ce produit sera marqué comme inactif et ne sera plus visible."
      />
    </div>
  )
}
