import { useEffect, useState } from 'react'
import { utilisateursAPI, rolesAPI, authAPI } from '../../api/index.js'
import {
  PageLoader, Modal, Spinner, RoleBadge, EmptyState, ConfirmDialog
} from '../../components/common/index.jsx'
import { fmtDate } from '../../utils/index.js'
import toast from 'react-hot-toast'
import { Plus, UserX, UserCheck, Search, Eye, EyeOff } from 'lucide-react'

export default function UtilisateursPage() {
  const [users, setUsers]       = useState([])
  const [roles, setRoles]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [confirm, setConfirm]   = useState(null)
  const [saving, setSaving]     = useState(false)

  const [form, setForm] = useState({ nom: '', email: '', password: '', idRole: '', codeSpecifique: '' })
  const [showPwd, setShowPwd] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([utilisateursAPI.getAll(), rolesAPI.getAll()])
      .then(([u, r]) => { setUsers(u.data.data || []); setRoles(r.data.data || []) })
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filtered = users.filter(u =>
    u.nom.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    try {
      await authAPI.register({ ...form, idRole: Number(form.idRole) })
      toast.success('Utilisateur créé')
      setModalOpen(false)
      setForm({ nom: '', email: '', password: '', idRole: '', codeSpecifique: '' })
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (id, current) => {
    try {
      await utilisateursAPI.toggleActif(id, !current)
      toast.success(current ? 'Compte désactivé' : 'Compte activé')
      load()
    } catch { toast.error('Erreur') }
    setConfirm(null)
  }

  if (loading) return <PageLoader />

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Utilisateurs</h2>
          <p className="text-slate-400 text-sm">{users.length} comptes enregistrés</p>
        </div>
        <button className="btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9 max-w-xs" placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="table-th">Utilisateur</th>
              <th className="table-th">Rôle</th>
              <th className="table-th hidden md:table-cell">Code</th>
              <th className="table-th hidden lg:table-cell">Créé le</th>
              <th className="table-th">Statut</th>
              <th className="table-th">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-sm text-slate-400">Aucun utilisateur trouvé</td></tr>
            ) : filtered.map(u => (
              <tr key={u.idUser} className="hover:bg-slate-50/50 transition-colors">
                <td className="table-td">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold text-sm shrink-0">
                      {u.nom?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800 text-sm">{u.nom}</p>
                      <p className="text-xs text-slate-400">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="table-td"><RoleBadge role={u.role?.nomRole} /></td>
                <td className="table-td hidden md:table-cell text-xs font-mono text-slate-500">{u.codeSpecifique || '—'}</td>
                <td className="table-td hidden lg:table-cell text-xs text-slate-400">{fmtDate(u.dateCreation)}</td>
                <td className="table-td">
                  <span className={`badge ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {u.isActive ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td className="table-td">
                  <button
                    onClick={() => setConfirm({ id: u.idUser, current: u.isActive, nom: u.nom })}
                    className={`p-1.5 rounded-lg transition-colors ${u.isActive
                      ? 'text-red-400 hover:bg-red-50' : 'text-green-500 hover:bg-green-50'}`}
                    title={u.isActive ? 'Désactiver' : 'Activer'}
                  >
                    {u.isActive ? <UserX size={15} /> : <UserCheck size={15} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Nouvel utilisateur">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Nom complet</label>
            <input className="input" placeholder="Ex: Said El Hadi" value={form.nom} onChange={e => setForm(f => ({...f, nom: e.target.value}))} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input" placeholder="email@pos.ma" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
          </div>
          <div>
            <label className="label">Mot de passe</label>
            <div className="relative">
              <input type={showPwd ? 'text' : 'password'} className="input pr-10" placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} required minLength={6} />
              <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" onClick={() => setShowPwd(s => !s)}>
                {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
          <div>
            <label className="label">Rôle</label>
            <select className="input" value={form.idRole} onChange={e => setForm(f => ({...f, idRole: e.target.value}))} required>
              <option value="">Sélectionner un rôle…</option>
              {roles.map(r => <option key={r.idRole} value={r.idRole}>{r.nomRole}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Code (optionnel)</label>
            <input className="input" placeholder="Code caissier ou numéro serveur" value={form.codeSpecifique} onChange={e => setForm(f => ({...f, codeSpecifique: e.target.value}))} />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" className="btn-secondary flex-1 justify-center" onClick={() => setModalOpen(false)}>Annuler</button>
            <button type="submit" className="btn-primary flex-1 justify-center" disabled={saving}>
              {saving ? <Spinner size="sm" /> : 'Créer le compte'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => handleToggle(confirm.id, confirm.current)}
        title={confirm?.current ? 'Désactiver le compte' : 'Activer le compte'}
        description={`Voulez-vous ${confirm?.current ? 'désactiver' : 'activer'} le compte de ${confirm?.nom} ?`}
      />
    </div>
  )
}
