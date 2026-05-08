/**
 * CartContext - Gestion globale du panier persistant en BDD
 * Synchronisation cross-device via l'API backend
 */
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { cartAPI } from '../services/api';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within CartProvider');
    return context;
};

export const CartProvider = ({ children }) => {
    const { isAuthenticated, user } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [coupon, setCoupon] = useState(null); // { code, reduction, description, ... }
    const debounceTimers = useRef({});

    // ─── Calculs ───
    const sousTotal = items.reduce((acc, item) => acc + (item.PU_ART * item.quantite), 0);
    const totalArticles = items.reduce((acc, item) => acc + item.quantite, 0);
    const totalPoids = items.reduce((acc, item) => acc + (item.POID_ART * item.quantite), 0);
    const reduction = coupon ? coupon.reduction : 0;
    const total = Math.max(0, sousTotal - reduction);

    // ─── Charger le panier depuis la BDD ───
    const loadCart = useCallback(async () => {
        if (!isAuthenticated) { setItems([]); return; }
        try {
            setLoading(true);
            const res = await cartAPI.getCart();
            setItems(res.data.data.items);
        } catch {
            // silencieux au chargement
        } finally {
            setLoading(false);
        }
    }, [isAuthenticated]);

    useEffect(() => {
        loadCart();
        setCoupon(null);
    }, [loadCart]);

    // ─── Ajouter au panier ───
    const addToCart = useCallback(async (refArt, qty = 1, articleName = '') => {
        try {
            // Optimistic UI: update locale
            setItems(prev => {
                const exist = prev.find(i => i.REF_ART === refArt);
                if (exist) {
                    return prev.map(i => i.REF_ART === refArt
                        ? { ...i, quantite: Math.min(i.quantite + qty, i.stock_qty) }
                        : i
                    );
                }
                return prev; // sera mis à jour par loadCart
            });

            await cartAPI.addItem(refArt, qty);
            toast.success(articleName ? `"${articleName}" ajouté au panier` : 'Ajouté au panier !');
            await loadCart(); // Recharger pour synchroniser
            setCoupon(null); // Invalider le coupon après modification
        } catch (err) {
            toast.error(err.response?.data?.message || 'Erreur lors de l\'ajout');
            await loadCart(); // Rollback
        }
    }, [loadCart]);

    // ─── Modifier la quantité (avec debounce) ───
    const updateQuantity = useCallback(async (refArt, newQty) => {
        if (newQty < 1) return;

        // Optimistic UI immédiate
        setItems(prev => prev.map(i =>
            i.REF_ART === refArt ? { ...i, quantite: Math.min(newQty, i.stock_qty) } : i
        ));
        setCoupon(null);

        // Debounce l'appel API (300ms)
        clearTimeout(debounceTimers.current[refArt]);
        debounceTimers.current[refArt] = setTimeout(async () => {
            try {
                await cartAPI.updateItem(refArt, newQty);
            } catch (err) {
                toast.error(err.response?.data?.message || 'Erreur mise à jour');
                await loadCart();
            }
        }, 300);
    }, [loadCart]);

    // ─── Supprimer un article ───
    const removeItem = useCallback(async (refArt) => {
        // Optimistic UI
        const previousItems = [...items];
        setItems(prev => prev.filter(i => i.REF_ART !== refArt));
        setCoupon(null);

        try {
            await cartAPI.removeItem(refArt);
            toast.success('Article retiré du panier');
        } catch {
            setItems(previousItems); // Rollback
            toast.error('Erreur lors de la suppression');
        }
    }, [items]);

    // ─── Vider le panier ───
    const clearCart = useCallback(async () => {
        const previousItems = [...items];
        setItems([]);
        setCoupon(null);

        try {
            await cartAPI.clearCart();
        } catch {
            setItems(previousItems);
            toast.error('Erreur lors du vidage');
        }
    }, [items]);

    // ─── Appliquer un code promo ───
    const applyCoupon = useCallback(async (code) => {
        if (!code.trim()) { toast.error('Veuillez saisir un code promo'); return false; }

        try {
            const res = await cartAPI.applyCoupon(code, sousTotal);
            setCoupon(res.data.data);
            toast.success(`Code "${res.data.data.code}" appliqué : ${res.data.data.description}`);
            return true;
        } catch (err) {
            toast.error(err.response?.data?.message || 'Code promo invalide');
            setCoupon(null);
            return false;
        }
    }, [sousTotal]);

    // ─── Retirer le coupon ───
    const removeCoupon = useCallback(() => {
        setCoupon(null);
        toast.success('Code promo retiré');
    }, []);

    return (
        <CartContext.Provider value={{
            items,
            loading,
            isCartOpen,
            setIsCartOpen,
            sousTotal,
            totalArticles,
            totalPoids,
            reduction,
            total,
            coupon,
            addToCart,
            updateQuantity,
            removeItem,
            clearCart,
            applyCoupon,
            removeCoupon,
            loadCart,
        }}>
            {children}
        </CartContext.Provider>
    );
};
