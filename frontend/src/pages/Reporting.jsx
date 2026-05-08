import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#6d28d9', '#4f46e5', '#7c3aed', '#4338ca', '#312e81'];

const Reporting = () => {
  const [ventesParPays, setVentesParPays] = useState([]);
  const [ventesParMois, setVentesParMois] = useState([]);
  const [topArticles, setTopArticles] = useState([]);
  const [topClients, setTopClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [payRes, moisRes, artRes, cliRes] = await Promise.all([
        dashboardAPI.getVentesParPays(),
        dashboardAPI.getVentesParMois(),
        dashboardAPI.getTopArticles(10),
        dashboardAPI.getTopClients(10),
      ]);
      setVentesParPays(payRes.data.data);
      setVentesParMois(moisRes.data.data);
      setTopArticles(artRes.data.data);
      setTopClients(cliRes.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (v) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v || 0);

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📊 Reporting & Analyses</h1>
        <p>Analyses détaillées des ventes et performances</p>
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><h3 className="card-title">📈 Tendance des Ventes Mensuelles</h3></div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={ventesParMois}>
              <defs>
                <linearGradient id="colorV" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="mois" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }} formatter={v => [formatCurrency(v), 'Ventes']} />
              <Area type="monotone" dataKey="total_ventes" stroke="#8b5cf6" strokeWidth={2} fill="url(#colorV)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">🌍 Répartition Export par Pays</h3></div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={ventesParPays} dataKey="total_ventes" nameKey="pays" cx="50%" cy="50%" outerRadius={110} innerRadius={50} paddingAngle={2}
                label={({ pays, percent }) => `${pays} ${(percent * 100).toFixed(0)}%`}>
                {ventesParPays.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }} formatter={v => formatCurrency(v)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-header"><h3 className="card-title">🏆 Top 10 Articles</h3></div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topArticles}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="REF_ART" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }} />
              <Bar dataKey="total_vendu" name="Quantité vendue" radius={[4, 4, 0, 0]}>
                {topArticles.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">👑 Top 10 Clients</h3></div>
          <div className="table-container">
            <table>
              <thead>
                <tr><th>#</th><th>Client</th><th>Pays</th><th>Commandes</th><th>Total</th></tr>
              </thead>
              <tbody>
                {topClients.map((cli, i) => (
                  <tr key={cli.ID_CLIENT}>
                    <td style={{ fontWeight: 700, color: i < 3 ? 'var(--warning-400)' : 'var(--text-muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{cli.NOM_CLIENT}</td>
                    <td><span className="badge badge-validated">{cli.PAYS_CLIENT}</span></td>
                    <td>{cli.nb_commandes}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success-400)' }}>{formatCurrency(cli.total_achats)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detailed country table */}
      <div className="card">
        <div className="card-header"><h3 className="card-title">🌐 Analyse Export par Destination</h3></div>
        <div className="table-container">
          <table>
            <thead>
              <tr><th>Pays</th><th>Commandes</th><th>Volume Export</th><th>Poids Total</th><th>% du CA</th></tr>
            </thead>
            <tbody>
              {ventesParPays.map(p => {
                const totalCA = ventesParPays.reduce((s, x) => s + parseFloat(x.total_ventes), 0);
                return (
                  <tr key={p.pays}>
                    <td style={{ fontWeight: 600 }}>{p.pays}</td>
                    <td><span className="badge badge-validated">{p.nb_commandes}</span></td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-300)' }}>{formatCurrency(p.total_ventes)}</td>
                    <td>{parseFloat(p.total_poids).toFixed(1)} kg</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ flex: 1, height: '6px', background: 'var(--bg-glass)', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${(p.total_ventes / totalCA * 100).toFixed(0)}%`, background: 'linear-gradient(90deg, var(--primary-500), var(--accent-500))', borderRadius: '3px' }} />
                        </div>
                        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>{(p.total_ventes / totalCA * 100).toFixed(1)}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reporting;
