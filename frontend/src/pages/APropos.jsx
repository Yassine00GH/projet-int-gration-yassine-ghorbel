import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';

const milestones = [
  { year: '1987', title: 'Fondation', desc: 'ARTISANAT TUNISIEN est fondée à Nabeul par M. Ghorbel Yassine, passionné par le patrimoine et visionnaire, avec pour mission de préserver et valoriser l\'artisanat tunisien authentique.', icon: '🏛️' },
  { year: '1992', title: 'Première Export', desc: 'Premières exportations vers la France et l\'Italie. 120 margoums de Kairouan et 300 poteries de Nabeul franchissent la Méditerranée, marquant le début de notre expansion internationale.', icon: '🚢' },
  { year: '1999', title: 'Label Qualité', desc: 'Obtention du label « Artisanat de Tunisie » décerné par l\'Office National de l\'Artisanat. Notre processus de fabrication et nos matières premières sont certifiés 100% authentiques.', icon: '🏅' },
  { year: '2005', title: 'Partenariats Européens', desc: 'Soutenu par nos financiers visionnaires Youssef Hwess et Rassil Ben Romthane, nous signons des partenariats avec les grandes maisons de décoration européennes : Maison du Monde, Artisan Gallery.', icon: '🤝' },
  { year: '2012', title: 'Expansion Asie', desc: 'Ouverture des marchés asiatiques. Nos produits atteignent le Japon et les Émirats Arabes Unis. La chéchia tunisienne et la mosaïque d\'El Jem deviennent des icônes mondiales.', icon: '🌏' },
  { year: '2019', title: 'Transition Digitale', desc: 'Lancement de notre plateforme de gestion numérique. Digitalisation complète de la chaîne logistique, du catalogue et des commandes par l\'équipe de Ghorbel Yassine.', icon: '💻' },
  { year: '2024', title: 'IA & Innovation', desc: 'Grâce à l\'impulsion de Youssef Hwess et Rassil Ben Romthane, intégration de l\'IA pour la prévision des ventes et l\'optimisation des stocks avec 96% de précision.', icon: '🤖' },
  { year: '2026', title: 'Aujourd\'hui', desc: 'Plus de 15 000 pièces exportées annuellement dans 32 pays. 180 artisans partenaires tunisiens. ARTISANAT TUNISIEN reste fidèle à ses valeurs : authenticité, qualité, savoir-faire.', icon: '✨' },
];

const values = [
  { icon: '🤲', title: 'Authenticité', desc: 'Chaque pièce est fabriquée à la main par des artisans tunisiens certifiés, selon des techniques ancestrales. Nous garantissons l\'origine et la qualité de chaque article.', color: '#f87122' },
  { icon: '⭐', title: 'Excellence', desc: 'Notre cahier des charges impose un contrôle qualité rigoureux. Seules les pièces conformes à nos standards d\'excellence tunisiens sont proposées à l\'export.', color: '#eab308' },
  { icon: '🌿', title: 'Durabilité', desc: 'Nous utilisons exclusivement des matières premières locales et des techniques respectueuses de l\'environnement et des artisans tunisiens.', color: '#22c55e' },
  { icon: '🌍', title: 'Ouverture', desc: 'Faire rayonner le savoir-faire tunisien dans le monde entier, en maintenant un lien fort avec les communautés artisanales locales (Nabeul, Kairouan, Djerba).', color: '#0ea5e9' },
];

const stats = [
  { value: '37', label: 'Années d\'existence', unit: '' },
  { value: '32', label: 'Pays exportateurs', unit: '' },
  { value: '15 000+', label: 'Articles exportés/an', unit: '' },
  { value: '180', label: 'Artisans partenaires', unit: '' },
  { value: '23', label: 'Chiffre d\'affaires', unit: 'M€' },
  { value: '99.2', label: 'Clients satisfaits', unit: '%' },
];

const APropos = () => {
  const timelineRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.style.opacity = '1', entry.target.style.transform = 'translateY(0)';
      }),
      { threshold: 0.15 }
    );
    document.querySelectorAll('.animate-in').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(30px)';
      el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div style={{ padding: 0 }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #7c2d12 0%, #9a3412 40%, #c24108 100%)',
        padding: '72px 40px', textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', bottom: -60, right: -60, width: 250, height: 250, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-start', position: 'absolute', top: -40, left: 0 }}>
             <Link to="/client-dashboard" style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 16px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 50, color: 'white', textDecoration: 'none', fontSize: 13, fontWeight: 600,
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.2)'; e.currentTarget.style.borderColor = 'white'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; }}
              >
                <FiArrowLeft /> Catalogue
              </Link>
          </div>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🏺</div>
          <h1 style={{ fontSize: 42, fontWeight: 800, color: 'white', marginBottom: 12, lineHeight: 1.2 }}>
            Notre Histoire
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 18, maxWidth: 600, margin: '0 auto 32px' }}>
            Depuis 1987, ARTISANAT TUNISIEN préserve et valorise le patrimoine artisanal tunisien à travers le monde.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            {['Fondé en 1987', 'Nabeul, Tunisie', 'Export International'].map(tag => (
              <span key={tag} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 50, padding: '8px 20px', color: 'white', fontSize: 14, fontWeight: 600, border: '1px solid rgba(255,255,255,0.2)' }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ background: '#fff', borderBottom: '1px solid var(--border-color)', padding: '36px 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 20, maxWidth: 1100, margin: '0 auto' }}>
          {stats.map((s, i) => (
            <div key={i} className="animate-in" style={{ textAlign: 'center', padding: '16px 8px' }}>
              <div style={{ fontSize: 30, fontWeight: 800, color: '#f87122', lineHeight: 1 }}>
                {s.value}<span style={{ fontSize: 18 }}>{s.unit}</span>
              </div>
              <div style={{ fontSize: 12, color: '#78716c', marginTop: 6, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <div style={{ padding: '56px 40px', maxWidth: 1100, margin: '0 auto' }}>
        <div className="animate-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f87122', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>
              Notre Mission
            </div>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: '#292524', marginBottom: 20, lineHeight: 1.3 }}>
              Connecter les artisans marocains au marché mondial
            </h2>
            <p style={{ color: '#57534e', lineHeight: 1.9, marginBottom: 16 }}>
              ARTISANAT est bien plus qu'une entreprise d'export. Nous sommes un pont entre les mains des artisans des médinas marocaines et les tables des maisons du monde entier.
            </p>
            <p style={{ color: '#57534e', lineHeight: 1.9 }}>
              En 37 ans, nous avons accompagné des centaines d'artisans à faire vivre leur passion, en leur garantissant des commandes régulières, des prix justes et une reconnaissance internationale méritée.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { label: 'Artisans actifs', value: '180+', icon: '👐' },
              { label: 'Commandes/mois', value: '420+', icon: '📦' },
              { label: 'Pays desservis', value: '32', icon: '🌍' },
              { label: 'Satisfaction client', value: '99%', icon: '⭐' },
            ].map(item => (
              <div key={item.label} style={{ background: '#fdfbf7', border: '1px solid #e7e5e4', borderRadius: 16, padding: '20px', textAlign: 'center', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#f87122'; e.currentTarget.style.transform = 'scale(1.03)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#e7e5e4'; e.currentTarget.style.transform = 'scale(1)'; }}
              >
                <div style={{ fontSize: 28, marginBottom: 8 }}>{item.icon}</div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#f87122' }}>{item.value}</div>
                <div style={{ fontSize: 12, color: '#78716c', fontWeight: 500 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ background: '#fdfbf7', padding: '56px 40px', borderTop: '1px solid #e7e5e4' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#f87122', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>
              Notre Parcours
            </div>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: '#292524' }}>37 ans d'histoire</h2>
          </div>

          <div ref={timelineRef} style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, #f87122, #ffd4b3)' }} />
            {milestones.map((m, i) => (
              <div key={m.year} className="animate-in" style={{
                display: 'flex', alignItems: 'flex-start', gap: 24, marginBottom: 40,
                flexDirection: i % 2 === 0 ? 'row' : 'row-reverse',
              }}>
                <div style={{ flex: 1, textAlign: i % 2 === 0 ? 'right' : 'left' }}>
                  <div style={{ display: 'inline-block', background: '#fff', border: '1px solid #e7e5e4', borderRadius: 16, padding: '18px 22px', boxShadow: '0 2px 12px rgba(41,37,36,0.06)', transition: 'all 0.2s', maxWidth: 300 }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#f87122'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(248,113,34,0.12)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#e7e5e4'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(41,37,36,0.06)'; }}
                  >
                    <div style={{ fontWeight: 800, color: '#f87122', fontSize: 16, marginBottom: 4 }}>{m.title}</div>
                    <div style={{ fontSize: 12, color: '#78716c', lineHeight: 1.7 }}>{m.desc}</div>
                  </div>
                </div>
                <div style={{ flexShrink: 0, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'white', border: '3px solid #f87122', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, zIndex: 1, boxShadow: '0 0 0 4px rgba(248,113,34,0.1)' }}>
                    {m.icon}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#c24108', marginTop: 6 }}>{m.year}</div>
                </div>
                <div style={{ flex: 1 }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Values */}
      <div style={{ padding: '56px 40px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#f87122', letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>Nos Engagements</div>
          <h2 style={{ fontSize: 32, fontWeight: 800, color: '#292524' }}>Nos Valeurs</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
          {values.map(v => (
            <div key={v.title} className="animate-in" style={{
              background: '#fff', border: '1px solid #e7e5e4', borderRadius: 20, padding: 28,
              textAlign: 'center', transition: 'all 0.3s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = v.color; e.currentTarget.style.boxShadow = `0 12px 32px ${v.color}22`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = '#e7e5e4'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ fontSize: 40, marginBottom: 14 }}>{v.icon}</div>
              <h3 style={{ fontWeight: 700, color: '#292524', marginBottom: 10 }}>{v.title}</h3>
              <p style={{ fontSize: 13, color: '#78716c', lineHeight: 1.7 }}>{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ background: 'linear-gradient(135deg, #f87122, #c24108)', padding: '48px 40px', textAlign: 'center' }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: 'white', marginBottom: 12 }}>
          Prêt à découvrir notre catalogue ?
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.85)', marginBottom: 28, fontSize: 16 }}>
          Parcourez nos 15 catégories d'articles artisanaux disponibles à l'export.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14 }}>
          <a href="/client-dashboard" style={{
            padding: '13px 32px', background: 'white', borderRadius: 12, color: '#c24108',
            fontWeight: 700, fontSize: 15, textDecoration: 'none', transition: 'all 0.2s',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            🛍️ Voir le Catalogue
          </a>
        </div>
      </div>
    </div>
  );
};

export default APropos;
