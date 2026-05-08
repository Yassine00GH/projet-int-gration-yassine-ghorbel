/**
 * API Service - Axios configuration centralisée
 */
import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Intercepteur pour ajouter le token JWT
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs 401
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ============================================================
// AUTH API
// ============================================================
export const authAPI = {
    login: (data) => api.post('/auth/login', data),
    register: (data) => api.post('/auth/register', data), // Inscription publique (client)
    createUser: (data) => api.post('/auth/create-user', data), // Création staff par admin
    getProfile: () => api.get('/auth/profile'),
    getUsers: () => api.get('/auth/users'),
};

// ============================================================
// ARTICLES API
// ============================================================
export const articlesAPI = {
    getAll: (params) => api.get('/articles', { params }),
    getById: (ref) => api.get(`/articles/${ref}`),
    create: (data) => api.post('/articles', data),
    update: (ref, data) => api.put(`/articles/${ref}`, data),
    delete: (ref) => api.delete(`/articles/${ref}`),
};

// ============================================================
// EMBALLAGES API
// ============================================================
export const emballagesAPI = {
    getAll: (params) => api.get('/emballages', { params }),
    getById: (cod) => api.get(`/emballages/${cod}`),
    create: (data) => api.post('/emballages', data),
    update: (cod, data) => api.put(`/emballages/${cod}`, data),
    delete: (cod) => api.delete(`/emballages/${cod}`),
};

// ============================================================
// CLIENTS API
// ============================================================
export const clientsAPI = {
    getAll: (params) => api.get('/clients', { params }),
    getById: (id) => api.get(`/clients/${id}`),
    create: (data) => api.post('/clients', data),
    update: (id, data) => api.put(`/clients/${id}`, data),
    delete: (id) => api.delete(`/clients/${id}`),
    getPays: () => api.get('/clients/pays'),
};

// ============================================================
// COMMANDES API
// ============================================================
export const commandesAPI = {
    getAll: (params) => api.get('/commandes', { params }),
    getById: (id) => api.get(`/commandes/${id}`),
    create: (data) => api.post('/commandes', data),
    createClientOrder: (data) => api.post('/commandes/client-order', data),
    updateStatut: (id, statut) => api.patch(`/commandes/${id}/statut`, { statut }),
    delete: (id) => api.delete(`/commandes/${id}`),
};

// ============================================================
// DASHBOARD API
// ============================================================
export const dashboardAPI = {
    getKPIs: () => api.get('/dashboard/kpis'),
    getVentesParPays: () => api.get('/dashboard/ventes-pays'),
    getVentesParMois: () => api.get('/dashboard/ventes-mois'),
    getTopArticles: (limit) => api.get('/dashboard/top-articles', { params: { limit } }),
    getTopClients: (limit) => api.get('/dashboard/top-clients', { params: { limit } }),
    getStocks: () => api.get('/dashboard/stocks'),
    getStatutDistribution: () => api.get('/dashboard/statut-distribution'),
};

// ============================================================
// ADVANCED API (ML & Simulation)
// ============================================================
export const advancedAPI = {
    getPredictions: () => api.get('/advanced/predictions'),
    runLoadSimulation: (count) => api.post('/advanced/simulate-load', { count }),
};

// ============================================================
// CART API (Panier persistant)
// ============================================================
export const cartAPI = {
    getCart: () => api.get('/cart'),
    addItem: (REF_ART, quantite = 1) => api.post('/cart/items', { REF_ART, quantite }),
    updateItem: (ref, quantite) => api.put(`/cart/items/${ref}`, { quantite }),
    removeItem: (ref) => api.delete(`/cart/items/${ref}`),
    clearCart: () => api.delete('/cart'),
    applyCoupon: (code, sousTotal) => api.post('/cart/apply-coupon', { code, sousTotal }),
};

// ============================================================
// UPLOAD API (Media Storage)
// ============================================================
export const uploadAPI = {
    uploadArticleImage: (formData) => api.post('/uploads/article', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    }),
    listImages: () => api.get('/uploads/list'),
};

export default api;
