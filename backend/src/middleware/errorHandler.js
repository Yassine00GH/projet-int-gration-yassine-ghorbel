/**
 * Middleware de gestion d'erreurs globale
 * Capture toutes les erreurs non gérées et retourne une réponse formatée
 */
const logger = require('../utils/logger');

class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Erreur interne du serveur';

    // Log l'erreur
    logger.error(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`, {
        stack: err.stack,
        body: req.body
    });

    // Erreurs MySQL
    if (err.code === 'ER_DUP_ENTRY') {
        statusCode = 409;
        message = 'Entrée dupliquée - cet enregistrement existe déjà';
    }
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        statusCode = 400;
        message = 'Référence invalide - l\'enregistrement lié n\'existe pas';
    }
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
        statusCode = 409;
        message = 'Impossible de supprimer - cet enregistrement est référencé par d\'autres données';
    }

    // Erreur de validation
    if (err.name === 'ValidationError') {
        statusCode = 400;
    }

    // Ne pas exposer les détails en production
    const response = {
        success: false,
        message: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    };

    res.status(statusCode).json(response);
};

// Middleware 404
const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route non trouvée: ${req.method} ${req.originalUrl}`
    });
};

module.exports = { AppError, errorHandler, notFound };
