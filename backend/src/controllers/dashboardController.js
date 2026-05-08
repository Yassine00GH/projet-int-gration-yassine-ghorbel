/**
 * Contrôleur Dashboard & Reporting
 * KPIs, statistiques, graphiques
 */
const { pool } = require('../config/database');
const logger = require('../utils/logger');

const getKPIs = async (req, res, next) => {
    try {
        // KPIs principaux
        const [stats] = await pool.query(`
            SELECT 
                (SELECT COUNT(*) FROM commande) as total_commandes,
                (SELECT COUNT(*) FROM commande WHERE STATUT = 'En attente') as commandes_en_attente,
                (SELECT COUNT(*) FROM commande WHERE STATUT = 'Validée') as commandes_validees,
                (SELECT COUNT(*) FROM commande WHERE STATUT = 'Expédiée') as commandes_expediees,
                (SELECT COUNT(*) FROM commande WHERE STATUT = 'Annulée') as commandes_annulees,
                (SELECT COALESCE(SUM(TOTAL_HT), 0) FROM commande WHERE STATUT IN ('Validée', 'Expédiée')) as chiffre_affaires,
                (SELECT COUNT(*) FROM client WHERE actif = TRUE) as total_clients,
                (SELECT COUNT(*) FROM article WHERE actif = TRUE) as total_articles,
                (SELECT COUNT(*) FROM article WHERE stock_qty <= seuil_alerte AND actif = TRUE) as articles_stock_bas,
                (SELECT COUNT(DISTINCT PAYS_CLIENT) FROM client) as nb_pays,
                (SELECT COALESCE(AVG(TOTAL_HT), 0) FROM commande WHERE STATUT IN ('Validée', 'Expédiée')) as panier_moyen,
                (SELECT COALESCE(SUM(TOTAL_POIDS), 0) FROM commande WHERE STATUT IN ('Validée', 'Expédiée')) as poids_total_exporte
        `);

        res.json({ success: true, data: stats[0] });
    } catch (error) {
        next(error);
    }
};

const getVentesParPays = async (req, res, next) => {
    try {
        const [data] = await pool.query(`
            SELECT 
                COD_PAYS_LIV as pays,
                COUNT(*) as nb_commandes,
                COALESCE(SUM(TOTAL_HT), 0) as total_ventes,
                COALESCE(SUM(TOTAL_POIDS), 0) as total_poids
            FROM commande
            WHERE STATUT IN ('Validée', 'Expédiée')
            GROUP BY COD_PAYS_LIV
            ORDER BY total_ventes DESC
        `);

        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getVentesParMois = async (req, res, next) => {
    try {
        const [data] = await pool.query(`
            SELECT 
                TO_CHAR(DAT_COM, 'YYYY-MM') as mois,
                TO_CHAR(DAT_COM, 'Mon YYYY') as label,
                COUNT(*) as nb_commandes,
                COALESCE(SUM(TOTAL_HT), 0) as total_ventes
            FROM commande
            WHERE STATUT IN ('Validée', 'Expédiée')
            GROUP BY TO_CHAR(DAT_COM, 'YYYY-MM'), TO_CHAR(DAT_COM, 'Mon YYYY')
            ORDER BY mois ASC
        `);

        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getTopArticles = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const [data] = await pool.query(`
            SELECT 
                a.REF_ART,
                a.DES_ART,
                SUM(lc.QTE_COM) as total_vendu,
                SUM(lc.montant_ligne) as chiffre_affaires,
                COUNT(DISTINCT lc.NUM_COM) as nb_commandes
            FROM ligne_commande lc
            INNER JOIN article a ON lc.REF_ART = a.REF_ART
            INNER JOIN commande c ON lc.NUM_COM = c.NUM_COM
            WHERE c.STATUT IN ('Validée', 'Expédiée')
            GROUP BY a.REF_ART, a.DES_ART
            ORDER BY total_vendu DESC
            LIMIT ?
        `, [limit]);

        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getTopClients = async (req, res, next) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const [data] = await pool.query(`
            SELECT 
                cl.ID_CLIENT,
                cl.NOM_CLIENT,
                cl.PAYS_CLIENT,
                COUNT(DISTINCT c.NUM_COM) as nb_commandes,
                COALESCE(SUM(c.TOTAL_HT), 0) as total_achats
            FROM client cl
            INNER JOIN commande c ON cl.ID_CLIENT = c.ID_CLIENT
            WHERE c.STATUT IN ('Validée', 'Expédiée')
            GROUP BY cl.ID_CLIENT, cl.NOM_CLIENT, cl.PAYS_CLIENT
            ORDER BY total_achats DESC
            LIMIT ?
        `, [limit]);

        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getEtatStocks = async (req, res, next) => {
    try {
        const [data] = await pool.query(`
            SELECT 
                a.REF_ART,
                a.DES_ART,
                a.stock_qty,
                a.seuil_alerte,
                a.PU_ART,
                (a.stock_qty * a.PU_ART) as valeur_stock,
                e.COD_EMB,
                e.DES_EMB,
                e.QS_EMB,
                CASE 
                    WHEN a.stock_qty = 0 THEN 'RUPTURE'
                    WHEN a.stock_qty <= a.seuil_alerte THEN 'ALERTE'
                    ELSE 'OK'
                END as statut_stock
            FROM article a
            INNER JOIN emballage e ON a.COD_EMB = e.COD_EMB
            WHERE a.actif = TRUE
            ORDER BY a.stock_qty ASC
        `);

        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getStatutDistribution = async (req, res, next) => {
    try {
        const [data] = await pool.query(`
            SELECT 
                STATUT as statut,
                COUNT(*) as count
            FROM commande
            GROUP BY STATUT
        `);

        res.json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { getKPIs, getVentesParPays, getVentesParMois, getTopArticles, getTopClients, getEtatStocks, getStatutDistribution };
