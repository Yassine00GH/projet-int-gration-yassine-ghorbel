import { useState, useEffect, useCallback } from 'react';
import { commandesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FiEye, FiShoppingBag, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ClientOrders = () => {
    const [commandes, setCommandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showDetail, setShowDetail] = useState(null);
    const { user } = useAuth();

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            const res = await commandesAPI.getAll({ limit: 100 });
            setCommandes(res.data.data);
        } catch {
            toast.error('Erreur chargement de vos commandes');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const formatCurrency = (v) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(v || 0);
    const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '-';

    const getStatusBadge = (statut) => {
        const map = {
            'En attente': 'badge-pending',
            'Validée': 'badge-validated',
            'Expédiée': 'badge-shipped',
            'Annulée': 'badge-cancelled'
        };
        return <span className={`badge ${map[statut] || ''}`}>{statut}</span>;
    };

    const viewDetail = async (id) => {
        try {
            const res = await commandesAPI.getById(id);
            setShowDetail(res.data.data);
        } catch {
            toast.error('Erreur chargement du détail');
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', padding: '40px 20px' }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                    <a href="/client-dashboard" style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        width: '40px', height: '40px', borderRadius: '50%', background: 'white',
                        color: 'var(--text-primary)', border: '1px solid var(--border-color)',
                        textDecoration: 'none', transition: 'all 0.2s'
                    }}>
                        <FiArrowLeft />
                    </a>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#292524' }}>🛍️ Mes Commandes</h1>
                        <p style={{ color: '#78716c', fontSize: '14px' }}>Historique de vos achats artisanaux</p>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-container" style={{ padding: '60px' }}><div className="spinner"></div></div>
                ) : commandes.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '60px', borderRadius: '20px' }}>
                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>📦</div>
                        <h3>Vous n'avez pas encore passé de commande</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Découvrez notre catalogue pour trouver des pièces uniques.</p>
                        <a href="/client-dashboard" className="btn btn-primary">Voir le catalogue</a>
                    </div>
                ) : (
                    <div className="card" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Commande</th>
                                        <th>Date</th>
                                        <th>Pays</th>
                                        <th>Total HT</th>
                                        <th>Statut</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {commandes.map(com => (
                                        <tr key={com.NUM_COM}>
                                            <td style={{ fontWeight: 700, color: 'var(--primary-600)' }}>#{com.NUM_COM}</td>
                                            <td>{formatDate(com.DAT_COM)}</td>
                                            <td>{com.COD_PAYS_LIV}</td>
                                            <td style={{ fontWeight: 600 }}>{formatCurrency(com.TOTAL_HT)}</td>
                                            <td>{getStatusBadge(com.STATUT)}</td>
                                            <td>
                                                <button 
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => viewDetail(com.NUM_COM)}
                                                >
                                                    <FiEye /> Détails
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Détail */}
            {showDetail && (
                <div className="modal-overlay" onClick={() => setShowDetail(null)} style={{ zIndex: 1000 }}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '650px' }}>
                        <div className="modal-header">
                            <h3>Commande #{showDetail.NUM_COM}</h3>
                            <button className="modal-close" onClick={() => setShowDetail(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Date</div>
                                    <div style={{ fontWeight: 600 }}>{formatDate(showDetail.DAT_COM)}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Statut</div>
                                    {getStatusBadge(showDetail.STATUT)}
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total</div>
                                    <div style={{ fontWeight: 800, color: '#f87122', fontSize: '20px' }}>{formatCurrency(showDetail.TOTAL_HT)}</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Livraison</div>
                                    <div>{showDetail.COD_PAYS_LIV}</div>
                                </div>
                            </div>

                            <div style={{ fontWeight: 700, marginBottom: '12px' }}>Articles commandés</div>
                            <div style={{ background: 'var(--bg-secondary)', borderRadius: '12px', overflow: 'hidden' }}>
                                {showDetail.lignes?.map(l => (
                                    <div key={l.ID_LIGNE} style={{ 
                                        display: 'flex', justifyContent: 'space-between', padding: '12px',
                                        borderBottom: '1px solid var(--border-color)'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: 600 }}>{l.DES_ART}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{l.QTE_COM} x {formatCurrency(l.PU_COM)}</div>
                                        </div>
                                        <div style={{ fontWeight: 700 }}>{formatCurrency(l.montant_ligne)}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowDetail(null)}>Fermer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientOrders;
