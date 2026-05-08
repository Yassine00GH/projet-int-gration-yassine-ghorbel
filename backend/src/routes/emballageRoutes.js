/**
 * Routes Emballages
 * @swagger
 * tags:
 *   name: Emballages
 *   description: Gestion des emballages
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/emballageController');
const { authMiddleware, authorize } = require('../middleware/auth');

router.get('/', authMiddleware, ctrl.getAll);
router.get('/:cod', authMiddleware, ctrl.getById);
router.post('/', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.create);
router.put('/:cod', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.update);
router.delete('/:cod', authMiddleware, authorize('admin'), ctrl.remove);

module.exports = router;
