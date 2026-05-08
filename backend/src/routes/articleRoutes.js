/**
 * Routes Articles
 * @swagger
 * tags:
 *   name: Articles
 *   description: Gestion des articles
 */
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/articleController');
const { authMiddleware, authorize } = require('../middleware/auth');

/**
 * @swagger
 * /api/articles:
 *   get:
 *     tags: [Articles]
 *     summary: Liste des articles avec pagination et filtrage
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: cod_emb
 *         schema: { type: string }
 *     responses:
 *       200: { description: Liste des articles }
 */
router.get('/', authMiddleware, ctrl.getAll);

/**
 * @swagger
 * /api/articles/{ref}:
 *   get:
 *     tags: [Articles]
 *     summary: Détail d'un article
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: ref
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Détail article }
 *       404: { description: Non trouvé }
 */
router.get('/:ref', authMiddleware, ctrl.getById);

/**
 * @swagger
 * /api/articles:
 *   post:
 *     tags: [Articles]
 *     summary: Créer un article (Admin/Gestionnaire)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201: { description: Article créé }
 */
router.post('/', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.create);

/**
 * @swagger
 * /api/articles/{ref}:
 *   put:
 *     tags: [Articles]
 *     summary: Modifier un article (Admin/Gestionnaire)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Article modifié }
 */
router.put('/:ref', authMiddleware, authorize('admin', 'gestionnaire'), ctrl.update);

/**
 * @swagger
 * /api/articles/{ref}:
 *   delete:
 *     tags: [Articles]
 *     summary: Désactiver un article (Admin)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Article désactivé }
 */
router.delete('/:ref', authMiddleware, authorize('admin'), ctrl.remove);

module.exports = router;
