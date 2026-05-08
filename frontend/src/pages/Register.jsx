import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    nom_user: '',
    prenom_user: '',
    email: '',
    mot_de_passe: '',
    confirm_password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.mot_de_passe !== formData.confirm_password) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);

    try {
      // Create user with 'client' role
      await authAPI.register({
        nom_user: formData.nom_user,
        prenom_user: formData.prenom_user,
        email: formData.email,
        mot_de_passe: formData.mot_de_passe,
        role: 'client'
      });
      
      toast.success('Compte créé avec succès ! Connexion en cours...');
      
      // Auto login after registration
      await login(formData.email, formData.mot_de_passe);
      navigate('/client-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="login-page">
      <div className="login-container" style={{ maxWidth: '450px' }}>
        <div className="login-card slide-up">
          <div className="login-header">
            <div className="login-logo">🏺</div>
            <h2>Inscription Client</h2>
            <p>Créez votre compte pour accéder au catalogue</p>
          </div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Prénom</label>
                <input
                  type="text"
                  name="prenom_user"
                  className="form-control"
                  placeholder="Votre prénom"
                  value={formData.prenom_user}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nom</label>
                <input
                  type="text"
                  name="nom_user"
                  className="form-control"
                  placeholder="Votre nom"
                  value={formData.nom_user}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="votre@email.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <input
                type="password"
                name="mot_de_passe"
                className="form-control"
                placeholder="••••••••"
                value={formData.mot_de_passe}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirmer le mot de passe</label>
              <input
                type="password"
                name="confirm_password"
                className="form-control"
                placeholder="••••••••"
                value={formData.confirm_password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Création en cours...' : 'Créer mon compte'}
            </button>
          </form>

          <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Déjà inscrit ?</span>{' '}
            <Link 
              to="/login" 
              style={{ color: 'var(--primary-400)', textDecoration: 'none', fontWeight: '500' }}
            >
              Connectez-vous ici
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
