import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { authAPI } from '../../api/index.js'
import { Spinner } from '../../components/common/index.jsx'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Coffee, Lock, Mail } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm]       = useState({ email: '', password: '' })
  const [show, setShow]       = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      const { token, id, nom, email, role } = res.data.data
      login(token, { id, nom, email, role })
      toast.success(`Bienvenue, ${nom} !`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur de connexion')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex w-1/2 bg-slate-950 flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Ambient circles */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-500/5 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />

        <div className="relative text-center">
          <div className="w-20 h-20 rounded-3xl bg-brand-500 flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-brand-500/40">
            <Coffee size={36} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">POS Caisse</h1>
          <p className="text-slate-400 text-lg max-w-sm leading-relaxed">
            Gérez vos commandes, ventes et stock en toute simplicité.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-4 text-left">
            {[
              { icon: '🚀', title: 'Rapide',      desc: 'Interface optimisée pour la vitesse' },
              { icon: '🔒', title: 'Sécurisé',    desc: 'Gestion des rôles et permissions' },
              { icon: '📊', title: 'Analytique',  desc: 'Rapports journaliers détaillés' },
              { icon: '📦', title: 'Stock',        desc: 'Alertes stock faible en temps réel' },
            ].map(item => (
              <div key={item.title} className="bg-white/5 rounded-xl p-4">
                <div className="text-2xl mb-1">{item.icon}</div>
                <p className="text-white text-sm font-semibold">{item.title}</p>
                <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm animate-slide-in">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center">
              <Coffee size={18} className="text-white" />
            </div>
            <span className="font-bold text-slate-800 text-lg">POS Caisse</span>
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-1">Connexion</h2>
          <p className="text-slate-400 text-sm mb-8">Connectez-vous à votre espace de travail</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Adresse email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  className="input pl-9"
                  placeholder=""
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">Mot de passe</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={show ? 'text' : 'password'}
                  className="input pl-9 pr-10"
                  placeholder="Pass@1234"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setShow(s => !s)}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary w-full justify-center py-3 mt-2" disabled={loading}>
              {loading ? <Spinner size="sm" /> : 'Se connecter'}
            </button>
          </form>

          
        </div>
      </div>
    </div>
  )
}
