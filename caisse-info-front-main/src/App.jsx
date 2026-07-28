import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/layout/ProtectedRoute.jsx'
import AppLayout from './components/layout/AppLayout.jsx'

// Pages
import LoginPage           from './pages/auth/LoginPage.jsx'
import DashboardPage       from './pages/DashboardPage.jsx'
import ProduitsPage        from './pages/ProduitsPage.jsx'
import CategoriesPage      from './pages/CategoriesPage.jsx'
import TablesPage          from './pages/TablesPage.jsx'
import CommandesPage       from './pages/CommandesPage.jsx'
import VentesPage          from './pages/VentesPage.jsx'
import NouvelleCommandePage from './pages/serveur/NouvelleCommandePage.jsx'
import EncaisserPage       from './pages/caissier/EncaisserPage.jsx'
import ClotureCaissePage   from './pages/caissier/ClotureCaissePage.jsx'
import RapportsPage        from './pages/gerant/RapportsPage.jsx'
import UtilisateursPage    from './pages/admin/UtilisateursPage.jsx'
import NotFoundPage        from './pages/NotFoundPage.jsx'

const ADMIN        = ['ADMINISTRATEUR']
const ADMIN_GERANT = ['ADMINISTRATEUR', 'GERANT']
const ADMIN_CAISSIER = ['ADMINISTRATEUR', 'CAISSIER']
const ALL          = ['ADMINISTRATEUR', 'GERANT', 'CAISSIER', 'SERVEUR']

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { borderRadius: '12px', fontSize: '14px', boxShadow: '0 4px 24px rgba(0,0,0,.1)' },
          success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/"      element={<Navigate to="/dashboard" replace />} />

        {/* Protected — all roles */}
        <Route element={
          <ProtectedRoute roles={ALL}>
            <AppLayout />
          </ProtectedRoute>
        }>
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Products & categories — admin + gerant can view, admin can edit */}
          <Route path="/produits"   element={<ProduitsPage />} />
          <Route path="/categories" element={
            <ProtectedRoute roles={ADMIN}>
              <CategoriesPage />
            </ProtectedRoute>
          } />

          {/* Tables */}
          <Route path="/tables" element={<TablesPage />} />

          {/* Orders */}
          <Route path="/commandes" element={<CommandesPage />} />
          <Route path="/nouvelle-commande" element={
            <ProtectedRoute roles={['ADMINISTRATEUR', 'SERVEUR']}>
              <NouvelleCommandePage />
            </ProtectedRoute>
          } />

          {/* Caissier */}
          <Route path="/encaisser" element={
            <ProtectedRoute roles={['ADMINISTRATEUR', 'CAISSIER']}>
              <EncaisserPage />
            </ProtectedRoute>
          } />
          <Route path="/ventes"   element={<VentesPage />} />
          <Route path="/clotures" element={
            <ProtectedRoute roles={['ADMINISTRATEUR', 'GERANT', 'CAISSIER']}>
              <ClotureCaissePage />
            </ProtectedRoute>
          } />

          {/* Gerant */}
          <Route path="/rapports" element={
            <ProtectedRoute roles={ADMIN_GERANT}>
              <RapportsPage />
            </ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/utilisateurs" element={
            <ProtectedRoute roles={ADMIN}>
              <UtilisateursPage />
            </ProtectedRoute>
          } />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  )
}
