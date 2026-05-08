/**
 * Routes Dashboard & Reporting
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: KPIs et rapports analytiques
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/auth');

router.get('/kpis', authMiddleware, ctrl.getKPIs);
router.get('/ventes-pays', authMiddleware, ctrl.getVentesParPays);
router.get('/ventes-mois', authMiddleware, ctrl.getVentesParMois);
router.get('/top-articles', authMiddleware, ctrl.getTopArticles);
router.get('/top-clients', authMiddleware, ctrl.getTopClients);
router.get('/stocks', authMiddleware, ctrl.getEtatStocks);
router.get('/statut-distribution', authMiddleware, ctrl.getStatutDistribution);

module.exports = router;
