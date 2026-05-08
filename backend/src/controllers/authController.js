/**
 * Contrôleur d'authentification
 * Gère: inscription, connexion, profil, changement mot de passe
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');
require('dotenv').config();

// Générer un JWT
const generateToken = (user) => {
    return jwt.sign(
        { 
            id: user.id_user, 
            email: user.email || user.EMAIL, 
            role: user.role,
            nom: user.nom_user,
            prenom: user.prenom_user
        },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );
};

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
    try {
        const { nom_user, prenom_user, email, mot_de_passe, role } = req.body;

        // Vérifier si l'email existe déjà
        const [existing] = await pool.query('SELECT id_user FROM utilisateurs WHERE email = ?', [email]);
        if (existing.length > 0) {
            throw new AppError('Cet email est déjà utilisé', 409);
        }

        // Hasher le mot de passe
        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(mot_de_passe, salt);

        // Créer l'utilisateur
        const [result] = await pool.query(
            'INSERT INTO utilisateurs (nom_user, prenom_user, email, mot_de_passe, role) VALUES (?, ?, ?, ?, ?)',
            [nom_user, prenom_user, email, hashedPassword, role || 'agent']
        );

        logger.info(`Nouvel utilisateur créé: ${email} (${role || 'agent'})`);

        res.status(201).json({
            success: true,
            message: 'Utilisateur créé avec succès',
            data: {
                id: result.insertId,
                nom_user,
                prenom_user,
                email,
                role: role || 'agent'
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
    try {
        const { email, mot_de_passe } = req.body;

        // Trouver l'utilisateur
        const [users] = await pool.query(
            'SELECT * FROM utilisateurs WHERE email = ? AND actif = TRUE',
            [email]
        );

        if (users.length === 0) {
            throw new AppError('Email ou mot de passe incorrect', 401);
        }

        const user = users[0];

        // Vérifier le mot de passe
        const isMatch = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
        if (!isMatch) {
            throw new AppError('Email ou mot de passe incorrect', 401);
        }

        // Mettre à jour la dernière connexion
        await pool.query(
            'UPDATE utilisateurs SET derniere_connexion = NOW() WHERE id_user = ?',
            [user.id_user]
        );

        // Générer le token
        const token = generateToken(user);

        logger.info(`Connexion réussie: ${email}`);

        res.json({
            success: true,
            message: 'Connexion réussie',
            data: {
                token,
                user: {
                    id: user.id_user,
                    nom: user.nom_user,
                    prenom: user.prenom_user,
                    email: user.email || user.EMAIL,
                    role: user.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/auth/profile
 */
const getProfile = async (req, res, next) => {
    try {
        const [users] = await pool.query(
            'SELECT id_user, nom_user, prenom_user, email, role, derniere_connexion, date_creation FROM utilisateurs WHERE id_user = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            throw new AppError('Utilisateur non trouvé', 404);
        }

        res.json({
            success: true,
            data: users[0]
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/auth/users (Admin only)
 */
const getUsers = async (req, res, next) => {
    try {
        const [users] = await pool.query(
            'SELECT id_user, nom_user, prenom_user, email, role, actif, derniere_connexion, date_creation FROM utilisateurs ORDER BY date_creation DESC'
        );

        res.json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/auth/register  (inscription publique client)
 */
const registerClient = async (req, res, next) => {
    try {
        const { nom_user, prenom_user, email, mot_de_passe } = req.body;

        const [existing] = await pool.query('SELECT id_user FROM utilisateurs WHERE email = ?', [email]);
        if (existing.length > 0) throw new AppError('Cet email est d\u00e9j\u00e0 utilis\u00e9', 409);

        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(mot_de_passe, salt);

        const [result] = await pool.query(
            'INSERT INTO utilisateurs (nom_user, prenom_user, email, mot_de_passe, role) VALUES (?, ?, ?, ?, ?)',
            [nom_user, prenom_user, email, hashedPassword, 'client']
        );

        logger.info(`Nouveau client inscrit: ${email}`);

        res.status(201).json({
            success: true,
            message: 'Compte client cr\u00e9\u00e9 avec succ\u00e8s',
            data: { id: result.insertId, nom_user, prenom_user, email, role: 'client' }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { register, registerClient, login, getProfile, getUsers };

