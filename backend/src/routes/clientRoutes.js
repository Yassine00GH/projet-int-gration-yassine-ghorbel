/**
 * Routes Clients
 * @swagger
 * tags:
 *   name: Clients
 *   description: Gestion des clients internationaux
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/clientController');
const { authMiddleware, authorize } = require('../middleware/auth');

router.get('/', authMiddleware, ctrl.getAll);
router.get('/pays', authMiddleware, ctrl.getPays);
router.get('/:id', authMiddleware, ctrl.getById);
router.post('/', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.create);
router.put('/:id', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.update);
router.delete('/:id', authMiddleware, authorize('admin'), ctrl.remove);

module.exports = router;
