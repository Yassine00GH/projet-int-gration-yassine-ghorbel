import { useState, useEffect, useCallback, useRef } from 'react';
import { articlesAPI, emballagesAPI, uploadAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiUpload } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Articles = () => {
  const [articles, setArticles] = useState([]);
  const [emballages, setEmballages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    REF_ART: '', DES_ART: '', POID_ART: '', PU_ART: '', COD_EMB: '', stock_qty: 0, seuil_alerte: 10
  });
  const { hasRole } = useAuth();
  const searchTimeout = useRef(null);

  // Charger les emballages une seule fois au montage
  useEffect(() => {
    emballagesAPI.getAll({ limit: 200 }).then(res => setEmballages(res.data.data)).catch(() => {});
  }, []);

  const loadData = useCallback(async (currentPage, currentSearch) => {
    try {
      setLoading(true);
      const res = await articlesAPI.getAll({ page: currentPage, limit: 15, search: currentSearch });
      setArticles(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Erreur lors du chargement des articles');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(page, search);
  }, [page, loadData]);

  const handleSearch = (value) => {
    setSearch(value);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setPage(1);
      loadData(1, value);
    }, 350);
  };

  const openCreate = () => {
    setEditItem(null);
    setForm({ REF_ART: '', DES_ART: '', POID_ART: '', PU_ART: '', COD_EMB: '', stock_qty: 0, seuil_alerte: 10 });
    setShowModal(true);
  };

  const openEdit = (art) => {
    setEditItem(art);
    setForm({ ...art });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        await articlesAPI.update(editItem.REF_ART, form);
        toast.success('Article modifié avec succès');
      } else {
        await articlesAPI.create(form);
        toast.success('Article créé avec succès');
      }
      setShowModal(false);
      loadData(page, search);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (ref) => {
    if (!window.confirm('Voulez-vous vraiment désactiver cet article ?')) return;
    try {
      await articlesAPI.delete(ref);
      toast.success('Article désactivé');
      loadData(page, search);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur de suppression');
    }
  };

  const formatCurrency = (val) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val || 0);

  const goToPage = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) setPage(newPage);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📦 Articles</h1>
        <p>Gestion du catalogue d'articles artisanaux — {pagination.total} article(s)</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            placeholder="Rechercher un article..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        {hasRole('admin', 'gestionnaire') && (
          <button className="btn btn-primary" onClick={openCreate}>
            <FiPlus /> Nouvel Article
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner"></div></div>
        ) : articles.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📦</div>
            <h3>Aucun article trouvé</h3>
            <p>Ajustez votre recherche ou ajoutez un nouvel article</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Réf</th>
                    <th>Image</th>
                    <th>Désignation</th>
                    <th>Poids</th>
                    <th>Prix Unit.</th>
                    <th>Emballage</th>
                    <th>Stock</th>
                    <th>Statut</th>
                    {hasRole('admin', 'gestionnaire') && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {articles.map(art => (
                    <tr key={art.REF_ART}>
                      <td style={{ fontWeight: 600, color: 'var(--primary-300)' }}>{art.REF_ART}</td>
                      <td>
                        {art.IMAGE_URL ? (
                          <img src={art.IMAGE_URL} alt={art.DES_ART} style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '40px', height: '40px', background: 'var(--bg-secondary)', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🎨</div>
                        )}
                      </td>
                      <td>{art.DES_ART}</td>
                      <td>{art.POID_ART} kg</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(art.PU_ART)}</td>
                      <td><span className="badge badge-validated">{art.DES_EMB || art.COD_EMB}</span></td>
                      <td style={{ fontWeight: 600 }}>{art.stock_qty}</td>
                      <td>
                        <span className={`badge ${art.stock_qty === 0 ? 'badge-rupture' : art.stock_qty <= art.seuil_alerte ? 'badge-alert' : 'badge-ok'}`}>
                          {art.stock_qty === 0 ? 'Rupture' : art.stock_qty <= art.seuil_alerte ? 'Alerte' : 'OK'}
                        </span>
                      </td>
                      {hasRole('admin', 'gestionnaire') && (
                        <td>
                          <div className="action-buttons">
                            <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(art)} title="Modifier">
                              <FiEdit />
                            </button>
                            {hasRole('admin') && (
                              <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(art.REF_ART)} title="Désactiver">
                                <FiTrash2 />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                <button disabled={page <= 1} onClick={() => goToPage(page - 1)}>← Préc</button>
                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => {
                  const pageNum = Math.max(1, Math.min(page - 3, pagination.pages - 6)) + i;
                  return pageNum <= pagination.pages ? (
                    <button
                      key={pageNum}
                      className={page === pageNum ? 'active' : ''}
                      onClick={() => goToPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  ) : null;
                })}
                <button disabled={page >= pagination.pages} onClick={() => goToPage(page + 1)}>Suiv →</button>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? "Modifier l'Article" : "Nouvel Article"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Référence *</label>
                    <input
                      className="form-control"
                      value={form.REF_ART}
                      onChange={e => setForm({...form, REF_ART: e.target.value})}
                      required
                      disabled={!!editItem}
                      placeholder="Ex: ART001"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Emballage *</label>
                    <select
                      className="form-control"
                      value={form.COD_EMB}
                      onChange={e => setForm({...form, COD_EMB: e.target.value})}
                      required
                    >
                      <option value="">Sélectionner un emballage</option>
                      {emballages.map(e => <option key={e.COD_EMB} value={e.COD_EMB}>{e.COD_EMB} - {e.DES_EMB}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Désignation *</label>
                  <input
                    className="form-control"
                    value={form.DES_ART}
                    onChange={e => setForm({...form, DES_ART: e.target.value})}
                    required
                    placeholder="Description du produit"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Photo de l'Article</label>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      className="form-control"
                      value={form.IMAGE_URL || ''}
                      onChange={e => setForm({...form, IMAGE_URL: e.target.value})}
                      placeholder="URL de l'image (ex: /uploads/...)"
                      style={{ flex: 1 }}
                    />
                    <label className="btn btn-secondary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
                      <FiUpload size={14} /> {uploading ? '...' : 'Upload'}
                      <input 
                        type="file" 
                        hidden 
                        accept="image/*" 
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          const formData = new FormData();
                          formData.append('file', file);
                          setUploading(true);
                          try {
                            const res = await uploadAPI.uploadArticleImage(formData);
                            setForm({ ...form, IMAGE_URL: res.data.data.url });
                            toast.success('Image téléchargée');
                          } catch (err) {
                            toast.error('Échec de l\'upload');
                          } finally {
                            setUploading(false);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Poids (kg) *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={form.POID_ART}
                      onChange={e => setForm({...form, POID_ART: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prix Unitaire (€) *</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control"
                      value={form.PU_ART}
                      onChange={e => setForm({...form, PU_ART: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Stock Initial</label>
                    <input
                      type="number"
                      className="form-control"
                      value={form.stock_qty}
                      onChange={e => setForm({...form, stock_qty: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Seuil Alerte</label>
                    <input
                      type="number"
                      className="form-control"
                      value={form.seuil_alerte}
                      onChange={e => setForm({...form, seuil_alerte: parseInt(e.target.value) || 10})}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Enregistrement...' : editItem ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Articles;
