import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userData = await login(email, password);
      // Redirection selon le rôle
      if (userData?.role === 'client') {
        navigate('/client-dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card slide-up">

          <div className="login-header">
            <div className="login-logo">🏺</div>
            <h2>ARTISANAT TUNISIEN</h2>
            <p>Savoir-faire Tunisien d'Excellence</p>
          </div>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <div style={{ position: 'relative' }}>
                <FiUser style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)'
                }} />
                <input
                  type="email"
                  className="form-control"
                  style={{ paddingLeft: '40px' }}
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mot de passe</label>
              <div style={{ position: 'relative' }}>
                <FiLock style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', color: 'var(--text-muted)'
                }} />
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-control"
                  style={{ paddingLeft: '40px', paddingRight: '44px' }}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(v => !v)}
                  style={{
                    position: 'absolute', right: '12px', top: '50%',
                    transform: 'translateY(-50%)', background: 'none',
                    border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px'
                  }}
                >
                  {showPwd ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          {/* Lien inscription client */}
          <div style={{
            marginTop: '20px', textAlign: 'center',
            padding: '16px', background: 'var(--bg-glass)',
            borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)'
          }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '10px' }}>
              Vous êtes un client et n'avez pas encore de compte ?
            </p>
            <Link
              to="/register"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '9px 20px',
                background: 'linear-gradient(135deg, var(--primary-500), var(--accent-500))',
                color: 'white', borderRadius: '8px', textDecoration: 'none',
                fontWeight: 600, fontSize: '14px', transition: 'opacity 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              🛍️ Créer un compte client
            </Link>
          </div>

          {/* Comptes internes (discrets) */}
          <details style={{ marginTop: '16px' }}>
            <summary style={{
              cursor: 'pointer', fontSize: '12px',
              color: 'var(--text-muted)', textAlign: 'center', listStyle: 'none'
            }}>
              Accès équipe interne ▾
            </summary>
            <div style={{
              marginTop: '10px', padding: '12px',
              background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)',
              fontSize: '11px', color: 'var(--text-muted)', lineHeight: '1.8'
            }}>
              <strong style={{ color: 'var(--text-secondary)' }}>Comptes de démonstration :</strong><br />
              admin@artisanat.com / Admin@123<br />
              gestionnaire@artisanat.com / Gest@123<br />
              agent@artisanat.com / Agent@123
            </div>
          </details>

        </div>
      </div>
    </div>
  );
};

export default Login;
