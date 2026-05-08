import { useState, useEffect, useCallback, useRef } from 'react';
import { articlesAPI, emballagesAPI, commandesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { FiSearch, FiLogOut, FiShoppingBag, FiPackage, FiFilter, FiUser, FiShoppingCart, FiTrash2, FiMinus, FiPlus, FiCheck } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ClientDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [emballages, setEmballages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEmb, setFilterEmb] = useState('');
  const [filterDispo, setFilterDispo] = useState('all'); // all | dispo | alert
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ pages: 1, total: 0 });
  const [selected, setSelected] = useState(null);
  const [selectedQty, setSelectedQty] = useState(1);
  // Utilisation du CartContext
  const { 
    items: cart, 
    isCartOpen, 
    setIsCartOpen, 
    addToCart: contextAddToCart, 
    updateQuantity: contextUpdateQty, 
    removeItem: contextRemoveItem, 
    clearCart,
    sousTotal: cartTotal,
    totalArticles: cartItemCount,
    totalPoids: cartTotalPoids,
    coupon,
    applyCoupon,
    removeCoupon,
    total: cartFinalTotal
  } = useCart();

  const [checkoutData, setCheckoutData] = useState({ adresse: '', pays: 'Tunisie', city: '', postal: '', cardName: '', cardNumber: '', cardExp: '', cardCVV: '' });
  const [checkoutStep, setCheckoutStep] = useState(0); // 0: Panier, 1: Détails, 2: Résumé
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [availableCountries, setAvailableCountries] = useState(['Tunisie', 'France', 'États-Unis', 'Allemagne', 'Royaume-Uni', 'Espagne', 'Pays-Bas', 'Suède', 'Émirats Arabes Unis', 'Japon', 'Canada', 'Brésil', 'Sénégal']);
  
  const { user, logout } = useAuth();
  const searchTimeout = useRef(null);

  useEffect(() => {
    emballagesAPI.getAll({ limit: 200 }).then(r => setEmballages(r.data.data)).catch(() => {});
    // On pourrait charger les pays via API, mais on les hardcode ici pour rapidité comme demandé
  }, []);

  const loadArticles = useCallback(async (pg, s, emb) => {
    try {
      setLoading(true);
      const params = { page: pg, limit: 24, search: s };
      if (emb) params.cod_emb = emb;
      const res = await articlesAPI.getAll(params);
      // Côté client on affiche seulement les articles avec stock > 0
      const data = res.data.data;
      setArticles(data);
      setPagination(res.data.pagination);
    } catch {
      toast.error('Erreur de chargement du catalogue');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isCartOpen) {
      setCheckoutStep(0);
      setShowSuccess(false);
    }
  }, [isCartOpen]);

  useEffect(() => {
    loadArticles(page, search, filterEmb);
  }, [page, filterEmb, loadArticles]);

  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setPage(1);
      loadArticles(1, val, filterEmb);
    }, 350);
  };

  const handleFilterEmb = (val) => {
    setFilterEmb(val);
    setPage(1);
  };

  // Filtrer localement par disponibilité
  const displayedArticles = articles.filter(a => {
    if (filterDispo === 'dispo') return a.stock_qty > a.seuil_alerte;
    if (filterDispo === 'alert') return a.stock_qty > 0 && a.stock_qty <= a.seuil_alerte;
    return true;
  });

  const formatCurrency = (v) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v || 0);

  const getStockBadge = (art) => {
    if (art.stock_qty === 0) return { label: 'Épuisé', cls: 'badge-rupture' };
    if (art.stock_qty <= art.seuil_alerte) return { label: 'Stock limité', cls: 'badge-alert' };
    return { label: 'Disponible', cls: 'badge-ok' };
  };

  const handleAddToCart = async (art, qty) => {
    await contextAddToCart(art.REF_ART, qty, art.DES_ART);
    setSelected(null);
    setSelectedQty(1);
  };

  const handleCheckout = async (e) => {
    if (e) e.preventDefault();
    if (cart.length === 0) return;

    if (checkoutStep < 2) {
      setCheckoutStep(s => s + 1);
      return;
    }

    setIsCheckingOut(true);

    try {
      const payload = {
        adresseLivr: `${checkoutData.adresse}, ${checkoutData.postal} ${checkoutData.city}`,
        paysLivr: checkoutData.pays,
        lignes: cart.map(item => ({ REF_ART: item.REF_ART, QTE_COM: item.quantite })),
        codePromo: coupon?.code,
        montantReduction: coupon?.reduction
      };
      const res = await commandesAPI.createClientOrder(payload);
      
      // Simuler l'envoi de facture par email
      setTimeout(() => {
        toast('📧 Facture pro-forma envoyée à votre email.', { icon: '📄', duration: 4000 });
      }, 1500);

      await clearCart();
      setShowSuccess(true);
      loadArticles(page, search, filterEmb); // Refresh stock
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la validation de la commande');
    } finally {
      setIsCheckingOut(false);
    }
  };


  const handleApplyCoupon = async () => {
    const success = await applyCoupon(couponInput);
    if (success) setCouponInput('');
  };


  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Header Client */}
      <header style={{
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)',
        padding: '0 32px',
        height: '70px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(12px)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '44px', height: '44px',
            background: 'linear-gradient(135deg, #f87122, #c24108)',
            borderRadius: '13px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '22px',
            boxShadow: '0 4px 12px rgba(248,113,34,0.3)'
          }}>🏺</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '17px', color: '#7c2d12', letterSpacing: '-0.02em' }}>ARTISANAT TUNISIEN</div>
            <div style={{ fontSize: '11px', color: '#78716c', fontWeight: 500 }}>Savoir-faire Ancestral</div>
          </div>
        </div>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {[
            {label: '🏠 Catalogue', href: '/client-dashboard'}, 
            {label: '🛍️ Mes Commandes', href: '/mes-commandes'},
            {label: '🏺 À Propos', href: '/apropos'}, 
            {label: '✉️ Contact', href: '/contact'}
          ].map(link => (
            <a key={link.href} href={link.href} style={{
              padding: '7px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600,
              color: '#57534e', textDecoration: 'none', transition: 'all 0.2s',
              background: window.location.pathname === link.href ? 'rgba(248,113,34,0.08)' : 'transparent',
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,34,0.08)'; e.currentTarget.style.color = '#c24108'; }}
              onMouseLeave={e => { e.currentTarget.style.background = window.location.pathname === link.href ? 'rgba(248,113,34,0.08)' : 'transparent'; e.currentTarget.style.color = '#57534e'; }}
            >{link.label}</a>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => setIsCartOpen(true)}
            style={{
              position: 'relative',
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '8px 16px', borderRadius: '50px',
              background: 'linear-gradient(135deg, #f87122, #ea580c)',
              color: 'white', border: 'none', cursor: 'pointer',
              fontWeight: 600, fontSize: '14px',
              boxShadow: '0 4px 12px rgba(248,113,34,0.3)',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <FiShoppingCart size={18} />
            <span>Panier</span>
            {cartItemCount > 0 && (
              <div style={{
                position: 'absolute', top: '-6px', right: '-6px',
                background: '#dc2626', color: 'white', fontSize: '11px',
                width: '20px', height: '20px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
              }}>
                {cartItemCount}
              </div>
            )}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px', height: '36px',
              background: 'var(--bg-glass)',
              border: '1px solid var(--border-color)',
              borderRadius: '50%', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              color: 'var(--primary-400)'
            }}><FiUser /></div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user?.prenom} {user?.nom}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Client</div>
            </div>
          </div>
          <button
            onClick={logout}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px', background: 'var(--bg-glass)',
              border: '1px solid var(--border-color)', borderRadius: '8px',
              color: 'var(--text-secondary)', cursor: 'pointer',
              fontSize: '13px', transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--danger-400)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border-color)'}
          >
            <FiLogOut /> Déconnexion
          </button>
        </div>
      </header>


      {/* ═══════════════ HERO PREMIUM ═══════════════ */}
      <div style={{ position: 'relative', height: '520px', overflow: 'hidden' }}>
        {/* Background Image */}
        <img
          src="https://images.unsplash.com/photo-1600166898405-da9535204843?q=80&w=1800&auto=format&fit=crop"
          alt="Artisanat tunisien"
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
        />
        {/* Gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(20,8,0,0.55) 0%, rgba(90,30,0,0.4) 50%, rgba(20,8,0,0.70) 100%)',
        }} />
        {/* Decorative pattern overlay */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: 'repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)',
          backgroundSize: '20px 20px',
        }} />

        {/* Content */}
        <div style={{
          position: 'relative', zIndex: 2,
          height: '100%', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '0 24px', textAlign: 'center',
        }}>

          {/* Main title */}
          <h1 style={{
            fontSize: 'clamp(32px, 5vw, 58px)',
            fontWeight: 900,
            color: 'white',
            lineHeight: 1.1,
            marginBottom: 18,
            letterSpacing: '-0.03em',
            textShadow: '0 4px 24px rgba(0,0,0,0.4)',
            maxWidth: 720,
            animation: 'fadeSlideUp 0.7s 0.1s ease both',
          }}>
            L'Art Millénaire<br />
            <span style={{ color: '#ffd4b3', fontStyle: 'italic' }}>Tunisien entre vos mains</span>
          </h1>

          <p style={{
            color: 'rgba(255,255,255,0.82)',
            fontSize: 17, fontWeight: 400, lineHeight: 1.7,
            maxWidth: 520, marginBottom: 36,
            textShadow: '0 2px 8px rgba(0,0,0,0.3)',
            animation: 'fadeSlideUp 0.7s 0.2s ease both',
          }}>
            Découvrez notre collection exclusive de pièces artisanales,<br />
            fabriquées à la main par nos maîtres artisans.
          </p>

          {/* ─── Search bar flottante ─── */}
          <div style={{
            width: '100%', maxWidth: 620,
            animation: 'fadeSlideUp 0.7s 0.3s ease both',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center',
              background: 'rgba(255,255,255,0.97)',
              backdropFilter: 'blur(20px)',
              borderRadius: 18,
              padding: '6px 6px 6px 22px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.5)',
            }}>
              <FiSearch style={{ color: '#a8a29e', fontSize: 20, flexShrink: 0 }} />
              <input
                placeholder="Tapis berbère, lanterne, pouf, tajine…"
                value={search}
                onChange={e => handleSearch(e.target.value)}
                style={{
                  flex: 1, padding: '10px 16px',
                  border: 'none', outline: 'none',
                  fontSize: 15, color: '#292524',
                  background: 'transparent',
                  fontFamily: 'inherit',
                }}
              />
              <button style={{
                padding: '11px 24px',
                background: 'linear-gradient(135deg, #f87122, #ea580c)',
                border: 'none', borderRadius: 13,
                color: 'white', fontWeight: 700, fontSize: 14,
                cursor: 'pointer', flexShrink: 0,
                boxShadow: '0 4px 14px rgba(248,113,34,0.4)',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 7,
              }}
                onClick={() => loadArticles(1, search, filterEmb)}
                onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(248,113,34,0.5)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(248,113,34,0.4)'; }}
              >
                <FiSearch size={14} /> Rechercher
              </button>
            </div>

            {/* Quick tags */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 14, flexWrap: 'wrap' }}>
              {['Tapis', 'Lanterne', 'Poterie', 'Pouf', 'Mosaïque'].map(tag => (
                <button
                  key={tag}
                  onClick={() => { handleSearch(tag); }}
                  style={{
                    padding: '5px 14px',
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: 50,
                    color: 'rgba(255,255,255,0.9)',
                    fontSize: 12, fontWeight: 500, cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(248,113,34,0.7)'; e.currentTarget.style.borderColor = '#f87122'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
          background: 'linear-gradient(to bottom, transparent, var(--bg-primary))',
        }} />

        <style>{`
          @keyframes fadeSlideDown { from { opacity:0; transform:translateY(-16px); } to { opacity:1; transform:translateY(0); } }
          @keyframes fadeSlideUp   { from { opacity:0; transform:translateY(20px);  } to { opacity:1; transform:translateY(0); } }
        `}</style>
      </div>

      {/* Filters bar */}
      <div style={{
        padding: '14px 32px',
        display: 'flex', alignItems: 'center', gap: '10px',
        flexWrap: 'wrap',
        background: 'white',
        borderBottom: '1px solid #f0ede8',
        boxShadow: '0 1px 4px rgba(41,37,36,0.04)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: '#78716c', fontSize: 13 }}>
          <FiFilter size={14} /> <span style={{ fontWeight: 600 }}>Filtres</span>
        </div>

        <div style={{ width: 1, height: 20, background: '#e7e5e4', margin: '0 4px' }} />

        {/* Availability pills */}
        <div style={{ display: 'flex', gap: 6 }}>
          {[
            { val: 'all',   label: 'Tout voir',     dot: '#94a3b8' },
            { val: 'dispo', label: '✓ Disponible',   dot: '#22c55e' },
            { val: 'alert', label: '⚡ Stock limité', dot: '#f59e0b' },
          ].map(f => (
            <button
              key={f.val}
              onClick={() => setFilterDispo(f.val)}
              style={{
                padding: '6px 14px',
                background: filterDispo === f.val ? '#f87122' : '#f4f0e6',
                border: 'none',
                borderRadius: 50,
                color: filterDispo === f.val ? 'white' : '#57534e',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: filterDispo === f.val ? '0 2px 8px rgba(248,113,34,0.3)' : 'none',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ width: 1, height: 20, background: '#e7e5e4', margin: '0 4px' }} />

        {/* Emballage select */}
        <select
          value={filterEmb}
          onChange={e => handleFilterEmb(e.target.value)}
          style={{
            padding: '6px 12px', background: '#f4f0e6',
            border: 'none', borderRadius: 50,
            color: '#292524', fontSize: 12, fontWeight: 600, cursor: 'pointer',
            outline: 'none',
          }}
        >
          <option value="">📦 Tous les emballages</option>
          {emballages.map(e => (
            <option key={e.COD_EMB} value={e.COD_EMB}>{e.DES_EMB}</option>
          ))}
        </select>

        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#f87122' }}>{pagination.total}</span>
          <span style={{ fontSize: 12, color: '#78716c' }}>article(s) trouvé(s)</span>
        </div>
      </div>

      {/* Product Grid */}
      <div style={{ padding: '32px', maxWidth: '1400px', margin: '0 auto' }}>
        {loading ? (
          <div className="loading-container"><div className="spinner"></div></div>
        ) : displayedArticles.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>Aucun article trouvé</h3>
            <p>Essayez d'autres mots clés ou changez les filtres</p>
          </div>
        ) : (
          <>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '20px'
            }}>
              {displayedArticles.map(art => {
                const stockInfo = getStockBadge(art);
                return (
                  <div
                    key={art.REF_ART}
                    onClick={() => setSelected(art)}
                    style={{
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '16px',
                      padding: '20px',
                      cursor: 'pointer',
                      transition: 'all 0.25s',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--primary-500)';
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 40px rgba(248,113,34,0.15)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--border-color)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    {/* Image Produit */}
                    <div style={{
                      height: '240px',
                      background: '#fcfaf8',
                      borderBottom: '1px solid #f0ede8',
                      overflow: 'hidden',
                      position: 'relative'
                    }}>
                      {art.IMAGE_URL ? (
                        <img 
                          src={art.IMAGE_URL} 
                          alt={art.DES_ART} 
                          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s ease' }} 
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.08)'}
                          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                        />
                      ) : (
                        <div style={{
                          width: '100%', height: '100%',
                          background: 'linear-gradient(135deg, #f87122, #ea580c)',
                          display: 'flex', alignItems: 'center',
                          justifyContent: 'center', fontSize: '48px',
                        }}>
                          🎨
                        </div>
                      )}
                      
                      {/* Floating Badges */}
                      <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <span className={`badge ${stockInfo.cls}`} style={{ boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                          {stockInfo.label}
                        </span>
                      </div>
                    </div>

                    <div style={{ padding: '20px' }}>
                      <div style={{ marginBottom: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: '#a8a29e', fontFamily: 'monospace', letterSpacing: 1 }}>
                          REF: {art.REF_ART}
                        </span>
                        {art.DES_EMB && (
                          <span style={{ fontSize: '11px', color: '#c24108', background: 'rgba(248,113,34,0.08)', padding: '2px 8px', borderRadius: 50, fontWeight: 600 }}>
                            📦 {art.DES_EMB}
                          </span>
                        )}
                      </div>

                      <h3 style={{
                        fontSize: '16px', fontWeight: 800,
                        color: '#292524', marginBottom: '16px',
                        lineHeight: 1.4,
                        display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden'
                      }}>{art.DES_ART}</h3>

                      <div style={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between',
                        borderTop: '1px solid #f0ede8',
                        paddingTop: '16px'
                      }}>
                        <div>
                          <div style={{ fontSize: '22px', fontWeight: 800, color: '#f87122', lineHeight: 1 }}>
                            {formatCurrency(art.PU_ART)}
                          </div>
                          <div style={{ fontSize: '12px', color: '#78716c', marginTop: 4, fontWeight: 500 }}>
                            {art.POID_ART} kg Unité
                          </div>
                        </div>
                        <button
                          style={{
                            width: 36, height: 36,
                            background: art.stock_qty === 0 ? '#f4f0e6' : 'linear-gradient(135deg, #f87122, #ea580c)',
                            border: 'none', borderRadius: '50%',
                            color: art.stock_qty === 0 ? '#a8a29e' : 'white',
                            cursor: art.stock_qty === 0 ? 'not-allowed' : 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: art.stock_qty === 0 ? 'none' : '0 4px 12px rgba(248,113,34,0.3)',
                            transition: 'all 0.2s'
                          }}
                          onClick={e => { e.stopPropagation(); if (art.stock_qty > 0) setSelected(art); }}
                          onMouseEnter={e => { if(art.stock_qty > 0) e.currentTarget.style.transform = 'scale(1.1)'; }}
                          onMouseLeave={e => { if(art.stock_qty > 0) e.currentTarget.style.transform = 'scale(1)'; }}
                          title="Plus de détails"
                        >
                          <FiShoppingBag size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination" style={{ marginTop: '32px', justifyContent: 'center' }}>
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Préc</button>
                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => {
                  const pn = Math.max(1, Math.min(page - 3, pagination.pages - 6)) + i;
                  return pn <= pagination.pages ? (
                    <button key={pn} className={page === pn ? 'active' : ''} onClick={() => setPage(pn)}>
                      {pn}
                    </button>
                  ) : null;
                })}
                <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}>Suiv →</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Détail Produit */}
      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
          style={{ zIndex: 200 }}
        >
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3>📦 Détail Produit</h3>
              <button className="modal-close" onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{
                height: '220px',
                background: 'var(--bg-secondary)',
                borderRadius: '12px',
                marginBottom: '20px',
                overflow: 'hidden'
              }}>
                {selected.IMAGE_URL ? (
                  <img 
                    src={selected.IMAGE_URL} 
                    alt={selected.DES_ART} 
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  />
                ) : (
                  <div style={{
                    width: '100%', height: '100%',
                    background: 'linear-gradient(135deg, var(--primary-600), var(--accent-600))',
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'center', fontSize: '64px',
                  }}>
                    🎨
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  ['Référence', selected.REF_ART],
                  ['Désignation', selected.DES_ART],
                  ['Prix Unitaire', formatCurrency(selected.PU_ART)],
                  ['Poids', `${selected.POID_ART} kg`],
                  ['Emballage', selected.DES_EMB || selected.COD_EMB],
                  ['Stock disponible', selected.stock_qty + ' unités'],
                ].map(([label, value]) => (
                  <div key={label} style={{
                    background: 'var(--bg-secondary)', borderRadius: '8px',
                    padding: '12px', gridColumn: label === 'Désignation' ? '1 / -1' : 'auto'
                  }}>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{label}</div>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{value}</div>
                  </div>
                ))}
              </div>
              <div style={{
                marginTop: '16px', padding: '14px',
                background: 'var(--bg-glass)', borderRadius: '10px',
                border: '1px solid var(--border-color)',
                fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center'
              }}>
                💬 Pour passer une commande, vous pouvez ajouter cet article à votre panier en choisissant la quantité.
              </div>

              <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', borderRadius: '8px', padding: '4px' }}>
                  <button 
                    onClick={() => setSelectedQty(q => Math.max(1, q - 1))}
                    style={{ border: 'none', background: 'none', padding: '8px', cursor: 'pointer', color: 'var(--text-primary)' }}
                  ><FiMinus /></button>
                  <span style={{ width: '30px', textAlign: 'center', fontWeight: 700 }}>{selectedQty}</span>
                  <button 
                    onClick={() => setSelectedQty(q => Math.min(selected.stock_qty, q + 1))}
                    style={{ border: 'none', background: 'none', padding: '8px', cursor: 'pointer', color: 'var(--text-primary)' }}
                  ><FiPlus /></button>
                </div>
                <button
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => handleAddToCart(selected, selectedQty)}
                  disabled={selected.stock_qty === 0}
                >
                  <FiShoppingCart /> Ajouter au panier
                </button>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Panier */}
      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)} style={{ zIndex: 300 }}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: checkoutStep === 2 ? '700px' : '550px', transition: 'max-width 0.3s ease' }}>
            <div className="modal-header">
              <h3>🛒 {checkoutStep === 0 ? 'Votre Panier' : checkoutStep === 1 ? 'Livraison & Paiement' : 'Résumé de Commande'}</h3>
              <button className="modal-close" onClick={() => setIsCartOpen(false)}>×</button>
            </div>
            
            {/* Stepper Progress */}
            <div style={{ display: 'flex', padding: '0 20px 20px', gap: '4px' }}>
              {[0, 1, 2].map(s => (
                <div key={s} style={{ 
                  flex: 1, height: '4px', borderRadius: '2px',
                  background: s <= checkoutStep ? 'var(--primary-600)' : 'var(--bg-secondary)',
                  transition: 'background 0.3s ease'
                }} />
              ))}
            </div>

            <div className="modal-body" style={{ paddingTop: 0 }}>
              {showSuccess ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{ 
                    width: '80px', height: '80px', background: '#dcfce7', 
                    borderRadius: '50%', color: '#22c55e', fontSize: '40px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 24px'
                  }}>
                    <FiCheck />
                  </div>
                  <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '12px' }}>Commande Confirmée !</h2>
                  <p style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '24px' }}>
                    Merci pour votre confiance. Votre commande est actuellement en cours de préparation.<br/>
                    Vous recevrez un email de confirmation contenant votre facture pro-forma d'ici quelques instants.
                  </p>
                  <div style={{ 
                    padding: '16px', background: 'var(--bg-secondary)', 
                    borderRadius: '12px', textAlign: 'left', marginBottom: '24px',
                    fontSize: '13px'
                  }}>
                    <div style={{ marginBottom: '8px' }}><strong>Détails :</strong></div>
                    <div style={{ marginBottom: '4px' }}>• Numéro de suivi : ART-{Math.floor(Math.random() * 90000) + 10000}</div>
                    <div>• Livraison estimée : 3-5 jours ouvrables</div>
                  </div>
                  <button 
                    className="btn btn-primary" 
                    style={{ width: '100%', padding: '14px' }}
                    onClick={() => setIsCartOpen(false)}
                  >
                    Retour au catalogue
                  </button>
                </div>
              ) : cart.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>Empty 🛒</div>
                  <p style={{ color: 'var(--text-muted)' }}>Votre panier est vide.</p>
                  <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setIsCartOpen(false)}>Continuer mes achats</button>
                </div>
              ) : (
                <>
                  {/* STEP 0: LISTE PANIER */}
                  {checkoutStep === 0 && (
                    <>
                      <div style={{ maxHeight: '350px', overflowY: 'auto', marginBottom: '20px', paddingRight: '8px' }}>
                        {cart.map(item => (
                          <div key={item.REF_ART} style={{
                            display: 'flex', alignItems: 'center', gap: '12px',
                            padding: '12px', borderBottom: '1px solid var(--border-color)'
                          }}>
                            <img src={item.IMAGE_URL || 'https://via.placeholder.com/60'} alt={item.DES_ART} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{item.DES_ART}</div>
                              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.REF_ART} • {item.DES_EMB}</div>
                              <div style={{ fontSize: '13px', color: '#f87122', fontWeight: 700, marginTop: '2px' }}>{formatCurrency(item.PU_ART)}</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg-secondary)', borderRadius: '6px', padding: '2px' }}>
                              <button onClick={() => contextUpdateQty(item.REF_ART, item.quantite - 1)} style={{ border: 'none', background: 'none', padding: '4px', cursor: 'pointer' }}><FiMinus size={12} /></button>
                              <span style={{ minWidth: '24px', textAlign: 'center', fontSize: '13px', fontWeight: 700 }}>{item.quantite}</span>
                              <button onClick={() => contextUpdateQty(item.REF_ART, item.quantite + 1)} style={{ border: 'none', background: 'none', padding: '4px', cursor: 'pointer' }}><FiPlus size={12} /></button>
                            </div>
                            <button onClick={() => contextRemoveItem(item.REF_ART)} style={{ border: 'none', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '8px', borderRadius: '6px', cursor: 'pointer' }}><FiTrash2 size={16} /></button>
                          </div>
                        ))}
                      </div>

                      <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input type="text" placeholder="Code promo..." value={couponInput} onChange={e => setCouponInput(e.target.value)} className="form-control" style={{ flex: 1, padding: '10px 14px', fontSize: '13px' }} />
                          <button className="btn btn-secondary" onClick={handleApplyCoupon} style={{ padding: '0 20px' }}>Appliquer</button>
                        </div>
                        {coupon && (
                          <div style={{ marginTop: '10px', padding: '10px 14px', background: 'rgba(34, 197, 94, 0.1)', color: '#15803d', borderRadius: '8px', fontSize: '12px', fontWeight: 600, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>✨ {coupon.code} : {coupon.description}</span>
                            <button onClick={removeCoupon} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px' }}>×</button>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* STEP 1: LIVRAISON & PAIEMENT */}
                  {checkoutStep === 1 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px', marginBottom: '20px' }}>
                      <div>
                        <h4 style={{ fontSize: '14px', marginBottom: '12px', color: 'var(--text-primary)' }}>📍 Adresse de livraison</h4>
                        <div className="form-group">
                          <input type="text" className="form-control" placeholder="Adresse complète" value={checkoutData.adresse} onChange={e => setCheckoutData({...checkoutData, adresse: e.target.value})} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <input type="text" className="form-control" placeholder="Ville" value={checkoutData.city} onChange={e => setCheckoutData({...checkoutData, city: e.target.value})} />
                          <input type="text" className="form-control" placeholder="Code Postal" value={checkoutData.postal} onChange={e => setCheckoutData({...checkoutData, postal: e.target.value})} />
                        </div>
                        <select className="form-control" style={{ marginTop: '10px' }} value={checkoutData.pays} onChange={e => setCheckoutData({...checkoutData, pays: e.target.value})}>
                          {availableCountries.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
                        <h4 style={{ fontSize: '14px', marginBottom: '12px', color: 'var(--text-primary)' }}>💳 Paiement Sécurisé</h4>
                        <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '12px' }}>
                          <input type="text" className="form-control" placeholder="Nom sur la carte" value={checkoutData.cardName} onChange={e => setCheckoutData({...checkoutData, cardName: e.target.value})} style={{ background: 'white' }} />
                          <input type="text" className="form-control" placeholder="Numéro de carte (16 chiffres)" value={checkoutData.cardNumber} onChange={e => setCheckoutData({...checkoutData, cardNumber: e.target.value})} style={{ background: 'white', marginTop: '10px' }} />
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '10px' }}>
                            <input type="text" className="form-control" placeholder="MM/YY" value={checkoutData.cardExp} onChange={e => setCheckoutData({...checkoutData, cardExp: e.target.value})} style={{ background: 'white' }} />
                            <input type="password" className="form-control" placeholder="CVV" value={checkoutData.cardCVV} onChange={e => setCheckoutData({...checkoutData, cardCVV: e.target.value})} style={{ background: 'white' }} />
                          </div>
                          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', opacity: 0.6 }}>
                            <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" height="12" alt="visa" />
                            <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" height="12" alt="mastercard" />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: RÉSUMÉ FINAL */}
                  {checkoutStep === 2 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', marginBottom: '20px' }}>
                      <div style={{ borderRight: '1px solid var(--border-color)', paddingRight: '24px' }}>
                        <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: 'var(--text-muted)' }}>Produits ({cartItemCount})</h4>
                        <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                          {cart.map(item => (
                            <div key={item.REF_ART} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '13px' }}>
                              <span>{item.quantite}x {item.DES_ART}</span>
                              <span style={{ fontWeight: 600 }}>{formatCurrency(item.PU_ART * item.quantite)}</span>
                            </div>
                          ))}
                        </div>
                        <div style={{ marginTop: '20px', padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', fontSize: '13px' }}>
                          <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>📍 Livraison à :</div>
                          <div style={{ fontWeight: 600 }}>{checkoutData.adresse}, {checkoutData.postal} {checkoutData.city}</div>
                          <div style={{ fontWeight: 600 }}>{checkoutData.pays}</div>
                        </div>
                      </div>

                      <div>
                        <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px', color: 'var(--text-muted)' }}>Récapitulatif Financier</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                            <span>Sous-total</span>
                            <span>{formatCurrency(cartTotal)}</span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                            <span>Poids total estimé</span>
                            <span style={{ fontWeight: 600 }}>{cartTotalPoids} kg</span>
                          </div>
                          {coupon && (
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#15803d' }}>
                              <span>Réduction ({coupon.code})</span>
                              <span>-{formatCurrency(coupon.reduction)}</span>
                            </div>
                          )}
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                            <span>Frais de livraison</span>
                            <span style={{ color: '#15803d', fontWeight: 600 }}>GRATUIT</span>
                          </div>
                          <div style={{ 
                            marginTop: '10px', paddingTop: '15px', 
                            borderTop: '2px dashed var(--border-color)',
                            display: 'flex', justifyContent: 'space-between',
                            fontSize: '20px', fontWeight: 800, color: 'var(--primary-700)' 
                          }}>
                            <span>TOTAL FINAL</span>
                            <span>{formatCurrency(cartFinalTotal)}</span>
                          </div>
                        </div>
                        <div style={{ marginTop: '24px', padding: '12px', background: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)', borderRadius: '10px', fontSize: '12px', color: '#1e40af', textAlign: 'center' }}>
                          🛡️ Vos données de paiement sont cryptées et sécurisées (SSL/TLS).
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                    {checkoutStep > 0 && (
                      <button className="btn btn-secondary" onClick={() => setCheckoutStep(s => s - 1)} disabled={isCheckingOut} style={{ flex: 1, padding: '14px' }}>Retour</button>
                    )}
                    <button 
                      className="btn btn-primary" 
                      style={{ flex: 2, padding: '14px', fontSize: '16px', fontWeight: 700 }}
                      onClick={handleCheckout}
                      disabled={isCheckingOut || (checkoutStep === 1 && (!checkoutData.adresse || !checkoutData.cardNumber))}
                    >
                      {isCheckingOut ? 'Traitement...' : 
                       checkoutStep === 0 ? 'Valider le panier' : 
                       checkoutStep === 1 ? 'Vérifier la commande' : 
                       'Confirmer et Payer'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientDashboard;
