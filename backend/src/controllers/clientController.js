/**
 * Contrôleur Clients
 * CRUD complet + recherche + filtrage par pays
 */
const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

const getAll = async (req, res, next) => {
    try {
        const { page = 1, limit = 20, search, pays, actif } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        let whereClause = 'WHERE 1=1';
        const params = [];

        if (search) {
            whereClause += ' AND (c.NOM_CLIENT LIKE ? OR c.EMAIL LIKE ? OR c.VILLE_CLI LIKE ?)';
            params.push(`%${search}%`, `%${search}%`, `%${search}%`);
        }
        if (pays) {
            whereClause += ' AND c.PAYS_CLIENT = ?';
            params.push(pays);
        }
        if (actif !== undefined) {
            whereClause += ' AND c.actif = ?';
            params.push(actif === 'true');
        }

        const [countResult] = await pool.query(`SELECT COUNT(*) as total FROM client c ${whereClause}`, params);
        const total = countResult[0].total;

        const [clients] = await pool.query(
            `SELECT c.*, 
                (SELECT COUNT(*) FROM commande co WHERE co.ID_CLIENT = c.ID_CLIENT) AS nb_commandes,
                (SELECT COALESCE(SUM(co.TOTAL_HT), 0) FROM commande co WHERE co.ID_CLIENT = c.ID_CLIENT AND co.STATUT IN ('Validée', 'Expédiée')) AS total_achats
             FROM client c ${whereClause}
             ORDER BY c.NOM_CLIENT
             LIMIT ? OFFSET ?`,
            [...params, parseInt(limit), offset]
        );

        res.json({
            success: true,
            data: clients,
            pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) }
        });
    } catch (error) {
        next(error);
    }
};

const getById = async (req, res, next) => {
    try {
        const [clients] = await pool.query(
            `SELECT c.*, 
                (SELECT COUNT(*) FROM commande co WHERE co.ID_CLIENT = c.ID_CLIENT) AS nb_commandes,
                (SELECT COALESCE(SUM(co.TOTAL_HT), 0) FROM commande co WHERE co.ID_CLIENT = c.ID_CLIENT AND co.STATUT IN ('Validée', 'Expédiée')) AS total_achats
             FROM client c WHERE c.ID_CLIENT = ?`,
            [req.params.id]
        );
        if (clients.length === 0) throw new AppError('Client non trouvé', 404);
        res.json({ success: true, data: clients[0] });
    } catch (error) {
        next(error);
    }
};

const create = async (req, res, next) => {
    try {
        const { NOM_CLIENT, ADR_CLI, VILLE_CLI, PAYS_CLIENT, EMAIL, TELEPHONE, code_postal, contact_nom } = req.body;
        const [result] = await pool.query(
            `INSERT INTO client (NOM_CLIENT, ADR_CLI, VILLE_CLI, PAYS_CLIENT, EMAIL, TELEPHONE, code_postal, contact_nom)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [NOM_CLIENT, ADR_CLI, VILLE_CLI, PAYS_CLIENT, EMAIL, TELEPHONE, code_postal, contact_nom]
        );
        logger.info(`Client créé: ${NOM_CLIENT} par ${req.user.email}`);
        const [client] = await pool.query('SELECT * FROM client WHERE ID_CLIENT = ?', [result.insertId]);
        res.status(201).json({ success: true, message: 'Client créé', data: client[0] });
    } catch (error) {
        next(error);
    }
};

const update = async (req, res, next) => {
    try {
        const id = req.params.id;
        const [existing] = await pool.query('SELECT * FROM client WHERE ID_CLIENT = ?', [id]);
        if (existing.length === 0) throw new AppError('Client non trouvé', 404);

        const { NOM_CLIENT, ADR_CLI, VILLE_CLI, PAYS_CLIENT, EMAIL, TELEPHONE, code_postal, contact_nom, actif } = req.body;
        await pool.query(
            `UPDATE client SET NOM_CLIENT=?, ADR_CLI=?, VILLE_CLI=?, PAYS_CLIENT=?, EMAIL=?, TELEPHONE=?, code_postal=?, contact_nom=?, actif=?
             WHERE ID_CLIENT=?`,
            [
                NOM_CLIENT || existing[0].NOM_CLIENT, ADR_CLI || existing[0].ADR_CLI,
                VILLE_CLI || existing[0].VILLE_CLI, PAYS_CLIENT || existing[0].PAYS_CLIENT,
                EMAIL || existing[0].EMAIL, TELEPHONE || existing[0].TELEPHONE,
                code_postal || existing[0].code_postal, contact_nom || existing[0].contact_nom,
                actif !== undefined ? actif : existing[0].actif, id
            ]
        );
        logger.info(`Client modifié: ${id} par ${req.user.email}`);
        const [updated] = await pool.query('SELECT * FROM client WHERE ID_CLIENT = ?', [id]);
        res.json({ success: true, message: 'Client modifié', data: updated[0] });
    } catch (error) {
        next(error);
    }
};

const remove = async (req, res, next) => {
    try {
        const id = req.params.id;
        const [existing] = await pool.query('SELECT * FROM client WHERE ID_CLIENT = ?', [id]);
        if (existing.length === 0) throw new AppError('Client non trouvé', 404);
        await pool.query('UPDATE client SET actif = FALSE WHERE ID_CLIENT = ?', [id]);
        logger.info(`Client désactivé: ${id} par ${req.user.email}`);
        res.json({ success: true, message: 'Client désactivé' });
    } catch (error) {
        next(error);
    }
};

const getPays = async (req, res, next) => {
    try {
        const [pays] = await pool.query('SELECT DISTINCT PAYS_CLIENT FROM client ORDER BY PAYS_CLIENT');
        res.json({ success: true, data: pays.map(p => p.PAYS_CLIENT) });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove, getPays };
