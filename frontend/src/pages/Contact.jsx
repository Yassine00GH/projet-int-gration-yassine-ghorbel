import { useState } from 'react';
import { FiSend, FiUser, FiMail, FiMessageSquare, FiPhone, FiMapPin, FiCheck, FiAlertCircle, FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const STORAGE_KEY = 'artisanat_contact_messages';

const Contact = () => {
  const [form, setForm] = useState({ nom: '', email: '', telephone: '', sujet: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.nom || !form.email || !form.message) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    // Save to localStorage to be viewable by staff
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const newMsg = { ...form, id: Date.now(), date: new Date().toISOString(), lu: false };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([newMsg, ...existing]));
    setSending(false);
    setSent(true);
    toast.success('Message envoyé avec succès !');
  };

  const infoCards = [
    { icon: <FiMapPin />, title: 'Siège Social', value: '45 Avenue de l\'Artisan, Nabeul 8000, Tunisie', color: '#f87122' },
    { icon: <FiPhone />, title: 'Téléphone Fixe', value: '+216 72 352 667', color: '#22c55e' },
    { icon: <FiPhone />, title: 'Mobile (Yassine)', value: '+216 23 320 877', color: '#ea580c' },
    { icon: <FiMail />, title: 'Email', value: 'contact@artisanattunisien.tn', color: '#0ea5e9' },
  ];

  return (
    <div style={{ padding: '0' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #fff6ee 0%, #ffebd8 50%, #ffd4b3 100%)',
        padding: '56px 40px 40px',
        borderBottom: '1px solid var(--border-color)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 250, height: 250,
          background: 'radial-gradient(circle, rgba(248,113,34,0.15) 0%, transparent 70%)',
          borderRadius: '50%',
        }} />
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(248,113,34,0.1)', border: '1px solid rgba(248,113,34,0.2)',
              borderRadius: 50, padding: '6px 16px', marginBottom: 16,
              fontSize: 12, fontWeight: 600, color: '#c24108', letterSpacing: 1,
            }}>
              ✉️ CONTACTEZ-NOUS
            </div>
            <h1 style={{ fontSize: 36, fontWeight: 800, color: '#292524', marginBottom: 10, lineHeight: 1.2 }}>
              Artisanat Tunisien d'Excellence
            </h1>
            <p style={{ color: '#78716c', fontSize: 16, maxWidth: 500 }}>
              Notre équipe commerciale est à votre écoute pour tout renseignement sur nos produits tunisiens authentiques et nos conditions d'export.
            </p>
          </div>
          
          <Link to="/client-dashboard" style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', background: 'white', border: '1px solid #e7e5e4',
            borderRadius: 12, color: '#57534e', textDecoration: 'none',
            fontSize: 14, fontWeight: 600, transition: 'all 0.2s',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fdfbf7'; e.currentTarget.style.borderColor = '#f87122'; e.currentTarget.style.color = '#f87122'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.borderColor = '#e7e5e4'; e.currentTarget.style.color = '#57534e'; }}
          >
            <FiArrowLeft /> Retour au catalogue
          </Link>
        </div>
      </div>

      <div style={{ padding: '40px', display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, maxWidth: 1100, margin: '0 auto' }}>
        {/* Form */}
        <div>
          {sent ? (
            <div style={{
              textAlign: 'center', padding: '60px 40px',
              background: '#fff', border: '1px solid #e7e5e4', borderRadius: 20,
              boxShadow: '0 4px 24px rgba(41,37,36,0.06)',
            }}>
              <div style={{
                width: 72, height: 72, background: 'rgba(34,197,94,0.1)',
                borderRadius: '50%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', margin: '0 auto 20px',
                fontSize: 32, color: '#22c55e',
              }}>
                <FiCheck />
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 700, color: '#292524', marginBottom: 10 }}>
                Message envoyé !
              </h2>
              <p style={{ color: '#78716c', marginBottom: 24 }}>
                Notre équipe vous répondra dans les 24 à 48 heures ouvrables.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button
                  onClick={() => { setSent(false); setForm({ nom: '', email: '', telephone: '', sujet: '', message: '' }); }}
                  style={{
                    padding: '12px 28px', background: '#f4f0e6', border: 'none',
                    borderRadius: 10, color: '#57534e', fontWeight: 600, cursor: 'pointer',
                    fontSize: 14, transition: 'all 0.2s',
                  }}
                >
                  Envoyer un autre
                </button>
                <Link
                  to="/client-dashboard"
                  style={{
                    padding: '12px 28px', background: '#f87122', border: 'none',
                    borderRadius: 10, color: 'white', fontWeight: 600, cursor: 'pointer',
                    fontSize: 14, transition: 'all 0.2s', textDecoration: 'none',
                    boxShadow: '0 4px 12px rgba(248,113,34,0.25)'
                  }}
                >
                  Continuer mes achats
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{
              background: '#fff', border: '1px solid #e7e5e4', borderRadius: 20,
              padding: 36, boxShadow: '0 4px 24px rgba(41,37,36,0.06)',
            }}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#292524', marginBottom: 6 }}>Formulaire de contact</h2>
              <p style={{ color: '#78716c', fontSize: 13, marginBottom: 28 }}>Les champs marqués * sont obligatoires</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {[
                  { name: 'nom', label: 'Nom complet *', icon: <FiUser />, placeholder: 'Votre nom' },
                  { name: 'email', label: 'Email *', icon: <FiMail />, placeholder: 'votre@email.com', type: 'email' },
                ].map(f => (
                  <div key={f.name}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: '#57534e', display: 'block', marginBottom: 6 }}>{f.label}</label>
                    <div style={{ position: 'relative' }}>
                      <span style={{
                        position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                        color: '#78716c', fontSize: 15,
                      }}>{f.icon}</span>
                      <input
                        type={f.type || 'text'} name={f.name} value={form[f.name]}
                        onChange={handleChange} placeholder={f.placeholder}
                        style={{
                          width: '100%', padding: '12px 14px 12px 42px',
                          border: '1.5px solid #e7e5e4', borderRadius: 10,
                          fontSize: 14, color: '#292524', background: '#fdfbf7',
                          transition: 'border-color 0.2s', boxSizing: 'border-box',
                          outline: 'none',
                        }}
                        onFocus={e => e.target.style.borderColor = '#f87122'}
                        onBlur={e => e.target.style.borderColor = '#e7e5e4'}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#57534e', display: 'block', marginBottom: 6 }}>Téléphone</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#78716c', fontSize: 15 }}><FiPhone /></span>
                    <input
                      type="tel" name="telephone" value={form.telephone}
                      onChange={handleChange} placeholder="+212 6 00 00 00 00"
                      style={{ width: '100%', padding: '12px 14px 12px 42px', border: '1.5px solid #e7e5e4', borderRadius: 10, fontSize: 14, color: '#292524', background: '#fdfbf7', boxSizing: 'border-box', outline: 'none' }}
                      onFocus={e => e.target.style.borderColor = '#f87122'}
                      onBlur={e => e.target.style.borderColor = '#e7e5e4'}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#57534e', display: 'block', marginBottom: 6 }}>Sujet</label>
                  <select
                    name="sujet" value={form.sujet} onChange={handleChange}
                    style={{ width: '100%', padding: '12px 14px', border: '1.5px solid #e7e5e4', borderRadius: 10, fontSize: 14, color: form.sujet ? '#292524' : '#78716c', background: '#fdfbf7', boxSizing: 'border-box', outline: 'none', cursor: 'pointer' }}
                    onFocus={e => e.target.style.borderColor = '#f87122'}
                    onBlur={e => e.target.style.borderColor = '#e7e5e4'}
                  >
                    <option value="">Choisir un sujet</option>
                    <option value="commande">Commande & Export</option>
                    <option value="catalogue">Catalogue Produits</option>
                    <option value="partenariat">Partenariat Commercial</option>
                    <option value="technique">Support Technique</option>
                    <option value="autre">Autre</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#57534e', display: 'block', marginBottom: 6 }}>Message *</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 14, top: 14, color: '#78716c', fontSize: 15 }}><FiMessageSquare /></span>
                  <textarea
                    name="message" value={form.message} onChange={handleChange}
                    placeholder="Décrivez votre demande en détail..."
                    rows={5}
                    style={{ width: '100%', padding: '12px 14px 12px 42px', border: '1.5px solid #e7e5e4', borderRadius: 10, fontSize: 14, color: '#292524', background: '#fdfbf7', resize: 'vertical', boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit' }}
                    onFocus={e => e.target.style.borderColor = '#f87122'}
                    onBlur={e => e.target.style.borderColor = '#e7e5e4'}
                  />
                </div>
              </div>

              <button
                type="submit" disabled={sending}
                style={{
                  width: '100%', padding: '14px', background: sending ? '#e7e5e4' : 'linear-gradient(135deg, #f87122, #ea580c)',
                  border: 'none', borderRadius: 12, color: 'white', fontWeight: 700,
                  fontSize: 15, cursor: sending ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  transition: 'all 0.3s', boxShadow: sending ? 'none' : '0 4px 16px rgba(248,113,34,0.3)',
                }}
              >
                {sending ? (
                  <><div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />Envoi en cours...</>
                ) : (
                  <><FiSend /> Envoyer le message</>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Info Cards */}
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 24 }}>
            {infoCards.map(card => (
              <div key={card.title} style={{
                background: '#fff', border: '1px solid #e7e5e4', borderRadius: 16,
                padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 16,
                boxShadow: '0 2px 8px rgba(41,37,36,0.05)', transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateX(4px)'; e.currentTarget.style.borderColor = card.color; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateX(0)'; e.currentTarget.style.borderColor = '#e7e5e4'; }}
              >
                <div style={{ width: 44, height: 44, borderRadius: 12, background: `${card.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: card.color, flexShrink: 0 }}>
                  {card.icon}
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#78716c', textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 3 }}>{card.title}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#292524' }}>{card.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #f87122, #ea580c)',
            borderRadius: 16, padding: 24, color: 'white',
          }}>
            <div style={{ fontSize: 24, marginBottom: 8 }}>🕐</div>
            <h3 style={{ fontWeight: 700, marginBottom: 8, fontSize: 15 }}>Horaires d'ouverture</h3>
            <div style={{ fontSize: 13, opacity: 0.9, lineHeight: 2 }}>
              Lun – Ven : 08h00 – 18h00<br />
              Samedi : 09h00 – 13h00<br />
              Dimanche : Fermé
            </div>
          </div>

          <div style={{ marginTop: 16, padding: '16px 20px', background: 'rgba(248,113,34,0.06)', border: '1px solid rgba(248,113,34,0.15)', borderRadius: 12, display: 'flex', gap: 10 }}>
            <FiAlertCircle style={{ color: '#f87122', flexShrink: 0, marginTop: 2 }} />
            <p style={{ fontSize: 12, color: '#78716c', lineHeight: 1.6 }}>
              Votre message sera transmis à notre équipe (admin, gestionnaire, agent) sous 24h ouvrables.
            </p>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Contact;
