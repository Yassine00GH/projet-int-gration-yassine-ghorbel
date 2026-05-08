/**
 * Contrôleur Emballages
 * CRUD complet
 */
const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, search } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        let whereClause = '';
        const params = [];

        if (search) {
            whereClause = 'WHERE COD_EMB LIKE ? OR DES_EMB LIKE ?';
            params.push(`%${search}%`, `%${search}%`);
        }

        const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM emballage ${whereClause}`, params);
        const total = countResult[0].total;

        const [emballages] = await pool.query(
            `SELECT e.*, (SELECT COUNT(*) FROM article a WHERE a.COD_EMB = e.COD_EMB) AS nb_articles
             FROM emballage e ${whereClause}
             ORDER BY e.COD_EMB
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true,
            data: emballages,
            pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
        });
    } catch (error) {
        next(error);
    }
};

const getById = async (req, res, next) => {
    try {
        const [emballages] = await pool.query(
            `SELECT e.*, (SELECT COUNT(*) FROM article a WHERE a.COD_EMB = e.COD_EMB) AS nb_articles
             FROM emballage e WHERE e.COD_EMB = ?`,
            [req.params.cod]
        );
        if (emballages.length === 0) throw new AppError('Emballage non trouvé', 404);
        res.json({ success: true, data: emballages[0] });
    } catch (error) {
        next(error);
    }
};

const create = async (req, res, next) => {
    try {
        const { COD_EMB, DES_EMB, QS_EMB, POID_EMB } = req.body;
        await pool.query(
            'INSERT INTO emballage (COD_EMB, DES_EMB, QS_EMB, POID_EMB) VALUES (?, ?, ?, ?)',
            [COD_EMB, DES_EMB, QS_EMB || 0, POID_EMB]
        );
        logger.info(`Emballage créé: ${COD_EMB} par ${req.user.email}`);
        const [emballage] = await pool.query('SELECT * FROM emballage WHERE COD_EMB = ?', [COD_EMB]);
        res.status(201).json({ success: true, message: 'Emballage créé', data: emballage[0] });
    } catch (error) {
        next(error);
    }
};

const update = async (req, res, next) => {
    try {
        const { DES_EMB, QS_EMB, POID_EMB } = req.body;
        const cod = req.params.cod;
        const [existing] = await pool.query('SELECT * FROM emballage WHERE COD_EMB = ?', [cod]);
        if (existing.length === 0) throw new AppError('Emballage non trouvé', 404);

        await pool.query(
            'UPDATE emballage SET DES_EMB = ?, QS_EMB = ?, POID_EMB = ? WHERE COD_EMB = ?',
            [DES_EMB || existing[0].DES_EMB, QS_EMB !== undefined ? QS_EMB : existing[0].QS_EMB, POID_EMB || existing[0].POID_EMB, cod]
        );
        logger.info(`Emballage modifié: ${cod} par ${req.user.email}`);
        const [updated] = await pool.query('SELECT * FROM emballage WHERE COD_EMB = ?', [cod]);
        res.json({ success: true, message: 'Emballage modifié', data: updated[0] });
    } catch (error) {
        next(error);
    }
};

const remove = async (req, res, next) => {
    try {
        const cod = req.params.cod;
        const [existing] = await pool.query('SELECT * FROM emballage WHERE COD_EMB = ?', [cod]);
        if (existing.length === 0) throw new AppError('Emballage non trouvé', 404);

        const [articles] = await pool.query('SELECT COUNT(*) as cnt FROM article WHERE COD_EMB = ?', [cod]);
        if (articles[0].cnt > 0) throw new AppError('Impossible de supprimer: des articles utilisent cet emballage', 409);

        await pool.query('DELETE FROM emballage WHERE COD_EMB = ?', [cod]);
        logger.info(`Emballage supprimé: ${cod} par ${req.user.email}`);
        res.json({ success: true, message: 'Emballage supprimé' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove };
