import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';

const Stocks = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await dashboardAPI.getStocks();
      setStocks(res.data.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStocks = filter === 'all' ? stocks : stocks.filter(s => s.statut_stock === filter.toUpperCase());
  const formatCurrency = (v) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v || 0);

  const totalValeur = stocks.reduce((s, item) => s + parseFloat(item.valeur_stock || 0), 0);
  const ruptures = stocks.filter(s => s.statut_stock === 'RUPTURE').length;
  const alertes = stocks.filter(s => s.statut_stock === 'ALERTE').length;

  if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>📦 État des Stocks</h1>
        <p>Suivi en temps réel des stocks articles et emballages</p>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-icon purple">📊</div>
          <div className="kpi-value">{formatCurrency(totalValeur)}</div>
          <div className="kpi-label">Valeur Totale Stock</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon green">✅</div>
          <div className="kpi-value">{stocks.filter(s => s.statut_stock === 'OK').length}</div>
          <div className="kpi-label">Articles OK</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon orange">⚠️</div>
          <div className="kpi-value">{alertes}</div>
          <div className="kpi-label">Alertes Stock</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon red">🚫</div>
          <div className="kpi-value">{ruptures}</div>
          <div className="kpi-label">Ruptures</div>
        </div>
      </div>

      <div className="toolbar">
        <div style={{ display: 'flex', gap: '8px' }}>
          {['all', 'ok', 'alerte', 'rupture'].map(f => (
            <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter(f)}>
              {f === 'all' ? 'Tous' : f.charAt(0).toUpperCase() + f.slice(1)} ({f === 'all' ? stocks.length : stocks.filter(s => s.statut_stock === f.toUpperCase()).length})
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Réf</th>
                <th>Article</th>
                <th>Stock</th>
                <th>Seuil</th>
                <th>Prix Unit.</th>
                <th>Valeur Stock</th>
                <th>Emballage</th>
                <th>Stk Emb.</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filteredStocks.map(item => (
                <tr key={item.REF_ART}>
                  <td style={{ fontWeight: 600, color: 'var(--primary-300)' }}>{item.REF_ART}</td>
                  <td>{item.DES_ART}</td>
                  <td style={{ fontWeight: 700 }}>{item.stock_qty}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{item.seuil_alerte}</td>
                  <td>{formatCurrency(item.PU_ART)}</td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(item.valeur_stock)}</td>
                  <td><span className="badge badge-validated">{item.DES_EMB}</span></td>
                  <td>{item.QS_EMB}</td>
                  <td>
                    <span className={`badge badge-${item.statut_stock === 'OK' ? 'ok' : item.statut_stock === 'ALERTE' ? 'alert' : 'rupture'}`}>
                      {item.statut_stock}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Stocks;
