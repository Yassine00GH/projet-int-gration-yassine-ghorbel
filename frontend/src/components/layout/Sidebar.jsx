import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  FiGrid, FiBox, FiPackage, FiUsers, FiShoppingCart, 
  FiBarChart2, FiLogOut, FiDatabase, FiTrendingUp,
  FiSettings, FiMail, FiImage
} from 'react-icons/fi';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { section: 'Principal', items: [
      { path: '/', label: 'Dashboard', icon: <FiGrid />, roles: ['admin', 'gestionnaire', 'agent'] },
    ]},
    { section: 'Gestion', items: [
      { path: '/articles', label: 'Articles', icon: <FiBox />, roles: ['admin', 'gestionnaire', 'agent'] },
      { path: '/media', label: 'Médiathèque', icon: <FiImage />, roles: ['admin', 'gestionnaire', 'agent'] },
      { path: '/emballages', label: 'Emballages', icon: <FiPackage />, roles: ['admin', 'gestionnaire', 'agent'] },
      { path: '/clients', label: 'Clients', icon: <FiUsers />, roles: ['admin', 'gestionnaire', 'agent'] },
      { path: '/commandes', label: 'Commandes', icon: <FiShoppingCart />, roles: ['admin', 'gestionnaire', 'agent'] },
    ]},
    { section: 'Analyse', items: [
      { path: '/reporting', label: 'Reporting', icon: <FiBarChart2 />, roles: ['admin', 'gestionnaire'] },
      { path: '/predictions', label: 'Prévisions IA', icon: <FiTrendingUp />, roles: ['admin', 'gestionnaire'] },
      { path: '/stocks', label: 'Stocks', icon: <FiDatabase />, roles: ['admin', 'gestionnaire'] },
    ]},
    { section: 'Communication', items: [
      { path: '/messages', label: 'Messages', icon: <FiMail />, roles: ['admin', 'gestionnaire', 'agent'] },
    ]},
    { section: 'Administration', items: [
      { path: '/utilisateurs', label: 'Utilisateurs', icon: <FiSettings />, roles: ['admin'] },
    ]},
  ];

  const roleColorMap = {
    admin: '#ef4444',
    gestionnaire: '#f87122',
    agent: '#22c55e',
  };
  const roleColor = roleColorMap[user?.role] || '#78716c';
  const initial = `${(user?.prenom || '')[0] || ''}${(user?.nom || '')[0] || ''}`.toUpperCase();

  return (
    <aside className="sidebar" style={{ background: '#ffffff', borderRight: '1px solid #e7e5e4' }}>
      {/* Logo */}
      <div style={{
        padding: '22px 20px',
        borderBottom: '1px solid #f0ede8',
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'linear-gradient(135deg, #fff6ee, #ffebd8)',
      }}>
        <div style={{
          width: 44, height: 44,
          background: 'linear-gradient(135deg, #f87122, #c24108)',
          borderRadius: 13, display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: 22,
          boxShadow: '0 4px 12px rgba(248,113,34,0.3)',
        }}>
          🏺
        </div>
        <div>
          <h1 style={{
            fontSize: 17, fontWeight: 800, color: '#7c2d12', lineHeight: 1.1,
            letterSpacing: '-0.02em',
          }}>
            ARTISANAT TUNISIEN
          </h1>
          <span style={{ fontSize: 10, color: '#78716c', fontWeight: 500 }}>
            Système de Gestion
          </span>
        </div>
      </div>

      {/* User Mini-Profile */}
      <div style={{
        padding: '14px 16px',
        margin: '12px',
        background: '#fdfbf7',
        border: '1px solid #f0ede8',
        borderRadius: 12,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: `linear-gradient(135deg, ${roleColor}, ${roleColor}cc)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
        }}>
          {initial}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#292524', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.prenom} {user?.nom}
          </div>
          <div style={{ fontSize: 10, fontWeight: 600, color: roleColor, textTransform: 'capitalize' }}>
            ● {user?.role}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '8px 12px', flex: 1, overflowY: 'auto' }}>
        {navItems.map((section) => {
          const visibleItems = section.items.filter(item =>
            item.roles.some(role => user?.role === role)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.section} style={{ marginBottom: 20 }}>
              <div style={{
                fontSize: 9, fontWeight: 700, textTransform: 'uppercase',
                letterSpacing: 1.5, color: '#a8a29e', padding: '0 10px', marginBottom: 6,
              }}>
                {section.section}
              </div>
              {visibleItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '9px 12px', borderRadius: 10,
                    fontSize: 14, fontWeight: isActive ? 700 : 500,
                    textDecoration: 'none',
                    color: isActive ? '#c24108' : '#57534e',
                    background: isActive
                      ? 'linear-gradient(135deg, rgba(248,113,34,0.1), rgba(234,88,12,0.06))'
                      : 'transparent',
                    borderLeft: isActive ? '3px solid #f87122' : '3px solid transparent',
                    transition: 'all 0.2s',
                    marginBottom: 2,
                  })}
                  onMouseEnter={e => {
                    if (!e.currentTarget.style.borderLeft.includes('#f87122')) {
                      e.currentTarget.style.background = 'rgba(248,113,34,0.04)';
                      e.currentTarget.style.color = '#292524';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!e.currentTarget.style.borderLeft.includes('#f87122')) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#57534e';
                    }
                  }}
                >
                  <span style={{ fontSize: 16 }}>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid #f0ede8' }}>
        <button
          onClick={logout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 8, padding: '10px 14px',
            background: 'transparent', border: '1px solid #e7e5e4',
            borderRadius: 10, color: '#78716c', fontSize: 13, fontWeight: 600,
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(239,68,68,0.06)';
            e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)';
            e.currentTarget.style.color = '#ef4444';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.borderColor = '#e7e5e4';
            e.currentTarget.style.color = '#78716c';
          }}
        >
          <FiLogOut /> Déconnexion
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
