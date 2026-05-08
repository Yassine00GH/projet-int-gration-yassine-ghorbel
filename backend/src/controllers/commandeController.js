/**
 * Contrôleur Commandes
 * CRUD + Cycle de vie complet + Lignes de commande
 */
const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, statut, id_client, pays, date_debut, date_fin, sort = 'NUM_COM', order = 'DESC' } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        let whereClause = 'WHERE 1=1';
        const params = [];

        if (statut) { whereClause += ' AND c.STATUT = ?'; params.push(statut); }
        
        // Sécurité: Si c'est un client, il ne voit que ses commandes
        if (req.user.role === 'client') {
            const userEmail = req.user.email || req.user.EMAIL;
            const [clientRow] = await pool.query('SELECT ID_CLIENT FROM client WHERE LOWER(EMAIL) = LOWER(?)', [userEmail]);
            if (clientRow.length > 0) {
                whereClause += ' AND c.ID_CLIENT = ?';
                params.push(clientRow[0].ID_CLIENT);
            } else {
                // Aucun client trouvé pour cet email utilisateur
                whereClause += ' AND 1=0';
            }
        } else if (id_client) {
            whereClause += ' AND c.ID_CLIENT = ?';
            params.push(id_client);
        }
        
        if (pays) { whereClause += ' AND c.COD_PAYS_LIV = ?'; params.push(pays); }
        if (date_debut) { whereClause += ' AND c.DAT_COM >= ?'; params.push(date_debut); }
        if (date_fin) { whereClause += ' AND c.DAT_COM <= ?'; params.push(date_fin); }

        const allowedSort = ['NUM_COM', 'DAT_COM', 'TOTAL_HT', 'STATUT'];
        const sortCol = allowedSort.includes(sort) ? sort : 'NUM_COM';
        const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM commande c ${whereClause}`, params);
        const total = countResult[0].total;

        const [commandes] = await pool.query(
            `SELECT c.*, cl.NOM_CLIENT, cl.PAYS_CLIENT, cl.EMAIL as client_email,
                (SELECT COUNT(*) FROM ligne_commande lc WHERE lc.NUM_COM = c.NUM_COM) as nb_lignes
             FROM commande c
             LEFT JOIN client cl ON c.ID_CLIENT = cl.ID_CLIENT
             ${whereClause}
             ORDER BY c.${sortCol} ${sortOrder}
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true, data: commandes,
            pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
        });
    } catch (error) {
        next(error);
    }
};

const getById = async (req, res, next) => {
    try {
        const [commandes] = await pool.query(
            `SELECT c.*, cl.NOM_CLIENT, cl.PAYS_CLIENT, cl.EMAIL as client_email, cl.ADR_CLI, cl.VILLE_CLI, cl.TELEPHONE
             FROM commande c
             LEFT JOIN client cl ON c.ID_CLIENT = cl.ID_CLIENT
             WHERE c.NUM_COM = ?`,
            [req.params.id]
        );
        if (commandes.length === 0) throw new AppError('Commande non trouvée', 404);

        // Récupérer les lignes
        const [lignes] = await pool.query(
            `SELECT lc.*, a.DES_ART, a.POID_ART, e.DES_EMB
             FROM ligne_commande lc
             LEFT JOIN article a ON lc.REF_ART = a.REF_ART
             LEFT JOIN emballage e ON a.COD_EMB = e.COD_EMB
             WHERE lc.NUM_COM = ?`,
            [req.params.id]
        );

        res.json({ success: true, data: { ...commandes[0], lignes } });
    } catch (error) {
        next(error);
    }
};

const create = async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { ID_CLIENT, COD_PAYS_LIV, notes, lignes } = req.body;

        // Vérifier le client
        const [clients] = await connection.query('SELECT ID_CLIENT FROM client WHERE ID_CLIENT = ? AND actif = TRUE', [ID_CLIENT]);
        if (clients.length === 0) throw new AppError('Client non trouvé ou inactif', 404);

        // Créer la commande
        const [result] = await connection.query(
            `INSERT INTO commande (DAT_COM, COD_PAYS_LIV, ID_CLIENT, STATUT, notes, created_by)
             VALUES (CURRENT_DATE, ?, ?, 'En attente', ?, ?)`,
            [COD_PAYS_LIV, ID_CLIENT, notes, req.user.id]
        );
        const numCom = result.insertId;

        // Ajouter les lignes
        if (lignes && lignes.length > 0) {
            for (const ligne of lignes) {
                const [articles] = await connection.query(
                    'SELECT PU_ART, stock_qty, POID_ART FROM article WHERE REF_ART = ? AND actif = TRUE',
                    [ligne.REF_ART]
                );
                if (articles.length === 0) throw new AppError(`Article ${ligne.REF_ART} non trouvé`, 404);
                if (articles[0].stock_qty < ligne.QTE_COM) {
                    throw new AppError(`Stock insuffisant pour l'article ${ligne.REF_ART} (disponible: ${articles[0].stock_qty})`, 400);
                }

                await connection.query(
                    `INSERT INTO ligne_commande (NUM_COM, REF_ART, QTE_COM, PU_COM, poids_ligne)
                     VALUES (?, ?, ?, ?, ?)`,
                    [numCom, ligne.REF_ART, ligne.QTE_COM, ligne.PU_COM || articles[0].PU_ART, ligne.QTE_COM * articles[0].POID_ART]
                );
            }

            // Recalculer les totaux
            await connection.query(
                `UPDATE commande SET 
                    TOTAL_HT = (SELECT COALESCE(SUM(montant_ligne), 0) FROM ligne_commande WHERE NUM_COM = ?),
                    TOTAL_POIDS = (SELECT COALESCE(SUM(poids_ligne), 0) FROM ligne_commande WHERE NUM_COM = ?)
                 WHERE NUM_COM = ?`,
                [numCom, numCom, numCom]
            );
        }

        await connection.commit();
        logger.info(`Commande ${numCom} créée par ${req.user.email}`);

        // Retourner la commande complète
        const [newCom] = await pool.query(
            `SELECT c.*, cl.NOM_CLIENT FROM commande c LEFT JOIN client cl ON c.ID_CLIENT = cl.ID_CLIENT WHERE c.NUM_COM = ?`,
            [numCom]
        );
        const [newLignes] = await pool.query(
            `SELECT lc.*, a.DES_ART FROM ligne_commande lc LEFT JOIN article a ON lc.REF_ART = a.REF_ART WHERE lc.NUM_COM = ?`,
            [numCom]
        );

        res.status(201).json({
            success: true,
            message: 'Commande créée avec succès',
            data: { ...newCom[0], lignes: newLignes }
        });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

const createClientOrder = async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { lignes, adresseLivr, paysLivr, codePromo } = req.body;
        const userEmail = req.user.email || req.user.EMAIL;
        
        let [clients] = await connection.query('SELECT ID_CLIENT FROM client WHERE LOWER(EMAIL) = LOWER(?)', [userEmail]);
        let idClient;
        if (clients.length === 0) {
            const nomComplet = (req.user.prenom || '') + ' ' + (req.user.nom || '');
            const [newCli] = await connection.query(
                `INSERT INTO client (NOM_CLIENT, EMAIL, ADR_CLI, PAYS_CLIENT) VALUES (?, ?, ?, ?)`,
                [nomComplet.trim() || 'Client Internet', userEmail, adresseLivr || 'A définir', paysLivr || 'MA']
            );
            idClient = newCli.insertId;
        } else {
            idClient = clients[0].ID_CLIENT;
        }

        // 1. Calculer le sous-total pour la validation du coupon
        let sousTotalCalculé = 0;
        if (!lignes || lignes.length === 0) throw new AppError('Panier vide', 400);

        for (const ligne of lignes) {
            const [articles] = await connection.query('SELECT PU_ART FROM article WHERE REF_ART = ? AND actif = TRUE', [ligne.REF_ART]);
            if (articles.length > 0) {
                sousTotalCalculé += articles[0].PU_ART * ligne.QTE_COM;
            }
        }

        // 2. Valider le code promo côté serveur (Sécurité anti-fraude)
        let reductionFinale = 0;
        let codeValide = null;
        if (codePromo) {
            const [promos] = await connection.query(
                `SELECT * FROM code_promo WHERE code = ? AND actif = TRUE AND CURRENT_DATE BETWEEN date_debut AND date_fin`,
                [codePromo.toUpperCase().trim()]
            );
            if (promos.length > 0) {
                const promo = promos[0];
                if ((promo.nb_utilisations_max === null || promo.nb_utilisations < promo.nb_utilisations_max) && sousTotalCalculé >= promo.montant_min) {
                    codeValide = promo.code;
                    reductionFinale = promo.type_reduction === 'pourcentage' 
                        ? parseFloat((sousTotalCalculé * promo.valeur / 100).toFixed(2))
                        : parseFloat(promo.valeur);
                    reductionFinale = Math.min(reductionFinale, sousTotalCalculé);

                    // Incrémenter le nombre d'utilisations
                    await connection.query('UPDATE code_promo SET nb_utilisations = nb_utilisations + 1 WHERE id_promo = ?', [promo.id_promo]);
                }
            }
        }

        const [result] = await connection.query(
            `INSERT INTO commande (DAT_COM, COD_PAYS_LIV, ID_CLIENT, STATUT, created_by, notes, code_promo_applique, montant_reduction)
             VALUES (CURRENT_DATE, ?, ?, 'En attente', ?, ?, ?, ?)`,
            [paysLivr || 'MA', idClient, req.user.id, 'Commande Web / Panier', codeValide, reductionFinale]
        );
        const numCom = result.insertId;

        for (const ligne of lignes) {
            const [articles] = await connection.query(
                'SELECT PU_ART, stock_qty, POID_ART FROM article WHERE REF_ART = ? AND actif = TRUE',
                [ligne.REF_ART]
            );
            if (articles.length === 0) throw new AppError(`Article ${ligne.REF_ART} non trouvé`, 404);
            if (articles[0].stock_qty < ligne.QTE_COM) {
                throw new AppError(`Stock de ${ligne.REF_ART} insuffisant. Max dispo: ${articles[0].stock_qty}`, 400);
            }

            await connection.query(
                `INSERT INTO ligne_commande (NUM_COM, REF_ART, QTE_COM, PU_COM, poids_ligne)
                 VALUES (?, ?, ?, ?, ?)`,
                [numCom, ligne.REF_ART, ligne.QTE_COM, articles[0].PU_ART, ligne.QTE_COM * articles[0].POID_ART]
            );
        }

        await connection.query(
            `UPDATE commande SET 
                TOTAL_HT = (SELECT COALESCE(SUM(montant_ligne), 0) FROM ligne_commande WHERE NUM_COM = ?) - ?,
                TOTAL_POIDS = (SELECT COALESCE(SUM(poids_ligne), 0) FROM ligne_commande WHERE NUM_COM = ?)
             WHERE NUM_COM = ?`,
            [numCom, reductionFinale, numCom, numCom]
        );

        await connection.commit();
        logger.info(`Commande Web ${numCom} créée par ${userEmail} (Réduction: ${reductionFinale}€)`);

        res.status(201).json({ success: true, message: 'Votre commande a été passée avec succès' });
    } catch (error) {
        await connection.rollback();
        next(error);
    } finally {
        connection.release();
    }
};

const updateStatut = async (req, res, next) => {
    try {
        const { statut } = req.body;
        const numCom = req.params.id;

        const [commandes] = await pool.query('SELECT * FROM commande WHERE NUM_COM = ?', [numCom]);
        if (commandes.length === 0) throw new AppError('Commande non trouvée', 404);

        const current = commandes[0].STATUT;

        // Règles de transition
        const transitions = {
            'En attente': ['Validée', 'Annulée'],
            'Validée': ['Expédiée', 'Annulée'],
            'Expédiée': [],
            'Annulée': []
        };

        if (!transitions[current] || !transitions[current].includes(statut)) {
            throw new AppError(`Transition invalide: ${current} → ${statut}`, 400);
        }

        let updateFields = 'STATUT = ?';
        const updateParams = [statut];

        if (statut === 'Validée') {
            updateFields += ', date_validation = NOW()';
            
            // Vérifier le stock avant validation (Lecture seule, le trigger fera la mise à jour)
            const [lignes] = await pool.query(
                `SELECT lc.REF_ART, lc.QTE_COM, a.stock_qty, a.DES_ART 
                 FROM ligne_commande lc 
                 JOIN article a ON lc.REF_ART = a.REF_ART 
                 WHERE lc.NUM_COM = ?`,
                [numCom]
            );
            
            for (const l of lignes) {
                if (l.stock_qty < l.QTE_COM) {
                    throw new AppError(`Stock insuffisant pour ${l.DES_ART} (besoin: ${l.QTE_COM}, dispo: ${l.stock_qty})`, 400);
                }
            }
        }
        if (statut === 'Expédiée') updateFields += ', date_expedition = NOW()';
        if (statut === 'Annulée') {
            updateFields += ', date_annulation = NOW()';
            // Le trigger trg_after_update_commande_statut gère déjà la restauration du stock si passage de Validée à Annulée
        }

        await pool.query(`UPDATE commande SET ${updateFields} WHERE NUM_COM = ?`, [...updateParams, numCom]);

        logger.info(`Commande ${numCom}: ${current} → ${statut} par ${req.user.email}`);

        const [updated] = await pool.query(
            `SELECT c.*, cl.NOM_CLIENT FROM commande c LEFT JOIN client cl ON c.ID_CLIENT = cl.ID_CLIENT WHERE c.NUM_COM = ?`,
            [numCom]
        );

        res.json({ success: true, message: `Commande ${statut.toLowerCase()}`, data: updated[0] });
    } catch (error) {
        next(error);
    }
};

const remove = async (req, res, next) => {
    try {
        const numCom = req.params.id;
        const [commandes] = await pool.query('SELECT STATUT FROM commande WHERE NUM_COM = ?', [numCom]);
        if (commandes.length === 0) throw new AppError('Commande non trouvée', 404);
        if (commandes[0].STATUT !== 'En attente') {
            throw new AppError('Seules les commandes en attente peuvent être supprimées', 400);
        }
        await pool.query('DELETE FROM commande WHERE NUM_COM = ?', [numCom]);
        logger.info(`Commande ${numCom} supprimée par ${req.user.email}`);
        res.json({ success: true, message: 'Commande supprimée' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, createClientOrder, updateStatut, remove };
