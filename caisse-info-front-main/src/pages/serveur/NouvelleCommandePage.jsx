import { useEffect, useState } from 'react'
import { produitsAPI, tablesAPI, commandesAPI, categoriesAPI } from '../../api/index.js'
import { PageLoader, Spinner, EmptyState } from '../../components/common/index.jsx'
import { fmt } from '../../utils/index.js'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Plus, Minus, Trash2, ShoppingCart, Send } from 'lucide-react'
import clsx from 'clsx'

export default function NouvelleCommandePage() {
  const [produits, setProduits]       = useState([])
  const [categories, setCategories]   = useState([])
  const [tables, setTables]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [filterCat, setFilterCat]     = useState('')
  const [search, setSearch]           = useState('')
  const [panier, setPanier]           = useState([])
  const [tableId, setTableId]         = useState('')
  const [type, setType]               = useState('SUR_PLACE')
  const [notes, setNotes]             = useState('')
  const [sending, setSending]         = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      produitsAPI.getAll(),
      categoriesAPI.getAll(),
      tablesAPI.getDisponibles(),
    ]).then(([p, c, t]) => {
      setProduits(p.data.data || [])
      setCategories(c.data.data || [])
      setTables(t.data.data || [])
    }).catch(() => toast.error('Erreur de chargement'))
    .finally(() => setLoading(false))
  }, [])

  const filtered = produits.filter(p => {
    const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase())
    const matchCat    = !filterCat || p.categorie?.idCategorie == filterCat
    return matchSearch && matchCat
  })

  const addToCart = p => {
    setPanier(prev => {
      const existing = prev.find(i => i.id === p.idProduit)
      if (existing) return prev.map(i => i.id === p.idProduit ? {...i, qty: i.qty + 1} : i)
      return [...prev, { id: p.idProduit, nom: p.nom, prix: p.prixHt * (1 + p.tauxTva / 100), qty: 1 }]
    })
  }

  const updateQty = (id, delta) => {
    setPanier(prev =>
      prev.map(i => i.id === id ? {...i, qty: Math.max(0, i.qty + delta)} : i)
          .filter(i => i.qty > 0)
    )
  }

  const total = panier.reduce((s, i) => s + i.prix * i.qty, 0)

  const handleSend = async () => {
    if (panier.length === 0) return toast.error('Panier vide')
    setSending(true)
    try {
      await commandesAPI.create({
        idTable: tableId ? Number(tableId) : null,
        typeCommande: type,
        notes: notes || null,
        lignes: panier.map(i => ({ idProduit: i.id, quantite: i.qty })),
      })
      toast.success('Commande envoyée !')
      navigate('/commandes')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'envoi')
    } finally { setSending(false) }
  }

  if (loading) return <PageLoader />

  return (
    <div className="flex gap-6 h-full animate-fade-in">
      {/* Product catalog */}
      <div className="flex-1 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Nouvelle commande</h2>
          <p className="text-slate-400 text-sm">Sélectionnez les produits</p>
        </div>

        {/* Search + category filter */}
        <div className="flex gap-2 flex-wrap">
          <input className="input flex-1 min-w-0" placeholder="Rechercher un produit…" value={search} onChange={e => setSearch(e.target.value)} />
          <div className="flex gap-1.5 flex-wrap">
            <button
              onClick={() => setFilterCat('')}
              className={clsx('px-3 py-1.5 rounded-xl text-xs font-medium transition-colors',
                !filterCat ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}
            >Tout</button>
            {categories.map(c => (
              <button
                key={c.idCategorie}
                onClick={() => setFilterCat(c.idCategorie == filterCat ? '' : c.idCategorie)}
                className={clsx('px-3 py-1.5 rounded-xl text-xs font-medium transition-colors',
                  filterCat == c.idCategorie ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}
              >{c.icon} {c.libelle}</button>
            ))}
          </div>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map(p => {
            const inCart = panier.find(i => i.id === p.idProduit)
            return (
              <button
                key={p.idProduit}
                onClick={() => addToCart(p)}
                className={clsx(
                  'card p-3 text-left transition-all hover:shadow-md active:scale-95',
                  inCart ? 'ring-2 ring-brand-400 shadow-brand-100 shadow-md' : ''
                )}
              >
                <div className="text-2xl mb-1.5">{p.categorie?.icon || '🍴'}</div>
                <p className="text-sm font-semibold text-slate-800 leading-tight">{p.nom}</p>
                <p className="text-brand-600 font-bold text-sm mt-1">{fmt(p.prixHt * (1 + p.tauxTva / 100))}</p>
                {p.stock <= p.seuilAlerte && (
                  <p className="text-xs text-red-400 mt-0.5">Stock: {p.stock}</p>
                )}
                {inCart && (
                  <div className="mt-2 bg-brand-500 text-white text-xs rounded-lg px-2 py-0.5 inline-block font-bold">
                    × {inCart.qty}
                  </div>
                )}
              </button>
            )
          })}
          {filtered.length === 0 && (
            <div className="col-span-full">
              <EmptyState icon="🔍" title="Aucun produit" description="Modifiez votre recherche" />
            </div>
          )}
        </div>
      </div>

      {/* Order summary sidebar */}
      <div className="w-72 shrink-0">
        <div className="card p-4 sticky top-0 space-y-4">
          <div className="flex items-center gap-2">
            <ShoppingCart size={17} className="text-brand-500" />
            <h3 className="font-semibold text-slate-800">Commande</h3>
            {panier.length > 0 && (
              <span className="ml-auto bg-brand-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {panier.reduce((s, i) => s + i.qty, 0)}
              </span>
            )}
          </div>

          {/* Table selection */}
          <div>
            <label className="label">Type de commande</label>
            <select className="input text-sm" value={type} onChange={e => setType(e.target.value)}>
              <option value="SUR_PLACE">Sur place</option>
              <option value="A_EMPORTER">À emporter</option>
            </select>
          </div>
          {type === 'SUR_PLACE' && (
            <div>
              <label className="label">Table</label>
              <select className="input text-sm" value={tableId} onChange={e => setTableId(e.target.value)}>
                <option value="">Sans table</option>
                {tables.map(t => <option key={t.idTable} value={t.idTable}>Table {t.numero}</option>)}
              </select>
            </div>
          )}

          {/* Cart items */}
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {panier.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Panier vide</p>
            ) : panier.map(item => (
              <div key={item.id} className="flex items-center gap-2 py-1.5">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-700 truncate">{item.nom}</p>
                  <p className="text-xs text-slate-400">{fmt(item.prix)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center" onClick={() => updateQty(item.id, -1)}><Minus size={10} /></button>
                  <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                  <button className="w-5 h-5 rounded-md bg-slate-100 hover:bg-slate-200 flex items-center justify-center" onClick={() => updateQty(item.id, 1)}><Plus size={10} /></button>
                </div>
              </div>
            ))}
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea className="input text-sm" rows={2} placeholder="Instructions spéciales…" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>

          {/* Total */}
          <div className="border-t border-slate-100 pt-3">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-slate-600">Total</span>
              <span className="text-lg font-bold text-slate-800">{fmt(total)}</span>
            </div>
            <button
              className="btn-primary w-full justify-center"
              onClick={handleSend}
              disabled={panier.length === 0 || sending}
            >
              {sending ? <Spinner size="sm" /> : <><Send size={15} /> Envoyer la commande</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
