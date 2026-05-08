/**
 * Contrôleur Articles
 * CRUD complet + recherche + filtrage
 */
const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

/**
 * GET /api/articles
 */
const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, search, cod_emb, actif, sort = 'REF_ART', order = 'ASC' } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);

        let whereClause = 'WHERE 1=1';
        const params = [];

        if (search) {
            whereClause += ' AND (a.REF_ART LIKE ? OR a.DES_ART LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }
        if (cod_emb) {
            whereClause += ' AND a.COD_EMB = ?';
            params.push(cod_emb);
        }
        if (actif !== undefined) {
            whereClause += ' AND a.actif = ?';
            params.push(actif === 'true');
        }

        // Whitelist des colonnes autorisées pour le tri
        const allowedSort = ['REF_ART', 'DES_ART', 'PU_ART', 'POID_ART', 'stock_qty'];
        const sortCol = allowedSort.includes(sort) ? sort : 'REF_ART';
        const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        // Compter le total
        const [countResult] = await pool.query(
            `SELECT COUNT(*) as total FROM article a ${whereClause}`, params
        );
        const total = countResult[0].total;

        // Récupérer les données
        const [articles] = await pool.query(
            `SELECT a.*, e.DES_EMB, e.QS_EMB 
             FROM article a 
             LEFT JOIN emballage e ON a.COD_EMB = e.COD_EMB
             ${whereClause}
             ORDER BY a.${sortCol} ${sortOrder}
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true,
            data: articles,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/articles/:ref
 */
const getById = async (req, res, next) => {
    try {
        const [articles] = await pool.query(
            `SELECT a.*, e.DES_EMB, e.QS_EMB, e.POID_EMB
             FROM article a 
             LEFT JOIN emballage e ON a.COD_EMB = e.COD_EMB
             WHERE a.REF_ART = ?`,
            [req.params.ref]
        );

        if (articles.length === 0) {
            throw new AppError('Article non trouvé', 404);
        }

        res.json({ success: true, data: articles[0] });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/articles
 */
const create = async (req, res, next) => {
    try {
        const { REF_ART, DES_ART, IMAGE_URL, POID_ART, PU_ART, COD_EMB, stock_qty, seuil_alerte } = req.body;

        await pool.query(
            `INSERT INTO article (REF_ART, DES_ART, IMAGE_URL, POID_ART, PU_ART, COD_EMB, stock_qty, seuil_alerte)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [REF_ART, DES_ART, IMAGE_URL, POID_ART, PU_ART, COD_EMB, stock_qty || 0, seuil_alerte || 10]
        );

        logger.info(`Article créé: ${REF_ART} par ${req.user.email}`);

        const [article] = await pool.query('SELECT * FROM article WHERE REF_ART = ?', [REF_ART]);

        res.status(201).json({
            success: true,
            message: 'Article créé avec succès',
            data: article[0]
        });
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /api/articles/:ref
 */
const update = async (req, res, next) => {
    try {
        const { DES_ART, IMAGE_URL, POID_ART, PU_ART, COD_EMB, stock_qty, seuil_alerte, actif } = req.body;
        const ref = req.params.ref;

        const [existing] = await pool.query('SELECT * FROM article WHERE REF_ART = ?', [ref]);
        if (existing.length === 0) {
            throw new AppError('Article non trouvé', 404);
        }

        await pool.query(
            `UPDATE article SET DES_ART = ?, IMAGE_URL = ?, POID_ART = ?, PU_ART = ?, COD_EMB = ?, stock_qty = ?, seuil_alerte = ?, actif = ?
             WHERE REF_ART = ?`,
            [
                DES_ART || existing[0].DES_ART,
                IMAGE_URL !== undefined ? IMAGE_URL : existing[0].IMAGE_URL,
                POID_ART || existing[0].POID_ART,
                PU_ART || existing[0].PU_ART,
                COD_EMB || existing[0].COD_EMB,
                stock_qty !== undefined ? stock_qty : existing[0].stock_qty,
                seuil_alerte || existing[0].seuil_alerte,
                actif !== undefined ? actif : existing[0].actif,
                ref
            ]
        );

        logger.info(`Article modifié: ${ref} par ${req.user.email}`);

        const [updated] = await pool.query('SELECT * FROM article WHERE REF_ART = ?', [ref]);

        res.json({
            success: true,
            message: 'Article modifié avec succès',
            data: updated[0]
        });
    } catch (error) {
        next(error);
    }
};

/**
 * DELETE /api/articles/:ref
 */
const remove = async (req, res, next) => {
    try {
        const ref = req.params.ref;

        const [existing] = await pool.query('SELECT * FROM article WHERE REF_ART = ?', [ref]);
        if (existing.length === 0) {
            throw new AppError('Article non trouvé', 404);
        }

        // Soft delete
        await pool.query('UPDATE article SET actif = FALSE WHERE REF_ART = ?', [ref]);

        logger.info(`Article désactivé: ${ref} par ${req.user.email}`);

        res.json({
            success: true,
            message: 'Article désactivé avec succès'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove };
