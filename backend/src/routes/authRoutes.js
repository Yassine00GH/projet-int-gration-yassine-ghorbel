/**
 * Routes d'authentification
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentification et gestion des utilisateurs
 */
const express = require('express');
const router = express.Router();
const { register, registerClient, login, getProfile, getUsers } = require('../controllers/authController');
const { authMiddleware, authorize } = require('../middleware/auth');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Créer un compte utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nom_user, prenom_user, email, mot_de_passe]
 *             properties:
 *               nom_user: { type: string }
 *               prenom_user: { type: string }
 *               email: { type: string, format: email }
 *               mot_de_passe: { type: string, minLength: 6 }
 *               role: { type: string, enum: [admin, gestionnaire, agent] }
 *     responses:
 *       201: { description: Utilisateur créé }
 *       409: { description: Email déjà utilisé }
 */
// Inscription publique → rôle forcé 'client'
router.post('/register', registerClient);
// Création d'un utilisateur staff → Admin uniquement
router.post('/create-user', authMiddleware, authorize('admin'), register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Connexion utilisateur
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, mot_de_passe]
 *             properties:
 *               email: { type: string, format: email }
 *               mot_de_passe: { type: string }
 *     responses:
 *       200: { description: Connexion réussie avec token JWT }
 *       401: { description: Identifiants incorrects }
 */
router.post('/login', login);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     tags: [Auth]
 *     summary: Profil de l'utilisateur connecté
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Profil utilisateur }
 */
router.get('/profile', authMiddleware, getProfile);

/**
 * @swagger
 * /api/auth/users:
 *   get:
 *     tags: [Auth]
 *     summary: Liste des utilisateurs (Admin)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Liste des utilisateurs }
 */
router.get('/users', authMiddleware, authorize('admin'), getUsers);

module.exports = router;
