/**
 * Routes Commandes
 * @swagger
 * tags:
 *   name: Commandes
 *   description: Gestion des commandes et cycle de vie
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/commandeController');
const { authMiddleware, authorize } = require('../middleware/auth');

router.get('/', authMiddleware, ctrl.getAll);
router.get('/:id', authMiddleware, ctrl.getById);
router.post('/', authMiddleware, authorize('admin', 'gestionnaire', 'agent'), ctrl.create);
router.post('/client-order', authMiddleware, authorize('client'), ctrl.createClientOrder);
router.patch('/:id/statut', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.updateStatut);
router.delete('/:id', authMiddleware, authorize('admin'), ctrl.remove);

module.exports = router;
