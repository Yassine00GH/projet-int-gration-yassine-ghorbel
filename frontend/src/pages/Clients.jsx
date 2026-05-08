import { useState, useEffect, useCallback, useRef } from 'react';
import { clientsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit, FiTrash2, FiSearch, FiGlobe } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    NOM_CLIENT: '', ADR_CLI: '', VILLE_CLI: '', PAYS_CLIENT: '',
    EMAIL: '', TELEPHONE: '', code_postal: '', contact_nom: ''
  });
  const { hasRole } = useAuth();
  const searchTimeout = useRef(null);

  const loadData = useCallback(async (currentPage, currentSearch) => {
    try {
      setLoading(true);
      const res = await clientsAPI.getAll({ page: currentPage, limit: 15, search: currentSearch });
      setClients(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Erreur lors du chargement des clients');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(page, search);
  }, [page, loadData]); // search change déclenche un reset de page (voir handleSearch)

  // Debounce recherche pour eviter trop de requetes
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
    setForm({ NOM_CLIENT: '', ADR_CLI: '', VILLE_CLI: '', PAYS_CLIENT: '', EMAIL: '', TELEPHONE: '', code_postal: '', contact_nom: '' });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({ ...item });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        await clientsAPI.update(editItem.ID_CLIENT, form);
        toast.success('Client modifié avec succès');
      } else {
        await clientsAPI.create(form);
        toast.success('Client créé avec succès');
      }
      setShowModal(false);
      loadData(page, search);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Désactiver ce client ?')) return;
    try {
      await clientsAPI.delete(id);
      toast.success('Client désactivé');
      loadData(page, search);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val || 0);

  const goToPage = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) setPage(newPage);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>👥 Clients Internationaux</h1>
        <p>Gestion de la clientèle mondiale — {pagination.total} client(s)</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            placeholder="Rechercher un client..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        {hasRole('admin', 'gestionnaire') && (
          <button className="btn btn-primary" onClick={openCreate}>
            <FiPlus /> Nouveau Client
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner"></div></div>
        ) : clients.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Aucun client trouvé
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Nom</th>
                    <th>Pays</th>
                    <th>Ville</th>
                    <th>Email</th>
                    <th>Commandes</th>
                    <th>Total Achats</th>
                    {hasRole('admin', 'gestionnaire') && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {clients.map(cli => (
                    <tr key={cli.ID_CLIENT}>
                      <td style={{ fontWeight: 600 }}>#{cli.ID_CLIENT}</td>
                      <td style={{ fontWeight: 600 }}>{cli.NOM_CLIENT}</td>
                      <td>
                        <span className="badge badge-validated">
                          <FiGlobe style={{ marginRight: 4 }} />{cli.PAYS_CLIENT}
                        </span>
                      </td>
                      <td>{cli.VILLE_CLI}</td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>{cli.EMAIL}</td>
                      <td><span className="badge badge-ok">{cli.nb_commandes || 0}</span></td>
                      <td style={{ fontWeight: 600, color: 'var(--primary-300)' }}>
                        {formatCurrency(cli.total_achats)}
                      </td>
                      {hasRole('admin', 'gestionnaire') && (
                        <td>
                          <div className="action-buttons">
                            <button
                              className="btn btn-secondary btn-sm btn-icon"
                              onClick={() => openEdit(cli)}
                              title="Modifier"
                            >
                              <FiEdit />
                            </button>
                            {hasRole('admin') && (
                              <button
                                className="btn btn-danger btn-sm btn-icon"
                                onClick={() => handleDelete(cli.ID_CLIENT)}
                                title="Désactiver"
                              >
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
              <h3>{editItem ? 'Modifier le Client' : 'Nouveau Client'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Nom Client *</label>
                  <input
                    className="form-control"
                    value={form.NOM_CLIENT}
                    onChange={e => setForm({ ...form, NOM_CLIENT: e.target.value })}
                    required
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Pays *</label>
                    <input
                      className="form-control"
                      value={form.PAYS_CLIENT}
                      onChange={e => setForm({ ...form, PAYS_CLIENT: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ville</label>
                    <input
                      className="form-control"
                      value={form.VILLE_CLI}
                      onChange={e => setForm({ ...form, VILLE_CLI: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Adresse</label>
                  <input
                    className="form-control"
                    value={form.ADR_CLI}
                    onChange={e => setForm({ ...form, ADR_CLI: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.EMAIL}
                      onChange={e => setForm({ ...form, EMAIL: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Téléphone</label>
                    <input
                      className="form-control"
                      value={form.TELEPHONE}
                      onChange={e => setForm({ ...form, TELEPHONE: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Code Postal</label>
                    <input
                      className="form-control"
                      value={form.code_postal}
                      onChange={e => setForm({ ...form, code_postal: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nom Contact</label>
                    <input
                      className="form-control"
                      value={form.contact_nom}
                      onChange={e => setForm({ ...form, contact_nom: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Annuler
                </button>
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

export default Clients;
