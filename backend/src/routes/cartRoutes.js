/**
 * Routes Panier - API RESTful
 * @swagger
 * tags:
 *   name: Panier
 *   description: Gestion du panier d'achat persistant
 */
const router = require('express').Router();
const ctrl = require('../controllers/cartController');
const { authMiddleware } = require('../middleware/auth');

// Toutes les routes du panier nécessitent l'authentification
router.use(authMiddleware);

/**
 * @swagger
 * /api/cart:
 *   get:
 *     tags: [Panier]
 *     summary: Récupérer le panier de l'utilisateur
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Panier avec détails articles }
 */
router.get('/', ctrl.getCart);

/**
 * @swagger
 * /api/cart/items:
 *   post:
 *     tags: [Panier]
 *     summary: Ajouter un article au panier
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               REF_ART: { type: string }
 *               quantite: { type: integer, default: 1 }
 *     responses:
 *       201: { description: Article ajouté }
 *       400: { description: Stock insuffisant }
 */
router.post('/items', ctrl.addItem);

/**
 * @swagger
 * /api/cart/items/{ref}:
 *   put:
 *     tags: [Panier]
 *     summary: Modifier la quantité d'un article
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: ref
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Quantité mise à jour }
 */
router.put('/items/:ref', ctrl.updateItem);

/**
 * @swagger
 * /api/cart/items/{ref}:
 *   delete:
 *     tags: [Panier]
 *     summary: Supprimer un article du panier
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: ref
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Article retiré }
 */
router.delete('/items/:ref', ctrl.removeItem);

/**
 * @swagger
 * /api/cart:
 *   delete:
 *     tags: [Panier]
 *     summary: Vider tout le panier
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Panier vidé }
 */
router.delete('/', ctrl.clearCart);

/**
 * @swagger
 * /api/cart/apply-coupon:
 *   post:
 *     tags: [Panier]
 *     summary: Appliquer un code promo
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               code: { type: string }
 *               sousTotal: { type: number }
 *     responses:
 *       200: { description: Réduction calculée }
 *       404: { description: Code invalide }
 */
router.post('/apply-coupon', ctrl.applyCoupon);

module.exports = router;
