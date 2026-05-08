/**
 * Contrôleur Panier - CRUD + Code Promo
 * Panier persistant en BDD pour utilisateurs authentifiés
 */
const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');

/**
 * GET /api/cart
 * Récupérer le panier de l'utilisateur connecté avec détails articles
 */
exports.getCart = async (req, res, next) => {
    try {
        const [items] = await pool.query(
            `SELECT p.id_panier, p.REF_ART, p.quantite, p.date_ajout,
                    a.DES_ART, a.PU_ART, a.POID_ART, a.IMAGE_URL, a.stock_qty, a.COD_EMB,
                    e.DES_EMB
             FROM panier p
             INNER JOIN article a ON p.REF_ART = a.REF_ART
             LEFT JOIN emballage e ON a.COD_EMB = e.COD_EMB
             WHERE p.id_user = ?
             ORDER BY p.date_ajout DESC`,
            [req.user.id]
        );

        const sousTotal = items.reduce((acc, item) => acc + (item.PU_ART * item.quantite), 0);
        const totalArticles = items.reduce((acc, item) => acc + item.quantite, 0);
        const totalPoids = items.reduce((acc, item) => acc + (item.POID_ART * item.quantite), 0);

        res.json({
            success: true,
            data: {
                items,
                sousTotal: parseFloat(sousTotal.toFixed(2)),
                totalArticles,
                totalPoids: parseFloat(totalPoids.toFixed(2)),
                nbLignes: items.length
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/cart/items
 * Ajouter un article au panier (upsert : si existe, incrémenter la quantité)
 */
exports.addItem = async (req, res, next) => {
    try {
        const { REF_ART, quantite = 1 } = req.body;

        if (!REF_ART) throw new AppError('Référence article requise', 400);
        if (quantite < 1) throw new AppError('La quantité doit être >= 1', 400);

        // Vérifier que l'article existe et est actif
        const [articles] = await pool.query(
            'SELECT REF_ART, DES_ART, PU_ART, stock_qty FROM article WHERE REF_ART = ? AND actif = TRUE',
            [REF_ART]
        );
        if (articles.length === 0) throw new AppError('Article non trouvé ou inactif', 404);

        const article = articles[0];

        // Vérifier le stock existant dans le panier
        const [existing] = await pool.query(
            'SELECT id_panier, quantite FROM panier WHERE id_user = ? AND REF_ART = ?',
            [req.user.id, REF_ART]
        );

        let newQty = quantite;
        if (existing.length > 0) {
            newQty = existing[0].quantite + quantite;
        }

        // Validation stock
        if (newQty > article.stock_qty) {
            throw new AppError(
                `Stock insuffisant pour "${article.DES_ART}". Disponible: ${article.stock_qty}, demandé: ${newQty}`,
                400
            );
        }

        // Upsert: INSERT ... ON CONFLICT DO UPDATE
        await pool.query(
            `INSERT INTO panier (id_user, REF_ART, quantite)
             VALUES (?, ?, ?)
             ON CONFLICT (id_user, ref_art) 
             DO UPDATE SET quantite = ?, date_modification = NOW()`,
            [req.user.id, REF_ART, newQty, newQty]
        );

        res.status(existing.length > 0 ? 200 : 201).json({
            success: true,
            message: existing.length > 0 ? 'Quantité mise à jour' : 'Article ajouté au panier',
        });
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /api/cart/items/:ref
 * Modifier la quantité d'un article dans le panier
 */
exports.updateItem = async (req, res, next) => {
    try {
        const { ref } = req.params;
        const { quantite } = req.body;

        if (!quantite || quantite < 1) throw new AppError('La quantité doit être >= 1', 400);

        // Vérifier que l'article est dans le panier
        const [existing] = await pool.query(
            'SELECT id_panier FROM panier WHERE id_user = ? AND REF_ART = ?',
            [req.user.id, ref]
        );
        if (existing.length === 0) throw new AppError('Article non trouvé dans le panier', 404);

        // Validation stock
        const [articles] = await pool.query('SELECT stock_qty, DES_ART FROM article WHERE REF_ART = ?', [ref]);
        if (articles.length === 0) throw new AppError('Article introuvable', 404);
        if (quantite > articles[0].stock_qty) {
            throw new AppError(
                `Stock insuffisant pour "${articles[0].DES_ART}". Max disponible: ${articles[0].stock_qty}`,
                400
            );
        }

        await pool.query(
            'UPDATE panier SET quantite = ?, date_modification = NOW() WHERE id_user = ? AND REF_ART = ?',
            [quantite, req.user.id, ref]
        );

        res.json({ success: true, message: 'Quantité mise à jour' });
    } catch (error) {
        next(error);
    }
};

/**
 * DELETE /api/cart/items/:ref
 * Supprimer un article du panier
 */
exports.removeItem = async (req, res, next) => {
    try {
        const { ref } = req.params;
        const [result] = await pool.query(
            'DELETE FROM panier WHERE id_user = ? AND REF_ART = ?',
            [req.user.id, ref]
        );

        if (result.affectedRows === 0) throw new AppError('Article non trouvé dans le panier', 404);

        res.json({ success: true, message: 'Article retiré du panier' });
    } catch (error) {
        next(error);
    }
};

/**
 * DELETE /api/cart
 * Vider tout le panier
 */
exports.clearCart = async (req, res, next) => {
    try {
        await pool.query('DELETE FROM panier WHERE id_user = ?', [req.user.id]);
        res.json({ success: true, message: 'Panier vidé' });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/cart/apply-coupon
 * Valider et calculer la réduction d'un code promo
 */
exports.applyCoupon = async (req, res, next) => {
    try {
        const { code, sousTotal } = req.body;
        if (!code) throw new AppError('Code promo requis', 400);
        if (!sousTotal || sousTotal <= 0) throw new AppError('Le sous-total doit être > 0', 400);

        const [promos] = await pool.query(
            `SELECT * FROM code_promo
             WHERE code = ? AND actif = TRUE
               AND CURRENT_DATE BETWEEN date_debut AND date_fin`,
            [code.toUpperCase().trim()]
        );

        if (promos.length === 0) {
            throw new AppError('Code promo invalide ou expiré', 404);
        }

        const promo = promos[0];

        // Vérifier le nombre d'utilisations
        if (promo.nb_utilisations_max !== null && promo.nb_utilisations >= promo.nb_utilisations_max) {
            throw new AppError('Ce code promo a atteint sa limite d\'utilisation', 400);
        }

        // Vérifier le montant minimum
        if (sousTotal < promo.montant_min) {
            throw new AppError(
                `Montant minimum de ${promo.montant_min}€ requis pour ce code (votre total: ${sousTotal}€)`,
                400
            );
        }

        // Calculer la réduction
        let reduction = 0;
        if (promo.type_reduction === 'pourcentage') {
            reduction = parseFloat((sousTotal * promo.valeur / 100).toFixed(2));
        } else {
            reduction = parseFloat(promo.valeur);
        }

        // La réduction ne peut pas dépasser le sous-total
        reduction = Math.min(reduction, sousTotal);

        res.json({
            success: true,
            data: {
                code: promo.code,
                type: promo.type_reduction,
                valeur: parseFloat(promo.valeur),
                reduction,
                totalApresReduction: parseFloat((sousTotal - reduction).toFixed(2)),
                description: promo.type_reduction === 'pourcentage'
                    ? `-${promo.valeur}% de réduction`
                    : `-${promo.valeur}€ de réduction`
            }
        });
    } catch (error) {
        next(error);
    }
};
