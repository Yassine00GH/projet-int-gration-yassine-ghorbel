import { useState, useEffect } from 'react';
import { uploadAPI } from '../services/api';
import { FiUpload, FiCopy, FiImage, FiHardDrive } from 'react-icons/fi';
import toast from 'react-hot-toast';

const MediaGallery = () => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const loadImages = async () => {
        try {
            setLoading(true);
            const res = await uploadAPI.listImages();
            setImages(res.data.data);
        } catch (err) {
            toast.error('Erreur lors du chargement de la galerie');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadImages();
    }, []);

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        setUploading(true);
        try {
            await uploadAPI.uploadArticleImage(formData);
            toast.success('Image ajoutée avec succès !');
            loadImages();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors du téléchargement');
        } finally {
            setUploading(false);
            e.target.value = null; // Reset input
        }
    };

    const copyToClipboard = (url) => {
        // Obtenir l'URL complète
        const fullUrl = window.location.origin + url;
        navigator.clipboard.writeText(fullUrl);
        toast.success('URL copiée dans le presse-papier !');
    };

    const formatSize = (bytes) => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1>🖼️ Espace de Stockage Photos</h1>
                <p>Gérez et organisez vos photos d'articles de manière structurée.</p>
            </div>

            <div className="toolbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ padding: '8px 16px', background: 'var(--bg-secondary)', borderRadius: '12px', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        <FiHardDrive style={{ marginRight: '6px' }} /> {images.length} Fichiers stockés
                    </div>
                </div>
                <div>
                    <label className="btn btn-primary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FiUpload /> {uploading ? 'Téléchargement...' : 'Ajouter une Photo'}
                        <input type="file" hidden onChange={handleUpload} disabled={uploading} accept="image/*" />
                    </label>
                </div>
            </div>

            {loading ? (
                <div className="loading-container"><div className="spinner"></div></div>
            ) : images.length === 0 ? (
                <div className="empty-state card">
                    <FiImage size={48} style={{ opacity: 0.3, marginBottom: '16px' }} />
                    <h3>Espace de stockage vide</h3>
                    <p>Commencez à structurer votre bibliothèque en ajoutant vos premières photos.</p>
                </div>
            ) : (
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
                    gap: '24px' 
                }}>
                    {images.map((img, i) => (
                        <div key={i} className="card" style={{ 
                            padding: '0', 
                            overflow: 'hidden', 
                            transition: 'all 0.3s ease',
                            border: '1px solid var(--border-color)'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.transform = 'translateY(-4px)';
                            e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.1)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.transform = 'none';
                            e.currentTarget.style.boxShadow = 'none';
                        }}
                        >
                            <div style={{ position: 'relative', paddingTop: '65%', overflow: 'hidden', background: '#f8fafc' }}>
                                <img 
                                    src={img.url} 
                                    alt={img.name} 
                                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                                <div style={{ 
                                    position: 'absolute', bottom: '8px', right: '8px', 
                                    padding: '4px 8px', background: 'rgba(0,0,0,0.6)', 
                                    borderRadius: '6px', color: 'white', fontSize: '10px' 
                                }}>
                                    {formatSize(img.size)}
                                </div>
                            </div>
                            <div style={{ padding: '16px' }}>
                                <div style={{ 
                                    fontSize: '14px', 
                                    fontWeight: 700, 
                                    color: 'var(--text-primary)', 
                                    marginBottom: '4px', 
                                    overflow: 'hidden', 
                                    textOverflow: 'ellipsis', 
                                    whiteSpace: 'nowrap' 
                                }} title={img.name}>
                                    {img.name}
                                </div>
                                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '16px' }}>
                                    📅 Ajouté le {new Date(img.date).toLocaleDateString()}
                                </div>
                                <button 
                                    onClick={() => copyToClipboard(img.url)}
                                    className="btn btn-secondary btn-sm"
                                    style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '12px', padding: '10px' }}
                                >
                                    <FiCopy size={14} /> Copier l'URL pour un article
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div style={{ marginTop: '40px', padding: '24px', background: 'var(--bg-glass)', borderRadius: '16px', border: '1px dashed var(--border-color)' }}>
                <h3 style={{ fontSize: '16px', marginBottom: '12px' }}>💡 Comment utiliser les photos ?</h3>
                <ul style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    <li>1. Ajoutez vos photos d'articles dans cet espace.</li>
                    <li>2. Cliquez sur <strong>"Copier l'URL"</strong> pour l'image souhaitée.</li>
                    <li>3. Allez dans la gestion des <strong>Articles</strong>.</li>
                    <li>4. Collez l'URL dans le champ <strong>"URL de l'Image"</strong> lors de la création ou modification.</li>
                </ul>
            </div>
        </div>
    );
};

export default MediaGallery;
