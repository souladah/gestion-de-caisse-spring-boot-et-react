import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem('pos_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pos_token')
      localStorage.removeItem('pos_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:    data => api.post('/auth/login', data),
  register: data => api.post('/auth/register', data),
}

// ── Roles ───────────────────────────────────────────────────────────────────
export const rolesAPI = {
  getAll: () => api.get('/roles'),
}

// ── Produits ─────────────────────────────────────────────────────────────────
export const produitsAPI = {
  getAll:       ()         => api.get('/produits'),
  getById:      id         => api.get(`/produits/${id}`),
  getByCategorie: id       => api.get(`/produits/categorie/${id}`),
  getStockFaible: ()       => api.get('/produits/stock-faible'),
  create:       data       => api.post('/produits', data),
  update:       (id, data) => api.put(`/produits/${id}`, data),
  delete:       id         => api.delete(`/produits/${id}`),
}

// ── Categories ───────────────────────────────────────────────────────────────
export const categoriesAPI = {
  getAll:  ()         => api.get('/categories'),
  create:  data       => api.post('/categories', data),
  update:  (id, data) => api.put(`/categories/${id}`, data),
  delete:  id         => api.delete(`/categories/${id}`),
}

// ── Tables ───────────────────────────────────────────────────────────────────
export const tablesAPI = {
  getAll:       ()         => api.get('/tables'),
  getDisponibles: ()       => api.get('/tables/disponibles'),
  create:       data       => api.post('/tables', data),
  changerEtat:  (id, etat) => api.patch(`/tables/${id}/etat?valeur=${etat}`),
  delete:       id         => api.delete(`/tables/${id}`),
}

// ── Commandes ────────────────────────────────────────────────────────────────
export const commandesAPI = {
  create:       data  => api.post('/commandes', data),
  getById:      id    => api.get(`/commandes/${id}`),
  getByEtat:    etat  => api.get(`/commandes?etat=${etat}`),
  getMes:       ()    => api.get('/commandes/mes-commandes'),
  changerEtat:  (id, etat) => api.patch(`/commandes/${id}/etat?valeur=${etat}`),
}

// ── Ventes ───────────────────────────────────────────────────────────────────
export const ventesAPI = {
  encaisser:  data => api.post('/ventes', data),
  getJour:    ()   => api.get('/ventes/jour'),
  getCaJour:  ()   => api.get('/ventes/ca-jour'),
}

// ── Clôtures ─────────────────────────────────────────────────────────────────
export const cloturesAPI = {
  cloturerCaisse: data => api.post('/clotures', data),
  getHistorique:  ()   => api.get('/clotures'),
}

// ── Rapports ─────────────────────────────────────────────────────────────────
export const rapportsAPI = {
  getDashboard: () => api.get('/rapports/dashboard'),
  getVentesJour: () => api.get('/rapports/ventes-jour'),
  getStockFaible: () => api.get('/rapports/stock-faible'),
}

// ── Utilisateurs (admin) ─────────────────────────────────────────────────────
export const utilisateursAPI = {
  getAll:      ()              => api.get('/admin/utilisateurs'),
  getById:     id              => api.get(`/admin/utilisateurs/${id}`),
  toggleActif: (id, val)       => api.patch(`/admin/utilisateurs/${id}/actif?valeur=${val}`),
  delete:      id              => api.delete(`/admin/utilisateurs/${id}`),
}
