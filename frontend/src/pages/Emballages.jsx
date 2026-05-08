import { useState, useEffect, useCallback, useRef } from 'react';
import { emballagesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit, FiTrash2, FiSearch } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Emballages = () => {
  const [emballages, setEmballages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ COD_EMB: '', DES_EMB: '', QS_EMB: 0, POID_EMB: '' });
  const { hasRole } = useAuth();
  const searchTimeout = useRef(null);

  const loadData = useCallback(async (currentSearch) => {
    try {
      setLoading(true);
      const res = await emballagesAPI.getAll({ limit: 50, search: currentSearch });
      setEmballages(res.data.data);
    } catch {
      toast.error('Erreur lors du chargement des emballages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(search);
  }, [loadData]); // Initial load

  const handleSearch = (value) => {
    setSearch(value);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      loadData(value);
    }, 350);
  };

  const openCreate = () => { 
    setEditItem(null); 
    setForm({ COD_EMB: '', DES_EMB: '', QS_EMB: 0, POID_EMB: '' }); 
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
        await emballagesAPI.update(editItem.COD_EMB, form);
        toast.success('Emballage modifié avec succès');
      } else {
        await emballagesAPI.create(form);
        toast.success('Emballage créé avec succès');
      }
      setShowModal(false);
      loadData(search);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (cod) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet emballage ?')) return;
    try {
      await emballagesAPI.delete(cod);
      toast.success('Emballage supprimé');
      loadData(search);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📦 Emballages</h1>
        <p>Gestion des types d'emballages et de leur stock</p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input 
            placeholder="Rechercher un emballage..." 
            value={search} 
            onChange={(e) => handleSearch(e.target.value)} 
          />
        </div>
        {hasRole('admin', 'gestionnaire') && (
          <button className="btn btn-primary" onClick={openCreate}>
            <FiPlus /> Nouvel Emballage
          </button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-container"><div className="spinner"></div></div>
        ) : emballages.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📦</div>
            <h3>Aucun emballage trouvé</h3>
            <p>Ajoutez un nouvel emballage ou modifiez votre recherche</p>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Désignation</th>
                  <th>Stock Qty</th>
                  <th>Poids (kg)</th>
                  <th>Articles liés</th>
                  {hasRole('admin', 'gestionnaire') && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {emballages.map(emb => (
                  <tr key={emb.COD_EMB}>
                    <td style={{ fontWeight: 600, color: 'var(--accent-400)' }}>{emb.COD_EMB}</td>
                    <td>{emb.DES_EMB}</td>
                    <td>
                      <span className={`badge ${emb.QS_EMB <= 10 ? 'badge-alert' : 'badge-ok'}`}>
                        {emb.QS_EMB}
                      </span>
                    </td>
                    <td>{emb.POID_EMB} kg</td>
                    <td>{emb.nb_articles || 0}</td>
                    {hasRole('admin', 'gestionnaire') && (
                      <td>
                        <div className="action-buttons">
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(emb)} title="Modifier">
                            <FiEdit />
                          </button>
                          {hasRole('admin') && (
                            <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(emb.COD_EMB)} title="Supprimer">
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
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? "Modifier l'Emballage" : "Nouvel Emballage"}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Code *</label>
                    <input 
                      className="form-control" 
                      value={form.COD_EMB} 
                      onChange={e => setForm({...form, COD_EMB: e.target.value})} 
                      required 
                      disabled={!!editItem} 
                      placeholder="Ex: CART_A4"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Poids (kg) *</label>
                    <input 
                      type="number" 
                      step="0.01" 
                      className="form-control" 
                      value={form.POID_EMB} 
                      onChange={e => setForm({...form, POID_EMB: e.target.value})} 
                      required 
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Désignation *</label>
                  <input 
                    className="form-control" 
                    value={form.DES_EMB} 
                    onChange={e => setForm({...form, DES_EMB: e.target.value})} 
                    required 
                    placeholder="Description de l'emballage"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Quantité en stock</label>
                  <input 
                    type="number" 
                    className="form-control" 
                    value={form.QS_EMB} 
                    onChange={e => setForm({...form, QS_EMB: parseInt(e.target.value) || 0})} 
                  />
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

export default Emballages;
