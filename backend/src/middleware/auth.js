/**
 * Middleware d'authentification JWT
 * Vérifie le token JWT dans le header Authorization
 */
const jwt = require('jsonwebtoken');
require('dotenv').config();

const authMiddleware = (req, res, next) => {
    try {
        // Récupérer le token du header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Token d\'authentification manquant'
            });
        }

        const token = authHeader.split(' ')[1];

        // Vérifier le token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Attacher les infos utilisateur à la requête
        req.user = {
            id: decoded.id,
            email: decoded.email,
            role: decoded.role,
            nom: decoded.nom,
            prenom: decoded.prenom
        };

        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                success: false,
                message: 'Token expiré, veuillez vous reconnecter'
            });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({
                success: false,
                message: 'Token invalide'
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Erreur d\'authentification'
        });
    }
};

/**
 * Middleware RBAC - Contrôle d'accès basé sur les rôles
 * @param {...string} roles - Rôles autorisés
 */
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentification requise'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Accès refusé. Rôle requis: ${roles.join(' ou ')}`
            });
        }

        next();
    };
};

module.exports = { authMiddleware, authorize };
