import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';
import { FiShoppingCart, FiUsers, FiBox, FiTrendingUp, FiGlobe, FiAlertTriangle, FiDollarSign, FiPackage } from 'react-icons/fi';

const CHART_COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#6d28d9', '#4f46e5', '#7c3aed'];
const PIE_COLORS = ['#fbbf24', '#38bdf8', '#4ade80', '#f87171'];

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [ventesParPays, setVentesParPays] = useState([]);
  const [ventesParMois, setVentesParMois] = useState([]);
  const [topArticles, setTopArticles] = useState([]);
  const [topClients, setTopClients] = useState([]);
  const [statutDist, setStatutDist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [kRes, payRes, moisRes, artRes, cliRes, statRes] = await Promise.all([
        dashboardAPI.getKPIs(),
        dashboardAPI.getVentesParPays(),
        dashboardAPI.getVentesParMois(),
        dashboardAPI.getTopArticles(8),
        dashboardAPI.getTopClients(5),
        dashboardAPI.getStatutDistribution(),
      ]);
      setKpis(kRes.data.data);
      setVentesParPays(payRes.data.data);
      setVentesParMois(moisRes.data.data);
      setTopArticles(artRes.data.data);
      setTopClients(cliRes.data.data);
      setStatutDist(statRes.data.data);
    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val || 0);
  };

  const formatNumber = (val) => {
    return new Intl.NumberFormat('fr-FR').format(val || 0);
  };

  if (loading) {
    return <div className="loading-container"><div className="spinner"></div></div>;
  }

  const statutLabels = { 'En attente': 'En attente', 'Validée': 'Validée', 'Expédiée': 'Expédiée', 'Annulée': 'Annulée' };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📊 Dashboard</h1>
        <p>Vue d'ensemble de votre activité artisanale</p>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon purple"><FiDollarSign /></div>
          <div className="kpi-value">{formatCurrency(kpis?.chiffre_affaires)}</div>
          <div className="kpi-label">Chiffre d'Affaires</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon blue"><FiShoppingCart /></div>
          <div className="kpi-value">{formatNumber(kpis?.total_commandes)}</div>
          <div className="kpi-label">Total Commandes</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon green"><FiUsers /></div>
          <div className="kpi-value">{formatNumber(kpis?.total_clients)}</div>
          <div className="kpi-label">Clients Actifs</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon orange"><FiBox /></div>
          <div className="kpi-value">{formatNumber(kpis?.total_articles)}</div>
          <div className="kpi-label">Articles en Catalogue</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon purple"><FiTrendingUp /></div>
          <div className="kpi-value">{formatCurrency(kpis?.panier_moyen)}</div>
          <div className="kpi-label">Panier Moyen</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon blue"><FiGlobe /></div>
          <div className="kpi-value">{formatNumber(kpis?.nb_pays)}</div>
          <div className="kpi-label">Pays Desservis</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon orange"><FiPackage /></div>
          <div className="kpi-value">{formatNumber(kpis?.poids_total_exporte)} kg</div>
          <div className="kpi-label">Poids Total Exporté</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon red"><FiAlertTriangle /></div>
          <div className="kpi-value">{formatNumber(kpis?.articles_stock_bas)}</div>
          <div className="kpi-label">Alertes Stock</div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-grid">
        {/* Ventes par mois */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📈 Évolution des Ventes</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={ventesParMois}>
              <defs>
                <linearGradient id="colorVentes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="mois" stroke="#64748b" fontSize={12} />
              <YAxis stroke="#64748b" fontSize={12} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }}
                formatter={(v) => [formatCurrency(v), 'Ventes']}
              />
              <Area type="monotone" dataKey="total_ventes" stroke="#6366f1" strokeWidth={2} fill="url(#colorVentes)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Distribution des statuts */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🎯 Distribution des Commandes</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={statutDist}
                dataKey="count"
                nameKey="STATUT"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={55}
                paddingAngle={3}
                label={({ STATUT, count }) => `${STATUT} (${count})`}
              >
                {statutDist.map((entry, index) => (
                  <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-grid">
        {/* Ventes par pays */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🌍 Ventes par Pays</h3>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={ventesParPays} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis type="number" stroke="#64748b" fontSize={12} tickFormatter={(v) => `${(v/1000).toFixed(0)}k€`} />
              <YAxis type="category" dataKey="pays" stroke="#64748b" fontSize={11} width={120} />
              <Tooltip 
                contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }}
                formatter={(v) => [formatCurrency(v), 'Ventes']}
              />
              <Bar dataKey="total_ventes" radius={[0, 4, 4, 0]}>
                {ventesParPays.map((entry, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Articles */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">⭐ Top Articles</h3>
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Vendus</th>
                  <th>CA</th>
                </tr>
              </thead>
              <tbody>
                {topArticles.map((art, i) => (
                  <tr key={art.REF_ART}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '13px' }}>{art.DES_ART}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{art.REF_ART}</div>
                    </td>
                    <td><span className="badge badge-validated">{art.total_vendu}</span></td>
                    <td style={{ fontWeight: 600, color: 'var(--success-400)' }}>{formatCurrency(art.chiffre_affaires)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Top Clients */}
      <div className="card" style={{ marginBottom: '28px' }}>
        <div className="card-header">
          <h3 className="card-title">👑 Top Clients</h3>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Client</th>
                <th>Pays</th>
                <th>Commandes</th>
                <th>Total Achats</th>
              </tr>
            </thead>
            <tbody>
              {topClients.map((cli) => (
                <tr key={cli.ID_CLIENT}>
                  <td style={{ fontWeight: 600 }}>{cli.NOM_CLIENT}</td>
                  <td>{cli.PAYS_CLIENT}</td>
                  <td><span className="badge badge-validated">{cli.nb_commandes}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--primary-300)' }}>{formatCurrency(cli.total_achats)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
