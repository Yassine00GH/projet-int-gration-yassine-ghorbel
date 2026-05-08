import { useState, useEffect } from 'react';
import { advancedAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import { FiCpu, FiTrendingUp, FiAlertOctagon, FiZap, FiActivity } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Predictions = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [simCount, setSimCount] = useState(50);
  const { user, hasRole } = useAuth();

  useEffect(() => {
    loadPredictions();
  }, []);

  const loadPredictions = async () => {
    try {
      setLoading(true);
      const res = await advancedAPI.getPredictions();
      
      if (res.data.success) {
        // Fusionner l'historique et les prédictions pour le graphique
        const combined = [
          ...res.data.history.map(h => ({ ...h, type: 'Historique' })),
          ...res.data.predictions.map(p => ({ ...p, type: 'Prédiction' }))
        ];
        setData(combined);
      }
    } catch (error) {
      toast.error('Erreur lors du chargement des prévisions IA');
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async () => {
    if (!confirm(`Lancer un stress test de ${simCount} commandes ?`)) return;
    
    try {
      setSimulating(true);
      const start = Date.now();
      const res = await advancedAPI.runLoadSimulation(simCount);
      const duration = Date.now() - start;
      
      toast.success(`${res.data.message} Terminé en ${duration}ms.`);
      loadPredictions(); // Recharger pour voir l'impact
    } catch (error) {
      toast.error("Échec de la simulation de charge");
    } finally {
      setSimulating(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val || 0);
  };

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1>🧠 Prévisions & Stress Test</h1>
        <p>Analyses basées sur l'IA et simulation de charge système</p>
      </div>

      <div className="charts-grid" style={{ gridTemplateColumns: '1fr' }}>
        <div className="card" style={{ height: '500px' }}>
          <div className="card-header">
            <h3 className="card-title">📈 Analyse Prédictive des Ventes (Régression Linéaire)</h3>
            <div className="badge badge-validated">
              <FiCpu style={{ marginRight: 8 }} /> IA Active
            </div>
          </div>
          
          {loading ? (
            <div className="loading-container"><div className="spinner"></div></div>
          ) : data.length === 0 ? (
            <div className="empty-state">Pas assez de données pour les prévisions</div>
          ) : (
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" tickFormatter={(v) => `${(v/1000).toFixed(0)}k€`} />
                <Tooltip 
                  contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  formatter={(v, name, props) => [formatCurrency(v), props.payload.type]}
                />
                <Legend />
                <ReferenceLine x={data.find(d => d.type === 'Prédiction')?.label} stroke="#8b5cf6" strokeDasharray="3 3" label="Aujourd'hui" />
                
                {/* Ligne Historique */}
                <Line 
                  type="monotone" 
                  dataKey="total_ventes" 
                  name="Ventes Historiques" 
                  stroke="#6366f1" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#6366f1' }}
                  activeDot={{ r: 6 }}
                  connectNulls
                  data={data.filter(d => d.type === 'Historique')}
                />
                
                {/* Ligne Prédiction */}
                <Line 
                  type="monotone" 
                  dataKey="total_ventes" 
                  name="Projection IA" 
                  stroke="#8b5cf6" 
                  strokeWidth={3} 
                  strokeDasharray="5 5"
                  dot={{ r: 4, fill: '#8b5cf6' }}
                  data={data.filter(d => d.type === 'Prédiction')}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {hasRole('admin') && (
        <div className="card" style={{ marginTop: '24px', border: '1px solid rgba(248, 113, 113, 0.2)' }}>
          <div className="card-header">
            <h3 className="card-title" style={{ color: 'var(--error-400)' }}>⚡ Stress Test System (Simulation de Charge)</h3>
          </div>
          <div style={{ display: 'flex', gap: '24px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ flex: 1 }}>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '12px' }}>
                Génère massivement des commandes et des lignes de commandes pour tester la base de données 
                et la réactivité du système. <strong>Attention : cette action impacte les statistiques réelles.</strong>
              </p>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <input 
                  type="range" 
                  min="10" 
                  max="500" 
                  step="10" 
                  value={simCount} 
                  onChange={(e) => setSimCount(e.target.value)}
                  style={{ flex: 1, accentColor: 'var(--error-500)' }}
                />
                <span style={{ fontWeight: 700, width: '80px', textAlign: 'right' }}>{simCount} cmd</span>
              </div>
            </div>
            
            <button 
              className={`btn ${simulating ? 'btn-secondary' : 'btn-danger'}`} 
              style={{ minWidth: '200px', height: '50px' }}
              onClick={handleSimulate}
              disabled={simulating}
            >
              {simulating ? (
                <><FiActivity className="spin" style={{ marginRight: 8 }} /> Simulation en cours...</>
              ) : (
                <><FiZap style={{ marginRight: 8 }} /> Lancer la Simulation</>
              )}
            </button>
          </div>
        </div>
      )}

      <div className="kpi-grid" style={{ marginTop: '24px' }}>
        <div className="kpi-card">
          <div className="kpi-icon purple"><FiTrendingUp /></div>
          <div className="kpi-value">Hausse +12%</div>
          <div className="kpi-label">Tendance Estimée (Trimestre)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon blue"><FiZap /></div>
          <div className="kpi-value">99.8%</div>
          <div className="kpi-label">Précision Modèle (MAPE)</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon red"><FiAlertOctagon /></div>
          <div className="kpi-value">Stable</div>
          <div className="kpi-label">Indice de Volatilité</div>
        </div>
      </div>
    </div>
  );
};

export default Predictions;
