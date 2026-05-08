import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';
import { FiBell, FiSun, FiMenu } from 'react-icons/fi';

const pageTitles = {
  '/': '📊 Dashboard',
  '/articles': '📦 Gestion des Articles',
  '/emballages': '🗃️ Gestion des Emballages',
  '/clients': '👥 Gestion des Clients',
  '/commandes': '🛒 Gestion des Commandes',
  '/reporting': '📈 Reporting & Analyses',
  '/predictions': '🤖 Prévisions IA',
  '/stocks': '📉 État des Stocks',
  '/utilisateurs': '⚙️ Gestion des Utilisateurs',
  '/messages': '📨 Messages de Contact',
};

const roleColors = {
  admin: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444', label: 'Admin' },
  gestionnaire: { bg: 'rgba(248,113,34,0.1)', color: '#f87122', label: 'Gestionnaire' },
  agent: { bg: 'rgba(34,197,94,0.1)', color: '#22c55e', label: 'Agent' },
  client: { bg: 'rgba(14,165,233,0.1)', color: '#0ea5e9', label: 'Client' },
};

const Header = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [time, setTime] = useState(new Date());
  const [unreadCount, setUnreadCount] = useState(0);

  const title = pageTitles[location.pathname] || '🏺 ARTISANAT';
  const role = roleColors[user?.role] || roleColors.agent;

  // Dynamic clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Scroll effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Unread messages
  useEffect(() => {
    const msgs = JSON.parse(localStorage.getItem('artisanat_contact_messages') || '[]');
    setUnreadCount(msgs.filter(m => !m.lu).length);
    const interval = setInterval(() => {
      const m = JSON.parse(localStorage.getItem('artisanat_contact_messages') || '[]');
      setUnreadCount(m.filter(x => !x.lu).length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const getInitials = () => {
    if (!user) return '?';
    return `${(user.prenom || '')[0] || ''}${(user.nom || '')[0] || ''}`.toUpperCase();
  };

  const fmt = (d) => d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const fmtDate = (d) => d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 'var(--sidebar-width)',
      right: 0,
      height: 'var(--header-height)',
      background: scrolled
        ? 'rgba(255,255,255,0.95)'
        : 'rgba(255,255,255,0.88)',
      backdropFilter: 'blur(24px)',
      WebkitBackdropFilter: 'blur(24px)',
      borderBottom: scrolled
        ? '1px solid rgba(248,113,34,0.12)'
        : '1px solid var(--border-color)',
      boxShadow: scrolled
        ? '0 4px 24px rgba(248,113,34,0.08)'
        : 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px',
      zIndex: 90,
      transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    }}>
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{
          width: 4, height: 32, borderRadius: 4,
          background: 'linear-gradient(to bottom, #f87122, #ea580c)',
        }} />
        <div>
          <h2 style={{
            fontSize: 17, fontWeight: 700, color: '#292524',
            lineHeight: 1.2, letterSpacing: '-0.01em',
          }}>
            {title}
          </h2>
          <div style={{ fontSize: 11, color: '#78716c', fontWeight: 500, textTransform: 'capitalize' }}>
            {fmtDate(time)}
          </div>
        </div>
      </div>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

        {/* Live Clock */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 7,
          background: 'rgba(248,113,34,0.06)', border: '1px solid rgba(248,113,34,0.15)',
          borderRadius: 10, padding: '6px 14px',
        }}>
          <FiSun size={13} style={{ color: '#f87122' }} />
          <span style={{ fontSize: 13, fontWeight: 700, color: '#292524', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
            {fmt(time)}
          </span>
        </div>

        {/* Notifications */}
        {['admin', 'gestionnaire', 'agent'].includes(user?.role) && (
          <a href="/messages" style={{
            position: 'relative', width: 38, height: 38,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: unreadCount > 0 ? 'rgba(248,113,34,0.08)' : 'var(--bg-secondary)',
            border: `1px solid ${unreadCount > 0 ? 'rgba(248,113,34,0.2)' : 'var(--border-color)'}`,
            borderRadius: 10, color: unreadCount > 0 ? '#f87122' : '#78716c',
            textDecoration: 'none', transition: 'all 0.2s',
            animation: unreadCount > 0 ? 'pulse-bell 2s infinite' : 'none',
          }}
            title={`${unreadCount} messages non lus`}
          >
            <FiBell size={17} />
            {unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: -5, right: -5,
                background: '#f87122', color: 'white', borderRadius: '50%',
                width: 18, height: 18, fontSize: 10, fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2px solid white',
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </a>
        )}

        {/* User Badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
          borderRadius: 12, padding: '6px 14px 6px 8px',
          transition: 'all 0.2s', cursor: 'default',
        }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = '#fd924c'; e.currentTarget.style.background = 'rgba(248,113,34,0.04)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-color)'; e.currentTarget.style.background = 'var(--bg-secondary)'; }}
        >
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, #f87122, #ea580c)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 13, fontWeight: 700, color: 'white',
            boxShadow: '0 2px 8px rgba(248,113,34,0.25)',
          }}>
            {getInitials()}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#292524', lineHeight: 1.3 }}>
              {user?.prenom} {user?.nom}
            </div>
            <div style={{ fontSize: 10, fontWeight: 600, background: role.bg, color: role.color, borderRadius: 4, padding: '1px 6px', display: 'inline-block' }}>
              {role.label}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse-bell {
          0%, 100% { box-shadow: 0 0 0 0 rgba(248,113,34,0.4); }
          50% { box-shadow: 0 0 0 6px rgba(248,113,34,0); }
        }
      `}</style>
    </header>
  );
};

export default Header;
