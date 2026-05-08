import { useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const Utilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ nom_user: '', prenom_user: '', email: '', mot_de_passe: '', role: 'agent' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await authAPI.getUsers();
      setUsers(res.data.data);
    } catch (error) {
      toast.error('Erreur chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await authAPI.createUser(form);
      toast.success('Utilisateur créé');
      setShowModal(false);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  const getRoleBadge = (role) => {
    const map = { admin: 'badge-admin', gestionnaire: 'badge-validated', agent: 'badge-pending', client: 'badge-ok' };
    return <span className={`badge ${map[role]}`}>{role}</span>;
  };

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>⚙️ Utilisateurs</h1>
        <p>Gestion des comptes et des rôles</p>
      </div>

      <div className="toolbar">
        <div></div>
        <button className="btn btn-primary" onClick={() => { setForm({ nom_user: '', prenom_user: '', email: '', mot_de_passe: '', role: 'agent' }); setShowModal(true); }}>
          + Nouvel Utilisateur
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr><th>ID</th><th>Nom</th><th>Prénom</th><th>Email</th><th>Rôle</th><th>Actif</th><th>Dernière Connexion</th></tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id_user}>
                  <td>#{u.id_user}</td>
                  <td style={{ fontWeight: 600 }}>{u.nom_user}</td>
                  <td>{u.prenom_user}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td>{getRoleBadge(u.role)}</td>
                  <td><span className={`badge ${u.actif ? 'badge-ok' : 'badge-rupture'}`}>{u.actif ? 'Actif' : 'Inactif'}</span></td>
                  <td style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{u.derniere_connexion ? new Date(u.derniere_connexion).toLocaleString('fr-FR') : 'Jamais'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nouvel Utilisateur</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Nom *</label>
                    <input className="form-control" value={form.nom_user} onChange={e => setForm({...form, nom_user: e.target.value})} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prénom *</label>
                    <input className="form-control" value={form.prenom_user} onChange={e => setForm({...form, prenom_user: e.target.value})} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input type="email" className="form-control" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Mot de passe *</label>
                    <input type="password" className="form-control" value={form.mot_de_passe} onChange={e => setForm({...form, mot_de_passe: e.target.value})} required minLength={6} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Rôle *</label>
                    <select className="form-control" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                      <option value="client">Client</option>
                      <option value="agent">Agent</option>
                      <option value="gestionnaire">Gestionnaire</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Créer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Utilisateurs;
