import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
      <p className="text-8xl font-black text-slate-200 select-none">404</p>
      <h1 className="text-xl font-bold text-slate-700 mt-2">Page introuvable</h1>
      <p className="text-slate-400 text-sm mt-1">Cette page n'existe pas.</p>
      <button className="btn-primary mt-6" onClick={() => navigate('/dashboard')}>
        Retour au tableau de bord
      </button>
    </div>
  )
}
