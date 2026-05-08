const express = require('express');
const router = express.Router();
const advancedController = require('../controllers/advancedController');
const { authMiddleware, authorize } = require('../middleware/auth');

/**
 * @swagger
 * /advanced/predictions:
 *   get:
 *     summary: Obtenir les prédictions de ventes basées sur l'IA
 *     tags: [Advanced]
 *     security:
 *       - bearerAuth: []
 */
router.get('/predictions', authMiddleware, authorize('admin', 'gestionnaire'), advancedController.getPredictions);

/**
 * @swagger
 * /advanced/simulate-load:
 *   post:
 *     summary: Simuler une charge système (stress test)
 *     tags: [Advanced]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               count:
 *                 type: integer
 *                 example: 50
 */
router.post('/simulate-load', authMiddleware, authorize('admin'), advancedController.runLoadSimulation);

module.exports = router;
