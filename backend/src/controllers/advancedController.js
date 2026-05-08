/**
 * Contrôleur pour les fonctionnalités avancées
 * Prédictions ML (Simulées) & Simulation de Charge
 */
const { pool } = require('../config/database');
const logger = require('../utils/logger');

/**
 * Prédit les ventes pour les prochains mois en utilisant une régression linéaire simple
 * Basé sur l'historique des ventes mensuelles
 */
const getPredictions = async (req, res, next) => {
    try {
        // 1. Récupérer l'historique des ventes par mois
        const [history] = await pool.query(`
            SELECT 
                TO_CHAR(DAT_COM, 'YYYY-MM') as mois,
                SUM(TOTAL_HT) as total_ventes
            FROM commande
            WHERE STATUT IN ('Validée', 'Expédiée')
            GROUP BY TO_CHAR(DAT_COM, 'YYYY-MM')
            ORDER BY mois ASC
        `);

        if (history.length < 2) {
            return res.json({ 
                success: true, 
                data: [], 
                message: "Pas assez de données historiques pour établir une prédiction fiable (minimum 2 mois requis)."
            });
        }

        // 2. Préparation des données pour la régression linéaire (y = ax + b)
        // x = index du mois, y = montant des ventes
        const n = history.length;
        let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;

        history.forEach((row, x) => {
            const y = parseFloat(row.total_ventes);
            sumX += x;
            sumY += y;
            sumXY += x * y;
            sumX2 += x * x;
        });

        // 3. Calcul des coefficients a et b
        const a = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
        const b = (sumY - a * sumX) / n;

        // 4. Générer les prédictions pour les 6 prochains mois
        const predictions = [];
        const lastDate = new Date(history[n - 1].mois + "-01");

        for (let i = 1; i <= 6; i++) {
            const nextMonth = new Date(lastDate);
            nextMonth.setMonth(lastDate.getMonth() + i);
            const x = n + i - 1;
            const predictedValue = Math.max(0, a * x + b); // Éviter les valeurs négatives

            predictions.push({
                mois: nextMonth.toISOString().substring(0, 7),
                label: nextMonth.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }),
                total_ventes: parseFloat(predictedValue.toFixed(2)),
                is_prediction: true
            });
        }

        res.json({ 
            success: true, 
            history: history.map(h => ({ ...h, is_prediction: false })),
            predictions 
        });
    } catch (error) {
        logger.error('Erreur lors du calcul des prédictions:', error);
        next(error);
    }
};

/**
 * Simule une charge système en créant massivement des données temporaires
 */
const runLoadSimulation = async (req, res, next) => {
    const connection = await pool.getConnection();
    try {
        const count = parseInt(req.body.count) || 100;
        logger.info(`Démarrage de la simulation de charge : ${count} commandes.`);

        await connection.beginTransaction();

        // Récupérer un client et un article au hasard pour la simulation
        const [clients] = await connection.query('SELECT ID_CLIENT FROM client LIMIT 1');
        const [articles] = await connection.query('SELECT REF_ART, PU_ART, POID_ART FROM article LIMIT 1');

        if (clients.length === 0 || articles.length === 0) {
            throw new Error('Données insuffisantes pour la simulation (besoin d\'au moins un client et un article).');
        }

        const clientId = clients[0].ID_CLIENT;
        const art = articles[0];

        const start = Date.now();
        
        for (let i = 0; i < count; i++) {
            // Créer une commande
            const [comResult] = await connection.query(
                'INSERT INTO commande (ID_CLIENT, DAT_COM, COD_PAYS_LIV, STATUT) VALUES (?, NOW(), ?, ?)',
                [clientId, 'SIMULATION', 'En attente']
            );
            const numCom = comResult.insertId;

            // Créer une ligne de commande
            await connection.query(
                'INSERT INTO ligne_commande (NUM_COM, REF_ART, QTE_COM, PU_COM) VALUES (?, ?, ?, ?)',
                [numCom, art.REF_ART, 1, art.PU_ART]
            );
        }

        await connection.commit();
        const duration = Date.now() - start;

        logger.info(`Simulation terminée avec succès en ${duration}ms.`);
        res.json({ 
            success: true, 
            message: `${count} commandes simulées avec succès.`,
            duration_ms: duration
        });

    } catch (error) {
        await connection.rollback();
        logger.error('Erreur pendant la simulation de charge:', error);
        next(error);
    } finally {
        connection.release();
    }
};

module.exports = { getPredictions, runLoadSimulation };
