import { useState, useEffect, useCallback } from 'react';
import { commandesAPI, clientsAPI, articlesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEye, FiCheck, FiTruck, FiXCircle, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Commandes = () => {
  const [commandes, setCommandes] = useState([]);
  const [clients, setClients] = useState([]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatut, setFilterStatut] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    ID_CLIENT: '', COD_PAYS_LIV: '', notes: '',
    lignes: [{ REF_ART: '', QTE_COM: 1 }]
  });
  const { hasRole } = useAuth();

  // Charger clients et articles une seule fois (en parallèle)
  useEffect(() => {
    Promise.all([
      clientsAPI.getAll({ limit: 200 }),
      articlesAPI.getAll({ limit: 200, actif: 'true' })
    ]).then(([cRes, aRes]) => {
      setClients(cRes.data.data);
      setArticles(aRes.data.data);
    }).catch(() => {});
  }, []);

  const loadData = useCallback(async (currentPage, currentStatut) => {
    try {
      setLoading(true);
      const params = { page: currentPage, limit: 15 };
      if (currentStatut) params.statut = currentStatut;
      const res = await commandesAPI.getAll(params);
      setCommandes(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Erreur chargement des commandes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(page, filterStatut);
  }, [page, filterStatut, loadData]);

  const handleFilterStatut = (value) => {
    setFilterStatut(value);
    setPage(1);
  };

  const openCreate = () => {
    setForm({ ID_CLIENT: '', COD_PAYS_LIV: '', notes: '', lignes: [{ REF_ART: '', QTE_COM: 1 }] });
    setShowModal(true);
  };

  const viewDetail = async (id) => {
    try {
      const res = await commandesAPI.getById(id);
      setShowDetail(res.data.data);
    } catch {
      toast.error('Erreur chargement du détail');
    }
  };

  const addLigne = () => setForm(f => ({ ...f, lignes: [...f.lignes, { REF_ART: '', QTE_COM: 1 }] }));

  const removeLigne = (index) => setForm(f => ({ ...f, lignes: f.lignes.filter((_, i) => i !== index) }));

  const updateLigne = (index, field, value) => {
    setForm(f => {
      const newLignes = [...f.lignes];
      newLignes[index] = { ...newLignes[index], [field]: value };
      return { ...f, lignes: newLignes };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.ID_CLIENT) { toast.error('Veuillez sélectionner un client'); return; }
    if (form.lignes.some(l => !l.REF_ART)) { toast.error('Veuillez sélectionner un article pour chaque ligne'); return; }
    setSubmitting(true);
    try {
      await commandesAPI.create(form);
      toast.success('Commande créée avec succès');
      setShowModal(false);
      loadData(page, filterStatut);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur création commande');
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatut = async (id, statut) => {
    const labels = { 'Validée': 'valider', 'Expédiée': 'expédier', 'Annulée': 'annuler' };
    if (!window.confirm(`Voulez-vous ${labels[statut]} cette commande ?`)) return;
    try {
      await commandesAPI.updateStatut(id, statut);
      toast.success(`Commande ${statut.toLowerCase()} avec succès`);
      loadData(page, filterStatut);
      if (showDetail?.NUM_COM === id) {
        const res = await commandesAPI.getById(id);
        setShowDetail(res.data.data);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const deleteCommande = async (id) => {
    if (!window.confirm('Supprimer cette commande ?')) return;
    try {
      await commandesAPI.delete(id);
      toast.success('Commande supprimée');
      loadData(page, filterStatut);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const handleClientChange = (clientId) => {
    const client = clients.find(c => c.ID_CLIENT === parseInt(clientId));
    setForm(f => ({ ...f, ID_CLIENT: clientId, COD_PAYS_LIV: client?.PAYS_CLIENT || '' }));
  };

  const formatCurrency = (v) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v || 0);
  const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '-';

  const getStatusBadge = (statut) => {
    const map = {
      'En attente': 'badge-pending',
      'Validée': 'badge-validated',
      'Expédiée': 'badge-shipped',
      'Annulée': 'badge-cancelled'
    };
    return <span className={`badge ${map[statut] || ''}`}>{statut}</span>;
  };

  const goToPage = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) setPage(newPage);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🛒 Commandes</h1>
        <p>Gestion des commandes et suivi logistique — {pagination.total} commande(s)</p>
      </div>

      <div className="toolbar">
        <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
          <select
            className="form-control"
            style={{ maxWidth: '200px' }}
            value={filterStatut}
            onChange={(e) => handleFilterStatut(e.target.value)}
          >
            <option value="">Tous les statuts</option>
            <option value="En attente">En attente</option>
            <option value="Validée">Validée</option>
            <option value="Expédiée">Expédiée</option>
            <option value="Annulée">Annulée</option>
          </select>
        </div>
        {hasRole('admin', 'gestionnaire', 'agent') && (
          <button className="btn btn-primary" onClick={openCreate}>
            <FiPlus /> Nouvelle Commande
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner"></div></div>
        ) : commandes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            Aucune commande trouvée
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>N°</th>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Pays Livr.</th>
                    <th>Total HT</th>
                    <th>Poids</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {commandes.map(com => (
                    <tr key={com.NUM_COM}>
                      <td style={{ fontWeight: 700, color: 'var(--primary-300)' }}>#{com.NUM_COM}</td>
                      <td>{formatDate(com.DAT_COM)}</td>
                      <td style={{ fontWeight: 600 }}>{com.NOM_CLIENT}</td>
                      <td>{com.COD_PAYS_LIV}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(com.TOTAL_HT)}</td>
                      <td>{com.TOTAL_POIDS} kg</td>
                      <td>{getStatusBadge(com.STATUT)}</td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="btn btn-secondary btn-sm btn-icon"
                            onClick={() => viewDetail(com.NUM_COM)}
                            title="Détails"
                          >
                            <FiEye />
                          </button>
                          {hasRole('admin', 'gestionnaire') && com.STATUT === 'En attente' && (
                            <button
                              className="btn btn-success btn-sm btn-icon"
                              onClick={() => updateStatut(com.NUM_COM, 'Validée')}
                              title="Valider"
                            >
                              <FiCheck />
                            </button>
                          )}
                          {hasRole('admin', 'gestionnaire') && com.STATUT === 'Validée' && (
                            <button
                              className="btn btn-primary btn-sm btn-icon"
                              onClick={() => updateStatut(com.NUM_COM, 'Expédiée')}
                              title="Expédier"
                            >
                              <FiTruck />
                            </button>
                          )}
                          {hasRole('admin', 'gestionnaire') && (com.STATUT === 'En attente' || com.STATUT === 'Validée') && (
                            <button
                              className="btn btn-warning btn-sm btn-icon"
                              onClick={() => updateStatut(com.NUM_COM, 'Annulée')}
                              title="Annuler"
                            >
                              <FiXCircle />
                            </button>
                          )}
                          {hasRole('admin') && com.STATUT === 'En attente' && (
                            <button
                              className="btn btn-danger btn-sm btn-icon"
                              onClick={() => deleteCommande(com.NUM_COM)}
                              title="Supprimer"
                            >
                              <FiTrash2 />
                            </button>
                          )}
                        </div>
                      </td>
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

      {/* Modal Création */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h3>Nouvelle Commande</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Client *</label>
                    <select
                      className="form-control"
                      value={form.ID_CLIENT}
                      onChange={e => handleClientChange(e.target.value)}
                      required
                    >
                      <option value="">Sélectionner un client</option>
                      {clients.map(c => (
                        <option key={c.ID_CLIENT} value={c.ID_CLIENT}>
                          {c.NOM_CLIENT} ({c.PAYS_CLIENT})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pays Livraison *</label>
                    <input
                      className="form-control"
                      value={form.COD_PAYS_LIV}
                      onChange={e => setForm(f => ({ ...f, COD_PAYS_LIV: e.target.value }))}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    value={form.notes}
                    onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  />
                </div>

                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <label className="form-label" style={{ margin: 0 }}>Lignes de commande</label>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={addLigne}>
                      <FiPlus /> Ajouter ligne
                    </button>
                  </div>
                  {form.lignes.map((ligne, i) => (
                    <div key={i} style={{ display: 'flex', gap: '8px', marginBottom: '8px', alignItems: 'center' }}>
                      <select
                        className="form-control"
                        style={{ flex: 2 }}
                        value={ligne.REF_ART}
                        onChange={e => updateLigne(i, 'REF_ART', e.target.value)}
                        required
                      >
                        <option value="">Sélectionner un article</option>
                        {articles.map(a => (
                          <option key={a.REF_ART} value={a.REF_ART}>
                            {a.REF_ART} — {a.DES_ART} ({formatCurrency(a.PU_ART)})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        style={{ flex: '0 0 80px' }}
                        placeholder="Qté"
                        value={ligne.QTE_COM}
                        onChange={e => updateLigne(i, 'QTE_COM', parseInt(e.target.value) || 1)}
                        required
                      />
                      {form.lignes.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm btn-icon"
                          onClick={() => removeLigne(i)}
                          title="Supprimer la ligne"
                        >
                          <FiXCircle />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Création...' : 'Créer la Commande'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détail */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '750px' }}>
            <div className="modal-header">
              <h3>Commande #{showDetail.NUM_COM}</h3>
              <button className="modal-close" onClick={() => setShowDetail(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
                <div>
                  <div className="form-label">Client</div>
                  <div style={{ fontWeight: 600 }}>{showDetail.NOM_CLIENT}</div>
                </div>
                <div>
                  <div className="form-label">Statut</div>
                  {getStatusBadge(showDetail.STATUT)}
                </div>
                <div>
                  <div className="form-label">Date</div>
                  <div>{formatDate(showDetail.DAT_COM)}</div>
                </div>
                <div>
                  <div className="form-label">Pays Livraison</div>
                  <div>{showDetail.COD_PAYS_LIV}</div>
                </div>
                <div>
                  <div className="form-label">Total HT</div>
                  <div style={{ fontWeight: 700, color: 'var(--success-400)', fontSize: '18px' }}>
                    {formatCurrency(showDetail.TOTAL_HT)}
                  </div>
                </div>
                <div>
                  <div className="form-label">Poids Total</div>
                  <div style={{ fontWeight: 600 }}>{showDetail.TOTAL_POIDS} kg</div>
                </div>
              </div>

              {showDetail.notes && (
                <div style={{ marginBottom: '20px', padding: '12px', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)' }}>
                  <div className="form-label">Notes</div>
                  <div style={{ fontSize: '13px' }}>{showDetail.notes}</div>
                </div>
              )}

              <div className="form-label">Détail des articles</div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Article</th>
                      <th>Qté</th>
                      <th>PU</th>
                      <th>Montant</th>
                      <th>Poids</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showDetail.lignes?.map(l => (
                      <tr key={l.ID_LIGNE}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{l.DES_ART}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{l.REF_ART}</div>
                        </td>
                        <td>{l.QTE_COM}</td>
                        <td>{formatCurrency(l.PU_COM)}</td>
                        <td style={{ fontWeight: 600 }}>{formatCurrency(l.montant_ligne)}</td>
                        <td>{l.poids_ligne} kg</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="modal-footer">
              {hasRole('admin', 'gestionnaire') && showDetail.STATUT === 'En attente' && (
                <button className="btn btn-success" onClick={() => updateStatut(showDetail.NUM_COM, 'Validée')}>
                  <FiCheck /> Valider
                </button>
              )}
              {hasRole('admin', 'gestionnaire') && showDetail.STATUT === 'Validée' && (
                <button className="btn btn-primary" onClick={() => updateStatut(showDetail.NUM_COM, 'Expédiée')}>
                  <FiTruck /> Expédier
                </button>
              )}
              <button className="btn btn-secondary" onClick={() => setShowDetail(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Commandes;
