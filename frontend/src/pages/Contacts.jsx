import { useState } from 'react';
import { FiTrash2, FiEye, FiMail, FiUser, FiPhone, FiCalendar, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'artisanat_contact_messages';

const Contacts = () => {
  const [messages, setMessages] = useState(() => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
  const [selected, setSelected] = useState(null);

  const markRead = (id) => {
    const updated = messages.map(m => m.id === id ? { ...m, lu: true } : m);
    setMessages(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const deleteMsg = (id) => {
    const updated = messages.filter(m => m.id !== id);
    setMessages(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    if (selected?.id === id) setSelected(null);
    toast.success('Message supprimé');
  };

  const openMsg = (msg) => {
    setSelected(msg);
    markRead(msg.id);
  };

  const unread = messages.filter(m => !m.lu).length;

  const sujetLabels = {
    commande: '📦 Commande & Export',
    catalogue: '🛍️ Catalogue Produits',
    partenariat: '🤝 Partenariat',
    technique: '🔧 Support Technique',
    autre: '💬 Autre',
  };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 4 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-primary)' }}>
            📨 Messages de Contact
          </h1>
          {unread > 0 && (
            <span style={{
              background: '#f87122', color: 'white', borderRadius: 50,
              padding: '2px 12px', fontSize: 13, fontWeight: 700,
            }}>{unread} non lu{unread > 1 ? 's' : ''}</span>
          )}
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
          Messages envoyés via le formulaire de contact client
        </p>
      </div>

      {messages.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '80px 40px',
          background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 20,
        }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📭</div>
          <h3 style={{ color: 'var(--text-primary)', fontWeight: 700, marginBottom: 8 }}>
            Aucun message reçu
          </h3>
          <p style={{ color: 'var(--text-muted)' }}>Les messages envoyés via le formulaire de contact apparaîtront ici.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>
          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map(msg => (
              <div
                key={msg.id}
                onClick={() => openMsg(msg)}
                style={{
                  background: selected?.id === msg.id
                    ? 'linear-gradient(135deg, rgba(248,113,34,0.08), rgba(234,88,12,0.05))'
                    : 'var(--bg-card)',
                  border: `1.5px solid ${selected?.id === msg.id ? '#f87122' : 'var(--border-color)'}`,
                  borderRadius: 14, padding: '14px 18px', cursor: 'pointer',
                  transition: 'all 0.2s', position: 'relative',
                }}
                onMouseEnter={e => { if (selected?.id !== msg.id) e.currentTarget.style.borderColor = '#fd924c'; }}
                onMouseLeave={e => { if (selected?.id !== msg.id) e.currentTarget.style.borderColor = 'var(--border-color)'; }}
              >
                {!msg.lu && (
                  <div style={{
                    position: 'absolute', top: 14, right: 14,
                    width: 8, height: 8, borderRadius: '50%', background: '#f87122',
                  }} />
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{
                    width: 34, height: 34, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #f87122, #ea580c)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
                  }}>
                    {msg.nom.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: msg.lu ? 500 : 700, fontSize: 14, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {msg.nom}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {msg.email}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between' }}>
                  <span>{sujetLabels[msg.sujet] || '💬 Message'}</span>
                  <span>{new Date(msg.date).toLocaleDateString('fr-FR')}</span>
                </div>
                <div style={{ marginTop: 6, fontSize: 12, color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {msg.message}
                </div>
              </div>
            ))}
          </div>

          {/* Detail */}
          {selected ? (
            <div style={{
              background: 'var(--bg-card)', border: '1px solid var(--border-color)',
              borderRadius: 20, padding: 32, boxShadow: '0 4px 24px rgba(41,37,36,0.06)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #f87122, #ea580c)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'white' }}>
                    {selected.nom.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{selected.nom}</h2>
                    <span style={{ background: 'rgba(248,113,34,0.1)', color: '#c24108', borderRadius: 50, padding: '3px 12px', fontSize: 12, fontWeight: 600 }}>
                      {sujetLabels[selected.sujet] || '💬 Message'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteMsg(selected.id)}
                  style={{ padding: '8px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600 }}
                >
                  <FiTrash2 /> Supprimer
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
                {[
                  { icon: <FiMail />, label: 'Email', value: selected.email },
                  { icon: <FiPhone />, label: 'Téléphone', value: selected.telephone || 'Non renseigné' },
                  { icon: <FiCalendar />, label: 'Reçu le', value: new Date(selected.date).toLocaleString('fr-FR') },
                  { icon: <FiEye />, label: 'Statut', value: selected.lu ? '✅ Lu' : '🔵 Non lu' },
                ].map(item => (
                  <div key={item.label} style={{ background: 'var(--bg-secondary)', borderRadius: 10, padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, color: 'var(--text-muted)', fontSize: 12 }}>
                      {item.icon} {item.label}
                    </div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{item.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ background: 'var(--bg-secondary)', borderRadius: 14, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, color: 'var(--text-muted)', fontSize: 12 }}>
                  <FiMessageSquare /> MESSAGE
                </div>
                <p style={{ color: 'var(--text-primary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{selected.message}</p>
              </div>

              <div style={{ marginTop: 20, padding: '12px 16px', background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.15)', borderRadius: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
                💡 Pour répondre, utilisez le client e-mail avec l'adresse : <strong style={{ color: '#0ea5e9' }}>{selected.email}</strong>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 20, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>👆</div>
              <p>Sélectionnez un message pour voir les détails</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Contacts;
